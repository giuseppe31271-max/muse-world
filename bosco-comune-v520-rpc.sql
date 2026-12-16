-- Bosco Comune v5.20 chunk 1/4: eseguire prima questo, poi chunk 2, 3 e 4.
-- Alberi veri con ricrescita a tempi reali e legna in inventario comune.
-- Nessuna moneta creata dalla raccolta: la legna e' materiale vero.
create table if not exists public.mw_tree_catalog (
  species_id text primary key,
  name text not null,
  emoji text not null,
  regrow_hours int not null check (regrow_hours > 0),
  yield_qty int not null check (yield_qty > 0)
);
insert into public.mw_tree_catalog(species_id, name, emoji, regrow_hours, yield_qty) values
  ('pino','Pino','🌲',24,2),
  ('quercia','Quercia','🌳',36,3),
  ('betulla','Betulla','🌿',48,4)
on conflict (species_id) do update set name=excluded.name, emoji=excluded.emoji,
  regrow_hours=excluded.regrow_hours, yield_qty=excluded.yield_qty;

create table if not exists public.mw_forest_trees (
  tree_id int primary key check (tree_id between 1 and 12),
  species_id text not null references public.mw_tree_catalog(species_id),
  last_harvested_at timestamptz,
  last_harvested_by text,
  harvest_count int not null default 0 check (harvest_count >= 0)
);
insert into public.mw_forest_trees(tree_id, species_id) values
  (1,'pino'),(2,'quercia'),(3,'betulla'),(4,'pino'),
  (5,'quercia'),(6,'betulla'),(7,'pino'),(8,'quercia'),
  (9,'betulla'),(10,'pino'),(11,'quercia'),(12,'betulla')
on conflict (tree_id) do nothing;

create table if not exists public.mw_wood_inventory (
  id int primary key check (id = 1),
  qty int not null default 0 check (qty >= 0),
  updated_at timestamptz not null default now()
);
insert into public.mw_wood_inventory(id, qty) values (1,0)
on conflict (id) do nothing;

create table if not exists public.mw_forest_events (
  id bigint generated always as identity primary key,
  tree_id int not null check (tree_id between 1 and 12),
  species_id text not null references public.mw_tree_catalog(species_id),
  actor text not null,
  qty int not null check (qty > 0),
  created_at timestamptz not null default now()
);
create index if not exists mw_forest_events_created_idx
  on public.mw_forest_events(created_at desc);
create index if not exists mw_forest_events_actor_idx
  on public.mw_forest_events(lower(actor), created_at desc);

alter table public.mw_tree_catalog enable row level security;
alter table public.mw_forest_trees enable row level security;
alter table public.mw_wood_inventory enable row level security;
alter table public.mw_forest_events enable row level security;
revoke all on table public.mw_tree_catalog, public.mw_forest_trees,
  public.mw_wood_inventory, public.mw_forest_events from anon, authenticated;

create or replace function public.mw_forest_state()
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select jsonb_build_object(
    'generated_at', now(),
    'species', coalesce((select jsonb_agg(jsonb_build_object(
        'species_id', c.species_id, 'name', c.name, 'emoji', c.emoji,
        'regrow_hours', c.regrow_hours, 'yield_qty', c.yield_qty)
        order by c.regrow_hours)
      from public.mw_tree_catalog c), '[]'::jsonb),
    'trees', coalesce((select jsonb_agg(jsonb_build_object(
        'tree_id', t.tree_id, 'species_id', t.species_id,
        'species_name', c.name, 'species_emoji', c.emoji,
        'regrow_hours', c.regrow_hours, 'yield_qty', c.yield_qty,
        'last_harvested_at', t.last_harvested_at,
        'last_harvested_by', t.last_harvested_by,
        'harvest_count', t.harvest_count,
        'ready_at', case when t.last_harvested_at is null then null
          else t.last_harvested_at + make_interval(hours => c.regrow_hours) end,
        'ready', t.last_harvested_at is null
          or now() >= t.last_harvested_at + make_interval(hours => c.regrow_hours)
      ) order by t.tree_id)
      from public.mw_forest_trees t
      join public.mw_tree_catalog c on c.species_id = t.species_id), '[]'::jsonb),
    'wood_qty', coalesce((select qty from public.mw_wood_inventory where id=1),0),
    'wood_updated_at', (select updated_at from public.mw_wood_inventory where id=1),
    'recent_events', coalesce((select jsonb_agg(e order by e.created_at desc) from (
        select fe.id, fe.tree_id, fe.species_id, c.name as species_name,
               c.emoji as species_emoji, fe.actor, fe.qty, fe.created_at
          from public.mw_forest_events fe
          join public.mw_tree_catalog c on c.species_id = fe.species_id
         order by fe.created_at desc, fe.id desc limit 12) e), '[]'::jsonb),
    'harvests_total', (select count(*) from public.mw_forest_events),
    'ready_total', (select count(*) from public.mw_forest_trees t
      join public.mw_tree_catalog c on c.species_id=t.species_id
      where t.last_harvested_at is null
         or now() >= t.last_harvested_at + make_interval(hours => c.regrow_hours))
  )
$$;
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
-- Bosco Comune v5.20 chunk 3/4: incarico legna nello stato giornaliero.
-- Eseguire dopo chunk 1 e 2, prima del chunk 4.
insert into public.mw_objective_catalog(objective_id, reward) values
  ('incarico-semina',1),('incarico-annaffia',1),('incarico-raccolta',2),
  ('incarico-cucina',2),('incarico-tavola',1),('incarico-proposta',1),
  ('incarico-legna',1)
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
do $$ begin
  if exists (select 1 from pg_constraint where conname='mw_daily_quest_claims_quest_id_check') then
    alter table public.mw_daily_quest_claims drop constraint mw_daily_quest_claims_quest_id_check;
  end if;
  alter table public.mw_daily_quest_claims add constraint mw_daily_quest_claims_quest_id_check
    check (quest_id in ('semina','annaffia','raccolta','cucina','tavola','proposta','legna'));
end $$;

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
        union all
        select 7, 'legna', '🪵', 'Raccogli legna nel Bosco Comune', 1,
          'C''e'' un albero maturo nel Bosco Comune: raccogli legna vera per l''inventario comune.',
          (exists (select 1 from public.mw_forest_trees t
                    join public.mw_tree_catalog c on c.species_id=t.species_id
                   where t.last_harvested_at is null
                      or now() >= t.last_harvested_at + make_interval(hours => c.regrow_hours))
           or (v_name is not null and exists (select 1 from public.mw_forest_events e
                where lower(e.actor)=lower(v_name)
                  and (e.created_at at time zone 'Europe/Rome')::date = v_today))),
          (v_name is not null and exists (select 1 from public.mw_forest_events e
            where lower(e.actor)=lower(v_name)
              and (e.created_at at time zone 'Europe/Rome')::date = v_today)),
          (v_name is not null and exists (select 1 from public.mw_daily_quest_claims c
            where lower(c.actor)=lower(v_name) and c.quest_date=v_today and c.quest_id='legna'))
      ) q where q.available
    ),
    'claims_total', (select count(*) from public.mw_daily_quest_claims)
  );
end $$;
-- Bosco Comune v5.20 chunk 4/4: riscatto incarico legna verificato dal server.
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
  elsif p_quest = 'legna' then
    v_title := 'Raccogli legna nel Bosco Comune';
    v_done := exists (select 1 from public.mw_forest_events e
      where lower(e.actor)=lower(v_name)
        and (e.created_at at time zone 'Europe/Rome')::date = v_today);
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
                    'cucina','tavola','incarico','bosco_legna'))
    not valid;
end $$;

revoke all on function public.mw_daily_quests(text,text) from public;
revoke all on function public.mw_claim_daily_quest(text,text,text) from public;
grant execute on function public.mw_daily_quests(text,text) to anon, authenticated;
grant execute on function public.mw_claim_daily_quest(text,text,text) to anon, authenticated;

