# Verified release report

46 unit/integration tests pass (37 original + 5 deployment/request-hardening + 4 crew notes/reminders checks). Typecheck, lint, content validation, production build and npm audit pass (zero vulnerabilities).

Verified flows by the original browser suite: persistent demo, self-report, daily credit uniqueness, 43-credit season rollover, both chapter routes, concurrent completions, invite capacity/revocation/expiry, owner departure, outsider authorization, pause/resume/refresh/skip/discard, offline reload and idempotent replay, server error retry, postcard download, keyboard dialogs and reduced motion. Real guided timer: 182.152 seconds wall time, 180 saved active seconds, exactly one light. Five viewport sizes checked across four tabs.

Release hardening verified on the compiled server: working-directory-independent migrations and static assets, production-only-dependency startup, CSP `frame-ancestors` framing policy (no `X-Frame-Options: DENY`), same-origin and forwarded-host origin checks, guided completion without a session returning 409 instead of 500, custom equipment preferences accepted by the mission API, safe local story handling for rest events, crew notes and gentle reminders with migration 002 (post, today-bound reminders, acknowledgement, author/owner removal, outsider isolation, persistence across restarts), and a live HTTP smoke test of the full guest/invite/credit/reaction/note/static-asset flow.

Client fixes: invite deep links now open reliably when cached state is present, client/server clock skew no longer distorts the workout countdown or relative timestamps, self-report minutes parse without input-clearing traps, stale branch/plan selections reset with context, invite links and codes parse safely, full crews cannot be joined, non-JSON error responses surface cleanly, and storage failures are contained.

AI adapter tested using mocks and missing-key fallback. No live model call claimed. A new browser acceptance test covers the notes/reminders and direct-connect flow; browser binaries are unavailable here, so the suite could not be re-executed in the final sandbox because browser binaries are unavailable there; no human usability, load test or zero-bug guarantee is claimed.

Public app deployment BLOCKED: authorized durable Node host required. Final video USER OWNED at explicit request. Public source repository: https://github.com/Aryadeep2116/waycrew
