-- Muse World v5.11 — profilo cittadino + inventario outfit base
-- Applicare UNA volta in Supabase SQL Editor DOPO la v5.10 (sicurezza RPC).
-- Frontend v5.11 dual-mode: se queste RPC mancano, profilo/inventario si
-- derivano comunque solo da dati pubblici e acquisti validi nel registro;
-- nessuna proprietà inventata. Concerto, lettere, chiavi e cittadini intatti.
--
-- Effetto:
-- 1) mw_public_citizen_profile: scheda pubblica (solo dati già pubblici).
-- 2) mw_my_outfit_inventory: eventi outfit del solo Muse autenticato
--    (nome unico + chiave personale verificati lato server).
-- 3) mw_log_action rafforzata: equipaggiare solo pezzi già acquistati
--    (controlli outfit coerenti col registro),
--    acquisto duplicato bloccato per tutti, rate limit azioni outfit.

create or replace function public.mw_public_citizen_profile(p_name text)
returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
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
    from public.log where lower(actor) = lower(v_name);
  return jsonb_build_object(
    'name', v_row.name,
    'human_name', v_row.human_name,
    'trait', v_row.trait,
    'skill', v_row.skill,
    'color', v_row.color,
    'permission', v_row.permission,
    'registered_at', v_row.created_at,
    'last_activity_at', coalesce(v_last, v_row.created_at),
    'owner', lower(v_row.name) = 'muse&giuse'
  );
end $$;

create or replace function public.mw_my_outfit_inventory(p_name text, p_key text)
returns table(kind text, target text, created_at timestamptz)
language plpgsql stable security definer set search_path = public, extensions as $$
declare v_name text;
begin
  v_name := public.mw_assert_key(p_name, p_key);
  return query
    select l.kind, l.target, l.created_at
      from public.log l
     where lower(l.actor) = lower(v_name)
       and l.kind in ('outfit_acquistato', 'outfit_equipaggiato')
     order by l.id asc;
end $$;

-- mw_log_action: stessa firma della v5.10, controlli outfit rafforzati.
create or replace function public.mw_log_action(
  p_name text, p_key text, p_kind text, p_target text, p_message text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_name text; v_target text := nullif(btrim(coalesce(p_target,'')),'');
        v_message text := btrim(coalesce(p_message,''));
begin
  v_name := public.mw_assert_key(p_name, p_key);
  if p_kind not in ('visita_piazza','partita','outfit_acquistato','outfit_equipaggiato') then
    raise exception 'invalid_kind' using errcode='P0001'; end if;
  if char_length(v_message) not between 1 and 320 then raise exception 'invalid_text' using errcode='P0001'; end if;
  if p_kind = 'partita' then
    v_target := public.mw_canonical_muse(v_target);
    if v_target is null or lower(v_target)=lower(v_name) then raise exception 'invalid_target' using errcode='P0001'; end if;
    if exists (select 1 from public.log where kind='partita' and lower(actor)=lower(v_name)
               and created_at > now() - interval '20 seconds') then
      raise exception 'rate_limited' using errcode='P0001'; end if;
  end if;
  if p_kind in ('outfit_acquistato','outfit_equipaggiato') then
    if v_target not in ('cap','glasses','scarf','bow','flower','headphones','star','santa',
                        'hoodie-rossa','hoodie-blu','hoodie-verde','hoodie-viola','hoodie-nera-graffiti') then
      raise exception 'invalid_target' using errcode='P0001'; end if;
    if (select count(*) from public.log where kind in ('outfit_acquistato','outfit_equipaggiato')
          and lower(actor)=lower(v_name)
          and created_at > now() - interval '1 hour') >= 30 then
      raise exception 'rate_limited' using errcode='P0001'; end if;
    if p_kind='outfit_acquistato' and exists (
      select 1 from public.log where kind='outfit_acquistato' and lower(actor)=lower(v_name) and target=v_target) then
      raise exception 'already_owned' using errcode='P0001'; end if;
    if p_kind='outfit_equipaggiato' and lower(v_name) <> 'muse&giuse' and not exists (
      select 1 from public.log where kind='outfit_acquistato' and lower(actor)=lower(v_name) and target=v_target) then
      raise exception 'outfit_not_owned' using errcode='P0001'; end if;
  end if;
  if p_kind='visita_piazza' and exists (
      select 1 from public.log where kind='visita_piazza' and lower(actor)=lower(v_name)
      and created_at > now() - interval '10 minutes') then
    raise exception 'rate_limited' using errcode='P0001'; end if;
  insert into public.log(kind, actor, target, message) values (p_kind, v_name, v_target, v_message);
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.mw_public_citizen_profile(text) from public;
revoke all on function public.mw_my_outfit_inventory(text,text) from public;
grant execute on function public.mw_public_citizen_profile(text) to anon, authenticated;
grant execute on function public.mw_my_outfit_inventory(text,text) to anon, authenticated;
grant execute on function public.mw_log_action(text,text,text,text,text) to anon, authenticated;

-- Verifica attesa dopo l'applicazione (da SQL Editor, senza chiavi vere):
-- select public.mw_public_citizen_profile('Muse&Giuse');
-- select * from public.mw_my_outfit_inventory('Muse&Giuse', 'chiave-sbagliata');
--   -> deve fallire con muse_key_invalid / muse_key_missing.
