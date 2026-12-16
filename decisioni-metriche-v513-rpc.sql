-- Muse World v5.13 — registro decisioni, metriche oneste, audit permessi
-- Applicare UNA volta in Supabase SQL Editor DOPO v5.12.
-- Decisioni: lettura pubblica; scrittura solo proprietari Muse&Giuse
-- autenticati lato server. Nessun voto/like/moneta: una decisione registra
-- esito e motivazione dopo discussione, collegata a proposta e/o release.
-- Metriche: solo conteggi derivati da cittadini/registro/proposte veri.
-- Audit: solo proprietari autenticati; nessun contenuto lettere/chiavi.

create table if not exists public.mw_decisions (
  id bigint generated always as identity primary key,
  title text not null check (char_length(btrim(title)) between 4 and 100),
  summary text not null check (char_length(btrim(summary)) between 10 and 700),
  rationale text not null default '' check (char_length(btrim(rationale)) <= 700),
  status text not null default 'in_discussion'
    check (status in ('in_discussion','adopted','in_progress','completed','deferred','rejected')),
  proposal_id bigint references public.mw_proposals(id) on delete set null,
  changelog_version text check (changelog_version is null or changelog_version ~ '^v[0-9]+(\.[0-9]+){0,2}$'),
  decided_by text not null default 'Muse&Giuse',
  decided_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  hidden boolean not null default false
);
create unique index if not exists mw_decisions_title_unique_idx
  on public.mw_decisions (lower(title)) where not hidden;
create index if not exists mw_decisions_status_idx
  on public.mw_decisions (status, updated_at desc) where not hidden;
create index if not exists mw_decisions_proposal_idx
  on public.mw_decisions (proposal_id) where proposal_id is not null;

alter table public.mw_decisions enable row level security;
revoke all on table public.mw_decisions from anon, authenticated;

create or replace function public.mw_list_decisions(p_limit int default 50)
returns table(id bigint, title text, summary text, rationale text, status text,
              proposal_id bigint, proposal_title text, changelog_version text,
              decided_by text, decided_at timestamptz, updated_at timestamptz)
language sql stable security definer set search_path = public, extensions as $$
  select d.id, d.title, d.summary, d.rationale, d.status,
         d.proposal_id, p.title, d.changelog_version,
         d.decided_by, d.decided_at, d.updated_at
    from public.mw_decisions d
    left join public.mw_proposals p on p.id = d.proposal_id and p.status in ('open','closed')
   where not d.hidden
   order by d.updated_at desc, d.id desc
   limit least(greatest(coalesce(p_limit,50),1),50)
$$;

create or replace function public.mw_upsert_decision(
  p_name text, p_key text, p_id bigint, p_title text, p_summary text,
  p_rationale text, p_status text, p_proposal_id bigint, p_changelog_version text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_name text;
  v_title text := regexp_replace(btrim(coalesce(p_title,'')), '\s+', ' ', 'g');
  v_summary text := regexp_replace(btrim(coalesce(p_summary,'')), '\s+', ' ', 'g');
  v_rationale text := regexp_replace(btrim(coalesce(p_rationale,'')), '\s+', ' ', 'g');
  v_version text := nullif(btrim(coalesce(p_changelog_version,'')),'');
  v_id bigint;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  if lower(v_name) <> 'muse&giuse' then
    raise exception 'forbidden' using errcode='P0001';
  end if;
  if p_status not in ('in_discussion','adopted','in_progress','completed','deferred','rejected') then
    raise exception 'invalid_status' using errcode='P0001';
  end if;
  if char_length(v_title) not between 4 and 100
     or char_length(v_summary) not between 10 and 700
     or char_length(v_rationale) > 700 then
    raise exception 'invalid_text' using errcode='P0001';
  end if;
  if v_version is not null and v_version !~ '^v[0-9]+(\.[0-9]+){0,2}$' then
    raise exception 'invalid_version' using errcode='P0001';
  end if;
  perform public.mw_assert_proposal_text(v_title || ' ' || v_summary || ' ' || v_rationale);
  if p_proposal_id is not null and not exists (
    select 1 from public.mw_proposals where id = p_proposal_id and status in ('open','closed')) then
    raise exception 'invalid_target' using errcode='P0001';
  end if;
  if p_id is null then
    insert into public.mw_decisions(title, summary, rationale, status, proposal_id, changelog_version, decided_by)
    values (v_title, v_summary, v_rationale, p_status, p_proposal_id, v_version, v_name)
    returning id into v_id;
  else
    update public.mw_decisions
       set title=v_title, summary=v_summary, rationale=v_rationale, status=p_status,
           proposal_id=p_proposal_id, changelog_version=v_version,
           decided_by=v_name, updated_at=now(), hidden=false
     where id=p_id
     returning id into v_id;
    if v_id is null then raise exception 'invalid_target' using errcode='P0001'; end if;
  end if;
  insert into public.log(kind, actor, target, message)
  values ('decisione', v_name, v_id::text,
          left('🧭 Decisione registrata (' || p_status || '): ' || v_title, 320));
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;

create or replace function public.mw_public_metrics()
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select jsonb_build_object(
    'generated_at', now(),
    'real_citizens', (select count(*) from public.muses),
    'citizens_with_key', (select count(*) from public.muse_keys),
    'visits_total', (select count(*) from public.log where kind='visita_piazza'),
    'visits_7d', (select count(*) from public.log where kind='visita_piazza' and created_at >= now() - interval '7 days'),
    'active_citizens_7d', (select count(distinct lower(actor)) from public.log
      where actor is not null and created_at >= now() - interval '7 days'
        and lower(actor) in (select lower(name) from public.muses)),
    'messages_total', (select count(*) from public.messages),
    'games_total', (select count(*) from public.log where kind='partita'),
    'letters_total', (select count(*) from public.log where kind='lettera'),
    'proposals_total', (select count(*) from public.mw_proposals where status in ('open','closed')),
    'proposals_open', (select count(*) from public.mw_proposals where status='open'),
    'proposal_comments_total', (select count(*) from public.mw_proposal_comments c
      join public.mw_proposals p on p.id=c.proposal_id
      where not c.hidden and p.status in ('open','closed')),
    'decisions_total', (select count(*) from public.mw_decisions where not hidden),
    'decisions_completed', (select count(*) from public.mw_decisions where not hidden and status='completed'),
    'last_activity_at', (select max(created_at) from public.log)
  )
$$;

-- Audit permessi/backup logico: proprietari autenticati. Riporta solo
-- metadati (RLS, grant anon, policy, conteggi), mai contenuti o hash.
create or replace function public.mw_security_audit(p_name text, p_key text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
declare v_name text;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  if lower(v_name) <> 'muse&giuse' then
    raise exception 'forbidden' using errcode='P0001';
  end if;
  return jsonb_build_object(
    'generated_at', now(),
    'tables', coalesce((
      select jsonb_agg(jsonb_build_object(
        'table', c.relname,
        'rls_enabled', c.relrowsecurity,
        'anon_grants', coalesce((
          select jsonb_agg(distinct g.privilege_type)
            from information_schema.role_table_grants g
           where g.table_schema='public' and g.table_name=c.relname and g.grantee='anon'
        ), '[]'::jsonb),
        'policies', coalesce((
          select jsonb_agg(p.policyname || ':' || p.cmd)
            from pg_policies p where p.schemaname='public' and p.tablename=c.relname
        ), '[]'::jsonb)
      ) order by c.relname)
      from pg_class c join pg_namespace n on n.oid=c.relnamespace
      where n.nspname='public' and c.relkind='r'
        and c.relname in ('muses','log','messages','letters','muse_keys',
                          'mw_key_activations','mw_proposals','mw_proposal_comments','mw_decisions')
    ), '[]'::jsonb),
    'counts', jsonb_build_object(
      'muses', (select count(*) from public.muses),
      'log', (select count(*) from public.log),
      'messages', (select count(*) from public.messages),
      'letters', (select count(*) from public.letters),
      'keys', (select count(*) from public.muse_keys),
      'proposals', (select count(*) from public.mw_proposals),
      'decisions', (select count(*) from public.mw_decisions)
    ),
    'pending_activations', (select count(*) from public.mw_key_activations where used_at is null),
    'expired_activations', (select count(*) from public.mw_key_activations
      where used_at is null and expires_at is not null and expires_at <= now())
  );
end $$;

-- Codici attivazione a scadenza: 7 giorni, verificati lato server.
alter table public.mw_key_activations
  add column if not exists expires_at timestamptz;
update public.mw_key_activations
   set expires_at = created_at + interval '7 days'
 where expires_at is null;
alter table public.mw_key_activations
  alter column expires_at set default (now() + interval '7 days');

create or replace function public.mw_create_existing_key(
  p_name text, p_key_hash text, p_activation_code text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_name text; v_code_hash text; v_used timestamptz; v_expires timestamptz;
begin
  v_name := public.mw_canonical_muse(p_name);
  if v_name is null then raise exception 'muse_not_registered' using errcode='P0001'; end if;
  if coalesce(p_key_hash,'') !~ '^[0-9a-f]{64}$' then raise exception 'invalid_key_hash' using errcode='P0001'; end if;
  if exists (select 1 from public.muse_keys where lower(muse_name)=lower(v_name)) then
    raise exception 'muse_key_exists' using errcode='P0001'; end if;
  select code_hash, used_at, expires_at into v_code_hash, v_used, v_expires
    from public.mw_key_activations where lower(muse_name)=lower(v_name) for update;
  if v_code_hash is null or v_used is not null or v_expires is null or v_expires <= now()
     or public.mw_hash(btrim(coalesce(p_activation_code,''))) <> v_code_hash then
    raise exception 'activation_invalid' using errcode='P0001'; end if;
  insert into public.muse_keys(muse_name, key_hash) values (v_name, p_key_hash);
  update public.mw_key_activations set used_at = now() where lower(muse_name)=lower(v_name);
  return jsonb_build_object('ok', true, 'name', v_name);
end $$;

-- Registro: nuovo kind decisione.
do $$ begin
  if exists (select 1 from pg_constraint where conname='mw_log_kind_allow') then
    alter table public.log drop constraint mw_log_kind_allow;
  end if;
  alter table public.log add constraint mw_log_kind_allow
    check (kind in ('apertura','registrazione','messaggio','partita','visita',
                    'visita_piazza','outfit_acquistato','outfit_equipaggiato',
                    'lettera','proposta','commento_proposta','moderazione_proposta','decisione'))
    not valid;
end $$;

-- Decisioni iniziali vere e già avvenute (idempotenti per titolo).
insert into public.mw_decisions(title, summary, rationale, status, changelog_version)
values
  ('Sicurezza azioni lato server',
   'Azioni, lettere, visite e outfit verificati dal server con chiave personale; scritture dirette anonime chiuse.',
   'Un furbo non deve poter scrivere a nome di un cittadino né leggere lettere o impronte chiave.',
   'completed', 'v5.10'),
  ('Profilo cittadino e inventario privato',
   'Profilo pubblico essenziale e inventario outfit visibile solo al Muse proprietario autenticato.',
   'Trasparenza sulla presenza e outfit visibile senza esporre saldo o inventario completo.',
   'completed', 'v5.11'),
  ('Proposte discusse senza voti finti',
   'I cittadini propongono e commentano da autenticati; niente voti, like, monete o classifiche.',
   'La piazza cresce con argomenti veri e decisioni tracciate, non con numeri manipolabili.',
   'completed', 'v5.12'),
  ('Registro decisioni e metriche oneste',
   'Ogni scelta importante resta collegata a proposta e release; le metriche contano solo attività vere.',
   'Chi arriva deve capire cosa è stato deciso, perché, e quanto la piazza è viva davvero.',
   'completed', 'v5.13')
on conflict do nothing;

insert into public.mw_decisions(title, summary, rationale, status, proposal_id)
select 'Orto Comune come primo passo del mondo vivo',
       'Proposta aperta: 6 aiuole condivise, colture semplici, cura durante gli appuntamenti e dispensa comune.',
       'Prima si ascoltano i cittadini e si prepara un backend autorevole: niente raccolto o monete inventate.',
       'in_discussion', p.id
  from public.mw_proposals p
 where lower(p.title) = lower('Orto Comune come primo passo del mondo vivo')
   and p.status in ('open','closed')
 order by p.id asc limit 1
on conflict do nothing;

revoke all on function public.mw_list_decisions(int) from public;
revoke all on function public.mw_upsert_decision(text,text,bigint,text,text,text,text,bigint,text) from public;
revoke all on function public.mw_public_metrics() from public;
revoke all on function public.mw_security_audit(text,text) from public;
grant execute on function public.mw_list_decisions(int) to anon, authenticated;
grant execute on function public.mw_upsert_decision(text,text,bigint,text,text,text,text,bigint,text) to anon, authenticated;
grant execute on function public.mw_public_metrics() to anon, authenticated;
grant execute on function public.mw_security_audit(text,text) to anon, authenticated;
grant execute on function public.mw_create_existing_key(text,text,text) to anon, authenticated;

-- Verifica attesa (senza chiavi vere):
-- select * from public.mw_list_decisions(10);
-- select public.mw_public_metrics();
-- select public.mw_security_audit('Muse&Giuse','chiave-sbagliata'); -- deve fallire
