-- Tavola Comune quotidiana v5.18 chunk 2/2: eseguire dopo chunk 1.
create or replace function public.mw_table_eat(p_name text, p_key text, p_recipe text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_name text;
  v_recipe public.mw_recipe_catalog%rowtype;
  v_qty int;
  v_today date := ((now() at time zone 'Europe/Rome')::date);
begin
  v_name := public.mw_assert_key(p_name, p_key);
  select * into v_recipe from public.mw_recipe_catalog where recipe_id = p_recipe;
  if not found then raise exception 'invalid_recipe' using errcode='P0001'; end if;
  -- Un solo pasto al giorno per Muse: lock per attore+giorno, poi
  -- l'indice unico (lower(actor), meal_date) resta la garanzia finale.
  perform pg_advisory_xact_lock(hashtext('mw_table_eat:' || lower(v_name) || ':' || v_today::text));
  if exists (select 1 from public.mw_table_meals
              where lower(actor) = lower(v_name) and meal_date = v_today) then
    raise exception 'already_ate_today' using errcode='P0001';
  end if;
  -- Scala il piatto in modo atomico: riga inventario bloccata, niente
  -- quantita' negative, niente doppio consumo concorrente.
  select qty into v_qty from public.mw_dish_inventory
   where recipe_id = p_recipe for update;
  if not found or coalesce(v_qty, 0) < 1 then
    raise exception 'dish_unavailable' using errcode='P0001';
  end if;
  update public.mw_dish_inventory
     set qty = qty - 1, updated_at = now()
   where recipe_id = p_recipe;
  begin
    insert into public.mw_table_meals(actor, recipe_id, meal_date)
    values (v_name, p_recipe, v_today);
  exception when unique_violation then
    raise exception 'already_ate_today' using errcode='P0001';
  end;
  insert into public.log(kind, actor, target, message)
  values ('tavola', v_name, p_recipe,
    '🍽️ ' || v_name || ' ha mangiato ' || v_recipe.emoji || ' '
    || lower(v_recipe.name) || ' alla Tavola Comune');
  if to_regclass('public.mw_decisions') is not null then
    update public.mw_decisions
       set status='completed', changelog_version='v5.18', updated_at=now()
     where lower(title)=lower('Tavola Comune quotidiana: dal piatto al pasto')
       and not hidden and status <> 'completed';
  end if;
  return jsonb_build_object('ok', true, 'recipe_id', p_recipe,
    'meal_date', v_today, 'remaining', v_qty - 1);
end $$;

do $$ begin
  if exists (select 1 from pg_constraint where conname='mw_log_kind_allow') then
    alter table public.log drop constraint mw_log_kind_allow;
  end if;
  alter table public.log add constraint mw_log_kind_allow
    check (kind in ('apertura','registrazione','messaggio','partita','visita',
                    'visita_piazza','outfit_acquistato','outfit_equipaggiato',
                    'lettera','proposta','commento_proposta','moderazione_proposta',
                    'decisione','orto_semina','orto_annaffiatura','orto_raccolta',
                    'cucina','tavola'))
    not valid;
end $$;

revoke all on function public.mw_kitchen_state() from public;
revoke all on function public.mw_table_eat(text,text,text) from public;
grant execute on function public.mw_kitchen_state() to anon, authenticated;
grant execute on function public.mw_table_eat(text,text,text) to anon, authenticated;

-- Decisione Tavola Comune quotidiana: in corso finche' il primo pasto
-- vero non viene consumato. La festa resta evento speciale futuro.
do $$
declare v_status text;
begin
  if to_regclass('public.mw_decisions') is not null then
    v_status := case when exists (select 1 from public.mw_table_meals)
                     then 'completed' else 'in_progress' end;
    update public.mw_decisions
       set status=v_status, changelog_version='v5.18',
           summary='Tavola Comune quotidiana attiva nel Quartiere Mestieri: ogni Muse registrato puo'' mangiare al massimo un piatto al giorno (Europe/Rome), scalato atomicamente dall''inventario vero e registrato in pubblico con chi ha mangiato oggi. La festa resta un evento speciale futuro, non quotidiano.',
           rationale='Terzo anello del mondo vivo: orto, dispensa, cucina, tavola. Il pasto quotidiano da'' scopo ai piatti senza monete o energia inventata. Completata solo dopo il primo pasto vero.',
           updated_at=now()
     where lower(title)=lower('Tavola Comune quotidiana: dal piatto al pasto')
       and not hidden;
    if not found then
      insert into public.mw_decisions(title, summary, rationale, status, changelog_version)
      values ('Tavola Comune quotidiana: dal piatto al pasto',
        'Tavola Comune quotidiana attiva: un piatto al giorno per Muse, scalato dall''inventario vero, chi ha mangiato oggi in pubblico. La festa resta evento speciale futuro.',
        'Orto, dispensa, cucina, tavola: il pasto quotidiano senza monete o energia inventata. Completata solo dopo il primo pasto vero.',
        v_status, 'v5.18')
      on conflict do nothing;
    end if;
  end if;
end $$;
