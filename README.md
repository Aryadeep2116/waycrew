# WAYCREW

A cooperative nighttime expedition for friends who have different amounts of time. The first confirmed movement of at least three minutes per person per crew day lights one beacon. Three minutes counts as much as fifteen; missed days never erase the route.

## Run locally

Use Node.js 22 LTS and npm. From this directory:

```sh
npm ci
npm run db:init
npm run build
npm start
```

Open http://localhost:3000. `npm run build` compiles both the browser bundle (`dist/`) and the Node server (`dist-server/`), so `npm start` needs only production dependencies and works from any working directory. No AI key, account, email or installation is needed to use the app. The server must stay running for cross-browser crew play. SQLite persists on disk; restarting the server preserves guests and expeditions. Clearing the browser's cookies loses access to its anonymous guest identity.

For local development, use `npm run dev` (Vite on port 5173 with `/api` proxied to the API on port 3000). See `.env.example` and `docs/DEPLOYMENT.md` for configuration. Do not commit `.env`, databases, cookies or invite links.

## First reviewer journey

1. Open the app. The labeled Night Owls sample crew begins at four lights; your next light reveals Moss Bridge.
2. Start the three-minute mission, or use the honest **I already moved** self-report path.
3. Confirm the activity, inspect the saved route change, and reload to verify persistence.
4. Use **Start my own trail** (or **Connect with friends** / **Join a real crew with a code**), create a real crew and copy its invite. Join from a separate browser/private context to verify shared state.
5. Inspect Trail, Crew and Me. Demo scenarios and reset affect only the current visitor's isolated sample data.

The sample aliases are fictional fixtures, not live people. Real guests use the shared server and anonymous session cookies.

## Crew notes and reminders

Members can leave short messages (up to 160 characters) or gentle day-bound reminders on the Crew board. Today's reminders appear on the Today screen in the crew's fixed time zone; members can acknowledge them with **Got it**, and the author or crew owner can remove a note. Notes stay inside the crew, are never pushed as notifications, and carry no score or streak effect. Connecting with a crew works from Today, Crew, or a `?join=` invite link — even from the demo, where joining creates your own guest trail first.

## Verify

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium webkit
npm run test:e2e
```

The release record is in `docs/QA_REPORT.md`; it distinguishes executed checks from pending or blocked checks. A successful compilation is not evidence of browser or multiplayer verification.

## Architecture

- `src/`: React interface, local SVG illustration, typed content and constrained AI adapter.
- `server/`: Express API, anonymous sessions, transactional game rules and SQLite persistence.
- `migrations/`: versioned relational schema; initialization and repeatable content seeding preserve existing user records.
- `tests/`: unit, integration and browser acceptance checks.
- `prompts/`: versioned runtime contracts. Models can choose allowed content IDs or write constrained reveals; they cannot award points or change timers.
- `scripts/`: content validation/staging and release utilities.
- `docs/`: product decisions, deployment, QA and submission script.

React + Vite + Express is an equivalent TypeScript stack chosen to keep the local, persistent multiplayer server easy to run on Windows and straightforward to deploy as one service. SQLite requires one app instance and durable storage. A static host or an ephemeral serverless filesystem is not a compatible shared-state deployment.

## AI modes and privacy

The authored catalog and deterministic selector work from a clean checkout. No model credentials are required. Optional server-side model integration uses environment variables, validation, bounded requests and fallback. The UI identifies the active mode honestly. Runtime model tests using mocked responses do not establish a successful live provider call.

No raw personal text, precise location, camera, microphone, contacts or health measurements are needed. Only a nickname and shared contribution events are visible to crew members. Settings remain private. Sharing a postcard does not automatically share an invite token.

## Game rules

Each chapter takes seven qualifying daily credits, with checkpoints at 1, 2, 3, 5 and 7. At two lights a fork opens; the next credited contributor resolves it. The six-chapter season takes 42 lights. Additional activity still adds personal minutes. Rest, cheers, fully skipped sessions and activity below three minutes do not advance the expedition. All completion rewards are persisted before the interface displays them.

The fixed crew IANA time zone determines calendar days. The server is authoritative. See `docs/DATA_AND_TIME.md` for offline, midnight and membership behavior.

## Troubleshooting

- **Port in use:** stop the existing WAYCREW process or configure a different `PORT` and reopen that address.
- **Native SQLite installation fails:** use a supported Node.js LTS version; install compiler prerequisites if a prebuilt driver is unavailable.
- **Another device cannot connect:** `localhost` means that device itself. Use the host machine's LAN address with an appropriately scoped firewall rule, or deploy behind HTTPS. Do not expose the development server as production.
- **No model key:** expected; the complete authored fallback remains available.
- **Invite no longer works:** ask the owner for a new invite. Revoked, expired, full and malformed invitations should show a clear error.
- **Offline:** pending activity is shown honestly and retries with the same event ID. Keep the browser data until synchronization completes.

## Small live-change example

Change one checkpoint's `reveal` text in `src/content.ts`, keeping its stable ID and threshold unchanged. Run `npm test` and `npm run build`, then restart the server. This changes copy without changing credit rules or existing history. Do not silently alter exercise timers or publish a staged content pack without review.

## Credits and license

Original application, illustrations and authored adventure copy were created for this build with Codex assistance. See `CREDITS.md`, `LICENSE`, `docs/AI_DEVELOPMENT_NOTES.md` and dependency licenses. Aryadeep should review the implementation and replace any personal-contribution statement with his own verified account before submitting.
