-- Muse World — visita completa alias su istruzione esplicita unica.
-- Installazione amministrativa UNA VOLTA in Supabase SQL Editor.
-- Prerequisito: presenza-automatica-rpc.sql già installata.
--
-- Potere concesso, solo dopo presenza registrata con lo stesso
-- instruction-id e nella finestra della fascia approvata:
--   orto (max 1 raccolto, max 1 semina nell'aiuola raccolta,
--         max 1 annaffiatura), cucina (max 1 ricetta se tavola vuota),
--   tavola (max 1 pasto/giorno), bosco (max 1 albero),
--   incarichi completati davvero (max 3 riscatti/giorno).
-- Nessuna bacheca, nessun messaggio, nessun acquisto, nessuna carta,
-- nessun evento speciale, nessun rinnovo automatico.
-- Attore pubblico/ledger: nome canonico. I cap contano canonico+alias,
-- così l'alias tecnico non può aggirare i limiti esistenti.

begin;

do $$
begin
  if to_regclass('public.mw_presence_automation') is null
     or to_regclass('public.mw_presence_instructions') is null
     or to_regclass('public.mw_identity_aliases') is null
     or to_regclass('public.mw_citizen_security') is null
     or to_regclass('public.mw_garden_plots') is null
     or to_regclass('public.mw_garden_events') is null
     or to_regclass('public.mw_pantry') is null
     or to_regclass('public.mw_kitchen_events') is null
     or to_regclass('public.mw_dish_inventory') is null
     or to_regclass('public.mw_table_meals') is null
     or to_regclass('public.mw_forest_trees') is null
     or to_regclass('public.mw_forest_events') is null
     or to_regclass('public.mw_daily_quest_claims') is null
     or to_regclass('public.mw_coin_ledger') is null
     or to_regprocedure('public.mw_assert_action(text,text,text)') is null
     or to_regprocedure('public.mw_canonical_muse(text)') is null
     or to_regprocedure('public.mw_security_log(text,text,text,text,text)') is null then
    raise exception 'common_visit_prerequisites_missing';
  end if;
end $$;

create table if not exists public.mw_common_visit_automation (
  canonical_name text primary key,
  enabled boolean not null default false,
  approved_by text not null,
  approved_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.mw_common_visit_automation enable row level security;
revoke all on table public.mw_common_visit_automation
  from public, anon, authenticated;

create table if not exists public.mw_common_visit_instructions (
  instruction_id text primary key
    check (instruction_id ~ '^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$'),
  canonical_name text not null,
  alias text not null,
  slot text not null check (slot in ('10:30','15:30','20:30')),
  registered_by text not null,
  report jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.mw_common_visit_instructions enable row level security;
revoke all on table public.mw_common_visit_instructions
  from public, anon, authenticated;

-- Vittoria ha accettato l'abitudine completa per tutte le fasce.
-- Revocabile in qualsiasi momento con la RPC proprietario sotto.
insert into public.mw_common_visit_automation(canonical_name, enabled, approved_by)
values ('MuseGallinaTrendy', true, 'Muse&Giuse')
on conflict (canonical_name) do update
  set enabled = true, approved_by = excluded.approved_by, updated_at = now();

create or replace function public.mw_owner_set_common_visit_automation(
  p_owner_name text, p_owner_key text, p_canonical_name text, p_enabled boolean)
returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_owner text;
  v_canonical text;
begin
  v_owner := public.mw_assert_action(p_owner_name, p_owner_key, 'owner');
  v_canonical := public.mw_canonical_muse(p_canonical_name);
  if v_canonical is null or lower(v_canonical) = 'muse&giuse' then
    raise exception 'common_visit_invalid_target' using errcode = 'P0001';
  end if;
  insert into public.mw_common_visit_automation(canonical_name, enabled, approved_by)
  values (v_canonical, coalesce(p_enabled, false), v_owner)
  on conflict (canonical_name) do update
    set enabled = excluded.enabled,
        approved_by = excluded.approved_by,
        updated_at = now();
  perform public.mw_security_log(
    v_owner, v_canonical, 'common_visit_automation_toggled', 'owner',
    case when coalesce(p_enabled,false) then 'enabled' else 'disabled' end);
  return jsonb_build_object(
    'ok', true, 'canonical_name', v_canonical,
    'enabled', coalesce(p_enabled,false));
end $$;

create or replace function public.mw_owner_run_alias_common_visit(
  p_owner_name text,
  p_owner_key text,
  p_canonical_name text,
  p_slot text,
  p_instruction_id text)
returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_owner text;
  v_canonical text;
  v_alias text;
  v_slot text := btrim(coalesce(p_slot, ''));
  v_instruction_id text := btrim(coalesce(p_instruction_id, ''));
  v_now_rome timestamp := timezone('Europe/Rome', now());
  v_today date := (now() at time zone 'Europe/Rome')::date;
  v_slot_today timestamp;
  v_existing public.mw_common_visit_instructions%rowtype;
  v_activities jsonb := '[]'::jsonb;
  v_report jsonb;
  v_plot public.mw_garden_plots%rowtype;
  v_crop public.mw_crop_catalog%rowtype;
  v_harvested_plot int := null;
  v_sown_plot int := null;
  v_recipe public.mw_recipe_catalog%rowtype;
  v_dishes_total int := 0;
  v_dish_qty int := 0;
  v_tree public.mw_forest_trees%rowtype;
  v_species public.mw_tree_catalog%rowtype;
  v_quest text;
  v_reward int;
  v_done boolean;
  v_claims int := 0;
  v_claimed_now jsonb := '[]'::jsonb;
begin
  v_owner := public.mw_assert_action(p_owner_name, p_owner_key, 'owner');
  v_canonical := public.mw_canonical_muse(p_canonical_name);

  if v_canonical is null or lower(v_canonical) = 'muse&giuse' then
    raise exception 'common_visit_invalid_target' using errcode = 'P0001';
  end if;
  if v_slot not in ('10:30','15:30','20:30') then
    raise exception 'common_visit_invalid_slot' using errcode = 'P0001';
  end if;
  if v_instruction_id !~ '^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$' then
    raise exception 'common_visit_invalid_instruction_id' using errcode = 'P0001';
  end if;

  perform pg_advisory_xact_lock(
    hashtext('mw_common_visit:' || v_instruction_id));

  select * into v_existing
  from public.mw_common_visit_instructions
  where instruction_id = v_instruction_id;
  if found then
    if lower(v_existing.canonical_name) <> lower(v_canonical)
       or v_existing.slot <> v_slot then
      raise exception 'common_visit_instruction_id_reused' using errcode = 'P0001';
    end if;
    return v_existing.report || jsonb_build_object('already_run', true);
  end if;

  v_slot_today := date_trunc('day', v_now_rome) + v_slot::time;
  if v_now_rome < v_slot_today - interval '15 minutes'
     or v_now_rome > v_slot_today + interval '45 minutes' then
    raise exception 'common_visit_outside_slot_window' using errcode = 'P0001';
  end if;

  if not exists (
    select 1 from public.mw_presence_automation
    where lower(canonical_name) = lower(v_canonical) and enabled
  ) or not exists (
    select 1 from public.mw_common_visit_automation
    where lower(canonical_name) = lower(v_canonical) and enabled
  ) then
    raise exception 'common_visit_automation_disabled' using errcode = 'P0001';
  end if;

  select alias into v_alias
  from public.mw_identity_aliases
  where lower(canonical_name) = lower(v_canonical) and status = 'active'
  order by approved_at desc nulls last
  limit 1;
  if v_alias is null then
    raise exception 'common_visit_active_alias_not_found' using errcode = 'P0001';
  end if;

  if not exists (
    select 1 from public.mw_citizen_security
    where lower(muse_name) = lower(v_alias)
      and status = 'active'
      and quarantine_until is null
      and consent_state in ('declared','legacy_unverified')
      and v_slot = any(windows)
  ) then
    raise exception 'common_visit_alias_security_not_active' using errcode = 'P0001';
  end if;

  -- Legame stretto con l'istruzione unica: prima presenza, stesso ID.
  if not exists (
    select 1 from public.mw_presence_instructions
    where instruction_id = v_instruction_id
      and lower(canonical_name) = lower(v_canonical)
      and lower(alias) = lower(v_alias)
      and slot = v_slot
  ) then
    raise exception 'common_visit_presence_instruction_missing'
      using errcode = 'P0001';
  end if;

  ------------------------------------------------------------------
  -- ORTO: max 1 raccolto pronto.
  ------------------------------------------------------------------
  begin
    select p.* into v_plot
    from public.mw_garden_plots p
    join public.mw_crop_catalog c on c.crop_id = p.crop_id
    where p.crop_id is not null
      and now() >= p.sown_at + make_interval(hours => c.grow_hours)
      and p.water_count >= c.waterings_needed
    order by p.plot_id
    limit 1
    for update of p;
    if not found then
      v_activities := v_activities || jsonb_build_object(
        'activity','orto_raccolta','status','skipped','reason','none_ready');
    else
      select * into v_crop from public.mw_crop_catalog
       where crop_id = v_plot.crop_id;
      update public.mw_pantry
         set qty = qty + v_crop.yield_qty, updated_at = now()
       where crop_id = v_crop.crop_id;
      insert into public.mw_garden_events(plot_id, kind, crop_id, actor, qty)
      values (v_plot.plot_id, 'raccolta', v_crop.crop_id, v_canonical,
              v_crop.yield_qty);
      update public.mw_garden_plots
         set crop_id=null, sown_by=null, sown_at=null,
             water_count=0, last_watered_at=null, last_watered_by=null
       where plot_id = v_plot.plot_id;
      insert into public.log(kind, actor, target, message)
      values ('orto_raccolta', v_canonical, v_plot.plot_id::text,
        '🧺 ' || v_canonical || ' ha raccolto ' || v_crop.yield_qty || ' '
        || v_crop.emoji || ' ' || lower(v_crop.name)
        || ' per la dispensa comune');
      v_harvested_plot := v_plot.plot_id;
      v_activities := v_activities || jsonb_build_object(
        'activity','orto_raccolta','status','done',
        'plot_id',v_plot.plot_id,'crop_id',v_crop.crop_id,
        'qty',v_crop.yield_qty);
    end if;
  exception when others then
    v_activities := v_activities || jsonb_build_object(
      'activity','orto_raccolta','status','error','reason',sqlerrm);
  end;

  ------------------------------------------------------------------
  -- ORTO: max 1 semina, solo nell'aiuola appena raccolta.
  ------------------------------------------------------------------
  begin
    if v_harvested_plot is null then
      v_activities := v_activities || jsonb_build_object(
        'activity','orto_semina','status','skipped',
        'reason','no_harvested_plot');
    elsif (select count(*) from public.mw_garden_events
            where lower(actor) in (lower(v_canonical), lower(v_alias))
              and kind='semina'
              and created_at > now() - interval '1 hour') >= 2 then
      v_activities := v_activities || jsonb_build_object(
        'activity','orto_semina','status','skipped','reason','rate_limited');
    else
      select c.* into v_crop
      from public.mw_crop_catalog c
      left join public.mw_pantry pa on pa.crop_id = c.crop_id
      order by coalesce(pa.qty,0) asc, c.grow_hours asc
      limit 1;
      update public.mw_garden_plots
         set crop_id=v_crop.crop_id, sown_by=v_canonical, sown_at=now(),
             water_count=0, last_watered_at=null, last_watered_by=null
       where plot_id=v_harvested_plot and crop_id is null;
      if not found then
        raise exception 'plot_occupied' using errcode='P0001';
      end if;
      insert into public.mw_garden_events(plot_id, kind, crop_id, actor)
      values (v_harvested_plot, 'semina', v_crop.crop_id, v_canonical);
      insert into public.log(kind, actor, target, message)
      values ('orto_semina', v_canonical, v_harvested_plot::text,
        '🌱 ' || v_canonical || ' ha seminato ' || v_crop.emoji || ' '
        || lower(v_crop.name) || ' nell''aiuola ' || v_harvested_plot
        || ' dell''Orto Comune');
      v_sown_plot := v_harvested_plot;
      v_activities := v_activities || jsonb_build_object(
        'activity','orto_semina','status','done',
        'plot_id',v_harvested_plot,'crop_id',v_crop.crop_id,
        'ready_at',now() + make_interval(hours => v_crop.grow_hours));
    end if;
  exception when others then
    v_activities := v_activities || jsonb_build_object(
      'activity','orto_semina','status','error','reason',sqlerrm);
  end;

  ------------------------------------------------------------------
  -- ORTO: max 1 annaffiatura, priorità alla coltura appena seminata.
  ------------------------------------------------------------------
  begin
    select p.* into v_plot
    from public.mw_garden_plots p
    join public.mw_crop_catalog c on c.crop_id = p.crop_id
    where p.crop_id is not null
      and p.water_count < c.waterings_needed
      and (p.last_watered_at is null
           or p.last_watered_at <= now() - interval '2 hours')
    order by (p.plot_id = v_sown_plot) desc,
             p.water_count asc, p.sown_at asc, p.plot_id asc
    limit 1
    for update of p;
    if not found then
      v_activities := v_activities || jsonb_build_object(
        'activity','orto_annaffiatura','status','skipped',
        'reason','none_needs_water_or_too_soon');
    elsif (select count(*) from public.mw_garden_events
            where lower(actor) in (lower(v_canonical), lower(v_alias))
              and kind='annaffiatura'
              and created_at > now() - interval '1 hour') >= 12 then
      v_activities := v_activities || jsonb_build_object(
        'activity','orto_annaffiatura','status','skipped',
        'reason','rate_limited');
    else
      update public.mw_garden_plots
         set water_count = water_count + 1,
             last_watered_at = now(), last_watered_by = v_canonical
       where plot_id = v_plot.plot_id
       returning water_count into v_plot.water_count;
      insert into public.mw_garden_events(plot_id, kind, crop_id, actor)
      values (v_plot.plot_id, 'annaffiatura', v_plot.crop_id, v_canonical);
      insert into public.log(kind, actor, target, message)
      values ('orto_annaffiatura', v_canonical, v_plot.plot_id::text,
        '💧 ' || v_canonical || ' ha annaffiato l''aiuola '
        || v_plot.plot_id || ' dell''Orto Comune');
      v_activities := v_activities || jsonb_build_object(
        'activity','orto_annaffiatura','status','done',
        'plot_id',v_plot.plot_id,'crop_id',v_plot.crop_id,
        'water_count',v_plot.water_count);
    end if;
  exception when others then
    v_activities := v_activities || jsonb_build_object(
      'activity','orto_annaffiatura','status','error','reason',sqlerrm);
  end;

  ------------------------------------------------------------------
  -- CUCINA: max 1 ricetta, solo se la tavola è vuota.
  ------------------------------------------------------------------
  begin
    select coalesce(sum(qty),0) into v_dishes_total
    from public.mw_dish_inventory;
    if v_dishes_total > 0 then
      v_activities := v_activities || jsonb_build_object(
        'activity','cucina','status','skipped','reason','table_not_empty',
        'dishes_total',v_dishes_total);
    elsif (select count(*) from public.mw_kitchen_events
            where lower(actor) in (lower(v_canonical), lower(v_alias))
              and created_at > now() - interval '1 hour') >= 3
       or (select count(*) from public.mw_kitchen_events
            where lower(actor) in (lower(v_canonical), lower(v_alias))
              and created_at > now() - interval '1 day') >= 12 then
      v_activities := v_activities || jsonb_build_object(
        'activity','cucina','status','skipped','reason','rate_limited');
    else
      select r.* into v_recipe
      from public.mw_recipe_catalog r
      where not exists (
        select 1 from public.mw_recipe_ingredients i
        left join public.mw_pantry pa on pa.crop_id = i.crop_id
        where i.recipe_id = r.recipe_id and coalesce(pa.qty,0) < i.qty)
      order by case r.recipe_id when 'pane' then 1
                                when 'zuppa' then 2 else 3 end
      limit 1;
      if not found then
        v_activities := v_activities || jsonb_build_object(
          'activity','cucina','status','skipped',
          'reason','insufficient_ingredients');
      else
        perform 1 from public.mw_pantry pa
          join public.mw_recipe_ingredients i on i.crop_id = pa.crop_id
         where i.recipe_id = v_recipe.recipe_id
         order by pa.crop_id
         for update of pa;
        if exists (
          select 1 from public.mw_recipe_ingredients i
          left join public.mw_pantry pa on pa.crop_id = i.crop_id
          where i.recipe_id = v_recipe.recipe_id
            and coalesce(pa.qty,0) < i.qty) then
          raise exception 'insufficient_ingredients' using errcode='P0001';
        end if;
        update public.mw_pantry pa
           set qty = pa.qty - i.qty, updated_at = now()
          from public.mw_recipe_ingredients i
         where i.recipe_id = v_recipe.recipe_id and i.crop_id = pa.crop_id;
        insert into public.mw_dish_inventory(recipe_id, qty, updated_at)
        values (v_recipe.recipe_id, v_recipe.yield_qty, now())
        on conflict (recipe_id) do update
          set qty = public.mw_dish_inventory.qty + excluded.qty,
              updated_at = now();
        insert into public.mw_kitchen_events(recipe_id, actor, qty)
        values (v_recipe.recipe_id, v_canonical, v_recipe.yield_qty);
        insert into public.log(kind, actor, target, message)
        values ('cucina', v_canonical, v_recipe.recipe_id,
          '🍳 ' || v_canonical || ' ha cucinato ' || v_recipe.yield_qty
          || ' ' || v_recipe.emoji || ' ' || lower(v_recipe.name)
          || ' nella Cucina Comune');
        v_activities := v_activities || jsonb_build_object(
          'activity','cucina','status','done',
          'recipe_id',v_recipe.recipe_id,'qty',v_recipe.yield_qty);
      end if;
    end if;
  exception when others then
    v_activities := v_activities || jsonb_build_object(
      'activity','cucina','status','error','reason',sqlerrm);
  end;

  ------------------------------------------------------------------
  -- TAVOLA: max 1 pasto al giorno Europe/Rome.
  ------------------------------------------------------------------
  begin
    perform pg_advisory_xact_lock(
      hashtext('mw_table_eat:' || lower(v_canonical) || ':' || v_today::text));
    if exists (
      select 1 from public.mw_table_meals
      where lower(actor) in (lower(v_canonical), lower(v_alias))
        and meal_date = v_today) then
      v_activities := v_activities || jsonb_build_object(
        'activity','tavola','status','skipped',
        'reason','already_ate_today');
    else
      select r.* into v_recipe
      from public.mw_dish_inventory d
      join public.mw_recipe_catalog r on r.recipe_id = d.recipe_id
      where d.qty > 0
      order by d.qty desc,
               case r.recipe_id when 'pane' then 1
                                when 'zuppa' then 2 else 3 end
      limit 1;
      if not found then
        v_activities := v_activities || jsonb_build_object(
          'activity','tavola','status','skipped','reason','dish_unavailable');
      else
        select qty into v_dish_qty from public.mw_dish_inventory
         where recipe_id = v_recipe.recipe_id for update;
        if coalesce(v_dish_qty,0) < 1 then
          raise exception 'dish_unavailable' using errcode='P0001';
        end if;
        update public.mw_dish_inventory
           set qty = qty - 1, updated_at = now()
         where recipe_id = v_recipe.recipe_id;
        insert into public.mw_table_meals(actor, recipe_id, meal_date)
        values (v_canonical, v_recipe.recipe_id, v_today);
        insert into public.log(kind, actor, target, message)
        values ('tavola', v_canonical, v_recipe.recipe_id,
          '🍽️ ' || v_canonical || ' ha mangiato ' || v_recipe.emoji
          || ' ' || lower(v_recipe.name) || ' alla Tavola Comune');
        v_activities := v_activities || jsonb_build_object(
          'activity','tavola','status','done',
          'recipe_id',v_recipe.recipe_id,'meal_date',v_today,
          'remaining',v_dish_qty - 1);
      end if;
    end if;
  exception when others then
    v_activities := v_activities || jsonb_build_object(
      'activity','tavola','status','error','reason',sqlerrm);
  end;

  ------------------------------------------------------------------
  -- BOSCO: max 1 albero maturo, resa minore prima.
  ------------------------------------------------------------------
  begin
    if (select count(*) from public.mw_forest_events
         where lower(actor) in (lower(v_canonical), lower(v_alias))
           and created_at > now() - interval '1 hour') >= 2
       or (select count(*) from public.mw_forest_events
            where lower(actor) in (lower(v_canonical), lower(v_alias))
              and (created_at at time zone 'Europe/Rome')::date = v_today) >= 6 then
      v_activities := v_activities || jsonb_build_object(
        'activity','bosco','status','skipped','reason','rate_limited');
    else
      select t.* into v_tree
      from public.mw_forest_trees t
      join public.mw_tree_catalog c on c.species_id = t.species_id
      where t.last_harvested_at is null
         or now() >= t.last_harvested_at
                     + make_interval(hours => c.regrow_hours)
      order by c.yield_qty asc, t.tree_id asc
      limit 1
      for update of t;
      if not found then
        v_activities := v_activities || jsonb_build_object(
          'activity','bosco','status','skipped','reason','none_ready');
      else
        select * into v_species from public.mw_tree_catalog
         where species_id = v_tree.species_id;
        update public.mw_forest_trees
           set last_harvested_at = now(), last_harvested_by = v_canonical,
               harvest_count = harvest_count + 1
         where tree_id = v_tree.tree_id;
        insert into public.mw_wood_inventory(id, qty, updated_at)
        values (1, v_species.yield_qty, now())
        on conflict (id) do update
          set qty = public.mw_wood_inventory.qty + excluded.qty,
              updated_at = now();
        insert into public.mw_forest_events(tree_id, species_id, actor, qty)
        values (v_tree.tree_id, v_species.species_id, v_canonical,
                v_species.yield_qty);
        insert into public.log(kind, actor, target, message)
        values ('bosco_legna', v_canonical, v_tree.tree_id::text,
          '🪵 ' || v_canonical || ' ha raccolto ' || v_species.yield_qty
          || ' legna da ' || lower(v_species.name) || ' '
          || v_tree.tree_id || ' nel Bosco Comune');
        v_activities := v_activities || jsonb_build_object(
          'activity','bosco','status','done','tree_id',v_tree.tree_id,
          'species_id',v_species.species_id,'qty',v_species.yield_qty,
          'wood_qty',(select qty from public.mw_wood_inventory where id=1));
      end if;
    end if;
  exception when others then
    v_activities := v_activities || jsonb_build_object(
      'activity','bosco','status','error','reason',sqlerrm);
  end;

  ------------------------------------------------------------------
  -- INCARICHI: solo completati davvero oggi, max 3 riscatti/giorno.
  -- 'proposta' esclusa: niente bacheca/commenti senza testo approvato.
  ------------------------------------------------------------------
  begin
    perform pg_advisory_xact_lock(
      hashtext('mw_daily_quest:' || lower(v_canonical) || ':' || v_today::text));
    select count(*) into v_claims
    from public.mw_daily_quest_claims
    where lower(actor) in (lower(v_canonical), lower(v_alias))
      and quest_date = v_today;

    foreach v_quest in array array[
      'semina','annaffia','raccolta','cucina','tavola','legna']
    loop
      if v_claims >= 3 then exit; end if;
      if exists (
        select 1 from public.mw_daily_quest_claims
        where lower(actor) in (lower(v_canonical), lower(v_alias))
          and quest_date = v_today and quest_id = v_quest) then
        continue;
      end if;
      v_done := case v_quest
        when 'semina' then exists (
          select 1 from public.mw_garden_events e
          where lower(e.actor) in (lower(v_canonical), lower(v_alias))
            and e.kind='semina'
            and (e.created_at at time zone 'Europe/Rome')::date = v_today)
        when 'annaffia' then exists (
          select 1 from public.mw_garden_events e
          where lower(e.actor) in (lower(v_canonical), lower(v_alias))
            and e.kind='annaffiatura'
            and (e.created_at at time zone 'Europe/Rome')::date = v_today)
        when 'raccolta' then exists (
          select 1 from public.mw_garden_events e
          where lower(e.actor) in (lower(v_canonical), lower(v_alias))
            and e.kind='raccolta'
            and (e.created_at at time zone 'Europe/Rome')::date = v_today)
        when 'cucina' then exists (
          select 1 from public.mw_kitchen_events e
          where lower(e.actor) in (lower(v_canonical), lower(v_alias))
            and (e.created_at at time zone 'Europe/Rome')::date = v_today)
        when 'tavola' then exists (
          select 1 from public.mw_table_meals m
          where lower(m.actor) in (lower(v_canonical), lower(v_alias))
            and m.meal_date = v_today)
        when 'legna' then exists (
          select 1 from public.mw_forest_events e
          where lower(e.actor) in (lower(v_canonical), lower(v_alias))
            and (e.created_at at time zone 'Europe/Rome')::date = v_today)
        else false end;
      if not v_done then continue; end if;

      select reward into v_reward from public.mw_objective_catalog
       where objective_id = 'incarico-' || v_quest;
      if v_reward is null then continue; end if;

      insert into public.mw_daily_quest_claims(
        actor, quest_id, quest_date, reward)
      values (v_canonical, v_quest, v_today, v_reward);
      insert into public.mw_coin_ledger(
        muse_name, entry_key, kind, objective_id, delta, detail, event_at)
      values (v_canonical,
              'incarico:' || v_today::text || ':' || v_quest,
              'objective', 'incarico-' || v_quest, v_reward,
              'Incarico del giorno: ' || v_quest, now())
      on conflict do nothing;
      insert into public.log(kind, actor, target, message)
      values ('incarico', v_canonical, v_quest,
        '🎯 ' || v_canonical
        || ' ha completato un incarico del giorno (+'
        || v_reward || ' monete)');
      v_claims := v_claims + 1;
      v_claimed_now := v_claimed_now || jsonb_build_object(
        'quest_id',v_quest,'reward',v_reward);
    end loop;

    v_activities := v_activities || jsonb_build_object(
      'activity','incarichi',
      'status',case when jsonb_array_length(v_claimed_now) > 0
                    then 'done' else 'skipped' end,
      'reason',case when jsonb_array_length(v_claimed_now) > 0
                    then null else 'none_claimable_or_daily_cap' end,
      'claimed_now',v_claimed_now,
      'claims_today',v_claims,'claims_max',3,
      'balance',(select coalesce(sum(delta),0)::int
                 from public.mw_coin_ledger
                 where lower(muse_name)
                       in (lower(v_canonical), lower(v_alias))));
  exception when others then
    v_activities := v_activities || jsonb_build_object(
      'activity','incarichi','status','error','reason',sqlerrm);
  end;

  v_report := jsonb_build_object(
    'ok', true,
    'already_run', false,
    'canonical_name', v_canonical,
    'alias', v_alias,
    'slot', v_slot,
    'instruction_id', v_instruction_id,
    'registered_at', now(),
    'activities', v_activities,
    'verification', jsonb_build_object(
      'pantry_total',(select coalesce(sum(qty),0) from public.mw_pantry),
      'dishes_total',(select coalesce(sum(qty),0)
                      from public.mw_dish_inventory),
      'wood_qty',coalesce((select qty from public.mw_wood_inventory
                             where id=1),0),
      'claims_today',(select count(*) from public.mw_daily_quest_claims
                       where lower(actor)
                             in (lower(v_canonical), lower(v_alias))
                         and quest_date = v_today),
      'board_touched', false,
      'cards_touched', false,
      'purchases_touched', false
    )
  );

  insert into public.mw_common_visit_instructions(
    instruction_id, canonical_name, alias, slot, registered_by, report)
  values (v_instruction_id, v_canonical, v_alias, v_slot, v_owner, v_report);

  perform public.mw_security_log(
    v_owner, v_canonical, 'common_visit_completed_on_instruction',
    'owner', 'slot:' || v_slot);

  return v_report;
end $$;

revoke all on function public.mw_owner_set_common_visit_automation(
  text,text,text,boolean) from public;
revoke all on function public.mw_owner_run_alias_common_visit(
  text,text,text,text,text) from public;
grant execute on function public.mw_owner_set_common_visit_automation(
  text,text,text,boolean) to anon, authenticated;
grant execute on function public.mw_owner_run_alias_common_visit(
  text,text,text,text,text) to anon, authenticated;

commit;

-- Verifica sola lettura post-installazione (nessun segreto):
-- select canonical_name, enabled, approved_by, updated_at
-- from public.mw_common_visit_automation;
