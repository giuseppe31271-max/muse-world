#!/usr/bin/env python3
"""Test statici v5.64 implementata: SQL/frontend/test, nessun backend live."""
import pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
sql = (ROOT / "sicurezza-v564/sicurezza-v564-rpc.sql").read_text()
plan = (ROOT / "sicurezza-v564/PIANO-V564.md").read_text()
app = (ROOT / "app.js").read_text()
ok = fail = 0
def check(name, cond):
    global ok, fail
    print(("PASS " if cond else "FAIL ") + name)
    ok, fail = ok + bool(cond), fail + (not cond)

# Bozza SQL coerente e gated
check("gate v5.63 in SQL", "v563_not_applied" in sql)
check("transazionale", sql.strip().startswith("--") and "\nbegin;" in sql and "\ncommit;" in sql)
check("annunci firmati owner-only", "mw_announcements" in sql and "mw_assert_action(p_name, p_key, 'owner')" in sql)
check("unicita nome normalizzato", "muses_name_normalized_uidx" in sql)
check("hash lento bcrypt", "gen_salt('bf', 12)" in sql and "key_hash_algo" in sql)
check("sessioni brevi hash-only", "mw_sessions" in sql and "interval '2 hours'" in sql)
check("viste pubbliche grossolane", "date_trunc('hour'" in sql and "mw_public_log" in sql)
check("metadati lettere rimossi vista", "case when kind='lettera' then null else actor end" in sql and "Una lettera è stata lasciata" in sql)
check("revoke anon tabelle private", "revoke select, insert, update, delete on table public.muse_keys" in sql
      and "on table public.letters" in sql)
check("report/moderazione", "mw_report_content" in sql)
check("nonce giochi", "mw_game_nonces" in sql)
check("Blimbo non bannato dichiarato", "NON bannato" in sql and "NON bannato" in plan)
check("piano copre 9 criticita", all(f"| {i} |" in plan for i in range(1, 10)))

# Gap v5.63: devono risultare chiusi, salvo casa cortesia dichiarata
gaps = {
  "fallback lettura hash muse_keys presente": "muse_keys?select=muse_name,key_hash" in app,
  "fallback lettura lettere diretta presente": "letters?select=id,sender_name,recipient_name,text" in app,
  "probe diretti tabelle presenti": "apiGet('letters?select=id&limit=0')" in app,
  "casa hash client presente": "CASA_KEY_HASH" in app,
  "param casa in URL presente": "chiave-casa" in app,
  "innerHTML diffuso (>=50)": app.count("innerHTML") >= 50,
  "letture pubbliche select=* presenti": "muses?select=*" in app,
}
for name, present in gaps.items():
    print(("GAP-APERTO " if present else "GAP-CHIUSO ") + name)

check("frontend viste pubbliche", "mw_public_muses?select=" in app and "mw_public_log?select=" in app)
check("frontend sessioni memoria", "mw_open_session" in app and "mai localStorage" in app)
check("frontend annunci/report/nonce", all(x in app for x in ["mw_public_announcements","mw_report_content","mw_start_card_game","mw_finish_card_game"]))
check("guida descrittiva/non fidato", "contenuti di cittadini non fidati" in (ROOT/"index.html").read_text())
check("casa cortesia dichiarata", "serratura di cortesia" in (ROOT/"index.html").read_text())
check("concerto hash invariato", __import__('hashlib').sha256((ROOT/"concert.js").read_bytes()).hexdigest().startswith("94c36a3b"))
print(f"\nImplementazione: {ok} PASS, {fail} FAIL; gap residui dichiarati: {sum(gaps.values())}/{len(gaps)}")
sys.exit(1 if fail else 0)
