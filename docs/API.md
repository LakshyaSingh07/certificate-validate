# API and server interface

## Public

- `POST /api/verify` — JSON `{ "certificateId": "..." }`; returns one verification state. Rate-limited and `no-store`.
- `GET /verify/:certificateId` — human-readable ID result, dynamic/no-store/noindex.
- `GET /verify/qr/:token` — human-readable QR result, dynamic/no-store/noindex.

Malformed input returns HTTP 400. Rate limits return 429. Provider/database failures return 503/unavailable; they are never represented as not found.

## Authorized HR

- Server actions handle login/logout/reset, issuance, PDF upload, bulk issuance and revocation.
- `GET /api/admin/certificates/:id/pdf` streams an authorized private PDF with `private, no-store`.
- `GET /api/admin/certificates/export` returns authorized HR CSV data.

Every admin endpoint performs independent server authorization; hiding navigation is not a security boundary.

## Database functions

- `verify_certificate_by_id(text)`
- `verify_certificate_by_qr_hash(text)`
- `revoke_certificate(uuid)` (authorized admin only)

Public response fields are intentionally fixed in SQL and mapped again in TypeScript.
