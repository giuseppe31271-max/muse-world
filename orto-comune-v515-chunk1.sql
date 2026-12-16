-- Orto Comune v5.15 chunk 1/2: eseguire prima questo, poi chunk 2.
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

