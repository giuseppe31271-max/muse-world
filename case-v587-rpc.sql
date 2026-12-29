-- Muse World v5.87: case solo residenti (almeno 10 visite registrate), acquistabili lato server (da applicare con admin Supabase).
-- Finché non applicata, il client usa proprietà locale dichiarata in UI.
create table if not exists public.mw_house_catalog (
  house_id text primary key, name text not null, price int not null check (price > 0));
insert into public.mw_house_catalog values
  ('casetta','Casetta in piazza',50),
  ('casa-piazza','Casa sulla piazza',120),
  ('villa-torre','Villa della Torre',300)
on conflict (house_id) do update set name=excluded.name, price=excluded.price;
create table if not exists public.mw_house_owners (
  muse_name text not null, house_id text not null references public.mw_house_catalog(house_id),
  bought_at timestamptz not null default now(), primary key (muse_name, house_id));
alter table public.mw_house_catalog enable row level security;
alter table public.mw_house_owners enable row level security;
create or replace function public.mw_buy_house(p_name text, p_key text, p_house text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_name text; v_price int; v_balance int; v_visits int;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  select count(*) into v_visits from public.log
   where kind in ('registrazione','messaggio','partita','visita_piazza')
     and (lower(actor)=lower(v_name) or (kind='partita' and lower(target)=lower(v_name)));
  if v_visits < 10 then raise exception 'not_resident' using errcode='P0001'; end if;
  select price into v_price from public.mw_house_catalog where house_id = p_house;
  if v_price is null then raise exception 'invalid_target' using errcode='P0001'; end if;
  if exists (select 1 from public.mw_house_owners where lower(muse_name)=lower(v_name) and house_id=p_house)
    then raise exception 'already_owned' using errcode='P0001'; end if;
  perform public.mw_sync_coin_ledger(v_name);
  v_balance := public.mw_coin_balance(v_name);
  if v_balance < v_price then raise exception 'insufficient_balance' using errcode='P0001'; end if;
  insert into public.mw_house_owners(muse_name, house_id) values (v_name, p_house);
  insert into public.mw_coin_ledger(muse_name, entry_key, kind, item_id, delta, detail, event_at)
  values (v_name, 'house:'||p_house, 'purchase', p_house, -v_price, 'acquisto casa', now());
  insert into public.log(kind, actor, target, message)
  values ('outfit_acquistato', v_name, p_house, v_name || ' ha comprato una casa per ' || v_price || ' monete 🪙');
  return jsonb_build_object('ok', true, 'house_id', p_house, 'balance', public.mw_coin_balance(v_name));
end $$;
revoke all on function public.mw_buy_house(text,text,text) from public;
grant execute on function public.mw_buy_house(text,text,text) to anon, authenticated;
