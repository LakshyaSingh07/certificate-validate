# Deployment

## Non-commercial demonstration

1. Push the repository to a private GitHub project.
2. Create a Supabase Free project and apply the migration.
3. Create the HR Auth user and run `npm run provision:admin` locally with the service-role key.
4. Configure a hosting project with all values from `.env.example`; leave email disabled.
5. Set `NEXT_PUBLIC_APP_URL` to the final HTTPS origin before issuing PDFs.
6. Run typecheck, lint, tests and build; deploy and verify the public ID/QR flows.

Vercel Hobby is documented as personal/non-commercial only, so use it solely for an eligible prototype. Official company operation requires a suitable paid or otherwise contractually eligible company-owned host.

## Current free-tier notes (checked 2026-12-01)

- Supabase Free: 500 MB database, 1 GB file storage, 5 GB uncached plus 5 GB cached egress, two active projects, no automatic backups, pausing after a week of inactivity. Sources: https://supabase.com/pricing and https://supabase.com/docs/guides/storage/serving/bandwidth
- Vercel Hobby: non-commercial/personal restriction, usage ceilings and possible pause at limits. Sources: https://vercel.com/docs/plans/hobby and https://vercel.com/legal/terms
- Resend Free: 3,000 emails/month, 100/day, three domains and 30-day data retention. Source: https://resend.com/pricing

Provider terms and quotas change. Recheck them immediately before any deployment.

## Production path

Use company-owned accounts, contractual commercial hosting, Supabase Pro or an approved equivalent with backups, a verified sending domain, centralized logs/alerts, a WAF/distributed limiter, malware scanning for uploads, secrets rotation, incident response, retention controls and tested disaster recovery. Configure a custom domain only after DNS/company authorization. Do not turn off demo mode until business, legal, privacy and security approval is recorded.
