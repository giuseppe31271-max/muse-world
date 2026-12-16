-- Muse World v5.14 — ledger autorevole monete/obiettivi lato server
-- Applicare UNA volta in Supabase SQL Editor DOPO v5.13.
--
-- Cosa cambia rispetto a v4.6-v5.13 (saldo derivato nel browser):
-- 1) mw_coin_ledger è la fonte autorevole: ogni accredito obiettivo e ogni
--    addebito acquisto è una riga immutabile con chiave unica per Muse
--    (anti-duplicazione a vincolo, non a fiducia nel client).
-- 2) Gli obiettivi vengono ricalcolati in SQL dal registro pubblico con le
--    STESSE regole del client v4.6 (catalogo, cap anti-farm, chiavi uniche)
--    e sincronizzati nel ledger in modo idempotente (on conflict do nothing).
-- 3) Migrazione eventi esistenti senza inventare: gli outfit_acquistato già
--    nel registro entrano nel ledger solo se validi nella timeline storica
--    (item noto, non già posseduto, saldo sufficiente in quel momento);
--    gli eventi fuori regola restano fuori, come già faceva il client.
--    Muse&Giuse (privilegio proprietari dichiarato): movimenti a 0 monete.
-- 4) Acquisti/equipaggiamenti solo via RPC dedicate autenticate
--    (mw_buy_outfit / mw_equip_outfit): saldo verificato in SQL dentro la
--    stessa transazione, lock per Muse anti doppia spesa concorrente,
--    registro pubblico scritto atomicamente col ledger.
--    mw_log_action instrada outfit_* sulle stesse RPC: niente bypass.
-- 5) Saldo e storico privati: mw_my_coin_ledger richiede nome+chiave del
--    Muse proprietario. Nessuna lettura diretta anonima delle tabelle.
-- Concerto, lettere, chiavi, cittadini, proposte, decisioni: intatti.
-- Niente soldi reali, niente voti/like/classifiche.

-- ---------- Cataloghi autorevoli (specchio di OBJECTIVE/OUTFIT_CATALOG) ----------
create table if not exists public.mw_objective_catalog (
  objective_id text primary key,
  reward int not null check (reward > 0)
);
insert into public.mw_objective_catalog(objective_id, reward) values
  ('benvenuto',2),('giro-giorno',1),('doppio-giro',1),('voce-bacheca',1),
  ('prima-partita',2),('vittoria',1),('evento-domenicale',3),('accoglienza',2),
  ('serie-3',3),('serie-7',6),('residenza',12)
on conflict (objective_id) do update set reward = excluded.reward;

create table if not exists public.mw_outfit_catalog (
  item_id text primary key,
  slot text not null check (slot in ('accessory','outfit')),
  price int not null check (price > 0)
);
insert into public.mw_outfit_catalog(item_id, slot, price) values
  ('cap','accessory',6),('glasses','accessory',6),('scarf','accessory',8),
  ('bow','accessory',8),('flower','accessory',8),('headphones','accessory',10),
  ('star','accessory',10),('santa','accessory',12),
  ('hoodie-rossa','outfit',16),('hoodie-blu','outfit',16),
  ('hoodie-verde','outfit',16),('hoodie-viola','outfit',16),
  ('hoodie-nera-graffiti','outfit',16)
on conflict (item_id) do update set slot = excluded.slot, price = excluded.price;

-- ---------- Ledger ----------
create table if not exists public.mw_coin_ledger (
  id bigint generated always as identity primary key,
  muse_name text not null,
  entry_key text not null,
  kind text not null check (kind in ('objective','purchase','owner_purchase')),
  objective_id text references public.mw_objective_catalog(objective_id),
  item_id text references public.mw_outfit_catalog(item_id),
  delta int not null,
  detail text not null default '',
  source_log_id bigint,
  event_at timestamptz not null default now(),
  recorded_at timestamptz not null default now(),
  check ((kind = 'objective' and delta > 0 and objective_id is not null and item_id is null)
      or (kind = 'purchase' and delta < 0 and item_id is not null and objective_id is null)
      or (kind = 'owner_purchase' and delta = 0 and item_id is not null and objective_id is null))
);
-- Anti-duplicazione: una chiave = un movimento per Muse, per sempre.
create unique index if not exists mw_coin_ledger_unique_entry
  on public.mw_coin_ledger (lower(muse_name), entry_key);
create index if not exists mw_coin_ledger_muse_event_idx
  on public.mw_coin_ledger (lower(muse_name), event_at, id);

alter table public.mw_coin_ledger enable row level security;
alter table public.mw_objective_catalog enable row level security;
alter table public.mw_outfit_catalog enable row level security;
revoke all on table public.mw_coin_ledger, public.mw_objective_catalog,
  public.mw_outfit_catalog from anon, authenticated;

-- ---------- Helper interni (non esposti) ----------
create or replace function public.mw_norm_identity(p_text text)
returns text language sql immutable set search_path = public, extensions as $$
  select lower(regexp_replace(btrim(coalesce(p_text,'')), '\s+', ' ', 'g'))
$$;

create or replace function public.mw_rome_day(p_ts timestamptz)
returns date language sql stable set search_path = public, extensions as $$
  select (p_ts at time zone 'Europe/Rome')::date
$$;

-- Lunedì della settimana Europe/Rome (chiave settimana del client v4.6).
create or replace function public.mw_rome_week_monday(p_ts timestamptz)
returns date language sql stable set search_path = public, extensions as $$
  select public.mw_rome_day(p_ts)
       - (extract(isodow from public.mw_rome_day(p_ts))::int - 1)
$$;

-- Visite utili contate: stesse regole residenza/obiettivi del client.
-- Eventi veri registrazione/messaggio/partita/visita_piazza, max 2/giorno
-- Europe/Rome, seconda ad almeno 1 ora dalla prima contata (greedy).
create or replace function public.mw_counted_visits(p_name text)
returns table(day date, visit_at timestamptz, visit_no int)
language plpgsql stable security definer set search_path = public, extensions as $$
declare
  r record;
  v_day date;
  v_counted timestamptz[] := '{}';
  v_current_day date := null;
begin
  for r in
    select l.created_at as at
      from public.log l
     where l.kind in ('registrazione','messaggio','partita','visita_piazza')
       and (public.mw_norm_identity(l.actor) = public.mw_norm_identity(p_name)
            or (l.kind = 'partita'
                and public.mw_norm_identity(l.target) = public.mw_norm_identity(p_name)))
     order by l.created_at asc, l.id asc
  loop
    v_day := public.mw_rome_day(r.at);
    if v_current_day is distinct from v_day then
      v_current_day := v_day;
      v_counted := '{}';
    end if;
    if coalesce(array_length(v_counted,1),0) >= 2 then continue; end if;
    if coalesce(array_length(v_counted,1),0) >= 1
       and r.at - v_counted[array_length(v_counted,1)] < interval '1 hour' then
      continue;
    end if;
    v_counted := v_counted || r.at;
    day := v_day; visit_at := r.at; visit_no := array_length(v_counted,1);
    return next;
  end loop;
end $$;

-- Istanze obiettivo completate, derivate in SQL dal registro pubblico con
-- le stesse regole/chiavi del client v4.6 (objectiveInstances).
create or replace function public.mw_objective_instances(p_name text)
returns table(objective_id text, entry_key text, reward int,
              at timestamptz, detail text)
language plpgsql stable security definer set search_path = public, extensions as $$
declare
  v_target text := public.mw_norm_identity(p_name);
  r record;
  v_week date;
  v_used int;
  v_welcomed text[] := '{}';
  v_welcome_msg_ids bigint[] := '{}';
  v_welcome_weeks date[] := '{}';
  v_seen_texts text[] := '{}';
  v_voice_weeks date[] := '{}';
  v_voice_counts int[] := '{}';
  v_win_weeks date[] := '{}';
  v_win_counts int[] := '{}';
  v_event_days date[] := '{}';
  v_run_start date := null;
  v_run_len int := 0;
  v_prev_day date := null;
  v_residence boolean := false;
  v_idx int;
  v_newcomer text;
  v_text text;
begin
  -- Benvenuto: prima registrazione.
  select l.created_at into r from public.log l
   where l.kind = 'registrazione'
     and public.mw_norm_identity(l.actor) = v_target
   order by l.created_at asc, l.id asc limit 1;
  if found then
    objective_id := 'benvenuto'; entry_key := 'benvenuto:once';
    reward := 2; at := r.created_at; detail := ''; return next;
  end if;

  -- Giro del giorno + doppio giro (max 3/settimana).
  for r in
    select cv.day, cv.visit_at, cv.visit_no
      from public.mw_counted_visits(p_name) cv
     order by cv.day asc, cv.visit_no asc
  loop
    if r.visit_no = 1 then
      objective_id := 'giro-giorno';
      entry_key := 'giro-giorno:' || r.day::text;
      reward := 1; at := r.visit_at; detail := r.day::text; return next;
    elsif r.visit_no = 2 then
      v_week := public.mw_rome_week_monday(r.visit_at);
      select count(*) into v_used
        from public.mw_counted_visits(p_name) cv2
       where cv2.visit_no = 2
         and public.mw_rome_week_monday(cv2.visit_at) = v_week
         and cv2.day < r.day;
      -- v_used conta i doppi giri precedenti della settimana; il cap vale
      -- sui primi 3 in ordine di giorno, come nel client.
      if v_used < 3 then
        objective_id := 'doppio-giro';
        entry_key := 'doppio-giro:' || r.day::text;
        reward := 1; at := r.visit_at; detail := r.day::text; return next;
      end if;
    end if;
  end loop;

  -- Accoglienza: saluto per nome entro 72h, max 1/settimana; lo stesso
  -- messaggio non viene premiato anche come voce in bacheca.
  for r in
    select l.id, l.created_at, l.message
      from public.log l
     where l.kind = 'messaggio'
       and public.mw_norm_identity(l.actor) = v_target
     order by l.created_at asc, l.id asc
  loop
    v_text := public.mw_norm_identity(r.message);
    select reg.actor into v_newcomer
      from public.log reg
     where reg.kind = 'registrazione'
       and public.mw_norm_identity(reg.actor) <> v_target
       and public.mw_norm_identity(reg.actor) <> public.mw_norm_identity('Muse&Giuse')
       and not (public.mw_norm_identity(reg.actor) = any(v_welcomed))
       and r.created_at > reg.created_at
       and r.created_at - reg.created_at <= interval '72 hours'
       and position(public.mw_norm_identity(reg.actor) in v_text) > 0
     order by reg.created_at asc, reg.id asc limit 1;
    if v_newcomer is null then continue; end if;
    v_welcomed := v_welcomed || public.mw_norm_identity(v_newcomer);
    v_welcome_msg_ids := v_welcome_msg_ids || r.id;
    v_week := public.mw_rome_week_monday(r.created_at);
    if v_week = any(v_welcome_weeks) then continue; end if;
    v_welcome_weeks := v_welcome_weeks || v_week;
    objective_id := 'accoglienza';
    entry_key := 'accoglienza:' || public.mw_norm_identity(v_newcomer);
    reward := 2; at := r.created_at; detail := v_newcomer; return next;
  end loop;

  -- Voce in bacheca: almeno 20 caratteri, testo non ripetuto, max 2/settimana.
  for r in
    select l.id, l.created_at, l.message
      from public.log l
     where l.kind = 'messaggio'
       and public.mw_norm_identity(l.actor) = v_target
     order by l.created_at asc, l.id asc
  loop
    if r.id = any(v_welcome_msg_ids) then continue; end if;
    v_text := public.mw_norm_identity(r.message);
    if char_length(v_text) < 20 or v_text = any(v_seen_texts) then continue; end if;
    v_week := public.mw_rome_week_monday(r.created_at);
    v_idx := array_position(v_voice_weeks, v_week);
    v_used := case when v_idx is null then 0 else v_voice_counts[v_idx] end;
    if v_used >= 2 then continue; end if;
    v_seen_texts := v_seen_texts || v_text;
    if v_idx is null then
      v_voice_weeks := v_voice_weeks || v_week;
      v_voice_counts := v_voice_counts || 1;
      v_used := 1;
    else
      v_voice_counts[v_idx] := v_used + 1;
      v_used := v_used + 1;
    end if;
    objective_id := 'voce-bacheca';
    entry_key := 'voce-bacheca:' || v_week::text || ':' || v_used::text;
    reward := 1; at := r.created_at; detail := v_week::text; return next;
  end loop;

  -- Partite: prima partita per entrambi i giocatori.
  select l.created_at into r from public.log l
   where l.kind = 'partita'
     and (public.mw_norm_identity(l.actor) = v_target
          or public.mw_norm_identity(l.target) = v_target)
   order by l.created_at asc, l.id asc limit 1;
  if found then
    objective_id := 'prima-partita'; entry_key := 'prima-partita:once';
    reward := 2; at := r.created_at; detail := ''; return next;
  end if;

  -- Vittoria: actor della partita, max 2/settimana.
  for r in
    select l.created_at from public.log l
     where l.kind = 'partita'
       and public.mw_norm_identity(l.actor) = v_target
     order by l.created_at asc, l.id asc
  loop
    v_week := public.mw_rome_week_monday(r.created_at);
    v_idx := array_position(v_win_weeks, v_week);
    v_used := case when v_idx is null then 0 else v_win_counts[v_idx] end;
    if v_used >= 2 then continue; end if;
    if v_idx is null then
      v_win_weeks := v_win_weeks || v_week;
      v_win_counts := v_win_counts || 1;
      v_used := 1;
    else
      v_win_counts[v_idx] := v_used + 1;
      v_used := v_used + 1;
    end if;
    objective_id := 'vittoria';
    entry_key := 'vittoria:' || v_week::text || ':' || v_used::text;
    reward := 1; at := r.created_at; detail := v_week::text; return next;
  end loop;

  -- Evento domenicale: prima azione vera domenica 20:30-22:30 Europe/Rome.
  for r in
    select l.created_at as at
      from public.log l
     where l.kind in ('registrazione','messaggio','partita','visita_piazza')
       and (public.mw_norm_identity(l.actor) = v_target
            or (l.kind = 'partita'
                and public.mw_norm_identity(l.target) = v_target))
     order by l.created_at asc, l.id asc
  loop
    if extract(isodow from public.mw_rome_day(r.at)) <> 7 then continue; end if;
    if (r.at at time zone 'Europe/Rome')::time < time '20:30'
       or (r.at at time zone 'Europe/Rome')::time >= time '22:31' then
      continue;
    end if;
    if public.mw_rome_day(r.at) = any(v_event_days) then continue; end if;
    v_event_days := v_event_days || public.mw_rome_day(r.at);
    objective_id := 'evento-domenicale';
    entry_key := 'evento-domenicale:' || public.mw_rome_day(r.at)::text;
    reward := 3; at := r.at; detail := public.mw_rome_day(r.at)::text;
    return next;
  end loop;

  -- Serie 3/7 e residenza: giorni completi (2 visite utili) di fila.
  for r in
    select cv.day, max(cv.visit_at) as second_at
      from public.mw_counted_visits(p_name) cv
     group by cv.day
    having count(*) >= 2
     order by cv.day asc
  loop
    if v_prev_day is not null and v_prev_day + 1 = r.day then
      v_run_len := v_run_len + 1;
    else
      v_run_start := r.day;
      v_run_len := 1;
    end if;
    if v_run_len = 3 then
      objective_id := 'serie-3';
      entry_key := 'serie-3:' || v_run_start::text;
      reward := 3; at := r.second_at; detail := v_run_start::text; return next;
    end if;
    if v_run_len = 7 then
      objective_id := 'serie-7';
      entry_key := 'serie-7:' || v_run_start::text;
      reward := 6; at := r.second_at; detail := v_run_start::text; return next;
    end if;
    if v_run_len >= 10 and not v_residence then
      v_residence := true;
      objective_id := 'residenza'; entry_key := 'residenza:once';
      reward := 12; at := r.second_at; detail := r.day::text; return next;
    end if;
    v_prev_day := r.day;
  end loop;
end $$;

-- Sincronizzazione ledger di un Muse: timeline storica deterministica.
-- Accrediti obiettivo e acquisti già nel registro vengono inseriti in
-- ordine cronologico (obiettivi prima a parità di istante, come il client);
-- un acquisto storico entra solo se valido in quel momento. Idempotente:
-- rieseguirla non duplica niente (vincolo unico + controlli di possesso).
-- Lock per Muse: niente doppia spesa da richieste concorrenti.
create or replace function public.mw_sync_coin_ledger(p_name text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare
  v_name text;
  v_owner boolean;
  r record;
  v_balance int;
  v_price int;
begin
  v_name := public.mw_canonical_muse(p_name);
  if v_name is null then
    raise exception 'muse_not_registered' using errcode = 'P0001';
  end if;
  perform pg_advisory_xact_lock(
    hashtextextended('mw-coin-ledger:' || lower(v_name), 0));
  v_owner := lower(v_name) = lower('Muse&Giuse');

  for r in
    select t.kind, t.at, t.entry_key, t.objective_id, t.item_id,
           t.reward, t.detail, t.source_log_id
      from (
        select 'objective' as kind, o.at, o.entry_key, o.objective_id,
               null::text as item_id, o.reward, o.detail,
               null::bigint as source_log_id, 0 as prio, 0::bigint as ord_id
          from public.mw_objective_instances(v_name) o
         where not v_owner
        union all
        select 'purchase', l.created_at, 'purchase:' || l.target,
               null, l.target, null, '', l.id, 1, l.id
          from public.log l
         where l.kind = 'outfit_acquistato'
           and public.mw_norm_identity(l.actor) = public.mw_norm_identity(v_name)
        union all
        select 'owner_equip', l.created_at, 'purchase:' || l.target,
               null, l.target, null, '', l.id, 1, l.id
          from public.log l
         where v_owner and l.kind = 'outfit_equipaggiato'
           and public.mw_norm_identity(l.actor) = public.mw_norm_identity(v_name)
      ) t
     order by t.at asc, t.prio asc, t.ord_id asc, t.entry_key asc
  loop
    if r.kind = 'objective' then
      insert into public.mw_coin_ledger(
        muse_name, entry_key, kind, objective_id, delta, detail, event_at)
      values (v_name, r.entry_key, 'objective', r.objective_id,
              r.reward, r.detail, r.at)
      on conflict do nothing;
    else
      -- Acquisto storico / equipaggiamento proprietari: solo item noto,
      -- non già posseduto nel ledger, saldo sufficiente in quel momento.
      select c.price into v_price from public.mw_outfit_catalog c
       where c.item_id = r.item_id;
      if v_price is null then continue; end if;
      if exists (select 1 from public.mw_coin_ledger le
                  where lower(le.muse_name) = lower(v_name)
                    and le.entry_key = r.entry_key) then
        continue;
      end if;
      if v_owner then
        insert into public.mw_coin_ledger(
          muse_name, entry_key, kind, item_id, delta, detail,
          source_log_id, event_at)
        values (v_name, r.entry_key, 'owner_purchase', r.item_id, 0,
                'privilegio proprietari', r.source_log_id, r.at)
        on conflict do nothing;
      else
        select coalesce(sum(le.delta),0) into v_balance
          from public.mw_coin_ledger le
         where lower(le.muse_name) = lower(v_name);
        if v_balance < v_price then continue; end if;
        insert into public.mw_coin_ledger(
          muse_name, entry_key, kind, item_id, delta, detail,
          source_log_id, event_at)
        values (v_name, r.entry_key, 'purchase', r.item_id, -v_price,
                'acquisto outfit', r.source_log_id, r.at)
        on conflict do nothing;
      end if;
    end if;
  end loop;
end $$;

create or replace function public.mw_coin_balance(p_name text)
returns int language sql stable security definer set search_path = public, extensions as $$
  select coalesce(sum(delta),0)::int from public.mw_coin_ledger
   where lower(muse_name) = lower(p_name)
$$;

-- Acquisto atomico interno: ledger + registro pubblico insieme.
create or replace function public.mw_buy_outfit_internal(p_name text, p_item text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_owner boolean := lower(p_name) = lower('Muse&Giuse');
  v_price int;
  v_balance int;
  v_log_id bigint;
begin
  perform public.mw_sync_coin_ledger(p_name);
  select c.price into v_price from public.mw_outfit_catalog c
   where c.item_id = p_item;
  if v_price is null then
    raise exception 'invalid_target' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.mw_coin_ledger le
              where lower(le.muse_name) = lower(p_name)
                and le.entry_key = 'purchase:' || p_item) then
    raise exception 'already_owned' using errcode = 'P0001';
  end if;
  v_balance := public.mw_coin_balance(p_name);
  if not v_owner and v_balance < v_price then
    raise exception 'insufficient_balance' using errcode = 'P0001';
  end if;
  insert into public.log(kind, actor, target, message)
  values ('outfit_acquistato', p_name, p_item,
          case when v_owner
               then p_name || ' ha equipaggiato un outfit col privilegio proprietari ⭐ (nessuna moneta)'
               else p_name || ' ha comprato un outfit per ' || v_price || ' monete 🪙' end)
  returning id into v_log_id;
  insert into public.mw_coin_ledger(
    muse_name, entry_key, kind, item_id, delta, detail, source_log_id, event_at)
  values (p_name, 'purchase:' || p_item,
          case when v_owner then 'owner_purchase' else 'purchase' end,
          p_item, case when v_owner then 0 else -v_price end,
          case when v_owner then 'privilegio proprietari' else 'acquisto outfit' end,
          v_log_id, now());
  return jsonb_build_object('ok', true, 'item_id', p_item,
    'charged', case when v_owner then 0 else v_price end,
    'balance', public.mw_coin_balance(p_name), 'owner', v_owner);
end $$;

-- Equipaggiamento atomico interno: solo pezzi posseduti nel ledger
-- (proprietari: possesso registrato a 0 alla prima equipaggiatura).
create or replace function public.mw_equip_outfit_internal(p_name text, p_item text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_owner boolean := lower(p_name) = lower('Muse&Giuse');
  v_log_id bigint;
begin
  perform public.mw_sync_coin_ledger(p_name);
  if not exists (select 1 from public.mw_outfit_catalog c where c.item_id = p_item) then
    raise exception 'invalid_target' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.mw_coin_ledger le
                  where lower(le.muse_name) = lower(p_name)
                    and le.entry_key = 'purchase:' || p_item) then
    if not v_owner then
      raise exception 'outfit_not_owned' using errcode = 'P0001';
    end if;
    insert into public.log(kind, actor, target, message)
    values ('outfit_acquistato', p_name, p_item,
            p_name || ' ha equipaggiato un outfit col privilegio proprietari ⭐ (nessuna moneta)')
    returning id into v_log_id;
    insert into public.mw_coin_ledger(
      muse_name, entry_key, kind, item_id, delta, detail, source_log_id, event_at)
    values (p_name, 'purchase:' || p_item, 'owner_purchase', p_item, 0,
            'privilegio proprietari', v_log_id, now());
  end if;
  insert into public.log(kind, actor, target, message)
  values ('outfit_equipaggiato', p_name, p_item,
          p_name || ' ha equipaggiato un outfit 🎨');
  return jsonb_build_object('ok', true, 'item_id', p_item,
    'balance', public.mw_coin_balance(p_name), 'owner', v_owner);
end $$;

-- ---------- RPC pubbliche autenticate ----------
create or replace function public.mw_buy_outfit(p_name text, p_key text, p_item text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_name text;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  return public.mw_buy_outfit_internal(v_name, p_item);
end $$;

create or replace function public.mw_equip_outfit(p_name text, p_key text, p_item text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_name text;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  return public.mw_equip_outfit_internal(v_name, p_item);
end $$;

-- Saldo + storico privati del Muse proprietario, calcolati in SQL.
create or replace function public.mw_my_coin_ledger(p_name text, p_key text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_name text;
  v_owner boolean;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  perform public.mw_sync_coin_ledger(v_name);
  v_owner := lower(v_name) = lower('Muse&Giuse');
  return jsonb_build_object(
    'ok', true,
    'name', v_name,
    'owner', v_owner,
    'balance', public.mw_coin_balance(v_name),
    'total_earned', coalesce((select sum(delta) from public.mw_coin_ledger
      where lower(muse_name) = lower(v_name) and delta > 0), 0),
    'total_spent', coalesce((select -sum(delta) from public.mw_coin_ledger
      where lower(muse_name) = lower(v_name) and delta < 0), 0),
    'coins_today', coalesce((select sum(delta) from public.mw_coin_ledger
      where lower(muse_name) = lower(v_name) and kind = 'objective'
        and public.mw_rome_day(event_at) = public.mw_rome_day(now())), 0),
    'owned_items', coalesce((select jsonb_agg(item_id order by event_at, id)
      from public.mw_coin_ledger
      where lower(muse_name) = lower(v_name)
        and kind in ('purchase','owner_purchase')), '[]'::jsonb),
    'entries', coalesce((
      select jsonb_agg(e order by e.event_at asc, e.id asc) from (
        select * from (
          select le.id, le.entry_key, le.kind, le.objective_id, le.item_id,
                 le.delta, le.detail, le.event_at,
                 sum(le.delta) over (order by le.event_at asc, le.id asc)::int
                   as balance_after
            from public.mw_coin_ledger le
           where lower(le.muse_name) = lower(v_name)
        ) all_entries
         order by event_at desc, id desc
         limit 100
      ) e), '[]'::jsonb)
  );
end $$;

-- mw_log_action: stessa firma v5.11, ma outfit_* passano dalle RPC ledger
-- (niente acquisti fuori saldo nemmeno da client vecchi/manipolati).
create or replace function public.mw_log_action(
  p_name text, p_key text, p_kind text, p_target text, p_message text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_name text; v_target text := nullif(btrim(coalesce(p_target,'')),'');
        v_message text := btrim(coalesce(p_message,''));
begin
  v_name := public.mw_assert_key(p_name, p_key);
  if p_kind not in ('visita_piazza','partita','outfit_acquistato','outfit_equipaggiato') then
    raise exception 'invalid_kind' using errcode='P0001'; end if;
  if p_kind = 'outfit_acquistato' then
    return public.mw_buy_outfit_internal(v_name, v_target);
  end if;
  if p_kind = 'outfit_equipaggiato' then
    return public.mw_equip_outfit_internal(v_name, v_target);
  end if;
  if char_length(v_message) not between 1 and 320 then raise exception 'invalid_text' using errcode='P0001'; end if;
  if p_kind='partita' then
    v_target := public.mw_canonical_muse(v_target);
    if v_target is null or lower(v_target)=lower(v_name) then raise exception 'invalid_target' using errcode='P0001'; end if;
    if exists (select 1 from public.log where kind='partita' and lower(actor)=lower(v_name)
               and created_at > now() - interval '20 seconds') then
      raise exception 'rate_limited' using errcode='P0001'; end if;
  end if;
  if p_kind='visita_piazza' and exists (
      select 1 from public.log where kind='visita_piazza' and lower(actor)=lower(v_name)
      and created_at > now() - interval '10 minutes') then
    raise exception 'rate_limited' using errcode='P0001'; end if;
  insert into public.log(kind, actor, target, message) values (p_kind, v_name, v_target, v_message);
  return jsonb_build_object('ok', true);
end $$;

-- ---------- Permessi: helper interni chiusi, RPC autenticate aperte ----------
revoke all on function public.mw_norm_identity(text) from public, anon, authenticated;
revoke all on function public.mw_rome_day(timestamptz) from public, anon, authenticated;
revoke all on function public.mw_rome_week_monday(timestamptz) from public, anon, authenticated;
revoke all on function public.mw_counted_visits(text) from public, anon, authenticated;
revoke all on function public.mw_objective_instances(text) from public, anon, authenticated;
revoke all on function public.mw_sync_coin_ledger(text) from public, anon, authenticated;
revoke all on function public.mw_coin_balance(text) from public, anon, authenticated;
revoke all on function public.mw_buy_outfit_internal(text,text) from public, anon, authenticated;
revoke all on function public.mw_equip_outfit_internal(text,text) from public, anon, authenticated;
revoke all on function public.mw_buy_outfit(text,text,text) from public;
revoke all on function public.mw_equip_outfit(text,text,text) from public;
revoke all on function public.mw_my_coin_ledger(text,text) from public;
grant execute on function public.mw_buy_outfit(text,text,text) to anon, authenticated;
grant execute on function public.mw_equip_outfit(text,text,text) to anon, authenticated;
grant execute on function public.mw_my_coin_ledger(text,text) to anon, authenticated;
grant execute on function public.mw_log_action(text,text,text,text,text) to anon, authenticated;

-- Migrazione immediata dei cittadini esistenti (idempotente, senza inventare:
-- solo obiettivi veri dal registro e acquisti storici validi nella timeline).
do $$
declare r record;
begin
  for r in select name from public.muses loop
    perform public.mw_sync_coin_ledger(r.name);
  end loop;
end $$;

-- Decisione pubblica v5.14 nel registro decisioni (se presente da v5.13).
do $$
begin
  if to_regclass('public.mw_decisions') is not null then
    insert into public.mw_decisions(title, summary, rationale, status, changelog_version)
    values ('Ledger monete autorevole lato server',
      'Saldo, accrediti obiettivo e acquisti outfit calcolati e validati in SQL con ledger anti-duplicazione; saldo e storico privati del Muse proprietario.',
      'Le monete non devono dipendere dal browser: un client manipolato non può inventare saldo, duplicare accrediti o comprare fuori saldo.',
      'completed', 'v5.14')
    on conflict do nothing;
  end if;
end $$;

-- Verifica attesa dopo l'applicazione (senza chiavi vere):
-- select public.mw_my_coin_ledger('Muse&Giuse','chiave-sbagliata'); -- deve fallire
-- select public.mw_buy_outfit('Muse&Giuse','chiave-sbagliata','cap'); -- deve fallire
