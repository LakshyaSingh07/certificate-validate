# Coding agent instructions

- Preserve strict TypeScript, App Router and server-only boundaries.
- Never expose service-role/email secrets or move verification data to browser storage.
- Public verification must use the authoritative repository/RPC and return unavailable on infrastructure failure.
- Update both ID and QR paths when changing lifecycle logic; drafts are not found and revoked is never verified.
- Add fields to public responses only after privacy approval and update SQL return types, TypeScript projection and tests together.
- Issued identity/designation/date changes require replacement, not direct editing.
- Use `apply_patch` for edits. Keep demonstration data fictional and BT-DEMO-prefixed.
- Run typecheck, lint, unit tests and production build before handoff; do not claim unexecuted results.
- Update `PROGRESS.md` and relevant docs when behavior or configuration changes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
