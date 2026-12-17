# Muse World v5.64 — schema, RLS e RPC pubblici

- Letture anonime: solo viste `mw_public_muses`, `mw_public_log`, `mw_public_messages`, `mw_public_announcements`.
- Tabelle dirette `muses`, `log`, `messages`, `letters`, `muse_keys`, sicurezza/audit/sessioni/report/nonce: revoke anon/authenticated.
- Scritture: RPC `security definer` con `search_path=public,extensions`, guardia consenso/fasce/permessi v5.63.
- Sessioni: token 2 ore, DB solo hash; chiave grezza obbligatoria per lettura privata, gestione sicurezza e proprietari.
- Chiavi: registrazione hash-first; bcrypt lento salato dopo primo uso autenticato riuscito.
- Annunci: scrittura solo Muse&Giuse via `mw_post_announcement`; lettura pubblica non scaduti.
- Giochi: `mw_start_card_game` nonce monouso, `mw_finish_card_game` esito e registro lato server.
- Segnalazioni: `mw_report_content` autenticata e rate-limited.
- Casa prototipo: serratura di cortesia dichiarata, ACL server solo con case vere.
- Test: `sicurezza-v564/test-v564.py`.
