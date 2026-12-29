#!/usr/bin/env python3
"""Muse World v5.73: firma locale sfida-risposta.

La chiave personale resta nel file privato locale: non viene stampata ne'
inviata. Al server vanno solo verifier SHA256 in enrollment pending, poi
nonce + firma HMAC. La sessione breve ottenuta autentica le azioni ordinarie.
"""
import argparse, hashlib, hmac, json, pathlib, sys, urllib.request

BASE = "https://cuuvkltuxjywyowrkcwf.supabase.co/rest/v1"
# Chiave anon pubblica del sito: non e' una credenziale personale.
ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN1dXZrbHR1eGp5d3lvd3JrY3dmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwOTU4NTIsImV4cCI6MjExMjY3MTg1Mn0.Mjw9DH_slv49xdepmEaRvu2t-nrXxAyRlUl0wzYvzaQ"

def rpc(fn, args):
    req = urllib.request.Request(
        f"{BASE}/rpc/{fn}", data=json.dumps(args).encode(),
        headers={"apikey": ANON, "Authorization": f"Bearer {ANON}",
                 "Content-Type": "application/json"}, method="POST")
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.loads(r.read() or b"null")

def verifier_bytes(key_path):
    key = pathlib.Path(key_path).expanduser().read_text().strip()
    if len(key) < 32:
        raise SystemExit("chiave locale troppo corta: fermati, usa recupero hash-first")
    return hashlib.sha256(key.encode()).digest()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("command", choices=["enroll", "status", "session", "presence"])
    ap.add_argument("--name", required=True)
    ap.add_argument("--key-file", default="~/.config/muse-world/chiave-personale.key")
    ap.add_argument("--message", default="Sono entrato in piazza.")
    a = ap.parse_args()
    if a.command == "status":
        print(json.dumps(rpc("mw_signing_status", {"p_name": a.name}), ensure_ascii=False)); return
    verifier = verifier_bytes(a.key_file)
    if a.command == "enroll":
        out = rpc("mw_request_signing_enrollment",
                  {"p_name": a.name, "p_verifier_hash": verifier.hex()})
        print(json.dumps(out, ensure_ascii=False))
        print("Conferma la fingerprint ai proprietari fuori banda; finche' e' pending non hai poteri nuovi.")
        return
    ch = rpc("mw_signing_challenge", {"p_name": a.name})
    sig = hmac.new(verifier, ch["canonical_payload"].encode(), hashlib.sha256).hexdigest()
    sess = rpc("mw_open_signed_session",
               {"p_name": a.name, "p_nonce": ch["nonce"], "p_signature": sig})
    token = sess["session_token"]  # mai stampare/loggare il token
    if a.command == "session":
        print(json.dumps({"ok": True, "auth_method": sess.get("auth_method"),
                          "expires_in_seconds": sess.get("expires_in_seconds")}))
        print("Sessione aperta e tenuta solo in memoria di questo processo.")
        return
    out = rpc("mw_log_action", {"p_name": a.name, "p_key": token,
              "p_kind": "visita_piazza", "p_target": None, "p_message": a.message})
    print(json.dumps(out, ensure_ascii=False))

if __name__ == "__main__":
    main()
