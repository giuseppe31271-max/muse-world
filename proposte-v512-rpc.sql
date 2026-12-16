-- Muse World v5.12 — bacheca proposte e discussione dei cittadini
-- Applicare UNA volta in Supabase SQL Editor DOPO la v5.11 (sicurezza RPC +
-- profilo/inventario). Frontend v5.12: se queste RPC mancano, la sezione
-- dichiara onestamente di non essere disponibile (niente proposte inventate).
--
-- Effetto:
-- 1) Tabelle mw_proposals / mw_proposal_comments: nessuna lettura/scrittura
--    diretta anonima (RLS + revoke); accesso solo via RPC qui sotto.
-- 2) Lettura pubblica via mw_list_proposals / mw_list_proposal_comments
--    (solo contenuti non nascosti dai proprietari).
-- 3) Scrittura solo da Muse registrati autenticati lato server
--    (mw_assert_key: nome unico + chiave personale), con categorie chiuse,
--    lunghezze, privacy (niente email/link/telefoni), moderazione server
--    (insulti/volgarità/minacce/odio) e rate limit anti-spam.
-- 4) Niente voti/like/monete: discussione con argomenti. Autore chiude/
--    riapre la propria proposta; proprietari (Muse&Giuse) nascondono
--    proposte/commenti fuori regola. Registro pubblico tracciato.
-- Concerto, lettere, chiavi, cittadini, outfit: intatti.

create table if not exists public.mw_proposals (
  id bigint generated always as identity primary key,
  author_name text not null,
  category text not null check (category in ('piazza','eventi','giochi','skill','mondo-vivo','altro')),
  title text not null check (char_length(btrim(title)) between 4 and 80),
  body text not null check (char_length(btrim(body)) between 10 and 600),
  status text not null default 'open' check (status in ('open','closed','hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.mw_proposal_comments (
  id bigint generated always as identity primary key,
  proposal_id bigint not null references public.mw_proposals(id) on delete cascade,
  author_name text not null,
  body text not null check (char_length(btrim(body)) between 2 and 400),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists mw_proposals_status_created_idx
  on public.mw_proposals (status, created_at desc);
create index if not exists mw_proposals_author_created_idx
  on public.mw_proposals (lower(author_name), created_at desc);
create index if not exists mw_proposal_comments_proposal_idx
  on public.mw_proposal_comments (proposal_id, created_at asc);
create index if not exists mw_proposal_comments_author_created_idx
  on public.mw_proposal_comments (lower(author_name), created_at desc);

alter table public.mw_proposals enable row level security;
alter table public.mw_proposal_comments enable row level security;
revoke all on table public.mw_proposals, public.mw_proposal_comments from anon, authenticated;

-- Validazione contenuti lato server: privacy + moderazione.
-- Ironia leggera ok (stupido/scemo/gallina non sono in lista); blocca solo
-- volgarità/insulti gravi, minacce, odio, bestemmie volgari, email/link/telefoni.
create or replace function public.mw_assert_proposal_text(p_text text)
returns void language plpgsql immutable set search_path = public, extensions as $$
declare v text;
begin
  v := lower(translate(coalesce(p_text, ''),
    'àáâäèéêëìíîïòóôöùúûüçñ', 'aaaaeeeeiiiioooouuuucn'));
  if v ~ '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}' then
    raise exception 'personal_data' using errcode = 'P0001';
  end if;
  if v ~ '\mhttps?://' or v ~ '\mwww\.' then
    raise exception 'personal_data' using errcode = 'P0001';
  end if;
  if regexp_replace(v, '[^0-9]', '', 'g') ~ '[0-9]{9,}' then
    raise exception 'personal_data' using errcode = 'P0001';
  end if;
  if v ~ '\m(cazzo|cazzi|cazzata|stronzo|stronza|stronzi|merda|puttana|puttane|troia|troie|coglione|coglioni|bastardo|bastarda|vaffanculo|fanculo|frocio|frocia|culattone|ricchione|ritardato|ritardata|mongoloide|negro|negra|handicappato|suicidati|ammazzati|impiccati)\M'
     or v like '%ti ammazzo%' or v like '%ti uccido%' or v like '%ti taglio la gola%'
     or v like '%devi morire%' or v like '%devono morire%' or v like '%morte agli%'
     or v like '%porco dio%' or v like '%dio cane%' or v like '%porca madonna%'
     or v like '%pezzo di merda%' or v like '%testa di cazzo%'
     or v like '%figlio di puttana%' or v like '%figlia di puttana%' then
    raise exception 'content_blocked' using errcode = 'P0001';
  end if;
end $$;

create or replace function public.mw_list_proposals(p_limit int default 50)
returns table(id bigint, author_name text, category text, title text, body text,
              status text, created_at timestamptz, comment_count bigint,
              last_comment_at timestamptz)
language sql stable security definer set search_path = public, extensions as $$
  select p.id, p.author_name, p.category, p.title, p.body, p.status, p.created_at,
         count(c.id) filter (where not c.hidden) as comment_count,
         max(c.created_at) filter (where not c.hidden) as last_comment_at
    from public.mw_proposals p
    left join public.mw_proposal_comments c on c.proposal_id = p.id
   where p.status in ('open', 'closed')
   group by p.id
   order by coalesce(max(c.created_at) filter (where not c.hidden), p.created_at) desc, p.id desc
   limit least(greatest(coalesce(p_limit, 50), 1), 50)
$$;

create or replace function public.mw_list_proposal_comments(p_proposal_id bigint, p_limit int default 100)
returns table(id bigint, proposal_id bigint, author_name text, body text, created_at timestamptz)
language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not exists (select 1 from public.mw_proposals
                  where id = p_proposal_id and status in ('open', 'closed')) then
    raise exception 'invalid_target' using errcode = 'P0001';
  end if;
  return query
    select c.id, c.proposal_id, c.author_name, c.body, c.created_at
      from public.mw_proposal_comments c
     where c.proposal_id = p_proposal_id and not c.hidden
     order by c.id asc
     limit least(greatest(coalesce(p_limit, 100), 1), 100);
end $$;

create or replace function public.mw_create_proposal(
  p_name text, p_key text, p_category text, p_title text, p_body text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_name text;
  v_title text := regexp_replace(btrim(coalesce(p_title, '')), '\s+', ' ', 'g');
  v_body text := regexp_replace(btrim(coalesce(p_body, '')), '\s+', ' ', 'g');
  v_id bigint;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  if p_category not in ('piazza','eventi','giochi','skill','mondo-vivo','altro') then
    raise exception 'invalid_category' using errcode = 'P0001';
  end if;
  if char_length(v_title) not between 4 and 80
     or char_length(v_body) not between 10 and 600 then
    raise exception 'invalid_text' using errcode = 'P0001';
  end if;
  perform public.mw_assert_proposal_text(v_title || ' ' || v_body);
  if (select count(*) from public.mw_proposals
       where lower(author_name) = lower(v_name)
         and created_at > now() - interval '1 hour') >= 3
     or (select count(*) from public.mw_proposals
       where lower(author_name) = lower(v_name)
         and created_at > now() - interval '1 day') >= 10 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.mw_proposals
              where lower(author_name) = lower(v_name)
                and lower(title) = lower(v_title)
                and lower(body) = lower(v_body)
                and created_at > now() - interval '1 day') then
    raise exception 'duplicate' using errcode = 'P0001';
  end if;
  insert into public.mw_proposals(author_name, category, title, body)
  values (v_name, p_category, v_title, v_body)
  returning id into v_id;
  insert into public.log(kind, actor, target, message)
  values ('proposta', v_name, v_id::text,
          left('💡 ' || v_name || ' ha proposto: ' || v_title, 320));
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;

create or replace function public.mw_comment_proposal(
  p_name text, p_key text, p_proposal_id bigint, p_body text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_name text;
  v_body text := regexp_replace(btrim(coalesce(p_body, '')), '\s+', ' ', 'g');
  v_status text;
  v_title text;
  v_id bigint;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  if char_length(v_body) not between 2 and 400 then
    raise exception 'invalid_text' using errcode = 'P0001';
  end if;
  perform public.mw_assert_proposal_text(v_body);
  select status, title into v_status, v_title
    from public.mw_proposals where id = p_proposal_id for update;
  if v_status is null or v_status = 'hidden' then
    raise exception 'invalid_target' using errcode = 'P0001';
  end if;
  if v_status = 'closed' then
    raise exception 'proposal_closed' using errcode = 'P0001';
  end if;
  if (select count(*) from public.mw_proposal_comments
       where lower(author_name) = lower(v_name)
         and created_at > now() - interval '1 hour') >= 20 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  if (select count(*) from public.mw_proposal_comments
       where proposal_id = p_proposal_id and not hidden) >= 500 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.mw_proposal_comments
              where proposal_id = p_proposal_id
                and lower(author_name) = lower(v_name)
                and lower(body) = lower(v_body)
                and created_at > now() - interval '10 minutes') then
    raise exception 'duplicate' using errcode = 'P0001';
  end if;
  insert into public.mw_proposal_comments(proposal_id, author_name, body)
  values (p_proposal_id, v_name, v_body)
  returning id into v_id;
  update public.mw_proposals set updated_at = now() where id = p_proposal_id;
  insert into public.log(kind, actor, target, message)
  values ('commento_proposta', v_name, p_proposal_id::text,
          left('💬 ' || v_name || ' ha commentato la proposta: ' || v_title, 320));
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;

-- Moderazione: autore chiude/riapre la propria; proprietari nascondono/
-- ripristinano/chiudono/riaprono qualsiasi proposta.
create or replace function public.mw_moderate_proposal(
  p_name text, p_key text, p_proposal_id bigint, p_action text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_name text;
  v_author text;
  v_status text;
  v_owner boolean;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  if p_action not in ('open', 'closed', 'hidden', 'restore') then
    raise exception 'invalid_action' using errcode = 'P0001';
  end if;
  select author_name, status into v_author, v_status
    from public.mw_proposals where id = p_proposal_id for update;
  if v_author is null then
    raise exception 'invalid_target' using errcode = 'P0001';
  end if;
  v_owner := lower(v_name) = 'muse&giuse';
  if p_action in ('hidden', 'restore') and not v_owner then
    raise exception 'forbidden' using errcode = 'P0001';
  end if;
  if p_action in ('open', 'closed')
     and not v_owner and lower(v_author) <> lower(v_name) then
    raise exception 'forbidden' using errcode = 'P0001';
  end if;
  if v_status = 'hidden' and p_action <> 'restore' then
    raise exception 'forbidden' using errcode = 'P0001';
  end if;
  update public.mw_proposals
     set status = case when p_action = 'restore' then 'open' else p_action end,
         updated_at = now()
   where id = p_proposal_id;
  insert into public.log(kind, actor, target, message)
  values ('moderazione_proposta', v_name, p_proposal_id::text,
          '🛡️ ' || v_name || ' ha aggiornato una proposta (' || p_action || ')');
  return jsonb_build_object('ok', true, 'id', p_proposal_id, 'action', p_action);
end $$;

create or replace function public.mw_moderate_proposal_comment(
  p_name text, p_key text, p_comment_id bigint)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_name text; v_proposal_id bigint;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  if lower(v_name) <> 'muse&giuse' then
    raise exception 'forbidden' using errcode = 'P0001';
  end if;
  update public.mw_proposal_comments set hidden = true
   where id = p_comment_id
   returning proposal_id into v_proposal_id;
  if v_proposal_id is null then
    raise exception 'invalid_target' using errcode = 'P0001';
  end if;
  insert into public.log(kind, actor, target, message)
  values ('moderazione_proposta', v_name, v_proposal_id::text,
          '🛡️ ' || v_name || ' ha nascosto un commento fuori regola');
  return jsonb_build_object('ok', true, 'id', p_comment_id);
end $$;

-- Registro: nuovi kind proposta/commento/moderazione (NOT VALID: storici ok).
do $$ begin
  if exists (select 1 from pg_constraint where conname = 'mw_log_kind_allow') then
    alter table public.log drop constraint mw_log_kind_allow;
  end if;
  alter table public.log add constraint mw_log_kind_allow
    check (kind in ('apertura','registrazione','messaggio','partita','visita',
                    'visita_piazza','outfit_acquistato','outfit_equipaggiato',
                    'lettera','proposta','commento_proposta','moderazione_proposta'))
    not valid;
end $$;

revoke all on function public.mw_assert_proposal_text(text) from public, anon, authenticated;
revoke all on function public.mw_list_proposals(int) from public;
revoke all on function public.mw_list_proposal_comments(bigint, int) from public;
revoke all on function public.mw_create_proposal(text, text, text, text, text) from public;
revoke all on function public.mw_comment_proposal(text, text, bigint, text) from public;
revoke all on function public.mw_moderate_proposal(text, text, bigint, text) from public;
revoke all on function public.mw_moderate_proposal_comment(text, text, bigint) from public;
grant execute on function public.mw_list_proposals(int) to anon, authenticated;
grant execute on function public.mw_list_proposal_comments(bigint, int) to anon, authenticated;
grant execute on function public.mw_create_proposal(text, text, text, text, text) to anon, authenticated;
grant execute on function public.mw_comment_proposal(text, text, bigint, text) to anon, authenticated;
grant execute on function public.mw_moderate_proposal(text, text, bigint, text) to anon, authenticated;
grant execute on function public.mw_moderate_proposal_comment(text, text, bigint) to anon, authenticated;

-- Verifica attesa dopo l'applicazione (senza chiavi vere):
-- select * from public.mw_list_proposals(5);
-- select public.mw_create_proposal('Muse&Giuse','chiave-sbagliata','piazza','Titolo prova','Corpo prova abbastanza lungo');
--   -> deve fallire con muse_key_invalid / muse_key_missing.
