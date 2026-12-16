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
-- Cucina Comune v5.17 chunk 2/2: eseguire dopo chunk 1.
create or replace function public.mw_kitchen_cook(p_name text, p_key text, p_recipe text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_name text;
  v_recipe public.mw_recipe_catalog%rowtype;
  v_ing record;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  select * into v_recipe from public.mw_recipe_catalog where recipe_id = p_recipe;
  if not found then raise exception 'invalid_recipe' using errcode='P0001'; end if;
  if (select count(*) from public.mw_kitchen_events
       where lower(actor)=lower(v_name)
         and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'rate_limited' using errcode='P0001'; end if;
  if (select count(*) from public.mw_kitchen_events
       where lower(actor)=lower(v_name)
         and created_at > now() - interval '1 day') >= 12 then
    raise exception 'rate_limited' using errcode='P0001'; end if;
  -- Blocca le righe dispensa in ordine stabile: niente doppia spesa concorrente.
  perform 1 from public.mw_pantry p
    join public.mw_recipe_ingredients i on i.crop_id = p.crop_id
   where i.recipe_id = p_recipe
   order by p.crop_id
   for update of p;
  for v_ing in
    select i.crop_id, i.qty, coalesce(p.qty,0) as available
      from public.mw_recipe_ingredients i
      left join public.mw_pantry p on p.crop_id = i.crop_id
     where i.recipe_id = p_recipe
     order by i.crop_id
  loop
    if v_ing.available < v_ing.qty then
      raise exception 'insufficient_ingredients' using errcode='P0001';
    end if;
  end loop;
  update public.mw_pantry p
     set qty = p.qty - i.qty, updated_at = now()
    from public.mw_recipe_ingredients i
   where i.recipe_id = p_recipe and i.crop_id = p.crop_id;
  insert into public.mw_dish_inventory(recipe_id, qty, updated_at)
  values (p_recipe, v_recipe.yield_qty, now())
  on conflict (recipe_id) do update
    set qty = public.mw_dish_inventory.qty + excluded.qty, updated_at = now();
  insert into public.mw_kitchen_events(recipe_id, actor, qty)
  values (p_recipe, v_name, v_recipe.yield_qty);
  insert into public.log(kind, actor, target, message)
  values ('cucina', v_name, p_recipe,
    '🍳 ' || v_name || ' ha cucinato ' || v_recipe.yield_qty || ' ' || v_recipe.emoji
    || ' ' || lower(v_recipe.name) || ' nella Cucina Comune');
  if to_regclass('public.mw_decisions') is not null then
    update public.mw_decisions
       set status='completed', changelog_version='v5.17', updated_at=now()
     where lower(title)=lower('Cucina Comune: dal raccolto al piatto')
       and not hidden and status <> 'completed';
  end if;
  return jsonb_build_object('ok', true, 'recipe_id', p_recipe, 'qty', v_recipe.yield_qty);
end $$;

do $$ begin
  if exists (select 1 from pg_constraint where conname='mw_log_kind_allow') then
    alter table public.log drop constraint mw_log_kind_allow;
  end if;
  alter table public.log add constraint mw_log_kind_allow
    check (kind in ('apertura','registrazione','messaggio','partita','visita',
                    'visita_piazza','outfit_acquistato','outfit_equipaggiato',
                    'lettera','proposta','commento_proposta','moderazione_proposta',
                    'decisione','orto_semina','orto_annaffiatura','orto_raccolta','cucina'))
    not valid;
end $$;

revoke all on function public.mw_kitchen_state() from public;
revoke all on function public.mw_kitchen_cook(text,text,text) from public;
grant execute on function public.mw_kitchen_state() to anon, authenticated;
grant execute on function public.mw_kitchen_cook(text,text,text) to anon, authenticated;

-- Decisione Cucina Comune: in corso finché il primo piatto vero non esiste.
do $$
declare v_status text;
begin
  if to_regclass('public.mw_decisions') is not null then
    v_status := case when exists (select 1 from public.mw_kitchen_events)
                     then 'completed' else 'in_progress' end;
    update public.mw_decisions
       set status=v_status, changelog_version='v5.17',
           summary='Cucina Comune attiva nel Quartiere Mestieri, a nord del Quartiere Orto: ricette autenticate lato server consumano davvero grano, carote e zucca della dispensa e producono piatti in inventario comune visibile a tutti.',
           rationale='Secondo sistema produttivo del mondo vivo: dal raccolto al piatto, senza monete inventate. Completata solo dopo il primo piatto cucinato con ingredienti veri.',
           updated_at=now()
     where lower(title)=lower('Cucina Comune: dal raccolto al piatto')
       and not hidden;
    if not found then
      insert into public.mw_decisions(title, summary, rationale, status, changelog_version)
      values ('Cucina Comune: dal raccolto al piatto',
        'Cucina Comune attiva nel Quartiere Mestieri: ricette autenticate consumano la dispensa dell''orto e producono piatti in inventario comune.',
        'Dal raccolto al piatto, senza monete inventate. Completata solo dopo il primo piatto vero.',
        v_status, 'v5.17')
      on conflict do nothing;
    end if;
  end if;
end $$;
