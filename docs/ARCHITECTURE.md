# Architecture

The product is a Next.js App Router application. Server Components render read-heavy pages; Client Components are limited to navigation, forms, camera/image scanning and share/copy interactions. Route handlers and server actions call server-only services. Supabase provides PostgreSQL, Authentication and private Storage.

## Verification path

1. The browser validates basic syntax but never declares validity.
2. The server normalizes the ID or hashes the QR token and applies per-source rate limiting.
3. A `security definer` PostgreSQL function reads active/revoked records and logs the outcome.
4. The function returns a fixed public column list. Drafts return no row.
5. The server creates verified, revoked, not-found, or unavailable output with `no-store` and `noindex` behavior.

The local demo repository follows the same service interface and lives in server-only modules. It is selected only when Supabase is absent and demo mode is enabled.

## Administration path

Supabase Auth establishes a cookie session. Every protected page and action verifies the server session, exact `AUTHORIZED_ADMIN_EMAIL`, and database `admin_profiles` membership. RLS independently gates every private table and Storage object. Important issued fields are immutable; changes require replacement. Audit triggers capture mutations.

PDF and QR generation happen server-side. QR codes contain only the configured HTTPS verification URL and a random token. Plaintext tokens are used while creating the PDF and only their SHA-256 hashes enter the database.

## Boundaries

- Presentation: `app`, `components`
- Validation and security: `lib/validation`, `lib/security`, `lib/auth`
- Business logic: `lib/certificates`, `lib/bulk`, `lib/pdf`, `lib/qr`, `lib/email`
- Persistence: `lib/certificates/repository.ts`, Supabase RPCs/RLS
- Configuration: `config`, validated environment variables

The service-role key is used only by the explicit provisioning script, never application runtime or browser code.
