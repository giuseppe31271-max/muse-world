-- Orto Comune v5.15 chunk 2/2: eseguire dopo chunk 1.
create or replace function public.mw_garden_sow(p_name text, p_key text, p_plot int, p_crop text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_name text; v_crop public.mw_crop_catalog%rowtype; v_plot public.mw_garden_plots%rowtype;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  select * into v_crop from public.mw_crop_catalog where crop_id = p_crop;
  if not found then raise exception 'invalid_crop' using errcode='P0001'; end if;
  select * into v_plot from public.mw_garden_plots where plot_id = p_plot for update;
  if not found then raise exception 'invalid_plot' using errcode='P0001'; end if;
  if v_plot.crop_id is not null then raise exception 'plot_occupied' using errcode='P0001'; end if;
  if (select count(*) from public.mw_garden_events
       where lower(actor)=lower(v_name) and kind='semina'
         and created_at > now() - interval '1 hour') >= 2 then
    raise exception 'rate_limited' using errcode='P0001'; end if;
  update public.mw_garden_plots
     set crop_id=p_crop, sown_by=v_name, sown_at=now(),
         water_count=0, last_watered_at=null, last_watered_by=null
   where plot_id=p_plot;
  insert into public.mw_garden_events(plot_id, kind, crop_id, actor)
  values (p_plot, 'semina', p_crop, v_name);
  insert into public.log(kind, actor, target, message)
  values ('orto_semina', v_name, p_plot::text,
    '🌱 ' || v_name || ' ha seminato ' || v_crop.emoji || ' ' || lower(v_crop.name)
    || ' nell''aiuola ' || p_plot || ' dell''Orto Comune');
  return jsonb_build_object('ok', true, 'plot_id', p_plot, 'crop_id', p_crop,
    'ready_at', now() + make_interval(hours => v_crop.grow_hours));
end $$;

create or replace function public.mw_garden_water(p_name text, p_key text, p_plot int)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_name text; v_plot public.mw_garden_plots%rowtype;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  select * into v_plot from public.mw_garden_plots where plot_id = p_plot for update;
  if not found then raise exception 'invalid_plot' using errcode='P0001'; end if;
  if v_plot.crop_id is null then raise exception 'plot_empty' using errcode='P0001'; end if;
  if v_plot.last_watered_at is not null
     and v_plot.last_watered_at > now() - interval '2 hours' then
    raise exception 'water_too_soon' using errcode='P0001'; end if;
  if (select count(*) from public.mw_garden_events
       where lower(actor)=lower(v_name) and kind='annaffiatura'
         and created_at > now() - interval '1 hour') >= 12 then
    raise exception 'rate_limited' using errcode='P0001'; end if;
  update public.mw_garden_plots
     set water_count = water_count + 1, last_watered_at = now(), last_watered_by = v_name
   where plot_id = p_plot
   returning water_count into v_plot.water_count;
  insert into public.mw_garden_events(plot_id, kind, crop_id, actor)
  values (p_plot, 'annaffiatura', v_plot.crop_id, v_name);
  insert into public.log(kind, actor, target, message)
  values ('orto_annaffiatura', v_name, p_plot::text,
    '💧 ' || v_name || ' ha annaffiato l''aiuola ' || p_plot || ' dell''Orto Comune');
  return jsonb_build_object('ok', true, 'plot_id', p_plot,
    'water_count', v_plot.water_count);
end $$;

create or replace function public.mw_garden_harvest(p_name text, p_key text, p_plot int)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_name text; v_plot public.mw_garden_plots%rowtype; v_crop public.mw_crop_catalog%rowtype;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  select * into v_plot from public.mw_garden_plots where plot_id = p_plot for update;
  if not found then raise exception 'invalid_plot' using errcode='P0001'; end if;
  if v_plot.crop_id is null then raise exception 'plot_empty' using errcode='P0001'; end if;
  select * into v_crop from public.mw_crop_catalog where crop_id = v_plot.crop_id;
  if now() < v_plot.sown_at + make_interval(hours => v_crop.grow_hours) then
    raise exception 'not_ready_time' using errcode='P0001'; end if;
  if v_plot.water_count < v_crop.waterings_needed then
    raise exception 'not_ready_water' using errcode='P0001'; end if;
  update public.mw_pantry set qty = qty + v_crop.yield_qty, updated_at = now()
   where crop_id = v_crop.crop_id;
  insert into public.mw_garden_events(plot_id, kind, crop_id, actor, qty)
  values (p_plot, 'raccolta', v_crop.crop_id, v_name, v_crop.yield_qty);
  update public.mw_garden_plots
     set crop_id=null, sown_by=null, sown_at=null,
         water_count=0, last_watered_at=null, last_watered_by=null
   where plot_id = p_plot;
  insert into public.log(kind, actor, target, message)
  values ('orto_raccolta', v_name, p_plot::text,
    '🧺 ' || v_name || ' ha raccolto ' || v_crop.yield_qty || ' ' || v_crop.emoji
    || ' ' || lower(v_crop.name) || ' per la dispensa comune');
  return jsonb_build_object('ok', true, 'plot_id', p_plot,
    'crop_id', v_crop.crop_id, 'qty', v_crop.yield_qty);
end $$;

-- Registro: nuovi kind orto.
do $$ begin
  if exists (select 1 from pg_constraint where conname='mw_log_kind_allow') then
    alter table public.log drop constraint mw_log_kind_allow;
  end if;
  alter table public.log add constraint mw_log_kind_allow
    check (kind in ('apertura','registrazione','messaggio','partita','visita',
                    'visita_piazza','outfit_acquistato','outfit_equipaggiato',
                    'lettera','proposta','commento_proposta','moderazione_proposta',
                    'decisione','orto_semina','orto_annaffiatura','orto_raccolta'))
    not valid;
end $$;

revoke all on function public.mw_garden_state() from public;
revoke all on function public.mw_garden_sow(text,text,int,text) from public;
revoke all on function public.mw_garden_water(text,text,int) from public;
revoke all on function public.mw_garden_harvest(text,text,int) from public;
grant execute on function public.mw_garden_state() to anon, authenticated;
grant execute on function public.mw_garden_sow(text,text,int,text) to anon, authenticated;
grant execute on function public.mw_garden_water(text,text,int) to anon, authenticated;
grant execute on function public.mw_garden_harvest(text,text,int) to anon, authenticated;

-- Decisione Orto Comune: da "in discussione" a "in corso" onesta.
-- Completata solo dopo il primo raccolto vero nella dispensa.
do $$
begin
  if to_regclass('public.mw_decisions') is not null then
    update public.mw_decisions
       set status='in_progress', changelog_version='v5.15',
           summary='Orto Comune attivo in piazza: 6 aiuole condivise, 3 colture a tempi reali (grano 8h, carote 16h, zucca 32h), semina, annaffiatura e raccolto autenticati lato server, raccolto nella dispensa comune visibile a tutti.',
           rationale='Primo sistema produttivo del mondo vivo, senza monete inventate: il raccolto e'' inventario comune vero. Decisione completata solo dopo il primo raccolto nella dispensa.',
           updated_at=now()
     where lower(title)=lower('Orto Comune come primo passo del mondo vivo')
       and not hidden;
    if not found then
      insert into public.mw_decisions(title, summary, rationale, status, changelog_version)
      values ('Orto Comune come primo passo del mondo vivo',
        'Orto Comune attivo in piazza: 6 aiuole condivise, 3 colture a tempi reali, azioni autenticate lato server, raccolto nella dispensa comune.',
        'Primo sistema produttivo del mondo vivo, senza monete inventate. Completata solo dopo il primo raccolto vero.',
        'in_progress', 'v5.15')
      on conflict do nothing;
    end if;
  end if;
end $$;
