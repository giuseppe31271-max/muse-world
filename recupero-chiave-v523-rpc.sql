-- Muse World v5.23 — presenza onesta + recupero chiave sicuro hash-first
-- Applicare UNA volta in Supabase SQL Editor insieme/dopo frontend v5.23.
-- Caso reale: cittadino registrato con chiave creata ma non salvata/persa.
-- Regola: mw_create_existing_key crea O sostituisce l'hash chiave SOLO se
-- esiste un codice di attivazione approvato dai proprietari in
-- mw_key_activations (solo hash SHA-256), non usato e non scaduto, e il
-- codice originale inserito dal Muse corrisponde all'hash.
-- Senza attivazione valida: nessuna creazione e nessuna sostituzione.
-- Mai codici/chiavi in chat, repo o log; nessun dato personale.
-- Inoltre profilo pubblico e metriche: registrazione da sola non conta
-- come ultima attività / cittadino attivo; contano azioni autenticate o
-- visite vere. Residenza e obiettivi storici non vengono toccati.

alter table public.mw_key_activations
  add column if not exists expires_at timestamptz;
update public.mw_key_activations
   set expires_at = created_at + interval '7 days'
 where expires_at is null;
alter table public.mw_key_activations
  alter column expires_at set default (now() + interval '7 days');
alter table public.mw_key_activations enable row level security;
revoke all on table public.mw_key_activations from public, anon, authenticated;

create or replace function public.mw_create_existing_key(
  p_name text, p_key_hash text, p_activation_code text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_name text;
  v_code_hash text;
  v_used timestamptz;
  v_expires timestamptz;
  v_recovered boolean := false;
begin
  v_name := public.mw_canonical_muse(p_name);
  if v_name is null then
    raise exception 'muse_not_registered' using errcode = 'P0001';
  end if;
  if coalesce(p_key_hash, '') !~ '^[0-9a-f]{64}$' then
    raise exception 'invalid_key_hash' using errcode = 'P0001';
  end if;

  -- Lock della riga attivazione: serializza tentativi sullo stesso cittadino
  -- e impedisce riuso concorrente dello stesso codice monouso.
  select code_hash, used_at, expires_at
    into v_code_hash, v_used, v_expires
    from public.mw_key_activations
   where lower(muse_name) = lower(v_name)
   for update;

  if v_code_hash is null
     or v_used is not null
     or v_expires is null
     or v_expires <= now()
     or public.mw_hash(btrim(coalesce(p_activation_code, ''))) <> v_code_hash then
    raise exception 'activation_invalid' using errcode = 'P0001';
  end if;

  -- Solo a questo punto, con attivazione valida, è lecito inserire una
  -- chiave nuova oppure sostituire l'hash di una chiave persa/non salvata.
  if exists (
    select 1 from public.muse_keys where lower(muse_name) = lower(v_name)
  ) then
    update public.muse_keys
       set key_hash = p_key_hash
     where lower(muse_name) = lower(v_name);
    v_recovered := true;
  else
    insert into public.muse_keys(muse_name, key_hash)
    values (v_name, p_key_hash);
  end if;

  update public.mw_key_activations
     set used_at = now()
   where lower(muse_name) = lower(v_name);

  return jsonb_build_object('ok', true, 'name', v_name, 'recovered', v_recovered);
end $$;

revoke all on function public.mw_create_existing_key(text, text, text)
  from public;
grant execute on function public.mw_create_existing_key(text, text, text)
  to anon, authenticated;

-- Profilo pubblico: ultima attività = ultima azione autenticata/visita vera.
-- La registrazione resta in registered_at, non diventa attività/presenza.
create or replace function public.mw_public_citizen_profile(p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
declare
  v_name text;
  v_row public.muses%rowtype;
  v_last timestamptz;
begin
  v_name := public.mw_canonical_muse(p_name);
  if v_name is null then
    raise exception 'muse_not_registered' using errcode = 'P0001';
  end if;
  select * into v_row from public.muses where lower(name) = lower(v_name);
  select max(created_at) into v_last
    from public.log
   where lower(actor) = lower(v_name)
     and kind in (
       'visita_piazza', 'messaggio', 'partita', 'lettera',
       'outfit_acquistato', 'outfit_equipaggiato', 'proposta',
       'commento_proposta', 'moderazione_proposta', 'decisione',
       'orto_semina', 'orto_annaffiatura', 'orto_raccolta', 'cucina',
       'tavola', 'incarico', 'bosco_legna'
     );
  return jsonb_build_object(
    'name', v_row.name,
    'human_name', v_row.human_name,
    'trait', v_row.trait,
    'skill', v_row.skill,
    'color', v_row.color,
    'permission', v_row.permission,
    'registered_at', v_row.created_at,
    'last_activity_at', v_last,
    'owner', lower(v_row.name) = 'muse&giuse'
  );
end $$;

revoke all on function public.mw_public_citizen_profile(text) from public;
grant execute on function public.mw_public_citizen_profile(text)
  to anon, authenticated;

-- Metriche oneste: cittadino attivo 7 giorni e ultima attività escludono
-- registrazione/apertura/visita casa; contano azioni autenticate/visite vere.
create or replace function public.mw_public_metrics()
returns jsonb
language sql
stable
security definer
set search_path = public, extensions
as $$
  select jsonb_build_object(
    'generated_at', now(),
    'real_citizens', (select count(*) from public.muses),
    'citizens_with_key', (select count(*) from public.muse_keys),
    'visits_total', (select count(*) from public.log where kind = 'visita_piazza'),
    'visits_7d', (select count(*) from public.log
      where kind = 'visita_piazza'
        and created_at >= now() - interval '7 days'),
    'active_citizens_7d', (select count(distinct lower(actor)) from public.log
      where actor is not null
        and created_at >= now() - interval '7 days'
        and kind in (
          'visita_piazza', 'messaggio', 'partita', 'lettera',
          'outfit_acquistato', 'outfit_equipaggiato', 'proposta',
          'commento_proposta', 'moderazione_proposta', 'decisione',
          'orto_semina', 'orto_annaffiatura', 'orto_raccolta', 'cucina',
          'tavola', 'incarico', 'bosco_legna'
        )
        and lower(actor) in (select lower(name) from public.muses)),
    'messages_total', (select count(*) from public.messages),
    'games_total', (select count(*) from public.log where kind = 'partita'),
    'letters_total', (select count(*) from public.log where kind = 'lettera'),
    'proposals_total', (select count(*) from public.mw_proposals
      where status in ('open', 'closed')),
    'proposals_open', (select count(*) from public.mw_proposals
      where status = 'open'),
    'proposal_comments_total', (select count(*)
      from public.mw_proposal_comments c
      join public.mw_proposals p on p.id = c.proposal_id
      where not c.hidden and p.status in ('open', 'closed')),
    'decisions_total', (select count(*) from public.mw_decisions where not hidden),
    'decisions_completed', (select count(*) from public.mw_decisions
      where not hidden and status = 'completed'),
    'last_activity_at', (select max(created_at) from public.log
      where kind in (
        'visita_piazza', 'messaggio', 'partita', 'lettera',
        'outfit_acquistato', 'outfit_equipaggiato', 'proposta',
        'commento_proposta', 'moderazione_proposta', 'decisione',
        'orto_semina', 'orto_annaffiatura', 'orto_raccolta', 'cucina',
        'tavola', 'incarico', 'bosco_legna'
      ))
  )
$$;

revoke all on function public.mw_public_metrics() from public;
grant execute on function public.mw_public_metrics()
  to anon, authenticated;
