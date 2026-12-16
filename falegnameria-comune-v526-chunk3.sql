-- Falegnameria Comune v5.26 chunk 3/5: incarico craft nello stato giornaliero.
insert into public.mw_objective_catalog(objective_id,reward) values
  ('incarico-falegnameria',1)
on conflict (objective_id) do update set reward=excluded.reward;

do $$ begin
  if exists (select 1 from pg_constraint where conname='mw_daily_quest_claims_quest_id_check') then
    alter table public.mw_daily_quest_claims drop constraint mw_daily_quest_claims_quest_id_check;
  end if;
  alter table public.mw_daily_quest_claims add constraint mw_daily_quest_claims_quest_id_check
    check (quest_id in ('semina','annaffia','raccolta','cucina','tavola','proposta','legna','falegnameria'));
end $$;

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
        union all
        select 8, 'falegnameria', '🪚', 'Crea un oggetto in Falegnameria', 1,
          'La legna comune basta per almeno un oggetto: crea cartello, panca o fioriera vera.',
          (exists (select 1 from public.mw_carpentry_catalog c
                    where coalesce((select qty from public.mw_wood_inventory where id=1),0) >= c.wood_cost)
           or (v_name is not null and exists (select 1 from public.mw_carpentry_events e
                where lower(e.actor)=lower(v_name)
                  and (e.created_at at time zone 'Europe/Rome')::date = v_today))),
          (v_name is not null and exists (select 1 from public.mw_carpentry_events e
            where lower(e.actor)=lower(v_name)
              and (e.created_at at time zone 'Europe/Rome')::date = v_today)),
          (v_name is not null and exists (select 1 from public.mw_daily_quest_claims c
            where lower(c.actor)=lower(v_name) and c.quest_date=v_today and c.quest_id='falegnameria'))
      ) q where q.available
    ),
    'claims_total', (select count(*) from public.mw_daily_quest_claims)
  );
end $$;
revoke all on function public.mw_daily_quests(text,text) from public;
grant execute on function public.mw_daily_quests(text,text) to anon, authenticated;
