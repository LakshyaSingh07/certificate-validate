# Production adoption checklist

## Company decisions

- [ ] Approve product ownership, official status, brand assets, address/contact and public certificate fields.
- [ ] Approve signatory authority, template wording, correction/replacement process and support owner.
- [ ] Complete legal/privacy review including India DPDP purpose, notice, retention and candidate rights.
- [ ] Approve records retention, backup, incident response and breach notification policies.

## Platform and security

- [ ] Move to company-owned, commercially eligible hosting and database accounts.
- [ ] Enable reliable backups and successfully test restoration.
- [ ] Configure distributed rate limiting, alerting, audit retention, WAF and upload malware scanning.
- [ ] Require MFA, test account recovery, rotate secrets and limit dashboard/service-role access.
- [ ] Conduct independent code review, penetration test and dependency/SBOM assessment.
- [ ] Verify CSP/security headers, email DNS/authentication/webhooks and QR base URL.
- [ ] Test revocation freshness, concurrency, bulk partial failures and provider outages.

## Quality and launch

- [ ] Real-device camera tests across iOS/Android and supported browsers.
- [ ] WCAG 2.2 AA audit with keyboard and assistive technology users.
- [ ] Load/performance tests using expected verification volumes.
- [ ] Recheck provider terms, quotas, regions and data processing agreements.
- [ ] Remove fictional data and verify `DEMO_MODE=false` only after written adoption approval.
