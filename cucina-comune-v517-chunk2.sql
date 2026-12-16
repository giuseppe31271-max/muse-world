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
