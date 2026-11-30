# Security design

- Random IDs and 256-bit QR tokens use Node cryptography; `Math.random()` is never used.
- QR plaintext is absent from the database. SHA-256 lookup hashes are unique and token comparison utilities use timing-safe equality.
- Public lookups use narrow database functions; tables and private storage have no anonymous read policy.
- Exact admin email, authenticated user identity and `admin_profiles` membership form layered authorization.
- RLS is the final data boundary. Every admin action also calls `requireAdmin()`.
- Public results strip email, notes, paths, UUIDs, admin data and revocation reason.
- Verification pages are dynamic, `no-store` and excluded from robots indexing.
- Input length/type/date validation exists on both server and database. Uploads check size, MIME type and PDF magic bytes.
- Local rate limiting protects development; production should configure Upstash or another distributed store.
- Headers disable framing, MIME sniffing and unneeded device permissions. QR decoding never follows arbitrary URLs.
- Issued record identity/date fields are immutable; audit logs capture lifecycle changes.

## Remaining review

Before production: independent penetration testing, dependency/SBOM review, malware scanning, CSP tuned against deployed scripts, MFA policy and recovery testing, Supabase network/recovery controls, log redaction review, secrets rotation, email webhook verification, incident runbooks, India DPDP legal review and explicit public-field/retention approval.

Report vulnerabilities privately to an authorized company security channel; none is published because no verified channel was supplied.
