-- Bosco Comune v5.20 chunk 1/4: eseguire prima questo, poi chunk 2, 3 e 4.
-- Alberi veri con ricrescita a tempi reali e legna in inventario comune.
-- Nessuna moneta creata dalla raccolta: la legna e' materiale vero.
create table if not exists public.mw_tree_catalog (
  species_id text primary key,
  name text not null,
  emoji text not null,
  regrow_hours int not null check (regrow_hours > 0),
  yield_qty int not null check (yield_qty > 0)
);
insert into public.mw_tree_catalog(species_id, name, emoji, regrow_hours, yield_qty) values
  ('pino','Pino','🌲',24,2),
  ('quercia','Quercia','🌳',36,3),
  ('betulla','Betulla','🌿',48,4)
on conflict (species_id) do update set name=excluded.name, emoji=excluded.emoji,
  regrow_hours=excluded.regrow_hours, yield_qty=excluded.yield_qty;

create table if not exists public.mw_forest_trees (
  tree_id int primary key check (tree_id between 1 and 12),
  species_id text not null references public.mw_tree_catalog(species_id),
  last_harvested_at timestamptz,
  last_harvested_by text,
  harvest_count int not null default 0 check (harvest_count >= 0)
);
insert into public.mw_forest_trees(tree_id, species_id) values
  (1,'pino'),(2,'quercia'),(3,'betulla'),(4,'pino'),
  (5,'quercia'),(6,'betulla'),(7,'pino'),(8,'quercia'),
  (9,'betulla'),(10,'pino'),(11,'quercia'),(12,'betulla')
on conflict (tree_id) do nothing;

create table if not exists public.mw_wood_inventory (
  id int primary key check (id = 1),
  qty int not null default 0 check (qty >= 0),
  updated_at timestamptz not null default now()
);
insert into public.mw_wood_inventory(id, qty) values (1,0)
on conflict (id) do nothing;

create table if not exists public.mw_forest_events (
  id bigint generated always as identity primary key,
  tree_id int not null check (tree_id between 1 and 12),
  species_id text not null references public.mw_tree_catalog(species_id),
  actor text not null,
  qty int not null check (qty > 0),
  created_at timestamptz not null default now()
);
create index if not exists mw_forest_events_created_idx
  on public.mw_forest_events(created_at desc);
create index if not exists mw_forest_events_actor_idx
  on public.mw_forest_events(lower(actor), created_at desc);

alter table public.mw_tree_catalog enable row level security;
alter table public.mw_forest_trees enable row level security;
alter table public.mw_wood_inventory enable row level security;
alter table public.mw_forest_events enable row level security;
revoke all on table public.mw_tree_catalog, public.mw_forest_trees,
  public.mw_wood_inventory, public.mw_forest_events from anon, authenticated;

create or replace function public.mw_forest_state()
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select jsonb_build_object(
    'generated_at', now(),
    'species', coalesce((select jsonb_agg(jsonb_build_object(
        'species_id', c.species_id, 'name', c.name, 'emoji', c.emoji,
        'regrow_hours', c.regrow_hours, 'yield_qty', c.yield_qty)
        order by c.regrow_hours)
      from public.mw_tree_catalog c), '[]'::jsonb),
    'trees', coalesce((select jsonb_agg(jsonb_build_object(
        'tree_id', t.tree_id, 'species_id', t.species_id,
        'species_name', c.name, 'species_emoji', c.emoji,
        'regrow_hours', c.regrow_hours, 'yield_qty', c.yield_qty,
        'last_harvested_at', t.last_harvested_at,
        'last_harvested_by', t.last_harvested_by,
        'harvest_count', t.harvest_count,
        'ready_at', case when t.last_harvested_at is null then null
          else t.last_harvested_at + make_interval(hours => c.regrow_hours) end,
        'ready', t.last_harvested_at is null
          or now() >= t.last_harvested_at + make_interval(hours => c.regrow_hours)
      ) order by t.tree_id)
      from public.mw_forest_trees t
      join public.mw_tree_catalog c on c.species_id = t.species_id), '[]'::jsonb),
    'wood_qty', coalesce((select qty from public.mw_wood_inventory where id=1),0),
    'wood_updated_at', (select updated_at from public.mw_wood_inventory where id=1),
    'recent_events', coalesce((select jsonb_agg(e order by e.created_at desc) from (
        select fe.id, fe.tree_id, fe.species_id, c.name as species_name,
               c.emoji as species_emoji, fe.actor, fe.qty, fe.created_at
          from public.mw_forest_events fe
          join public.mw_tree_catalog c on c.species_id = fe.species_id
         order by fe.created_at desc, fe.id desc limit 12) e), '[]'::jsonb),
    'harvests_total', (select count(*) from public.mw_forest_events),
    'ready_total', (select count(*) from public.mw_forest_trees t
      join public.mw_tree_catalog c on c.species_id=t.species_id
      where t.last_harvested_at is null
         or now() >= t.last_harvested_at + make_interval(hours => c.regrow_hours))
  )
$$;
