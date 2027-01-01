# Deployment and publication

## Current publication status

Public app URL: pending. Public GitHub URL: pending. No dedicated, already authorized deployment target or repository was present in the starting workspace. GitHub CLI and Docker CLI were not available in the task shell during initial inspection. The connected Sites host uses Cloudflare Workers and D1; this Express / native SQLite service cannot be deployed there unchanged.

Local success is not public verification. Do not submit a localhost URL as the app link.

## Required service

Use an authorized free or already-provisioned service that can run a long-lived Node.js 22 process (or the supplied Docker image), accept HTTPS traffic, and mount a durable writable directory. Use exactly one app instance with this SQLite implementation. A persistent volume is essential; a static site host, read-only filesystem or ephemeral serverless filesystem is insufficient. Do not purchase a service to complete this task without authorization.

## Container deployment

```sh
docker build -t waycrew .
docker volume create waycrew-data
docker run --name waycrew --restart unless-stopped -p 3000:3000 -e NODE_ENV=production -e COOKIE_SECURE=true -e DATABASE_PATH=/app/data/waycrew.sqlite -v waycrew-data:/app/data waycrew
```

The image builds both `dist/` and `dist-server/`, then copies only production dependencies and those build artifacts into the runtime stage. Migrations run automatically on startup; `npm run db:init` is optional.

Place a managed HTTPS proxy in front of port 3000 and preserve the original `Host` or `X-Forwarded-Host` header so same-origin checks compare the browser origin correctly. Same-origin `Sec-Fetch-Site` requests are also accepted when a proxy rewrites `Host`. `Content-Security-Policy: frame-ancestors` permits only this origin and Arena/e2b preview hosts to embed the app. Set `COOKIE_SECURE=true` for HTTPS; keep all secrets in the host's secret store. The sample container command expects that HTTPS proxy and will not establish a secure-cookie session over plain HTTP. Never expose the SQLite file or attach a database snapshot to the repository. Back up the mounted database with SQLite's backup mechanism before upgrades. Stop writes or use a consistent snapshot; do not copy only a live main database while ignoring WAL state.

## Non-container deployment

1. Upload the clean source to a dedicated private workspace on the authorized host.
2. Install Node.js 22 LTS. Run `npm ci`, `npm run db:init` and `npm run build`.
3. Set `DATABASE_PATH` to an absolute path on the persistent volume. Keep it outside the web assets directory.
4. Set `PORT` to the platform's assigned port, `NODE_ENV=production`, and `COOKIE_SECURE=true` for HTTPS. Set variables in the service environment; `.env.example` is documentation, not a secret-loading mechanism.
5. Start `npm start` under the host's service manager. Configure HTTPS and health checks.
6. Reopen the resulting public URL in a fresh private browser. Complete a real guest flow, invite a second isolated guest, verify synchronization within five seconds, and verify a third context cannot read private crew state.
7. Update `01_App_and_GitHub_Links.md` only with URLs actually verified without credentials.

## Source repository

Create a dedicated WAYCREW repository in an authorized GitHub account. Review the source ZIP for secrets and private data, initialize Git, commit the clean source and push. Verify the repository URL in a private browser if it must be public for reviewers. Git publication is pending; no repository URL is fabricated in this package.

## Optional model provider

The app works without a model. For authorized live AI, set the server-side provider variables documented in `.env.example`; do not put them in any `VITE_` variable. Verify valid output and failure fallback against the deployed origin. Budget and rate limits remain the deployer's responsibility. Do not infer a live provider pass from adapter mocks.

## Submission

Upload the external **Aryadeep Biswas** deliverables folder to Google Drive. Set **Anyone with the link / Viewer** and verify all links in a private browser. Review the email draft; do not send automatically. Deadline from the supplied guide: 30 December 2026, 11:59 PM IST.
