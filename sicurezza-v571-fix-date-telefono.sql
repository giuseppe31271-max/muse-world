-- Muse World v5.71 — fix falso positivo personal_data su date/orari sfida.
-- Applicare in Supabase SQL Editor (transazionale). Il frontend v5.71 usa
-- gia' il formato GG/MM/AAAA ore HH:MM, quindi la sfida funziona anche
-- prima di questa migrazione; la migrazione rende il filtro server corretto
-- anche per testi con data ISO valida, senza indebolire il blocco telefoni.
begin;
create or replace function public.mw_assert_safe_text(p_text text)
returns void language plpgsql immutable set search_path=public,extensions as $$
declare v text; v_scan text; v_digits text;
begin
  v := lower(translate(coalesce(p_text,''),
    'àáâäèéêëìíîïòóôöùúûüçñ','aaaaeeeeiiiioooouuuucn'));
  if v ~ '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}'
     or v ~ '\mhttps?://' or v ~ '\mwww\.'
     or v ~ '\m[a-z]{2}[0-9]{2}[a-z0-9]{11,30}\M' -- IBAN-like
     or v ~ '\m[a-z]{6}[0-9]{2}[a-z][0-9]{2}[a-z][0-9]{3}[a-z]\M' then -- codice fiscale-like
    raise exception 'personal_data' using errcode='P0001';
  end if;
  -- Date/orari validi non sono telefoni: rimuovili SOLO dalla copia usata
  -- per il controllo telefono (ISO AAAA-MM-GG[ HH:MM] e GG/MM/AAAA[ ore HH:MM]).
  -- Bug 28 dic 2026: la scadenza sfida "2026-12-28 21:00" veniva bloccata
  -- come personal_data. Telefoni veri restano bloccati: dopo la rimozione
  -- delle sole date valide, una sequenza telefonica resta visibile.
  v_scan := regexp_replace(v,
    '\m[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])([[:space:]]+([01][0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?)?\M',
    ' ', 'g');
  v_scan := regexp_replace(v_scan,
    '\m(0[1-9]|[12][0-9]|3[01])/(0[1-9]|1[0-2])/[0-9]{4}([[:space:]]+(ore[[:space:]]+)?([01][0-9]|2[0-3]):[0-5][0-9])?\M',
    ' ', 'g');
  -- Telefono: sequenza lunga con separatori, non semplici anni/prezzi.
  v_digits := regexp_replace(v_scan,'[^0-9+]','','g');
  if v_scan ~ '(\+?[0-9][0-9 .()-]{7,}[0-9])'
     and length(regexp_replace(v_digits,'[^0-9]','','g')) >= 9 then
    raise exception 'personal_data' using errcode='P0001';
  end if;
  if v ~ '\m(cazzo|cazzi|cazzata|stronzo|stronza|stronzi|merda|puttana|puttane|troia|troie|coglione|coglioni|bastardo|bastarda|vaffanculo|fanculo|frocio|frocia|culattone|ricchione|ritardato|ritardata|mongoloide|negro|negra|handicappato|suicidati|ammazzati|impiccati)\M'
     or v like '%ti ammazzo%' or v like '%ti uccido%' or v like '%ti taglio la gola%'
     or v like '%devi morire%' or v like '%devono morire%' or v like '%morte agli%'
     or v like '%porco dio%' or v like '%dio cane%' or v like '%porca madonna%'
     or v like '%pezzo di merda%' or v like '%testa di cazzo%'
     or v like '%figlio di puttana%' or v like '%figlia di puttana%' then
    raise exception 'content_blocked' using errcode='P0001';
  end if;
end $$;
revoke all on function public.mw_assert_safe_text(text) from public,anon,authenticated;
commit;
-- Test attesi dopo applicazione (SQL Editor):
-- select public.mw_assert_safe_text('scadenza 2026-12-28 21:00'); -- ok
-- select public.mw_assert_safe_text('scadenza 28/12/2026 ore 21:00'); -- ok
-- select public.mw_assert_safe_text('chiamami 333 123 4567'); -- personal_data
-- select public.mw_assert_safe_text('chiamami +39 333 1234567'); -- personal_data
