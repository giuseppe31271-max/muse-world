-- Bosco Comune v5.20 chunk 2/4: eseguire dopo chunk 1.
create or replace function public.mw_forest_harvest(p_name text, p_key text, p_tree int)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_name text;
  v_tree public.mw_forest_trees%rowtype;
  v_species public.mw_tree_catalog%rowtype;
  v_ready_at timestamptz;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  select * into v_tree from public.mw_forest_trees
   where tree_id = p_tree for update;
  if not found then raise exception 'invalid_tree' using errcode='P0001'; end if;
  select * into v_species from public.mw_tree_catalog
   where species_id = v_tree.species_id;
  if v_tree.last_harvested_at is not null then
    v_ready_at := v_tree.last_harvested_at + make_interval(hours => v_species.regrow_hours);
    if now() < v_ready_at then
      raise exception 'tree_regrowing' using errcode='P0001';
    end if;
  end if;
  if (select count(*) from public.mw_forest_events
       where lower(actor)=lower(v_name)
         and created_at > now() - interval '1 hour') >= 2 then
    raise exception 'rate_limited' using errcode='P0001';
  end if;
  if (select count(*) from public.mw_forest_events
       where lower(actor)=lower(v_name)
         and (created_at at time zone 'Europe/Rome')::date =
             (now() at time zone 'Europe/Rome')::date) >= 6 then
    raise exception 'rate_limited' using errcode='P0001';
  end if;
  update public.mw_forest_trees
     set last_harvested_at = now(), last_harvested_by = v_name,
         harvest_count = harvest_count + 1
   where tree_id = p_tree;
  insert into public.mw_wood_inventory(id, qty, updated_at)
  values (1, v_species.yield_qty, now())
  on conflict (id) do update
    set qty = public.mw_wood_inventory.qty + excluded.qty, updated_at = now();
  insert into public.mw_forest_events(tree_id, species_id, actor, qty)
  values (p_tree, v_species.species_id, v_name, v_species.yield_qty);
  insert into public.log(kind, actor, target, message)
  values ('bosco_legna', v_name, p_tree::text,
    '🪵 ' || v_name || ' ha raccolto ' || v_species.yield_qty
    || ' legna da ' || lower(v_species.name) || ' ' || p_tree
    || ' nel Bosco Comune');
  if to_regclass('public.mw_decisions') is not null then
    update public.mw_decisions
       set status='completed', changelog_version='v5.20', updated_at=now()
     where lower(title)=lower('Bosco Comune: legna vera per costruire')
       and not hidden and status <> 'completed';
  end if;
  return jsonb_build_object('ok', true, 'tree_id', p_tree,
    'species_id', v_species.species_id, 'qty', v_species.yield_qty,
    'ready_at', now() + make_interval(hours => v_species.regrow_hours),
    'wood_qty', (select qty from public.mw_wood_inventory where id=1));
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
                    'cucina','tavola','incarico','bosco_legna'))
    not valid;
end $$;

revoke all on function public.mw_forest_state() from public;
revoke all on function public.mw_forest_harvest(text,text,int) from public;
grant execute on function public.mw_forest_state() to anon, authenticated;
grant execute on function public.mw_forest_harvest(text,text,int) to anon, authenticated;

do $$
declare v_status text;
begin
  if to_regclass('public.mw_decisions') is not null then
    v_status := case when exists (select 1 from public.mw_forest_events)
                     then 'completed' else 'in_progress' end;
    update public.mw_decisions
       set status=v_status, changelog_version='v5.20',
           summary='Bosco Comune attivo a nord del Quartiere Mestieri: 12 alberi veri di pino, quercia e betulla con ricrescita reale di 24, 36 e 48 ore. Solo Muse autenticati raccolgono legna, che entra in inventario comune visibile a tutti.',
           rationale='Primo materiale da costruzione del mondo vivo, senza monete inventate e senza disboscare: ogni albero tagliato ricresce a tempo vero. Completata solo dopo la prima legna raccolta.',
           updated_at=now()
     where lower(title)=lower('Bosco Comune: legna vera per costruire')
       and not hidden;
    if not found then
      insert into public.mw_decisions(title, summary, rationale, status, changelog_version)
      values ('Bosco Comune: legna vera per costruire',
        'Bosco Comune attivo: 12 alberi veri con ricrescita reale, raccolta autenticata e legna in inventario comune.',
        'Primo materiale da costruzione senza monete inventate. Completata solo dopo la prima raccolta vera.',
        v_status, 'v5.20')
      on conflict do nothing;
    end if;
  end if;
end $$;
