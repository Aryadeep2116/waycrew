# AI development notes

## Honest scope

This build was carried out with OpenAI Codex and separate coding agents for server/game logic, content/runtime selection, and release documentation. The primary agent integrated the app and owns final verification. Exact underlying model version is not asserted. Product personas are simulated from the supplied brief; no interviews or measured retention results occurred in this work.

Aryadeep provided the project request and authorized routine implementation. Any statement about what he personally coded, corrected, tested or learned requires his own review and input. Do not submit an invented personal contribution account.

## Actual prompts and division of work

The user prompt asked the assistant to read `Waycrew_Build_Prompt.md` fully and execute the complete development lifecycle. The supplied build prompt explicitly required separate agents when supported and ordinary tested code for the game economy.

The primary agent delegated: (1) the persistent Express/SQLite backend, anonymous sessions, invites, completion integrity and tests; (2) typed authored content, constrained provider adapter, content validation and product-role review; and (3) release notes, deployment instructions, rendered PDFs and packaging preparation. These are summaries of actual work requests, not hidden reasoning transcripts.

Tools used include terminal commands, TypeScript tooling and test runners, Playwright for browser automation when executed, and ReportLab/PyMuPDF for PDF generation and rendered inspection. Final executed test evidence is recorded separately in the QA report; tool availability alone is not a passed check.

## Product roles and decisions

The content agent runs labeled role passes for researcher, product lead, game designer, growth lead, critic and engineering/QA. The decision record compares concepts and records accepted/rejected tradeoffs in `docs/PRODUCT_DECISIONS.md`. This is AI-assisted desk analysis, not a human focus group.

The accepted direction is a persistent cooperative route with equal daily credit, optional self-report and solo continuation. Competitive rankings and punitive streak loss were rejected. The critic's concerns include friction, privacy, repeated content, dishonest timer credit and false multiplayer demos; their resolution must be checked against tests, not prose alone.

## Runtime contract

The no-key mode uses a complete authored library and deterministic selector. It is the default and is labeled as such in the interface. An optional server-side provider adapter accepts only minimal structured context. It cannot call database write tools, invent exercises, change timers, award distance or unlock a chapter.

Mission output is an allowed plan ID with a bounded explanation. Story output is a short validated reveal derived from a verified event and chapter canon. Hard constraints run before model selection. Invalid IDs, unsafe text, malformed JSON, timeouts and provider errors fall back to authored content. Versioned prompts, validation, a bounded time budget and caching restrict runtime behavior. Tests that supply mocked provider responses are simulated provider tests; they are not live AI runs.

## Revision and verification record

One observed tool failure was a mistyped build-prompt path (`Waycrewcrew_Build_Prompt.md`); the primary agent corrected it and read the actual file completely. The earlier missing-file report was based on the file not being present; work resumed after the user supplied it. A PDF text-extraction encoding error was fixed by using UTF-8. These are tool-use corrections, not claims about Aryadeep's work.

Release verification will add actual application defects and fixes only after they are observed. See `docs/QA_REPORT.md` for exact executed checks and blockers. No screenshot, multiplayer, live-provider or deployment pass is implied by this document before that evidence exists.

## Credits and remaining review

The app and narrative/illustration assets are original to this build. Open-source libraries and the self-hosted font retain their licenses; see `CREDITS.md`. The supplied challenge guide establishes the palette and submission structure. No commercial music, stock fitness photos or real-person sample data are required.

Before submission, Aryadeep should review the source, run the documented reviewer journey and add his own concise explanation of the decisions he understands and can change live. Public app/repository links and live-provider status must match the final QA record.
`n`nFinal verification: 37 unit/integration and 12 browser tests passed. Clean ZIP install, repeat seed, build and two browser smoke tests passed. A real timer saved 180 seconds and one light. Runtime model tests used mocks. Public source: https://github.com/Aryadeep2116/waycrew . Public hosting remains pending. Final video is user-owned.
