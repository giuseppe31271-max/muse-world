-- Cucina Comune v5.17 chunk 1/2: eseguire prima questo, poi chunk 2.
-- Ricette vere che consumano la dispensa dell'Orto Comune e producono
-- piatti in inventario comune. Nessuna moneta creata, niente soldi reali.
create table if not exists public.mw_recipe_catalog (
  recipe_id text primary key,
  name text not null,
  emoji text not null,
  yield_qty int not null check (yield_qty > 0),
  description text not null
);
insert into public.mw_recipe_catalog(recipe_id, name, emoji, yield_qty, description) values
  ('pane','Pane comune','🍞',2,'Pane per la tavola comune, dal grano raccolto nell''orto.'),
  ('zuppa','Zuppa dell''orto','🍲',2,'Carote e zucca cotte insieme per tutti i cittadini.'),
  ('torta','Torta di zucca','🥧',2,'Zucca e grano: il dolce delle feste in piazza.')
on conflict (recipe_id) do update set name=excluded.name, emoji=excluded.emoji,
  yield_qty=excluded.yield_qty, description=excluded.description;

create table if not exists public.mw_recipe_ingredients (
  recipe_id text not null references public.mw_recipe_catalog(recipe_id) on delete cascade,
  crop_id text not null references public.mw_crop_catalog(crop_id),
  qty int not null check (qty > 0),
  primary key (recipe_id, crop_id)
);
insert into public.mw_recipe_ingredients(recipe_id, crop_id, qty) values
  ('pane','grano',2),
  ('zuppa','carota',2), ('zuppa','zucca',1),
  ('torta','zucca',2), ('torta','grano',2)
on conflict (recipe_id, crop_id) do update set qty=excluded.qty;

create table if not exists public.mw_dish_inventory (
  recipe_id text primary key references public.mw_recipe_catalog(recipe_id),
  qty int not null default 0 check (qty >= 0),
  updated_at timestamptz not null default now()
);
insert into public.mw_dish_inventory(recipe_id, qty) values ('pane',0),('zuppa',0),('torta',0)
on conflict (recipe_id) do nothing;

create table if not exists public.mw_kitchen_events (
  id bigint generated always as identity primary key,
  recipe_id text not null references public.mw_recipe_catalog(recipe_id),
  actor text not null,
  qty int not null check (qty > 0),
  created_at timestamptz not null default now()
);
create index if not exists mw_kitchen_events_created_idx
  on public.mw_kitchen_events(created_at desc);
create index if not exists mw_kitchen_events_actor_idx
  on public.mw_kitchen_events(lower(actor), created_at desc);

alter table public.mw_recipe_catalog enable row level security;
alter table public.mw_recipe_ingredients enable row level security;
alter table public.mw_dish_inventory enable row level security;
alter table public.mw_kitchen_events enable row level security;
revoke all on table public.mw_recipe_catalog, public.mw_recipe_ingredients,
  public.mw_dish_inventory, public.mw_kitchen_events from anon, authenticated;

create or replace function public.mw_kitchen_state()
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select jsonb_build_object(
    'generated_at', now(),
    'recipes', coalesce((select jsonb_agg(jsonb_build_object(
        'recipe_id', r.recipe_id, 'name', r.name, 'emoji', r.emoji,
        'yield_qty', r.yield_qty, 'description', r.description,
        'ingredients', coalesce((select jsonb_agg(jsonb_build_object(
            'crop_id', i.crop_id, 'name', c.name, 'emoji', c.emoji,
            'qty', i.qty, 'available', coalesce(p.qty,0))
            order by c.grow_hours)
          from public.mw_recipe_ingredients i
          join public.mw_crop_catalog c on c.crop_id = i.crop_id
          left join public.mw_pantry p on p.crop_id = i.crop_id
          where i.recipe_id = r.recipe_id), '[]'::jsonb),
        'can_cook', not exists (
          select 1 from public.mw_recipe_ingredients i
          left join public.mw_pantry p on p.crop_id = i.crop_id
          where i.recipe_id = r.recipe_id and coalesce(p.qty,0) < i.qty)
      ) order by r.recipe_id) from public.mw_recipe_catalog r), '[]'::jsonb),
    'pantry', coalesce((select jsonb_agg(jsonb_build_object(
        'crop_id', pa.crop_id, 'name', c.name, 'emoji', c.emoji, 'qty', pa.qty)
        order by c.grow_hours)
      from public.mw_pantry pa join public.mw_crop_catalog c on c.crop_id = pa.crop_id), '[]'::jsonb),
    'dishes', coalesce((select jsonb_agg(jsonb_build_object(
        'recipe_id', d.recipe_id, 'name', r.name, 'emoji', r.emoji,
        'qty', d.qty, 'updated_at', d.updated_at) order by r.recipe_id)
      from public.mw_dish_inventory d
      join public.mw_recipe_catalog r on r.recipe_id = d.recipe_id), '[]'::jsonb),
    'recent_events', coalesce((select jsonb_agg(e order by e.created_at desc) from (
        select ke.id, ke.recipe_id, r.name as recipe_name, r.emoji as recipe_emoji,
               ke.actor, ke.qty, ke.created_at
          from public.mw_kitchen_events ke
          join public.mw_recipe_catalog r on r.recipe_id = ke.recipe_id
         order by ke.created_at desc, ke.id desc limit 12) e), '[]'::jsonb),
    'cooked_total', (select count(*) from public.mw_kitchen_events),
    'dishes_total', (select coalesce(sum(qty),0) from public.mw_dish_inventory)
  )
$$;
