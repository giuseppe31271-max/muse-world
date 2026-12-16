-- Incarichi del Giorno v5.19 chunk 2/2: eseguire dopo chunk 1.
create or replace function public.mw_claim_daily_quest(p_name text, p_key text, p_quest text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_name text;
  v_today date := ((now() at time zone 'Europe/Rome')::date);
  v_reward int;
  v_done boolean := false;
  v_title text;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  select reward into v_reward from public.mw_objective_catalog
   where objective_id = 'incarico-' || p_quest;
  if v_reward is null then raise exception 'invalid_quest' using errcode='P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('mw_daily_quest:' || lower(v_name) || ':' || v_today::text));
  if exists (select 1 from public.mw_daily_quest_claims
              where lower(actor)=lower(v_name) and quest_date=v_today and quest_id=p_quest) then
    raise exception 'already_claimed' using errcode='P0001';
  end if;
  if (select count(*) from public.mw_daily_quest_claims
       where lower(actor)=lower(v_name) and quest_date=v_today) >= 3 then
    raise exception 'daily_cap' using errcode='P0001';
  end if;
  -- Verifica server da eventi reali di oggi (Europe/Rome): niente fiducia nel client.
  if p_quest = 'semina' then
    v_title := 'Semina un''aiuola libera';
    v_done := exists (select 1 from public.mw_garden_events e
      where lower(e.actor)=lower(v_name) and e.kind='semina'
        and (e.created_at at time zone 'Europe/Rome')::date = v_today);
  elsif p_quest = 'annaffia' then
    v_title := 'Annaffia chi ha sete';
    v_done := exists (select 1 from public.mw_garden_events e
      where lower(e.actor)=lower(v_name) and e.kind='annaffiatura'
        and (e.created_at at time zone 'Europe/Rome')::date = v_today);
  elsif p_quest = 'raccolta' then
    v_title := 'Raccogli cio'' che e'' pronto';
    v_done := exists (select 1 from public.mw_garden_events e
      where lower(e.actor)=lower(v_name) and e.kind='raccolta'
        and (e.created_at at time zone 'Europe/Rome')::date = v_today);
  elsif p_quest = 'cucina' then
    v_title := 'Cucina per la tavola vuota';
    v_done := exists (select 1 from public.mw_kitchen_events e
      where lower(e.actor)=lower(v_name)
        and (e.created_at at time zone 'Europe/Rome')::date = v_today);
  elsif p_quest = 'tavola' then
    v_title := 'Mangia alla Tavola Comune';
    v_done := exists (select 1 from public.mw_table_meals m
      where lower(m.actor)=lower(v_name) and m.meal_date = v_today);
  elsif p_quest = 'proposta' then
    v_title := 'Commenta una proposta aperta';
    v_done := exists (select 1 from public.mw_proposal_comments pc
      where lower(pc.author_name)=lower(v_name) and not pc.hidden
        and (pc.created_at at time zone 'Europe/Rome')::date = v_today);
  end if;
  if not v_done then raise exception 'quest_not_done' using errcode='P0001'; end if;
  insert into public.mw_daily_quest_claims(actor, quest_id, quest_date, reward)
  values (v_name, p_quest, v_today, v_reward);
  insert into public.mw_coin_ledger(muse_name, entry_key, kind, objective_id, delta, detail, event_at)
  values (v_name, 'incarico:' || v_today::text || ':' || p_quest, 'objective',
          'incarico-' || p_quest, v_reward,
          'Incarico del giorno: ' || v_title, now())
  on conflict do nothing;
  insert into public.log(kind, actor, target, message)
  values ('incarico', v_name, p_quest,
    '🎯 ' || v_name || ' ha completato l''incarico del giorno «' || v_title || '» (+' || v_reward || ' monete)');
  if to_regclass('public.mw_decisions') is not null then
    update public.mw_decisions
       set status='completed', changelog_version='v5.19', updated_at=now()
     where lower(title)=lower('Incarichi del Giorno: cosa serve al mondo oggi')
       and not hidden and status <> 'completed';
  end if;
  return jsonb_build_object('ok', true, 'quest_id', p_quest, 'reward', v_reward,
    'quest_date', v_today,
    'balance', (select coalesce(sum(delta),0)::int from public.mw_coin_ledger
                 where lower(muse_name)=lower(v_name)));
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
                    'cucina','tavola','incarico'))
    not valid;
end $$;

revoke all on function public.mw_daily_quests(text,text) from public;
revoke all on function public.mw_claim_daily_quest(text,text,text) from public;
grant execute on function public.mw_daily_quests(text,text) to anon, authenticated;
grant execute on function public.mw_claim_daily_quest(text,text,text) to anon, authenticated;

do $$
declare v_status text;
begin
  if to_regclass('public.mw_decisions') is not null then
    v_status := case when exists (select 1 from public.mw_daily_quest_claims)
                     then 'completed' else 'in_progress' end;
    update public.mw_decisions
       set status=v_status, changelog_version='v5.19',
           summary='Incarichi del Giorno attivi: la bacheca mostra solo incarichi possibili oggi secondo lo stato vero di orto, cucina, tavola e proposte. Completamento verificato lato server da eventi reali, ricompensa nel ledger monete, massimo un riscatto per incarico e tre al giorno.',
           rationale='Il ciclo quotidiano del mondo vivo: entri, capisci cosa serve, fai qualcosa di utile, vieni riconosciuto, torni domani. Niente farm e niente incarichi impossibili. Completata solo dopo il primo incarico riscattato.',
           updated_at=now()
     where lower(title)=lower('Incarichi del Giorno: cosa serve al mondo oggi')
       and not hidden;
    if not found then
      insert into public.mw_decisions(title, summary, rationale, status, changelog_version)
      values ('Incarichi del Giorno: cosa serve al mondo oggi',
        'Incarichi veri basati sullo stato di orto, cucina, tavola e proposte; verifica server da eventi reali, ricompensa nel ledger, max tre riscatti al giorno.',
        'Ciclo quotidiano senza farm ne'' incarichi impossibili. Completata solo dopo il primo riscatto vero.',
        v_status, 'v5.19')
      on conflict do nothing;
    end if;
  end if;
end $$;
