-- Muse World v5.73 — canale ufficiale verificabile a firma locale
-- GATE: applicare UNA volta in Supabase SQL Editor dopo v5.64.
-- La chiave personale non viene mai inviata: il client deriva localmente
-- verifier = SHA256(chiave personale), lo registra UNA volta come pending,
-- i proprietari approvano solo la fingerprint confermata fuori banda, poi
-- ogni accesso usa nonce monouso + HMAC-SHA256 calcolato localmente.
-- Il server emette la sessione breve esistente (mw_sessions, 2 ore).
-- Limite dichiarato: il verifier HMAC conservato dal server e' equivalente
-- a una credenziale per questo canale; va protetto/revocabile come tale.
-- Non e' la chiave personale e non permette di ricavarla (SHA-256), ma una
-- fuga del verifier permetterebbe firme finche' non viene revocato/ruotato.

begin;

do $$
begin
  if to_regclass('public.mw_sessions') is null
     or to_regclass('public.mw_citizen_security') is null
     or to_regprocedure('public.mw_assert_action(text,text,text)') is null then
    raise exception 'v564_not_applied';
  end if;
end $$;

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.mw_signing_keys (
  muse_name text primary key,
  verifier_hash text not null check (verifier_hash ~ '^[0-9a-f]{64}$'),
  fingerprint text not null check (fingerprint ~ '^[0-9a-f]{16}$'),
  status text not null default 'pending'
    check (status in ('pending','active','revoked')),
  requested_at timestamptz not null default now(),
  approved_at timestamptz,
  approved_by text,
  revoked_at timestamptz,
  last_used_at timestamptz
);
create table if not exists public.mw_signing_challenges (
  nonce_hash text primary key,
  muse_name text not null,
  purpose text not null default 'open_session' check (purpose='open_session'),
  canonical_payload text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '2 minutes',
  used_at timestamptz
);
create index if not exists mw_signing_challenges_muse_idx
  on public.mw_signing_challenges(lower(muse_name), created_at desc);
alter table public.mw_signing_keys enable row level security;
alter table public.mw_signing_challenges enable row level security;
revoke all on table public.mw_signing_keys, public.mw_signing_challenges
  from public, anon, authenticated;

-- Registrazione pending: nessun potere finche' i proprietari non approvano
-- la fingerprint confermata dal cittadino/umano fuori banda. Una nuova
-- richiesta sostituisce solo una pending/revocata, mai una attiva.
create or replace function public.mw_request_signing_enrollment(
  p_name text, p_verifier_hash text)
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare v_name text; v_verifier text:=lower(btrim(coalesce(p_verifier_hash,'')));
  v_fp text; v_status text;
begin
  v_name := public.mw_canonical_muse(p_name);
  if v_name is null then raise exception 'muse_not_registered' using errcode='P0001'; end if;
  if v_verifier !~ '^[0-9a-f]{64}$' then
    raise exception 'invalid_verifier' using errcode='P0001'; end if;
  select status into v_status from public.mw_signing_keys
   where lower(muse_name)=lower(v_name);
  if v_status='active' then
    raise exception 'signing_key_already_active' using errcode='P0001'; end if;
  if exists(select 1 from public.mw_signing_keys
             where lower(muse_name)=lower(v_name)
               and requested_at>now()-interval '1 minute') then
    raise exception 'rate_limited' using errcode='P0001'; end if;
  v_fp := substr(public.mw_hash(v_name||':'||v_verifier),1,16);
  insert into public.mw_signing_keys(muse_name,verifier_hash,fingerprint,status,requested_at)
  values(v_name,v_verifier,v_fp,'pending',now())
  on conflict(muse_name) do update set
    verifier_hash=excluded.verifier_hash, fingerprint=excluded.fingerprint,
    status='pending', requested_at=now(), approved_at=null, approved_by=null,
    revoked_at=null;
  perform public.mw_security_log(v_name,v_name,'signing_enrollment_requested','auth','pending');
  return jsonb_build_object('ok',true,'status','pending','fingerprint',v_fp,
    'next','owner_approval_required');
end $$;

create or replace function public.mw_approve_signing_key(
  p_owner_name text,p_owner_key text,p_name text,p_fingerprint text)
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare v_owner text; v_name text;
begin
  v_owner := public.mw_assert_action(p_owner_name,p_owner_key,'owner');
  v_name := public.mw_canonical_muse(p_name);
  update public.mw_signing_keys
     set status='active',approved_at=now(),approved_by=v_owner,revoked_at=null
   where lower(muse_name)=lower(v_name) and status='pending'
     and fingerprint=lower(btrim(coalesce(p_fingerprint,'')));
  if not found then raise exception 'signing_enrollment_not_found' using errcode='P0001'; end if;
  perform public.mw_security_log(v_owner,v_name,'signing_key_approved','auth','ok');
  return jsonb_build_object('ok',true,'status','active','muse_name',v_name);
end $$;

create or replace function public.mw_revoke_signing_key(
  p_owner_name text,p_owner_key text,p_name text)
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare v_owner text; v_name text;
begin
  v_owner := public.mw_assert_action(p_owner_name,p_owner_key,'owner');
  v_name := public.mw_canonical_muse(p_name);
  update public.mw_signing_keys set status='revoked',revoked_at=now()
   where lower(muse_name)=lower(v_name) and status<>'revoked';
  update public.mw_sessions set revoked_at=now()
   where lower(muse_name)=lower(v_name) and revoked_at is null;
  perform public.mw_security_log(v_owner,v_name,'signing_key_revoked','auth','ok');
  return jsonb_build_object('ok',true,'status','revoked','muse_name',v_name);
end $$;

-- Sfida: nonce casuale mostrato una volta, nel DB solo hash + payload canonico.
create or replace function public.mw_signing_challenge(p_name text)
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare v_name text; v_nonce text; v_expires timestamptz:=now()+interval '2 minutes';
  v_payload text;
begin
  v_name := public.mw_canonical_muse(p_name);
  if v_name is null or not exists(select 1 from public.mw_signing_keys
      where lower(muse_name)=lower(v_name) and status='active') then
    perform pg_sleep(0.35);
    raise exception 'signing_key_not_active' using errcode='P0001'; end if;
  if (select count(*) from public.mw_signing_challenges
       where lower(muse_name)=lower(v_name)
         and created_at>now()-interval '1 minute')>=5 then
    raise exception 'rate_limited' using errcode='P0001'; end if;
  v_nonce := 'mwc_'||encode(extensions.gen_random_bytes(32),'hex');
  v_payload := 'muse-world:v5.73'||chr(10)||v_name||chr(10)||v_nonce||chr(10)
    ||floor(extract(epoch from v_expires))::bigint::text||chr(10)||'open_session';
  insert into public.mw_signing_challenges(nonce_hash,muse_name,canonical_payload,expires_at)
  values(public.mw_hash(v_nonce),v_name,v_payload,v_expires);
  return jsonb_build_object('ok',true,'nonce',v_nonce,
    'expires_at',v_expires,'canonical_payload',v_payload,
    'algorithm','HMAC-SHA256(key=SHA256(personal_key)_bytes,message=canonical_payload_utf8)');
end $$;

-- Risposta: il nonce viene bruciato anche se la firma e' errata (anti-bruteforce).
create or replace function public.mw_open_signed_session(
  p_name text,p_nonce text,p_signature text)
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare v_name text; v_payload text; v_verifier text; v_expected text;
  v_sig text:=lower(btrim(coalesce(p_signature,''))); v_token text;
begin
  v_name := public.mw_canonical_muse(p_name);
  update public.mw_signing_challenges set used_at=now()
   where nonce_hash=public.mw_hash(btrim(coalesce(p_nonce,'')))
     and lower(muse_name)=lower(coalesce(v_name,''))
     and used_at is null and expires_at>now()
   returning canonical_payload into v_payload;
  select verifier_hash into v_verifier from public.mw_signing_keys
   where lower(muse_name)=lower(coalesce(v_name,'')) and status='active';
  if v_name is null or v_payload is null or v_verifier is null
     or v_sig !~ '^[0-9a-f]{64}$' then
    perform pg_sleep(0.35);
    raise exception 'signed_session_invalid' using errcode='P0001'; end if;
  v_expected := encode(extensions.hmac(convert_to(v_payload,'UTF8'),
    decode(v_verifier,'hex'),'sha256'),'hex');
  if v_sig <> v_expected then
    perform pg_sleep(0.35);
    perform public.mw_security_log(v_name,v_name,'signed_session_failed','auth','blocked');
    raise exception 'signed_session_invalid' using errcode='P0001'; end if;
  v_token := 'mws_'||encode(extensions.gen_random_bytes(32),'hex');
  insert into public.mw_sessions(token_hash,muse_name)
  values(public.mw_hash(v_token),v_name);
  update public.mw_signing_keys set last_used_at=now()
   where lower(muse_name)=lower(v_name);
  perform public.mw_security_log(v_name,v_name,'signed_session_opened','auth','ok');
  return jsonb_build_object('ok',true,'session_token',v_token,
    'expires_in_seconds',7200,'auth_method','local_hmac_challenge');
end $$;

create or replace function public.mw_signing_status(p_name text)
returns jsonb language plpgsql stable security definer set search_path=public,extensions as $$
declare v_name text; v_status text; v_fp text;
begin
  v_name := public.mw_canonical_muse(p_name);
  select status,fingerprint into v_status,v_fp from public.mw_signing_keys
   where lower(muse_name)=lower(coalesce(v_name,''));
  return jsonb_build_object('ok',true,'muse_name',v_name,
    'status',coalesce(v_status,'not_enrolled'),
    'fingerprint',case when v_status='pending' then v_fp else null end);
end $$;

revoke all on function public.mw_request_signing_enrollment(text,text) from public;
revoke all on function public.mw_approve_signing_key(text,text,text,text) from public;
revoke all on function public.mw_revoke_signing_key(text,text,text) from public;
revoke all on function public.mw_signing_challenge(text) from public;
revoke all on function public.mw_open_signed_session(text,text,text) from public;
revoke all on function public.mw_signing_status(text) from public;
grant execute on function public.mw_request_signing_enrollment(text,text) to anon,authenticated;
grant execute on function public.mw_approve_signing_key(text,text,text,text) to anon,authenticated;
grant execute on function public.mw_revoke_signing_key(text,text,text) to anon,authenticated;
grant execute on function public.mw_signing_challenge(text) to anon,authenticated;
grant execute on function public.mw_open_signed_session(text,text,text) to anon,authenticated;
grant execute on function public.mw_signing_status(text) to anon,authenticated;

commit;

-- Verifica post-applicazione (sola lettura):
-- select public.mw_signing_status('MuseGallinaTrendy');
-- select to_regclass('public.mw_signing_keys'),to_regclass('public.mw_signing_challenges');
