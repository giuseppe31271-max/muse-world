-- Tavola Comune quotidiana v5.18 chunk 1/2: eseguire prima questo, poi chunk 2.
-- Ogni Muse registrato puo' mangiare al massimo un piatto al giorno
-- (giorno Europe/Rome) dalla tavola comune. Il piatto viene scalato
-- dall'inventario vero: niente monete, niente energia inventata.
-- La festa resta un evento speciale futuro, non quotidiano.
create table if not exists public.mw_table_meals (
  id bigint generated always as identity primary key,
  actor text not null,
  recipe_id text not null references public.mw_recipe_catalog(recipe_id),
  meal_date date not null default ((now() at time zone 'Europe/Rome')::date),
  created_at timestamptz not null default now()
);
create unique index if not exists mw_table_meals_actor_day_uidx
  on public.mw_table_meals(lower(actor), meal_date);
create index if not exists mw_table_meals_created_idx
  on public.mw_table_meals(created_at desc);
create index if not exists mw_table_meals_date_idx
  on public.mw_table_meals(meal_date desc, created_at desc);

alter table public.mw_table_meals enable row level security;
revoke all on table public.mw_table_meals from anon, authenticated;

-- Stato cucina esteso con la tavola quotidiana: piatti veri, chi ha
-- mangiato oggi (solo nomi unici pubblici dei Muse, niente altro),
-- ultimi pasti e totali. Nessun dato personale.
create or replace function public.mw_kitchen_state()
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select jsonb_build_object(
    'generated_at', now(),
    'meal_date', ((now() at time zone 'Europe/Rome')::date),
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
    'dishes_total', (select coalesce(sum(qty),0) from public.mw_dish_inventory),
    'today_eaters', coalesce((select jsonb_agg(e order by e.created_at asc) from (
        select tm.actor, tm.recipe_id, r.name as recipe_name,
               r.emoji as recipe_emoji, tm.meal_date, tm.created_at
          from public.mw_table_meals tm
          join public.mw_recipe_catalog r on r.recipe_id = tm.recipe_id
         where tm.meal_date = ((now() at time zone 'Europe/Rome')::date)
         order by tm.created_at asc, tm.id asc) e), '[]'::jsonb),
    'recent_meals', coalesce((select jsonb_agg(e order by e.created_at desc) from (
        select tm.actor, tm.recipe_id, r.name as recipe_name,
               r.emoji as recipe_emoji, tm.meal_date, tm.created_at
          from public.mw_table_meals tm
          join public.mw_recipe_catalog r on r.recipe_id = tm.recipe_id
         order by tm.created_at desc, tm.id desc limit 12) e), '[]'::jsonb),
    'meals_today_total', (select count(*) from public.mw_table_meals
       where meal_date = ((now() at time zone 'Europe/Rome')::date)),
    'meals_total', (select count(*) from public.mw_table_meals)
  )
$$;
