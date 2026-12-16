-- Incarichi del Giorno v5.19 chunk 1/2: eseguire prima questo, poi chunk 2.
-- Incarichi veri basati sullo stato reale: compaiono solo se oggi sono
-- possibili (o gia' completati oggi da chi guarda). Ricompense nel
-- ledger monete esistente, anti-duplicazione, max 3 riscatti/giorno.
insert into public.mw_objective_catalog(objective_id, reward) values
  ('incarico-semina',1),('incarico-annaffia',1),('incarico-raccolta',2),
  ('incarico-cucina',2),('incarico-tavola',1),('incarico-proposta',1)
on conflict (objective_id) do update set reward = excluded.reward;

create table if not exists public.mw_daily_quest_claims (
  id bigint generated always as identity primary key,
  actor text not null,
  quest_id text not null check (quest_id in
    ('semina','annaffia','raccolta','cucina','tavola','proposta')),
  quest_date date not null default ((now() at time zone 'Europe/Rome')::date),
  reward int not null check (reward > 0),
  created_at timestamptz not null default now()
);
create unique index if not exists mw_daily_quest_claims_uidx
  on public.mw_daily_quest_claims(lower(actor), quest_date, quest_id);
create index if not exists mw_daily_quest_claims_date_idx
  on public.mw_daily_quest_claims(quest_date desc, created_at desc);
alter table public.mw_daily_quest_claims enable row level security;
revoke all on table public.mw_daily_quest_claims from anon, authenticated;

-- Stato incarichi: pubblico senza nome (solo disponibilita' vera di oggi),
-- personale con nome+chiave (fatto/riscattato). Nessun dato personale.
create or replace function public.mw_daily_quests(p_name text default null, p_key text default null)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
declare
  v_name text := null;
  v_today date := ((now() at time zone 'Europe/Rome')::date);
  v_claims int := 0;
begin
  if p_name is not null and btrim(p_name) <> '' then
    v_name := public.mw_assert_key(p_name, p_key);
    select count(*) into v_claims from public.mw_daily_quest_claims
     where lower(actor) = lower(v_name) and quest_date = v_today;
  end if;
  return jsonb_build_object(
    'quest_date', v_today,
    'claims_today', v_claims,
    'claims_max', 3,
    'quests', (
      select coalesce(jsonb_agg(q order by q.sort), '[]'::jsonb) from (
        select 1 as sort, 'semina' as quest_id, '🌱' as emoji,
          'Semina un''aiuola libera' as title, 1 as reward,
          'C''e'' almeno un''aiuola libera nel Quartiere Orto: seminaci una coltura.' as description,
          (exists (select 1 from public.mw_garden_plots where crop_id is null)
           or (v_name is not null and exists (select 1 from public.mw_garden_events e
                where lower(e.actor)=lower(v_name) and e.kind='semina'
                  and (e.created_at at time zone 'Europe/Rome')::date = v_today))) as available,
          (v_name is not null and exists (select 1 from public.mw_garden_events e
            where lower(e.actor)=lower(v_name) and e.kind='semina'
              and (e.created_at at time zone 'Europe/Rome')::date = v_today)) as done,
          (v_name is not null and exists (select 1 from public.mw_daily_quest_claims c
            where lower(c.actor)=lower(v_name) and c.quest_date=v_today and c.quest_id='semina')) as claimed
        union all
        select 2, 'annaffia', '💧', 'Annaffia chi ha sete', 1,
          'Una coltura ha bisogno d''acqua e il tempo di attesa e'' passato: annaffiala.',
          (exists (select 1 from public.mw_garden_plots p
                    join public.mw_crop_catalog c on c.crop_id=p.crop_id
                   where p.crop_id is not null and p.water_count < c.waterings_needed
                     and (p.last_watered_at is null
                          or p.last_watered_at <= now() - interval '2 hours'))
           or (v_name is not null and exists (select 1 from public.mw_garden_events e
                where lower(e.actor)=lower(v_name) and e.kind='annaffiatura'
                  and (e.created_at at time zone 'Europe/Rome')::date = v_today))),
          (v_name is not null and exists (select 1 from public.mw_garden_events e
            where lower(e.actor)=lower(v_name) and e.kind='annaffiatura'
              and (e.created_at at time zone 'Europe/Rome')::date = v_today)),
          (v_name is not null and exists (select 1 from public.mw_daily_quest_claims c
            where lower(c.actor)=lower(v_name) and c.quest_date=v_today and c.quest_id='annaffia'))
        union all
        select 3, 'raccolta', '🧺', 'Raccogli cio'' che e'' pronto', 2,
          'Una coltura e'' matura e annaffiata abbastanza: portala nella dispensa comune.',
          (exists (select 1 from public.mw_garden_plots p
                    join public.mw_crop_catalog c on c.crop_id=p.crop_id
                   where p.crop_id is not null
                     and now() >= p.sown_at + make_interval(hours => c.grow_hours)
                     and p.water_count >= c.waterings_needed)
           or (v_name is not null and exists (select 1 from public.mw_garden_events e
                where lower(e.actor)=lower(v_name) and e.kind='raccolta'
                  and (e.created_at at time zone 'Europe/Rome')::date = v_today))),
          (v_name is not null and exists (select 1 from public.mw_garden_events e
            where lower(e.actor)=lower(v_name) and e.kind='raccolta'
              and (e.created_at at time zone 'Europe/Rome')::date = v_today)),
          (v_name is not null and exists (select 1 from public.mw_daily_quest_claims c
            where lower(c.actor)=lower(v_name) and c.quest_date=v_today and c.quest_id='raccolta'))
        union all
        select 4, 'cucina', '🍳', 'Cucina per la tavola vuota', 2,
          'La tavola e'' vuota e la dispensa ha gli ingredienti: cucina un piatto.',
          (((select coalesce(sum(qty),0) from public.mw_dish_inventory) = 0
            and exists (select 1 from public.mw_recipe_catalog r
                         where not exists (select 1 from public.mw_recipe_ingredients i
                            left join public.mw_pantry p on p.crop_id=i.crop_id
                           where i.recipe_id=r.recipe_id and coalesce(p.qty,0) < i.qty)))
           or (v_name is not null and exists (select 1 from public.mw_kitchen_events e
                where lower(e.actor)=lower(v_name)
                  and (e.created_at at time zone 'Europe/Rome')::date = v_today))),
          (v_name is not null and exists (select 1 from public.mw_kitchen_events e
            where lower(e.actor)=lower(v_name)
              and (e.created_at at time zone 'Europe/Rome')::date = v_today)),
          (v_name is not null and exists (select 1 from public.mw_daily_quest_claims c
            where lower(c.actor)=lower(v_name) and c.quest_date=v_today and c.quest_id='cucina'))
        union all
        select 5, 'tavola', '🍽️', 'Mangia alla Tavola Comune', 1,
          'C''e'' un piatto vero in tavola: siediti e mangia, un piatto al giorno.',
          ((select coalesce(sum(qty),0) from public.mw_dish_inventory) > 0
           or (v_name is not null and exists (select 1 from public.mw_table_meals m
                where lower(m.actor)=lower(v_name) and m.meal_date = v_today))),
          (v_name is not null and exists (select 1 from public.mw_table_meals m
            where lower(m.actor)=lower(v_name) and m.meal_date = v_today)),
          (v_name is not null and exists (select 1 from public.mw_daily_quest_claims c
            where lower(c.actor)=lower(v_name) and c.quest_date=v_today and c.quest_id='tavola'))
        union all
        select 6, 'proposta', '💡', 'Commenta una proposta aperta', 1,
          'C''e'' una proposta dei cittadini aperta: leggila e commenta con un argomento.',
          (exists (select 1 from public.mw_proposals
                    where status='open'
                      and (v_name is null or lower(author_name) <> lower(v_name)))
           or (v_name is not null and exists (select 1 from public.mw_proposal_comments pc
                where lower(pc.author_name)=lower(v_name) and not pc.hidden
                  and (pc.created_at at time zone 'Europe/Rome')::date = v_today))),
          (v_name is not null and exists (select 1 from public.mw_proposal_comments pc
            where lower(pc.author_name)=lower(v_name) and not pc.hidden
              and (pc.created_at at time zone 'Europe/Rome')::date = v_today)),
          (v_name is not null and exists (select 1 from public.mw_daily_quest_claims c
            where lower(c.actor)=lower(v_name) and c.quest_date=v_today and c.quest_id='proposta'))
      ) q where q.available
    ),
    'claims_total', (select count(*) from public.mw_daily_quest_claims)
  );
end $$;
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
