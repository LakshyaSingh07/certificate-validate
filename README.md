# Bluethink Verify

Bluethink Verify is a full-stack internship certificate verification prototype for Bluethink in Sector 2, Noida. Public users can verify a certificate by ID, phone camera, or QR image; an explicitly authorized HR administrator can issue, upload, bulk-manage, revoke, and privately retrieve certificate files.

> **Demonstration prototype — Not an official Bluethink verification service.** Company approval and connected infrastructure are required before official use.

## Business problem and solution

Manual HR verification is slow and susceptible to inconsistent responses. This application establishes one authoritative record for both Certificate ID and QR verification, reveals only approved public fields, and provides a controlled issuance lifecycle with audit history.

## Implemented features

- Responsive public verification homepage, accessible forms, FAQ, legal pages, and four truthful result states.
- Cryptographically random, non-sequential IDs and separate QR tokens stored as SHA-256 hashes.
- Native-camera links, in-page rear-camera scanning, and local QR image decoding with strict origin/path validation.
- Supabase PostgreSQL migration, private Storage buckets, Auth, RLS, audit triggers, verification RPCs, and revocation function.
- Exact HR administrator allowlist in application code plus database `admin_profiles` authorization.
- Dashboard, certificate search/filter, CSV export, secure PDF download, draft/active/revoked lifecycle, and revocation.
- Existing PDF upload with magic-byte validation and immutable private original.
- Generated certificate PDFs with IDs, QR links, metadata, and prototype watermark.
- CSV/XLSX bulk issuance (500-row limit), validation, file-hash idempotency, row results, and retry-safe uniqueness.
- Optional Resend delivery service; disabled by default and redirected to a safe recipient in demo configuration.
- Server-only demonstration repository with 15 fictional records when Supabase is absent.
- Unit, component-ready, Playwright journey, mobile, and automated accessibility tests plus GitHub Actions CI.

## Architecture

```mermaid
flowchart LR
  V[Public verifier] -->|ID or QR token| N[Next.js server]
  H[Authorized HR admin] -->|Supabase Auth session| N
  N --> R[Rate limit + validation]
  R --> F[Public verification RPCs]
  F --> P[(Supabase PostgreSQL)]
  H --> A[Admin actions + RLS]
  A --> P
  A --> S[(Private Supabase Storage)]
  A --> Q[PDF + QR services]
  A -. optional .-> E[Resend]
```

Public RPCs return only approved certificate fields. They cannot return email, notes, file paths, admin identities, internal UUIDs, or revocation reasons. See [Architecture](docs/ARCHITECTURE.md), [Database](docs/DATABASE.md), and [Security](docs/SECURITY.md).

## Project structure

```text
app/              Next.js pages, route handlers and server actions
components/       Public, admin and UI components
config/           Brand and application configuration
lib/              Auth, repository, validation, QR, PDF, bulk and email services
supabase/          Versioned schema migration and guarded demo seed
tests/             Vitest and Playwright suites
scripts/           Environment validation and admin provisioning
docs/              Technical, operational and business handover
```

## Local installation

Requirements: Node.js 20.11+ (22 LTS recommended), npm, and optionally Supabase CLI.

```bash
npm ci
copy .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. With `NEXT_PUBLIC_DEMO_MODE=true` and no Supabase URL, public verification uses server-only fixtures. The admin remains unavailable until Supabase is configured.

## Demonstration records

- Active ID: `BT-DEMO-2026-8K4M-7X2P-9R5D`
- Active QR URL: `/verify/qr/demo-active-8k4m`
- Printable demo QR gallery: `/demo/qr`
- Revoked ID: `BT-DEMO-2026-4D8J-6P2R-7M5X`
- Draft ID (must return not found): `BT-DEMO-2026-5M3H-8R6W-2D7K`

All people and addresses under `example.com` are fictional. No administrator password is included.

## Connected Supabase setup

1. Create a Supabase project and disable public user registration.
2. Apply `supabase/migrations/202612010001_initial_schema.sql` with the CLI (`supabase db push`) or SQL editor.
3. Create exactly one HR user in Authentication.
4. Set `AUTHORIZED_ADMIN_EMAIL` to that user’s exact email and set server/public Supabase variables from `.env.example`.
5. Run `npm run provision:admin` with the service-role key available only to this one-time server-side script.
6. Never expose `SUPABASE_SERVICE_ROLE_KEY` to the browser or hosting preview logs.

To load fictional seed data in a disposable demo project, first run `set app.demo_seed_enabled = 'true';` in the same database session, then execute `supabase/seed.sql`. The guard intentionally prevents accidental production import.

## Environment

Copy `.env.example`; comments identify every value. `EMAIL_ENABLED=false` is safe and fully supported. `NEXT_PUBLIC_APP_URL` must be the final HTTPS origin before generating certificates because QR links embed it. Run `npm run check:env` before connected deployment.

## Quality commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Camera behavior also requires a real HTTPS mobile-device test; automated tests cannot fully reproduce permission UX and device switching.

## Deployment

See [Deployment](docs/DEPLOYMENT.md). In summary: create company-owned Supabase and hosting projects, apply the migration, provision the sole admin, configure environment variables, deploy from GitHub, verify HTTPS/headers/auth/storage, then enable official mode only after approval.

For a non-commercial presentation, free tiers can be sufficient. As checked 2026-12-01, Supabase Free advertises 500 MB database, 1 GB file storage, 10 GB combined cached/uncached egress, two active projects, no automatic backups, and pausing after inactivity. Resend Free advertises 3,000 emails/month and 100/day. Vercel Hobby is explicitly limited to personal/non-commercial use; it is suitable only for this non-commercial prototype, not official company adoption. Limits and terms can change—recheck provider pages before deployment.

## Troubleshooting

- **Public verification says unavailable:** confirm Supabase variables, migration/RPC grants, and project activity; errors never degrade to “not found.”
- **Admin redirects to login:** confirm email equality in `AUTHORIZED_ADMIN_EMAIL`, Auth user existence, and an `admin_profiles` row from the provisioning script.
- **PDF upload fails:** confirm both private buckets and storage RLS policies exist and the file starts with `%PDF-`.
- **Camera fails:** use HTTPS/localhost, grant permission, close other camera apps, or upload an image.
- **QR opens the wrong origin:** regenerate the certificate after correcting `NEXT_PUBLIC_APP_URL`; tokens are never auto-forwarded to external URLs.
- **Bulk retry:** resubmit the exact file; SHA-256 fingerprinting reports the prior job and prevents duplicates.

## Known limitations and adoption checklist

Branding could not be visually inspected because the official site was unavailable to the research tool; the blue-and-white fallback and text wordmark need approval. MFA enrollment UI, signed-PDF stamping/placement editor, production distributed observability, malware scanning, backup/restore drills, email webhook reconciliation, and a formal legal/security review remain company adoption work. See [Production checklist](docs/PRODUCTION_CHECKLIST.md).

## Documentation

- [Architecture](docs/ARCHITECTURE.md) · [Database](docs/DATABASE.md) · [API](docs/API.md) · [Deployment](docs/DEPLOYMENT.md)
- [Security](docs/SECURITY.md) · [Admin guide](docs/ADMIN_GUIDE.md) · [Demo guide](docs/DEMO_GUIDE.md)
- [Company pitch](docs/COMPANY_PITCH.md) · [Production checklist](docs/PRODUCTION_CHECKLIST.md)
