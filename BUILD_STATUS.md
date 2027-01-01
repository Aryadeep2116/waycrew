# WAYCREW release status

46 unit/integration tests pass (37 existing + 5 deployment/request-hardening + 4 crew notes/reminders checks). Typecheck, lint, content validation and production build pass; zero reported vulnerabilities. The production build emits both the static client (`dist/`) and a compiled Node server (`dist-server/`), so `npm start` runs with production-only dependencies and resolves migrations and assets from any working directory.

Browser acceptance suite (`tests/browser/flows.spec.ts`, 12 Chromium/WebKit tests) is maintained and unchanged; it was executed for the earlier release in an environment with browser binaries available, and could not be re-run in this sandbox because browser downloads are blocked. A live HTTP smoke test against the running compiled server verified demo state, real guest creation, invite preview and join by code, credits, story, reactions, crew notes/reminders (post, sync, ack, delete, isolation), static assets, service worker, favicon, outsider authorization and CSP headers.

Public repository: https://github.com/Aryadeep2116/waycrew
Public app hosting needs an authorized durable Node service. Final video is user-owned.
