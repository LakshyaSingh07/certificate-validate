# Database

The migration creates `certificates`, `admin_profiles`, `bulk_jobs`, `verification_logs`, `audit_logs`, and `email_events`, plus private Storage buckets.

`certificates.certificate_id` has case-insensitive uniqueness and a strict BT-DEMO/BT-INT shape. `qr_token_hash` is unique. Date order and enumerated states are database constraints. `(bulk_job_id, source_row)` is unique, and `bulk_jobs.file_hash` prevents an exact-file retry from creating duplicates.

Drafts are deliberately absent from public RPC results. Revoked records return only the ID and status through the application. Identity/designation/date changes to issued records are rejected by trigger; a controlled replacement should insert a new record and set `replaced_by_id`.

No anonymous table reads are granted. Public verification can execute only the two narrow functions. Authenticated access still requires `is_authorized_admin()` RLS. Storage buckets are private and have admin-only select/insert/delete policies.

Apply with `supabase db push`. Backups are not included on the free plan; production requires an approved backup, restore-test and retention strategy. Do not permanently delete issued records without an approved policy.
