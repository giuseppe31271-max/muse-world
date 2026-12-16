-- Falegnameria Comune v5.26 chunk 2/5: craft atomico autenticato.
create or replace function public.mw_carpentry_craft(p_name text, p_key text, p_item text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_name text;
  v_item public.mw_carpentry_catalog%rowtype;
  v_wood int;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  select * into v_item from public.mw_carpentry_catalog where item_id=p_item;
  if not found then raise exception 'invalid_item' using errcode='P0001'; end if;

  -- Lock della riga legna: due craft concorrenti non spendono la stessa legna.
  insert into public.mw_wood_inventory(id,qty,updated_at) values (1,0,now())
  on conflict (id) do nothing;
  select qty into v_wood from public.mw_wood_inventory where id=1 for update;

  if (select count(*) from public.mw_carpentry_events
       where lower(actor)=lower(v_name)
         and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'rate_limited' using errcode='P0001';
  end if;
  if (select count(*) from public.mw_carpentry_events
       where lower(actor)=lower(v_name)
         and (created_at at time zone 'Europe/Rome')::date =
             (now() at time zone 'Europe/Rome')::date) >= 6 then
    raise exception 'rate_limited' using errcode='P0001';
  end if;
  if v_wood < v_item.wood_cost then
    raise exception 'insufficient_wood' using errcode='P0001';
  end if;

  update public.mw_wood_inventory
     set qty=qty-v_item.wood_cost, updated_at=now()
   where id=1;
  insert into public.mw_carpentry_inventory(item_id,qty,updated_at)
  values (v_item.item_id,1,now())
  on conflict (item_id) do update
    set qty=public.mw_carpentry_inventory.qty+1, updated_at=now();
  insert into public.mw_carpentry_events(item_id,actor,wood_cost)
  values (v_item.item_id,v_name,v_item.wood_cost);
  insert into public.log(kind,actor,target,message)
  values ('falegnameria',v_name,v_item.item_id,
    '🪚 ' || v_name || ' ha creato ' || v_item.emoji || ' '
    || lower(v_item.name) || ' nella Falegnameria Comune usando '
    || v_item.wood_cost || ' legna comune');
  if to_regclass('public.mw_decisions') is not null then
    update public.mw_decisions
       set status='completed', changelog_version='v5.26', updated_at=now()
     where lower(title)=lower('Falegnameria Comune: dalla legna agli oggetti')
       and not hidden and status <> 'completed';
  end if;
  return jsonb_build_object('ok',true,'item_id',v_item.item_id,
    'wood_cost',v_item.wood_cost,
    'wood_qty',(select qty from public.mw_wood_inventory where id=1),
    'item_qty',(select qty from public.mw_carpentry_inventory where item_id=v_item.item_id));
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
                    'cucina','tavola','incarico','bosco_legna','falegnameria'))
    not valid;
end $$;

revoke all on function public.mw_carpentry_craft(text,text,text) from public;
grant execute on function public.mw_carpentry_craft(text,text,text) to anon, authenticated;

do $$
declare v_status text;
begin
  if to_regclass('public.mw_decisions') is not null then
    v_status := case when exists (select 1 from public.mw_carpentry_events)
                     then 'completed' else 'in_progress' end;
    update public.mw_decisions
       set status=v_status, changelog_version='v5.26',
           summary='Falegnameria Comune attiva nel Quartiere Mestieri: cartelli, panche e fioriere veri creati consumando legna comune del Bosco, con inventario oggetti persistente visibile a tutti.',
           rationale='La legna raccolta diventa arredo comune vero, senza monete inventate e senza doppia spesa. Completata solo dopo il primo oggetto creato.',
           updated_at=now()
     where lower(title)=lower('Falegnameria Comune: dalla legna agli oggetti')
       and not hidden;
    if not found then
      insert into public.mw_decisions(title,summary,rationale,status,changelog_version)
      values ('Falegnameria Comune: dalla legna agli oggetti',
        'Falegnameria Comune attiva nel Quartiere Mestieri: oggetti veri creati consumando legna comune, inventario persistente.',
        'La legna raccolta diventa arredo comune senza monete inventate. Completata solo dopo il primo craft vero.',
        v_status,'v5.26')
      on conflict do nothing;
    end if;
  end if;
end $$;
