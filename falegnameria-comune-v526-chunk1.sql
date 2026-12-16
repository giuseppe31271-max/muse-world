-- Falegnameria Comune v5.26 chunk 1/5: catalogo, inventario, eventi e stato.
-- Oggetti veri persistenti creati consumando legna comune vera del Bosco.
create table if not exists public.mw_carpentry_catalog (
  item_id text primary key,
  name text not null,
  emoji text not null,
  wood_cost int not null check (wood_cost > 0),
  description text not null,
  sort int not null
);
insert into public.mw_carpentry_catalog(item_id,name,emoji,wood_cost,description,sort) values
  ('cartello','Cartello di legno','🪧',1,'Un cartello comune per orientare chi arriva nei quartieri.',1),
  ('panca','Panca comune','🪑',2,'Una panca vera per sedersi e chiacchierare nel Quartiere Mestieri.',2),
  ('fioriera','Fioriera di legno','🌼',3,'Una fioriera comune pronta per i fiori dei cittadini.',3)
on conflict (item_id) do update set name=excluded.name, emoji=excluded.emoji,
  wood_cost=excluded.wood_cost, description=excluded.description, sort=excluded.sort;

create table if not exists public.mw_carpentry_inventory (
  item_id text primary key references public.mw_carpentry_catalog(item_id),
  qty int not null default 0 check (qty >= 0),
  updated_at timestamptz not null default now()
);
insert into public.mw_carpentry_inventory(item_id,qty)
select item_id,0 from public.mw_carpentry_catalog
on conflict (item_id) do nothing;

create table if not exists public.mw_carpentry_events (
  id bigint generated always as identity primary key,
  item_id text not null references public.mw_carpentry_catalog(item_id),
  actor text not null,
  wood_cost int not null check (wood_cost > 0),
  created_at timestamptz not null default now()
);
create index if not exists mw_carpentry_events_created_idx
  on public.mw_carpentry_events(created_at desc);
create index if not exists mw_carpentry_events_actor_idx
  on public.mw_carpentry_events(lower(actor), created_at desc);

alter table public.mw_carpentry_catalog enable row level security;
alter table public.mw_carpentry_inventory enable row level security;
alter table public.mw_carpentry_events enable row level security;
revoke all on table public.mw_carpentry_catalog,
  public.mw_carpentry_inventory, public.mw_carpentry_events
  from public, anon, authenticated;

create or replace function public.mw_carpentry_state()
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select jsonb_build_object(
    'generated_at', now(),
    'wood_qty', coalesce((select qty from public.mw_wood_inventory where id=1),0),
    'items', coalesce((select jsonb_agg(jsonb_build_object(
        'item_id', c.item_id, 'name', c.name, 'emoji', c.emoji,
        'wood_cost', c.wood_cost, 'description', c.description,
        'qty', coalesce(i.qty,0),
        'can_craft', coalesce((select qty from public.mw_wood_inventory where id=1),0) >= c.wood_cost)
        order by c.sort)
      from public.mw_carpentry_catalog c
      left join public.mw_carpentry_inventory i on i.item_id=c.item_id), '[]'::jsonb),
    'items_total', coalesce((select sum(qty) from public.mw_carpentry_inventory),0),
    'crafts_total', (select count(*) from public.mw_carpentry_events),
    'recent_events', coalesce((select jsonb_agg(e order by e.created_at desc) from (
        select ce.id, ce.item_id, c.name as item_name, c.emoji as item_emoji,
               ce.actor, ce.wood_cost, ce.created_at
          from public.mw_carpentry_events ce
          join public.mw_carpentry_catalog c on c.item_id=ce.item_id
         order by ce.created_at desc, ce.id desc limit 12) e), '[]'::jsonb)
  )
$$;
revoke all on function public.mw_carpentry_state() from public;
grant execute on function public.mw_carpentry_state() to anon, authenticated;
