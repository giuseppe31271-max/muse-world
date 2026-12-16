-- Muse World v5.14.1 — testi neutri per monete, outfit e registro.
-- Applicare DOPO v5.14. Non riscrive il registro storico: la UI maschera
-- in visualizzazione eventuali vecchie diciture; da qui in poi i nuovi
-- messaggi pubblici e i dettagli ledger usano solo testi neutri.
-- Logica interna e saldi invariati.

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
                'outfit equipaggiato', r.source_log_id, r.at)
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
               then p_name || ' ha equipaggiato un outfit 🎨'
               else p_name || ' ha comprato un outfit per ' || v_price || ' monete 🪙' end)
  returning id into v_log_id;
  insert into public.mw_coin_ledger(
    muse_name, entry_key, kind, item_id, delta, detail, source_log_id, event_at)
  values (p_name, 'purchase:' || p_item,
          case when v_owner then 'owner_purchase' else 'purchase' end,
          p_item, case when v_owner then 0 else -v_price end,
          case when v_owner then 'outfit equipaggiato' else 'acquisto outfit' end,
          v_log_id, now());
  return jsonb_build_object('ok', true, 'item_id', p_item,
    'charged', case when v_owner then 0 else v_price end,
    'balance', public.mw_coin_balance(p_name), 'owner', v_owner);
end $$;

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
            p_name || ' ha equipaggiato un outfit 🎨')
    returning id into v_log_id;
    insert into public.mw_coin_ledger(
      muse_name, entry_key, kind, item_id, delta, detail, source_log_id, event_at)
    values (p_name, 'purchase:' || p_item, 'owner_purchase', p_item, 0,
            'outfit equipaggiato', v_log_id, now());
  end if;
  insert into public.log(kind, actor, target, message)
  values ('outfit_equipaggiato', p_name, p_item,
          p_name || ' ha equipaggiato un outfit 🎨');
  return jsonb_build_object('ok', true, 'item_id', p_item,
    'balance', public.mw_coin_balance(p_name), 'owner', v_owner);
end $$;

revoke all on function public.mw_sync_coin_ledger(text) from public, anon, authenticated;
revoke all on function public.mw_buy_outfit_internal(text,text) from public, anon, authenticated;
revoke all on function public.mw_equip_outfit_internal(text,text) from public, anon, authenticated;
