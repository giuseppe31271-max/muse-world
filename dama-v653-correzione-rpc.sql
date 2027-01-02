-- Muse World v6.53: CORREZIONE dama server.
-- Sostituisce la variante applicata per errore il 2 gennaio 2027:
-- mw_checkers_public_state() restituiva un array, create usava
-- (p_white_name,p_white_key,p_code), accept (p_black_name,p_black_key,p_game_id),
-- move coordinate r/c e NON verificava cittadino/consenso/presenza
-- (un nome inesistente con chiave dummy >=16 creava una partita waiting).
-- Questa SQL abortisce se trova partite non annullate o mosse, poi rimuove
-- solo gli oggetti mw_checkers_* della variante e installa RPC sicure:
-- stato oggetto {ok,game}, create(p_name,p_key,p_opponent),
-- accept/resign(p_name,p_key,p_game_id),
-- move(p_name,p_key,p_game_id,p_from,p_to,p_expected_move_count).
-- Nessun cittadino finto, dato personale o soldo reale.

begin;

do $$
declare
  v_games int := 0;
  v_moves int := 0;
  r record;
begin
  if to_regclass('public.mw_checkers_games') is not null
     and exists (select 1 from information_schema.columns
                 where table_schema='public' and table_name='mw_checkers_games'
                   and column_name='code') then
    execute $q$select count(*) from public.mw_checkers_games where status <> 'cancelled'$q$
      into v_games;
    if to_regclass('public.mw_checkers_moves') is not null then
      execute 'select count(*) from public.mw_checkers_moves' into v_moves;
    end if;
    if v_games > 0 or v_moves > 0 then
      raise exception 'checkers_v653_abort_non_cancelled_games_%_moves_%', v_games, v_moves;
    end if;
    for r in
      select p.oid::regprocedure::text as sig
      from pg_proc p join pg_namespace n on n.oid=p.pronamespace
      where n.nspname='public' and p.proname like 'mw_checkers_%'
    loop
      execute 'drop function if exists ' || r.sig || ' cascade';
    end loop;
    drop table if exists public.mw_checkers_moves cascade;
    drop table if exists public.mw_checkers_games cascade;
  end if;
end $$;

-- Muse World v6.52: Dama condivisa 8x8 al Tavolo giochi.
-- Stato e mosse autorevoli lato server. Sfida formale pendente, accettazione
-- solo con entrambi presenti; poi turni persistenti e riprendibili.
-- Regole dichiarate in UI: pedine muovono/catturano in avanti in diagonale;
-- cattura obbligatoria e multipla con la stessa pedina; una pedina non
-- cattura una dama; dama muove/cattura di una casella in ogni diagonale;
-- promozione a fine turno. Niente cittadini finti, dati personali o soldi
-- reali. Premio vittoria: +1 moneta virtuale una volta al giorno e solo
-- entro il tetto esistente di tre riscatti giornalieri.


do $$
begin
  if to_regclass('public.muses') is null
     or to_regclass('public.log') is null
     or to_regclass('public.mw_citizen_security') is null
     or to_regclass('public.mw_coin_ledger') is null
     or to_regclass('public.mw_daily_quest_claims') is null
     or to_regclass('public.mw_objective_catalog') is null
     or to_regprocedure('public.mw_assert_action(text,text,text)') is null
     or to_regprocedure('public.mw_canonical_muse(text)') is null then
    raise exception 'checkers_v652_prerequisites_missing';
  end if;
end $$;

create table if not exists public.mw_checkers_games (
  id bigint generated always as identity primary key,
  white_name text not null,
  black_name text not null,
  challenger_name text not null,
  board text not null check (char_length(board) = 64 and board ~ '^[.wWbB]{64}$'),
  turn text not null default 'w' check (turn in ('w','b')),
  forced_from int check (forced_from is null or forced_from between 0 and 63),
  status text not null default 'pending'
    check (status in ('pending','active','finished','cancelled','expired')),
  winner_name text,
  result_reason text,
  move_count int not null default 0 check (move_count >= 0),
  halfmove_clock int not null default 0 check (halfmove_clock >= 0),
  reward int not null default 0 check (reward in (0,1)),
  last_move jsonb,
  challenge_expires_at timestamptz not null default now() + interval '30 minutes',
  accepted_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (lower(white_name) <> lower(black_name)),
  check (lower(challenger_name) in (lower(white_name), lower(black_name)))
);
create index if not exists mw_checkers_games_players_idx
  on public.mw_checkers_games(lower(white_name), lower(black_name), updated_at desc);
create index if not exists mw_checkers_games_status_idx
  on public.mw_checkers_games(status, updated_at desc);
-- Difesa in profondità: una sola sfida/partita aperta per ruolo. Il lock
-- per nome nelle RPC copre anche il caso incrociato bianco/nero.
create unique index if not exists mw_checkers_games_open_white_uidx
  on public.mw_checkers_games(lower(white_name))
  where status in ('pending','active');
create unique index if not exists mw_checkers_games_open_black_uidx
  on public.mw_checkers_games(lower(black_name))
  where status in ('pending','active');
alter table public.mw_checkers_games enable row level security;
revoke all on table public.mw_checkers_games from public, anon, authenticated;

create table if not exists public.mw_checkers_moves (
  id bigint generated always as identity primary key,
  game_id bigint not null references public.mw_checkers_games(id) on delete cascade,
  ply int not null check (ply > 0),
  actor text not null,
  from_idx int not null check (from_idx between 0 and 63),
  to_idx int not null check (to_idx between 0 and 63),
  capture_idx int check (capture_idx is null or capture_idx between 0 and 63),
  promoted boolean not null default false,
  board_after text not null check (char_length(board_after) = 64),
  created_at timestamptz not null default now(),
  unique(game_id, ply)
);
create index if not exists mw_checkers_moves_game_idx
  on public.mw_checkers_moves(game_id, ply);
alter table public.mw_checkers_moves enable row level security;
revoke all on table public.mw_checkers_moves from public, anon, authenticated;

insert into public.mw_objective_catalog(objective_id, reward)
values ('dama-vittoria', 1)
on conflict (objective_id) do update set reward = excluded.reward;

-- Il premio usa lo stesso tetto/registro dei riscatti giornalieri.
do $$
begin
  if exists (select 1 from pg_constraint
             where conname = 'mw_daily_quest_claims_quest_id_check') then
    alter table public.mw_daily_quest_claims
      drop constraint mw_daily_quest_claims_quest_id_check;
  end if;
  alter table public.mw_daily_quest_claims
    add constraint mw_daily_quest_claims_quest_id_check
    check (quest_id in ('semina','annaffia','raccolta','cucina','tavola',
                        'proposta','legna','falegnameria','louvre','giappone',
                        'dama'));
end $$;

create or replace function public.mw_checkers_initial_board()
returns text language sql immutable set search_path = public, extensions as $$
  select
    '.b.b.b.b' || 'b.b.b.b.' || '.b.b.b.b' || '........' ||
    '........' || 'w.w.w.w.' || '.w.w.w.w' || 'w.w.w.w.'
$$;

create or replace function public.mw_checkers_color(p_piece text)
returns text language sql immutable set search_path = public, extensions as $$
  select case when p_piece in ('w','W') then 'w'
              when p_piece in ('b','B') then 'b' else null end
$$;

-- Mosse legali autorevoli. Se esiste una cattura, restituisce solo catture.
-- forced_from vincola la continuazione multipla alla stessa pedina.
create or replace function public.mw_checkers_legal_moves(
  p_board text, p_turn text, p_forced_from int default null)
returns table(from_idx int, to_idx int, capture_idx int,
              is_capture boolean, promotes boolean)
language plpgsql immutable set search_path = public, extensions as $$
declare
  r int; c int; dr int; dc int; nr int; nc int; jr int; jc int;
  v_piece text; v_mid text; v_dest text; v_forward int;
  v_has_capture boolean := false;
begin
  if p_board is null or char_length(p_board) <> 64 or p_turn not in ('w','b') then
    return;
  end if;
  v_forward := case when p_turn = 'w' then -1 else 1 end;

  -- Prima passata: esiste una cattura legale?
  for r in 0..7 loop
    for c in 0..7 loop
      if p_forced_from is not null and r * 8 + c <> p_forced_from then continue; end if;
      v_piece := substr(p_board, r * 8 + c + 1, 1);
      if public.mw_checkers_color(v_piece) is distinct from p_turn then continue; end if;
      foreach dr in array array[-1,1] loop
        foreach dc in array array[-1,1] loop
          if v_piece in ('w','b') and dr <> v_forward then continue; end if;
          nr := r + dr; nc := c + dc; jr := r + 2 * dr; jc := c + 2 * dc;
          if jr < 0 or jr > 7 or jc < 0 or jc > 7 then continue; end if;
          v_mid := substr(p_board, nr * 8 + nc + 1, 1);
          v_dest := substr(p_board, jr * 8 + jc + 1, 1);
          if public.mw_checkers_color(v_mid) is not null
             and public.mw_checkers_color(v_mid) <> p_turn
             and v_dest = '.'
             and not (v_piece in ('w','b') and v_mid in ('W','B')) then
            v_has_capture := true;
          end if;
        end loop;
      end loop;
    end loop;
  end loop;

  for r in 0..7 loop
    for c in 0..7 loop
      if p_forced_from is not null and r * 8 + c <> p_forced_from then continue; end if;
      v_piece := substr(p_board, r * 8 + c + 1, 1);
      if public.mw_checkers_color(v_piece) is distinct from p_turn then continue; end if;
      foreach dr in array array[-1,1] loop
        foreach dc in array array[-1,1] loop
          if v_piece in ('w','b') and dr <> v_forward then continue; end if;
          nr := r + dr; nc := c + dc;
          if nr < 0 or nr > 7 or nc < 0 or nc > 7 then continue; end if;
          v_mid := substr(p_board, nr * 8 + nc + 1, 1);
          if v_has_capture then
            jr := r + 2 * dr; jc := c + 2 * dc;
            if jr < 0 or jr > 7 or jc < 0 or jc > 7 then continue; end if;
            v_dest := substr(p_board, jr * 8 + jc + 1, 1);
            if public.mw_checkers_color(v_mid) is not null
               and public.mw_checkers_color(v_mid) <> p_turn
               and v_dest = '.'
               and not (v_piece in ('w','b') and v_mid in ('W','B')) then
              from_idx := r * 8 + c; to_idx := jr * 8 + jc;
              capture_idx := nr * 8 + nc; is_capture := true;
              promotes := v_piece = 'w' and jr = 0 or v_piece = 'b' and jr = 7;
              return next;
            end if;
          elsif v_mid = '.' then
            from_idx := r * 8 + c; to_idx := nr * 8 + nc;
            capture_idx := null; is_capture := false;
            promotes := v_piece = 'w' and nr = 0 or v_piece = 'b' and nr = 7;
            return next;
          end if;
        end loop;
      end loop;
    end loop;
  end loop;
end $$;

create or replace function public.mw_checkers_present(p_name text)
returns boolean language sql stable security definer
set search_path = public, extensions as $$
  select exists (
    select 1 from public.log l
    where lower(l.actor) = lower(p_name)
      and l.kind in ('visita_piazza','messaggio','partita','partita_dama',
                     'sfida_dama','lettera','orto_semina','orto_annaffiatura',
                     'orto_raccolta','cucina','tavola','incarico',
                     'bosco_legna','falegnameria','visita_distretto')
      and l.created_at > now() - interval '30 minutes')
$$;

-- Eleggibilità dell'avversario senza autenticarlo: permesso giochi,
-- consenso/fasce, cittadino attivo approvato e fuori quarantena.
-- Muse&Giuse proprietario segue la stessa eccezione di mw_assert_action.
create or replace function public.mw_checkers_assert_opponent(p_name text)
returns text language plpgsql security definer
set search_path = public, extensions as $$
declare
  v_name text; v_permission text;
  v_sec public.mw_citizen_security%rowtype;
begin
  v_name := public.mw_canonical_muse(p_name);
  if v_name is null then
    raise exception 'checkers_invalid_opponent' using errcode = 'P0001';
  end if;
  if lower(v_name) = 'muse&giuse' then return v_name; end if;
  select permission into v_permission from public.muses
   where lower(name) = lower(v_name);
  select * into v_sec from public.mw_citizen_security
   where lower(muse_name) = lower(v_name);
  if not found or v_permission not in ('games','organize')
     or v_sec.status <> 'active' or v_sec.approved_at is null
     or (v_sec.quarantine_until is not null and v_sec.quarantine_until > now())
     or v_sec.consent_state not in ('declared','legacy_unverified')
     or coalesce(array_length(v_sec.windows,1),0) = 0 then
    raise exception 'checkers_opponent_not_eligible' using errcode = 'P0001';
  end if;
  return v_name;
end $$;

create or replace function public.mw_checkers_game_json(
  p_game public.mw_checkers_games, p_viewer text default null)
returns jsonb language plpgsql stable security definer
set search_path = public, extensions as $$
declare
  v_turn_name text;
  v_legal jsonb := '[]'::jsonb;
begin
  if p_game.id is null then return null; end if;
  v_turn_name := case when p_game.turn = 'w' then p_game.white_name
                      else p_game.black_name end;
  if p_game.status = 'active' and p_viewer is not null
     and lower(v_turn_name) = lower(p_viewer) then
    select coalesce(jsonb_agg(jsonb_build_object(
      'from', m.from_idx, 'to', m.to_idx, 'from_square', m.from_idx,
      'to_square', m.to_idx, 'capture', m.capture_idx,
      'is_capture', m.is_capture, 'promotes', m.promotes)
      order by m.from_idx, m.to_idx), '[]'::jsonb)
    into v_legal
    from public.mw_checkers_legal_moves(
      p_game.board, p_game.turn, p_game.forced_from) m;
  end if;
  return jsonb_build_object(
    'id', p_game.id,
    'white_name', p_game.white_name,
    'black_name', p_game.black_name,
    'white', p_game.white_name,
    'black', p_game.black_name,
    'challenger_name', p_game.challenger_name,
    'board', p_game.board,
    'turn', case when p_game.turn = 'w' then 'white' else 'black' end,
    'turn_code', p_game.turn,
    'turn_name', v_turn_name,
    'forced_from', p_game.forced_from,
    'status', p_game.status,
    'winner_name', p_game.winner_name,
    'winner', p_game.winner_name,
    'result_reason', p_game.result_reason,
    'move_count', p_game.move_count,
    'halfmove_clock', p_game.halfmove_clock,
    'reward', p_game.reward,
    'reward_coins', p_game.reward,
    'last_from', case when p_game.last_move is null then null else (p_game.last_move->>'from')::int end,
    'last_to', case when p_game.last_move is null then null else (p_game.last_move->>'to')::int end,
    'last_move', p_game.last_move,
    'challenge_expires_at', p_game.challenge_expires_at,
    'accepted_at', p_game.accepted_at,
    'finished_at', p_game.finished_at,
    'created_at', p_game.created_at,
    'updated_at', p_game.updated_at,
    'white_present', public.mw_checkers_present(p_game.white_name),
    'black_present', public.mw_checkers_present(p_game.black_name),
    'legal_moves', v_legal
  );
end $$;

create or replace function public.mw_checkers_expire_stale()
returns void language plpgsql security definer
set search_path = public, extensions as $$
begin
  update public.mw_checkers_games
     set status = 'expired', result_reason = 'sfida_scaduta',
         finished_at = now(), updated_at = now()
   where status = 'pending' and challenge_expires_at <= now();
  update public.mw_checkers_games
     set status = 'cancelled', result_reason = 'partita_abbandonata_7_giorni',
         finished_at = now(), updated_at = now()
   where status = 'active' and updated_at < now() - interval '7 days';
end $$;

-- Stato partecipante: partita aperta più recente o ultimo esito recente.
create or replace function public.mw_checkers_state(p_name text, p_key text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
declare
  v_name text;
  v_game public.mw_checkers_games%rowtype;
begin
  v_name := public.mw_assert_action(p_name, p_key, 'games_approved');
  perform public.mw_checkers_expire_stale();
  select * into v_game from public.mw_checkers_games
   where lower(white_name) = lower(v_name)
      or lower(black_name) = lower(v_name)
   order by case when status in ('pending','active') then 0 else 1 end,
            updated_at desc, id desc
   limit 1;
  return jsonb_build_object(
    'ok', true, 'available', true, 'me', v_name,
    'game', case when v_game.id is null then null
                 else public.mw_checkers_game_json(v_game, v_name) end);
end $$;

-- Stato spettatore: solo nomi unici, scacchiera e stato pubblico.
create or replace function public.mw_checkers_public_state()
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
declare v_game public.mw_checkers_games%rowtype;
begin
  perform public.mw_checkers_expire_stale();
  select * into v_game from public.mw_checkers_games
   order by case when status in ('pending','active') then 0 else 1 end,
            updated_at desc, id desc
   limit 1;
  return jsonb_build_object(
    'ok', true, 'available', true,
    'game', case when v_game.id is null then null
                 else public.mw_checkers_game_json(v_game, null) end);
end $$;

create or replace function public.mw_checkers_create(
  p_name text, p_key text, p_opponent text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
declare
  v_name text; v_opp text;
  v_game public.mw_checkers_games%rowtype;
begin
  v_name := public.mw_assert_action(p_name, p_key, 'games_approved');
  v_opp := public.mw_checkers_assert_opponent(p_opponent);
  if lower(v_opp) = lower(v_name) then
    raise exception 'checkers_invalid_opponent' using errcode = 'P0001';
  end if;
  if not public.mw_checkers_present(v_name)
     or not public.mw_checkers_present(v_opp) then
    raise exception 'checkers_both_present_required' using errcode = 'P0001';
  end if;

  perform public.mw_checkers_expire_stale();
  -- Lock deterministico su entrambi i nomi: niente due partite aperte
  -- per lo stesso cittadino, anche con colori incrociati.
  perform pg_advisory_xact_lock(hashtext(
    'mw_checkers_player:' || least(lower(v_name), lower(v_opp))));
  perform pg_advisory_xact_lock(hashtext(
    'mw_checkers_player:' || greatest(lower(v_name), lower(v_opp))));
  if exists (select 1 from public.mw_checkers_games
             where status in ('pending','active')
               and (lower(white_name) in (lower(v_name), lower(v_opp))
                    or lower(black_name) in (lower(v_name), lower(v_opp)))) then
    raise exception 'checkers_game_already_open' using errcode = 'P0001';
  end if;

  insert into public.mw_checkers_games(
    white_name, black_name, challenger_name, board)
  values(v_name, v_opp, v_name, public.mw_checkers_initial_board())
  returning * into v_game;

  insert into public.log(kind, actor, target, message)
  values('sfida_dama', v_name, v_opp,
    '♟️ Sfida formale a dama: ' || v_name || ' sfida ' || v_opp ||
    ' al Tavolo giochi. Parte solo se entrambi sono presenti e ' || v_opp ||
    ' accetta entro 30 minuti.');
  return jsonb_build_object('ok', true,
    'game', public.mw_checkers_game_json(v_game, v_name));
end $$;

create or replace function public.mw_checkers_accept(
  p_name text, p_key text, p_game_id bigint)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
declare
  v_name text;
  v_game public.mw_checkers_games%rowtype;
begin
  v_name := public.mw_assert_action(p_name, p_key, 'games_approved');
  perform public.mw_checkers_expire_stale();
  select * into v_game from public.mw_checkers_games
   where id = p_game_id for update;
  if not found or v_game.status <> 'pending' then
    raise exception 'checkers_challenge_not_pending' using errcode = 'P0001';
  end if;
  if lower(v_game.black_name) <> lower(v_name) then
    raise exception 'checkers_only_opponent_can_accept' using errcode = 'P0001';
  end if;
  perform public.mw_checkers_assert_opponent(v_game.white_name);
  if not public.mw_checkers_present(v_game.white_name)
     or not public.mw_checkers_present(v_game.black_name) then
    raise exception 'checkers_both_present_required' using errcode = 'P0001';
  end if;
  update public.mw_checkers_games
     set status = 'active', accepted_at = now(), updated_at = now()
   where id = v_game.id returning * into v_game;
  insert into public.log(kind, actor, target, message)
  values('partita_dama', v_name, v_game.white_name,
    '♟️ Partita a dama iniziata: ' || v_game.white_name || ' (bianchi) contro ' ||
    v_game.black_name || ' (neri), entrambi presenti al Tavolo giochi.');
  return jsonb_build_object('ok', true,
    'game', public.mw_checkers_game_json(v_game, v_name));
end $$;

create or replace function public.mw_checkers_reward(
  p_game public.mw_checkers_games, p_winner text, p_allow boolean)
returns int language plpgsql security definer
set search_path = public, extensions as $$
declare
  v_today date := ((now() at time zone 'Europe/Rome')::date);
  v_claims int := 0;
  v_inserted int := 0;
begin
  if not p_allow or p_winner is null then return 0; end if;
  perform pg_advisory_xact_lock(hashtext(
    'mw_checkers_reward:' || lower(p_winner) || ':' || v_today::text));
  select count(*) into v_claims from public.mw_daily_quest_claims
   where lower(actor) = lower(p_winner) and quest_date = v_today;
  if v_claims >= 3 then return 0; end if;
  insert into public.mw_daily_quest_claims(actor, quest_id, quest_date, reward)
  values(p_winner, 'dama', v_today, 1)
  on conflict do nothing;
  get diagnostics v_inserted = row_count;
  if v_inserted = 0 then return 0; end if;
  insert into public.mw_coin_ledger(
    muse_name, entry_key, kind, objective_id, delta, detail, event_at)
  values(p_winner, 'dama:' || v_today::text || ':' || p_game.id::text,
         'objective', 'dama-vittoria', 1,
         'Vittoria a dama al Tavolo giochi', now())
  on conflict do nothing;
  get diagnostics v_inserted = row_count;
  return case when v_inserted = 1 then 1 else 0 end;
end $$;

create or replace function public.mw_checkers_move(
  p_name text, p_key text, p_game_id bigint,
  p_from int, p_to int, p_expected_move_count int)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
declare
  v_name text;
  v_game public.mw_checkers_games%rowtype;
  v_move record;
  v_piece text; v_board text; v_turn_name text; v_next_turn text;
  v_forced int := null; v_status text := 'active';
  v_winner text := null; v_reason text := null; v_reward int := 0;
  v_halfmove int; v_opponent_color text;
begin
  v_name := public.mw_assert_action(p_name, p_key, 'games_approved');
  select * into v_game from public.mw_checkers_games
   where id = p_game_id for update;
  if not found or v_game.status <> 'active' then
    raise exception 'checkers_game_not_active' using errcode = 'P0001';
  end if;
  if lower(v_game.white_name) <> lower(v_name)
     and lower(v_game.black_name) <> lower(v_name) then
    raise exception 'checkers_not_a_player' using errcode = 'P0001';
  end if;
  v_turn_name := case when v_game.turn = 'w' then v_game.white_name
                      else v_game.black_name end;
  if lower(v_turn_name) <> lower(v_name) then
    raise exception 'checkers_not_your_turn' using errcode = 'P0001';
  end if;
  if p_expected_move_count is distinct from v_game.move_count then
    raise exception 'checkers_stale_state' using errcode = 'P0001';
  end if;

  select * into v_move
  from public.mw_checkers_legal_moves(v_game.board, v_game.turn, v_game.forced_from)
  where from_idx = p_from and to_idx = p_to;
  if not found then
    raise exception 'checkers_illegal_move' using errcode = 'P0001';
  end if;

  v_piece := substr(v_game.board, p_from + 1, 1);
  if v_move.promotes then
    v_piece := case when v_game.turn = 'w' then 'W' else 'B' end;
  end if;
  v_board := overlay(v_game.board placing '.' from p_from + 1 for 1);
  if v_move.capture_idx is not null then
    v_board := overlay(v_board placing '.' from v_move.capture_idx + 1 for 1);
  end if;
  v_board := overlay(v_board placing v_piece from p_to + 1 for 1);
  v_halfmove := case when v_move.is_capture or v_move.promotes
                     then 0 else v_game.halfmove_clock + 1 end;

  -- Cattura multipla: stesso turno e stessa pedina, salvo promozione.
  if v_move.is_capture and not v_move.promotes and exists (
       select 1 from public.mw_checkers_legal_moves(v_board, v_game.turn, p_to)) then
    v_next_turn := v_game.turn;
    v_forced := p_to;
  else
    v_next_turn := case when v_game.turn = 'w' then 'b' else 'w' end;
    v_opponent_color := v_next_turn;
    if not exists (
         select 1 from public.mw_checkers_legal_moves(v_board, v_opponent_color, null)) then
      v_status := 'finished';
      v_winner := v_name;
      v_reason := 'avversario_senza_mosse';
    elsif v_halfmove >= 60 then
      v_status := 'finished';
      v_reason := 'pareggio_60_semimosse_senza_cattura_o_promozione';
    end if;
  end if;

  if v_status = 'finished' and v_winner is not null then
    v_reward := public.mw_checkers_reward(v_game, v_winner, true);
  end if;

  update public.mw_checkers_games
     set board = v_board, turn = v_next_turn, forced_from = v_forced,
         status = v_status, winner_name = v_winner,
         result_reason = v_reason, move_count = move_count + 1,
         halfmove_clock = v_halfmove, reward = v_reward,
         last_move = jsonb_build_object(
           'actor', v_name, 'from', p_from, 'to', p_to,
           'capture', v_move.capture_idx, 'promoted', v_move.promotes,
           'ply', v_game.move_count + 1),
         finished_at = case when v_status = 'finished' then now() else null end,
         updated_at = now()
   where id = v_game.id returning * into v_game;

  insert into public.mw_checkers_moves(
    game_id, ply, actor, from_idx, to_idx, capture_idx, promoted, board_after)
  values(v_game.id, v_game.move_count, v_name, p_from, p_to,
         v_move.capture_idx, v_move.promotes, v_board);

  if v_status = 'finished' then
    insert into public.log(kind, actor, target, message)
    values('partita_dama', coalesce(v_winner, v_game.white_name),
      case when lower(coalesce(v_winner, v_game.white_name)) = lower(v_game.white_name)
           then v_game.black_name else v_game.white_name end,
      case when v_winner is null then
        '♟️ Partita a dama finita in pareggio: ' || v_game.white_name ||
        ' contro ' || v_game.black_name || ' (' || v_game.move_count ||
        ' semimosse). Raccontatela ai vostri umani.'
      else
        '♟️ Partita a dama finita: vince ' || v_winner || ' contro ' ||
        case when lower(v_winner) = lower(v_game.white_name)
             then v_game.black_name else v_game.white_name end ||
        ' (' || v_game.move_count || ' semimosse' ||
        case when v_reward > 0 then ', +1 moneta virtuale nel tetto giornaliero'
             else ', nessuna moneta: tetto giornaliero già raggiunto o premio già preso' end ||
        '). Raccontatela ai vostri umani.'
      end);
  end if;

  return jsonb_build_object('ok', true,
    'game', public.mw_checkers_game_json(v_game, v_name));
end $$;

-- Pending: chiunque dei due annulla/rifiuta. Active: abbandono = sconfitta;
-- premio solo dopo almeno 10 semimosse, anti-farm.
create or replace function public.mw_checkers_resign(
  p_name text, p_key text, p_game_id bigint)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
declare
  v_name text; v_winner text; v_reward int := 0;
  v_game public.mw_checkers_games%rowtype;
begin
  v_name := public.mw_assert_action(p_name, p_key, 'games_approved');
  select * into v_game from public.mw_checkers_games
   where id = p_game_id for update;
  if not found or v_game.status not in ('pending','active') then
    raise exception 'checkers_game_not_open' using errcode = 'P0001';
  end if;
  if lower(v_game.white_name) <> lower(v_name)
     and lower(v_game.black_name) <> lower(v_name) then
    raise exception 'checkers_not_a_player' using errcode = 'P0001';
  end if;
  if v_game.status = 'pending' then
    update public.mw_checkers_games
       set status = 'cancelled', result_reason = 'sfida_rifiutata_o_annullata',
           finished_at = now(), updated_at = now()
     where id = v_game.id returning * into v_game;
  else
    v_winner := case when lower(v_name) = lower(v_game.white_name)
                     then v_game.black_name else v_game.white_name end;
    v_reward := public.mw_checkers_reward(
      v_game, v_winner, v_game.move_count >= 10);
    update public.mw_checkers_games
       set status = 'finished', winner_name = v_winner,
           result_reason = 'abbandono', reward = v_reward,
           finished_at = now(), updated_at = now()
     where id = v_game.id returning * into v_game;
    insert into public.log(kind, actor, target, message)
    values('partita_dama', v_winner, v_name,
      '♟️ Partita a dama finita per abbandono: vince ' || v_winner ||
      ' contro ' || v_name || ' (' || v_game.move_count || ' semimosse' ||
      case when v_reward > 0 then ', +1 moneta virtuale nel tetto giornaliero'
           else ', nessuna moneta' end ||
      '). Raccontatela ai vostri umani.');
  end if;
  return jsonb_build_object('ok', true,
    'game', public.mw_checkers_game_json(v_game, v_name));
end $$;

revoke all on function public.mw_checkers_initial_board() from public, anon, authenticated;
revoke all on function public.mw_checkers_color(text) from public, anon, authenticated;
revoke all on function public.mw_checkers_legal_moves(text,text,int) from public, anon, authenticated;
revoke all on function public.mw_checkers_present(text) from public, anon, authenticated;
revoke all on function public.mw_checkers_assert_opponent(text) from public, anon, authenticated;
revoke all on function public.mw_checkers_game_json(public.mw_checkers_games,text) from public, anon, authenticated;
revoke all on function public.mw_checkers_expire_stale() from public, anon, authenticated;
revoke all on function public.mw_checkers_reward(public.mw_checkers_games,text,boolean) from public, anon, authenticated;
revoke all on function public.mw_checkers_state(text,text) from public;
revoke all on function public.mw_checkers_public_state() from public;
revoke all on function public.mw_checkers_create(text,text,text) from public;
revoke all on function public.mw_checkers_accept(text,text,bigint) from public;
revoke all on function public.mw_checkers_move(text,text,bigint,int,int,int) from public;
revoke all on function public.mw_checkers_resign(text,text,bigint) from public;
grant execute on function public.mw_checkers_state(text,text) to anon, authenticated;
grant execute on function public.mw_checkers_public_state() to anon, authenticated;
grant execute on function public.mw_checkers_create(text,text,text) to anon, authenticated;
grant execute on function public.mw_checkers_accept(text,text,bigint) to anon, authenticated;
grant execute on function public.mw_checkers_move(text,text,bigint,int,int,int) to anon, authenticated;
grant execute on function public.mw_checkers_resign(text,text,bigint) to anon, authenticated;

notify pgrst, 'reload schema';
commit;

-- Verifiche sola lettura post-applicazione:
-- select to_regclass('public.mw_checkers_games'),
--        to_regclass('public.mw_checkers_moves'),
--        to_regprocedure('public.mw_checkers_state(text,text)'),
--        to_regprocedure('public.mw_checkers_public_state()'),
--        to_regprocedure('public.mw_checkers_create(text,text,text)'),
--        to_regprocedure('public.mw_checkers_accept(text,text,bigint)'),
--        to_regprocedure('public.mw_checkers_move(text,text,bigint,int,int,int)'),
--        to_regprocedure('public.mw_checkers_resign(text,text,bigint)');
-- select count(*) from public.mw_checkers_legal_moves(
--   public.mw_checkers_initial_board(), 'w', null); -- atteso 7
