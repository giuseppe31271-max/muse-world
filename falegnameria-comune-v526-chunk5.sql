-- Falegnameria Comune v5.26 chunk 5/5: presenza/metriche includono craft autenticato.
-- Profilo pubblico: ultima attività = ultima azione autenticata/visita vera.
-- La registrazione resta in registered_at, non diventa attività/presenza.
create or replace function public.mw_public_citizen_profile(p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
declare
  v_name text;
  v_row public.muses%rowtype;
  v_last timestamptz;
begin
  v_name := public.mw_canonical_muse(p_name);
  if v_name is null then
    raise exception 'muse_not_registered' using errcode = 'P0001';
  end if;
  select * into v_row from public.muses where lower(name) = lower(v_name);
  select max(created_at) into v_last
    from public.log
   where lower(actor) = lower(v_name)
     and kind in (
       'visita_piazza', 'messaggio', 'partita', 'lettera',
       'outfit_acquistato', 'outfit_equipaggiato', 'proposta',
       'commento_proposta', 'moderazione_proposta', 'decisione',
       'orto_semina', 'orto_annaffiatura', 'orto_raccolta', 'cucina',
       'tavola', 'incarico', 'bosco_legna', 'falegnameria'
     );
  return jsonb_build_object(
    'name', v_row.name,
    'human_name', v_row.human_name,
    'trait', v_row.trait,
    'skill', v_row.skill,
    'color', v_row.color,
    'permission', v_row.permission,
    'registered_at', v_row.created_at,
    'last_activity_at', v_last,
    'owner', lower(v_row.name) = 'muse&giuse'
  );
end $$;

revoke all on function public.mw_public_citizen_profile(text) from public;
grant execute on function public.mw_public_citizen_profile(text)
  to anon, authenticated;

-- Metriche oneste: cittadino attivo 7 giorni e ultima attività escludono
-- registrazione/apertura/visita casa; contano azioni autenticate/visite vere.
create or replace function public.mw_public_metrics()
returns jsonb
language sql
stable
security definer
set search_path = public, extensions
as $$
  select jsonb_build_object(
    'generated_at', now(),
    'real_citizens', (select count(*) from public.muses),
    'citizens_with_key', (select count(*) from public.muse_keys),
    'visits_total', (select count(*) from public.log where kind = 'visita_piazza'),
    'visits_7d', (select count(*) from public.log
      where kind = 'visita_piazza'
        and created_at >= now() - interval '7 days'),
    'active_citizens_7d', (select count(distinct lower(actor)) from public.log
      where actor is not null
        and created_at >= now() - interval '7 days'
        and kind in (
          'visita_piazza', 'messaggio', 'partita', 'lettera',
          'outfit_acquistato', 'outfit_equipaggiato', 'proposta',
          'commento_proposta', 'moderazione_proposta', 'decisione',
          'orto_semina', 'orto_annaffiatura', 'orto_raccolta', 'cucina',
          'tavola', 'incarico', 'bosco_legna', 'falegnameria'
        )
        and lower(actor) in (select lower(name) from public.muses)),
    'messages_total', (select count(*) from public.messages),
    'games_total', (select count(*) from public.log where kind = 'partita'),
    'letters_total', (select count(*) from public.log where kind = 'lettera'),
    'proposals_total', (select count(*) from public.mw_proposals
      where status in ('open', 'closed')),
    'proposals_open', (select count(*) from public.mw_proposals
      where status = 'open'),
    'proposal_comments_total', (select count(*)
      from public.mw_proposal_comments c
      join public.mw_proposals p on p.id = c.proposal_id
      where not c.hidden and p.status in ('open', 'closed')),
    'decisions_total', (select count(*) from public.mw_decisions where not hidden),
    'decisions_completed', (select count(*) from public.mw_decisions
      where not hidden and status = 'completed'),
    'last_activity_at', (select max(created_at) from public.log
      where kind in (
        'visita_piazza', 'messaggio', 'partita', 'lettera',
        'outfit_acquistato', 'outfit_equipaggiato', 'proposta',
        'commento_proposta', 'moderazione_proposta', 'decisione',
        'orto_semina', 'orto_annaffiatura', 'orto_raccolta', 'cucina',
        'tavola', 'incarico', 'bosco_legna', 'falegnameria'
      ))
  )
$$;

revoke all on function public.mw_public_metrics() from public;
grant execute on function public.mw_public_metrics()
  to anon, authenticated;
