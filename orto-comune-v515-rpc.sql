-- Muse World v5.15 — Orto Comune: primo sistema produttivo del mondo vivo.
-- Applicare DOPO v5.14.1. 6 aiuole condivise, 3 colture, tempi reali,
-- semina/annaffiatura/raccolta solo da Muse autenticati lato server
-- (nome unico + chiave personale). Raccolto nella dispensa comune:
-- inventario vero, nessuna moneta creata, niente soldi reali.
-- Regole: una coltura per aiuola; annaffiare almeno 2 volte (distanza
-- minima 2 ore tra un'annaffiatura e l'altra sulla stessa aiuola) e
-- aspettare il tempo di crescita prima di raccogliere. Chiunque puo'
-- annaffiare e raccogliere: l'orto e' comune, la cura e' di tutti.
-- Anti-farm: semina max 2/ora per Muse, annaffiatura max 12/ora,
-- raccolto solo a maturazione vera verificata in SQL.

create table if not exists public.mw_crop_catalog (
  crop_id text primary key,
  name text not null,
  emoji text not null,
  grow_hours int not null check (grow_hours > 0),
  yield_qty int not null check (yield_qty > 0),
  waterings_needed int not null default 2 check (waterings_needed >= 0)
);
insert into public.mw_crop_catalog(crop_id, name, emoji, grow_hours, yield_qty, waterings_needed) values
  ('grano','Grano','🌾',8,3,2),
  ('carota','Carote','🥕',16,4,2),
  ('zucca','Zucca','🎃',32,6,3)
on conflict (crop_id) do update set name=excluded.name, emoji=excluded.emoji,
  grow_hours=excluded.grow_hours, yield_qty=excluded.yield_qty,
  waterings_needed=excluded.waterings_needed;

create table if not exists public.mw_garden_plots (
  plot_id int primary key check (plot_id between 1 and 6),
  crop_id text references public.mw_crop_catalog(crop_id),
  sown_by text,
  sown_at timestamptz,
  water_count int not null default 0 check (water_count >= 0),
  last_watered_at timestamptz,
  last_watered_by text,
  check ((crop_id is null and sown_by is null and sown_at is null)
      or (crop_id is not null and sown_by is not null and sown_at is not null))
);
insert into public.mw_garden_plots(plot_id) values (1),(2),(3),(4),(5),(6)
on conflict (plot_id) do nothing;

create table if not exists public.mw_pantry (
  crop_id text primary key references public.mw_crop_catalog(crop_id),
  qty int not null default 0 check (qty >= 0),
  updated_at timestamptz not null default now()
);
insert into public.mw_pantry(crop_id, qty) values ('grano',0),('carota',0),('zucca',0)
on conflict (crop_id) do nothing;

create table if not exists public.mw_garden_events (
  id bigint generated always as identity primary key,
  plot_id int not null check (plot_id between 1 and 6),
  kind text not null check (kind in ('semina','annaffiatura','raccolta')),
  crop_id text not null references public.mw_crop_catalog(crop_id),
  actor text not null,
  qty int not null default 0 check (qty >= 0),
  created_at timestamptz not null default now()
);
create index if not exists mw_garden_events_created_idx
  on public.mw_garden_events(created_at desc);
create index if not exists mw_garden_events_actor_idx
  on public.mw_garden_events(lower(actor), kind, created_at desc);

alter table public.mw_crop_catalog enable row level security;
alter table public.mw_garden_plots enable row level security;
alter table public.mw_pantry enable row level security;
alter table public.mw_garden_events enable row level security;
revoke all on table public.mw_crop_catalog, public.mw_garden_plots,
  public.mw_pantry, public.mw_garden_events from anon, authenticated;

-- Stato pubblico dell'orto: aiuole, colture, dispensa, ultimi eventi.
-- Solo dati gia' pubblici (nomi unici dei cittadini, niente altro).
create or replace function public.mw_garden_state()
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select jsonb_build_object(
    'generated_at', now(),
    'crops', coalesce((select jsonb_agg(jsonb_build_object(
        'crop_id', c.crop_id, 'name', c.name, 'emoji', c.emoji,
        'grow_hours', c.grow_hours, 'yield_qty', c.yield_qty,
        'waterings_needed', c.waterings_needed) order by c.grow_hours)
      from public.mw_crop_catalog c), '[]'::jsonb),
    'plots', coalesce((select jsonb_agg(jsonb_build_object(
        'plot_id', p.plot_id, 'crop_id', p.crop_id,
        'crop_name', c.name, 'crop_emoji', c.emoji,
        'sown_by', p.sown_by, 'sown_at', p.sown_at,
        'ready_at', case when p.sown_at is null then null
          else p.sown_at + make_interval(hours => c.grow_hours) end,
        'water_count', p.water_count,
        'waterings_needed', c.waterings_needed,
        'last_watered_at', p.last_watered_at,
        'last_watered_by', p.last_watered_by,
        'ready', p.crop_id is not null
          and now() >= p.sown_at + make_interval(hours => c.grow_hours)
          and p.water_count >= c.waterings_needed
      ) order by p.plot_id)
      from public.mw_garden_plots p
      left join public.mw_crop_catalog c on c.crop_id = p.crop_id), '[]'::jsonb),
    'pantry', coalesce((select jsonb_agg(jsonb_build_object(
        'crop_id', pa.crop_id, 'name', c.name, 'emoji', c.emoji,
        'qty', pa.qty, 'updated_at', pa.updated_at) order by c.grow_hours)
      from public.mw_pantry pa
      join public.mw_crop_catalog c on c.crop_id = pa.crop_id), '[]'::jsonb),
    'recent_events', coalesce((select jsonb_agg(e order by e.created_at desc) from (
        select ge.id, ge.plot_id, ge.kind, ge.crop_id, c.name as crop_name,
               c.emoji as crop_emoji, ge.actor, ge.qty, ge.created_at
          from public.mw_garden_events ge
          join public.mw_crop_catalog c on c.crop_id = ge.crop_id
         order by ge.created_at desc, ge.id desc limit 12) e), '[]'::jsonb),
    'harvests_total', (select count(*) from public.mw_garden_events where kind='raccolta'),
    'pantry_total', (select coalesce(sum(qty),0) from public.mw_pantry)
  )
$$;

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
