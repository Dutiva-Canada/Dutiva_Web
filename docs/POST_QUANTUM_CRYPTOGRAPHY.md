# Post-quantum cryptography

Added 2026-12-08. This is the transport-security posture and verification
runbook for Dutiva's production edges. It deliberately does **not** introduce
application-authored cryptography: key exchange is terminated by the hosting
providers, and a custom browser-side KEM would add key-management risk without
replacing TLS.

## Current posture

| Path                                   | Post-quantum posture                                                                                                                           | Boundary                                                                                                                                                                                      |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Browser/client → `dutiva.ca`           | TLS 1.3 can negotiate hybrid `X25519MLKEM768`; verified hybrid-only on 2026-12-08.                                                             | Terminated by Vercel. Compatible browsers negotiate it automatically; older clients can still fall back to classical key exchange.                                                            |
| Browser/client → Supabase project APIs | TLS 1.3 can negotiate hybrid `X25519MLKEM768`; verified hybrid-only on 2026-12-08.                                                             | Terminated by Supabase. Covers Auth, Data API, Storage, Realtime, and Edge Functions on the project API edge.                                                                                 |
| Direct Postgres / pooler connections   | Not part of the browser application path. Hybrid key exchange is provider-dependent and still needs endpoint-specific verification before use. | If an operator or service connects directly, use TLS with `sslmode=verify-full`; do not treat this document as proof of hybrid PQC there.                                                     |
| Edge functions → third-party APIs      | Provider- and endpoint-dependent.                                                                                                              | Each vendor controls its TLS edge. Do not claim end-to-end post-quantum protection for a third-party API unless that path is separately verified.                                             |
| Data at rest                           | AES-256 encryption remains appropriate; post-quantum migration does not require re-encrypting AES-256 data at rest.                            | Symmetric encryption is not the RSA/elliptic-curve key-exchange problem.                                                                                                                      |
| Auth tokens and signatures             | Classical asymmetric signatures remain in use.                                                                                                 | Signature migration depends on provider support for post-quantum algorithms and zero-downtime key rotation. This is important, but it is not the harvest-now/decrypt-later key-exchange risk. |

In short: **the production browser transport edges already negotiate hybrid
post-quantum key exchange where the client supports it**. The repo's job is to
verify that continuously and avoid overstating what remains outside our control.

## Verification

Run:

```bash
npm run check:post-quantum
```

Requirements: Node.js with OpenSSL 3.5+ (`node --print process.versions.openssl`).
Node.js 24.5+ and current Node.js 22 releases meet that requirement. The script
is network-bound and is deliberately **not** part of `npm run check`.

Expected shape:

```text
PASS dutiva.ca (public web edge) — TLSv1.3, X25519MLKEM768, …
PASS <project>.supabase.co (Supabase project API edge) — TLSv1.3, X25519MLKEM768, …
2/2 production TLS targets negotiated X25519MLKEM768
```

The script derives targets from `vercel.json`: the first-party origin in
`Access-Control-Allow-Origin` and every exact `*.supabase.co` host in the CSP
`connect-src`. It then requires each endpoint to complete a TLS 1.3 handshake
when the client offers **only** `X25519MLKEM768`. Passing proves the endpoint
supports the hybrid group; it does not prove that every real client negotiates
it, because browsers and networks choose their own client capabilities.

A passing run on 2026-12-08 produced:

```text
PASS dutiva.ca (public web edge) — TLSv1.3, X25519MLKEM768, TLS_AES_128_GCM_SHA256
PASS khtwpxnvziiyplaflwru.supabase.co (Supabase project API edge) — TLSv1.3, X25519MLKEM768, TLS_AES_256_GCM_SHA384
```

`.woodpecker/post-quantum.yml` runs the same check on cron/manual events.
Register a weekly cron in Woodpecker for the repo and main branch; do not make
this a pull-request gate because provider or network failure outside the diff
would otherwise block unrelated work.

## Failure triage

1. Re-run once. A single timeout can be ordinary network failure.
2. Confirm the runtime: `node --print process.versions.openssl` must be 3.5+.
3. If `dutiva.ca` fails consistently, inspect the Vercel deployment/network
   path before changing application code. TLS termination is not controlled by
   `vercel.json`.
4. If the Supabase edge fails consistently, confirm whether the project API
   hostname changed, then check provider status/documentation. Update the CSP
   and this document together if the endpoint changed.
5. Never “fix” this check by allowing a classical fallback group. The fallback
   is useful for compatibility in production, but allowing it here would make
   the test stop proving post-quantum support.

## What not to build yet

- **Do not add a browser JavaScript/WASM ML-KEM implementation as a substitute
  for TLS.** It cannot protect the initial download of itself, and it creates
  key-distribution, rotation, side-channel, and support problems TLS already
  handles better.
- **Do not claim end-to-end post-quantum encryption.** Workspace data is
  protected in transit and at rest, but the application does not currently use
  client-held end-to-end encryption keys.
- **Do not re-encrypt AES-256 data at rest as a quantum migration.** AES-256
  remains the correct symmetric primitive for stored data.
- **Do not replace auth token signatures unilaterally.** ML-DSA migration has
  to be supported by the identity provider, token consumers, and key rotation
  path.

## Provider references

- [Vercel — Encryption and TLS](https://vercel.com/docs/cdn-security/encryption)
- [Vercel — post-quantum cryptography response](https://vercel.com/blog/vercels-response-to-the-nsa-guidance-on-post-quantum-cryptography)
- [Supabase — post-quantum cryptography and your project](https://supabase.com/blog/post-quantum-cryptography-and-your-supabase-project)
- [Supabase — TLS for project APIs](https://supabase.com/docs/guides/security/tls)
