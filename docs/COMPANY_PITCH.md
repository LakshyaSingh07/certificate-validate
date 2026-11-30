# Bluethink Verify — company proposal

## Executive summary

Bluethink Verify turns internship certificate checking from an ad hoc HR request into a controlled self-service process. A recruiter or institution enters the printed ID or scans the QR code and sees the issuer’s current active/revoked record without receiving private candidate files.

## Value

- **Bluethink:** a consistent issuer-controlled verification channel and clearer trust signal.
- **HR:** centralized issuance, private originals, bulk workflows, audit history and fewer repetitive manual lookups.
- **Participants:** a simple link they can present without exposing contact information.
- **Recruiters/institutions:** an immediate, time-stamped record they can compare with the document.

The prototype does not claim blockchain, government accreditation, or that QR printing prevents copying. Its value is the authoritative database comparison.

## Demonstration workflow

Show an active ID and its matching QR result; create a certificate in HR administration; verify it; revoke it; demonstrate that both methods immediately return revoked; finish with validation and idempotency in bulk issuance.

## Security and privacy

Random public IDs, independently random QR tokens, hash-only token storage, server authorization, RLS, private PDF storage, immutable issued identity fields, audit logs, rate limiting and data-minimized public results form the core control set. Formal security, legal and organizational approval remains necessary.

## Infrastructure and adoption

A non-commercial demo can fit eligible free tiers, but free services may pause, lack backups, impose quotas or forbid commercial use. Official adoption should use company-owned commercial infrastructure with backups, monitoring, support, incident processes and provider agreements.

Recommended adoption sequence: approve branding/public fields and policy; complete security/privacy review; provision company accounts; pilot with a limited certificate cohort; test support and recovery; train HR; then launch with measured monitoring. Future options include MFA, verified email delivery, template/version management, university/recruiter APIs, signed-document workflows and analytics approved under the retention policy.
