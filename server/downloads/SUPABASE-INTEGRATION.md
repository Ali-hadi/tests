# Private originals: Vercel + Supabase integration (unconfigured)

This is a staging-only source patch. It uses Node.js native Fetch, no new npm dependency. The Vercel standalone Web Handler at `api/download-original.mjs` defaults to closed; deployment is not authorized by this documentation. Copy the source paths into a **separate tested staging branch** without replacing the existing gallery or utilities. Do not deploy until the actual eligible commercial hosting plan is verified.

## Server-only Vercel environment variables

| Variable | Value / purpose |
|---|---|
| `AITOUCH_DOWNLOADS_ENABLED` | **false** or absent until all gates are passed; explicit literal `true` enables issuance |
| `AITOUCH_SUPABASE_URL` | Assigned project origin (HTTPS, ordinary `<project-ref>.supabase.co` URL, no slash path/query). |
| `AITOUCH_SUPABASE_PUBLISHABLE_KEY` | Project publishable `sb_publishable_...` key, or legacy **anon** JWT; used only for authenticating the customer's access token with Supabase Auth. |
| `AITOUCH_SUPABASE_SECRET_KEY` | Project server secret `sb_secret_...`, or legacy **service_role** JWT. Keep only in Vercel secret configuration. Never in any `VITE_...`, browser bundle, repo, screenshot, chat, or log. Prefer dedicated project and secret key. |
| `AITOUCH_ORIGINALS_BUCKET` | Private bucket ID containing only approved original media. |
| `AITOUCH_SITE_ORIGINS` | Comma-separated exact approved HTTPS origins; for production `https://aitouchsolutions.com`; only explicitly approved preview origins can be added. |

Missing/malformed variables, wrong project origin, invalid key type, or disabled flag => HTTP 503, no network call. New API keys are passed in `apikey`, not Bearer. Legacy role JWTs use `apikey` and the corresponding Bearer for privileged operations; the user's Bearer never accompanies an elevated key.

## Database + bucket preparation (owner approval required; no changes made)

1. On an approved **separate Supabase test project**, run the application's existing `server/downloads/schema.sql` then staged `reserve-video-v2.sql` then `supabase-rpc.sql`. The final wrappers (public schema for PostgREST REST RPC) execute only under `service_role`; revoke PUBLIC, anon and authenticated grants. Verify actual privileges, RLS and roles in the deployed project. Do not expose `downloads_private` to general API access.
2. Create a private Storage bucket with no public/anon/authenticated read/list/write policy. Confirm the endpoint sees bucket metadata `public === false`. Upload originals only into private object paths `originals/<clip-id>.mp4`, with attachment/MP4 metadata, after real free-tier budget checks and owner's approved scope. No full originals in a public GitHub repository or static site build. Do not upload from this patch.
3. Register each verified original in `downloads_private.video_catalog` using a server-side admin workflow with real byte size, truthful ID, exact object key, and active status only after successful upload/readback. Example format (illustrative, not real media):
   `insert into downloads_private.video_catalog(clip_id,object_key,byte_size,active) values ('approved-clip','originals/approved-clip.mp4',86400,true);`
4. Configure the singleton `downloads_private.video_budget_config` with explicit tested `max_grants` and `max_reserved_bytes` based on actual plan limits; no default budget is seeded, so missing config fails closed. Per-account 10 grants are reset by PostgreSQL's Pakistan date; global cap covers new reserved bytes/grants (idempotent retry does not add usage). Provider hard spending/egress controls and actual usage monitoring remain required because signed URL replay within TTL can transfer additional bytes.
5. Supabase Auth public customers: configure a verified registered-account provider (approved OAuth or custom SMTP; default email sender is team-only and rate-limited). User access token must come from real sign-in. The backend calls `/auth/v1/user`, requires confirmed non-anonymous authenticated account, and never trusts a caller-supplied ownerId. Implement anti-abuse registration throttling and account verification; a per-account quota is not guaranteed one per human.
6. Test the actual DB under 20 parallel independent connections (10 grants and only 10; duplicate/replay behavior; owner separation; budget exhaustion; rollover; role and bucket denial), real Auth, actual Storage signed URL behavior and Safari/mobile attachment download. Then, and only then, enable `AITOUCH_DOWNLOADS_ENABLED=true`.

## Client contract

`POST /api/download-original` with content-type `application/json`, exact body `{"clipId":"approved-clip","requestId":"opaque-uuid"}` and `Authorization: Bearer <customer access token>`. Use a stable request ID on transport retry. A 200 response contains `url`, `remaining`, and `expiresAtMs`. URL is private HTTPS signed GET with attachment hint, no-store response, exact provider origin/key and actual issued signed-token expiry <= DB's first-grant 60-second deadline; retries within that deadline don't consume another slot or reset it. Expired same request returns 410; new user-initiated request consumes a new slot. The signature can briefly be replayed or shared by its holder, and legitimate downloaded files can be copied. This is download-grant enforcement, not DRM. 401 sign in; 404 unknown clip; 409 reused request ID with different clip; 429 quota; 503 not configured/unavailable or global budget exceeded. Don't show the signed URL in share buttons, logs, links/indexable HTML, analytics, caches, or public manifest.
 
Do not fetch full originals for preview. Keep separate watermarked/lower-resolution preview media, with direct storage host under provider's terms. Keep public share URL to gallery clip landing page.

## Payments

All paid-tool checkout, bank/QR instructions, and settlement acceptance **remain disabled**. This endpoint serves only video grants and cannot accept money or issue paid tool entitlements. Once owner provides verified payee information and accepts workflow (currency, refund policy and actual settlement process), implement a separate authenticated order/payment endpoint with unique real bank/merchant reference, correct amount/currency, server-verifiable settlement, admin audit and no client-side payment-success trust. Online tool use remains free.

## Test command and limitations

`node --test server/downloads/secure-download-handler.test.mjs server/downloads/supabase-provider.test.mjs`

17 passing local tests; mock HTTP transport, controlled time, no actual external calls, mock transaction state only. SQL migrations not executed; actual Postgres transactional correctness, Supabase project credentials/auth/provider APIs/bucket ACL/signed JWT shape and Vercel deployed behavior remain unverified. AITOUCH_DOWNLOADS_ENABLED stays off until production acceptance. No account setup, provider API calls, media upload, money receipt, branch push, DNS, or deployment performed.

Official references:
- https://vercel.com/docs/functions/runtimes/node-js
- https://supabase.com/docs/reference/javascript/auth-getuser
- https://supabase.com/docs/guides/getting-started/api-keys
- https://supabase.com/docs/reference/javascript/file-buckets-createsignedurl
- https://supabase.com/docs/guides/storage/security/access-control
- https://supabase.com/docs/guides/auth/auth-smtp
