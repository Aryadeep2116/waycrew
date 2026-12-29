# WAYCREW product decisions and content record

This is an AI-authored product exercise for Aryadeep Biswas. No interviews, usability sessions, retention results, live model responses, or personal design decisions by Aryadeep are claimed. He supplied the build brief and authorized development. His account of personal work still needs his own review.

## Actual role passes

The content agent performed the following distinct sequential role passes. These are labeled analytical roles, not claims that six additional agents or six humans took part. The parent engineer and backend agent separately implemented and tested the application.

### Researcher

Question: what can responsibly inform a beginner-friendly social habit loop?

CDC recommends starting slowly and finding activities that fit one's schedule; it treats some activity as better than none. WAYCREW's three-minute entry point is a product choice for approachability, not a substitute for physical activity guidelines or a claim of a health benefit. Source: [CDC, Steps for Getting Started With Physical Activity](https://www.cdc.gov/healthy-weight-growth/physical-activity/getting-started.html).

A qualitative systematic review identified social support/accountability and personalization among factors relevant to adherence. This supports testing a cooperative loop, but does not establish that WAYCREW will improve retention. Source: [Barriers and facilitators to diet, physical activity and lifestyle behavior intervention adherence](https://pubmed.ncbi.nlm.nih.gov/36782207/).

The attached challenge guide identifies intimidation, time, monotony and isolation as relevant barriers. Its survey figures were not independently reanalyzed. Three design personas are assumptions for coverage: a college beginner, an intermittently busy friend, and someone who prefers seated movement. No claim that these are interviewed people.

Alternatives considered at the product-pattern level: activity trackers emphasize recorded activity; group chats support encouragement but require manual coordination; guided workout libraries help people choose movements but do not inherently create a shared persistent artifact. These are category observations, not a feature audit of specific competing products.

### Product lead

| Concept | Benefit | Main weakness | Decision |
| --- | --- | --- | --- |
| Shared streak garden | Immediately legible habit metaphor | A streak makes a missed day socially costly | Rejected |
| Synchronous friend workout room | Visible companionship | Depends on matching schedules and accessible movement | Rejected |
| Cooperative expedition atlas | Different durations and schedules can contribute equally | Needs careful server state and enough authored narrative | Selected |

The promise is: three comfortable minutes can add the same daily light as a longer session, and the map keeps every light. A single daily contribution limit removes the incentive to exercise harder for group rank. Personal minutes remain visible without becoming a leaderboard.

### Game designer

Solo: one player can choose both routes independently and finish a chapter in seven credited days. Two people: a chapter can finish in four shared calendar days even when one is absent for a day. Five people: a chapter may finish in two calendar days; overflow advances the next chapter. These are rule calculations, not engagement forecasts. Seven lights per chapter and 42 per season keep the artifact understandable.

A signal is a recommendation, never a veto. The next contributor chooses a route; server transactions keep the first resolved choice while preserving concurrent valid movement. The story marks the chosen path; routes need no vote or attendance quorum. All artwork and prose in the launch content are original authored work.

### Growth lead

Voluntary loop: experience the first map change, save a postcard, then optionally invite a friend using a separate private invite. Public postcards contain only generic expedition art and aggregate achievements. No contact upload, push notification request or auto-sharing. The next chapter is a reason to invite, not a condition of progression.

Proposed metrics: activation is a new real guest saving a first confirmed qualifying movement within 24 hours of entering their own trail. Seven-day retention is the proportion of activated real guests who save a movement on their seventh local calendar day after activation. Track invitation acceptance and four-day return rate as supporting metrics, segmenting by solo/crew and modality. Demo activity must be excluded. None of these metrics have been measured.

### Critic

Challenge to the preferred idea: if a map delays the first workout, the novelty becomes friction. Keep one immediate primary action, show the exact next stop, and ask preferences only on the fresh guest path. Narrative must never conceal whether a completion saved.

Safety: a plan generator could invent risky or inconsistent movement advice. Restrict runtime selection to authored IDs and immutable timed blocks. Prefer low-impact, comfortable movement with rest, alternatives and stopping. The app is not a clinical exercise prescription.

Replayability: superficial renamed chapters would exhaust the theme. Author distinct terrain, linked objects and 12 separate branch scenes. Preserve the season archive instead of erasing the achievement. A new season can replay the canon; fresh authored packs are an explicit future editorial workflow.

Cheating: self-report is easy to exaggerate. This is intentional trust for a cooperative casual product; one light per person per day limits the payoff. History must label self-reported work. Do not imply sensor verification.

Privacy: public postcards must never include invite tokens. Guest identity is recoverable only through its browser session; the UI must explain storage loss. Never show another member's private preferences.

Demo failure: fixture friends must be explicitly labeled sample participants. Dates derive from the crew's current day. A three-minute real timer is useful for honest verification, while the self-report flow offers a quick evaluator route without secretly accelerating time.

### Engineer and QA

Acceptance translation: unit tests cover all 72 plan/filter combinations, exact durations, stable references, content counts, duplicate detection, and real-event challenge predicates. Provider tests cover missing key, validated mocked success, unsupported ID, malformed JSON, instruction injection, extra output properties, timeout, outage, rate limit and canon grounding. End-to-end and persistence checks are performed separately by the parent/backend workstreams; see the actual QA report for their outcomes.

## Content and runtime contract

`src/content.ts` contains six chapters, 30 distinct checkpoint reveals, 12 branch scenes, six finales and postcard compositions; 24 movement entries plus settling/rest/cooldown; 72 plan variants spanning 3/5/10/15 minutes, seated/standing/walking, consistency/mobility/light and low/usual energy; seven challenges; 22 encouragement lines; ten return messages; 12 preset cheers.

The deterministic selector filters hard constraints first and ranks recent plans below unused ones. Goal is a ranking preference rather than a movement restriction, allowing a meaningful swap while retaining time, modality and energy. Stable chair is implicit in choosing seated movement; no specialist equipment is required. Standing alternatives can use ordinary stable support.

The server-only provider adapter uses the documented [OpenAI Chat Completions endpoint](https://developers.openai.com/api/reference/resources/chat). `OPENAI_API_KEY` enables an explicit runtime call; without it, the catalog works immediately. `OPENAI_MODEL` is configurable. No live provider execution is claimed by this file. Model integration was tested with synthetic fetch responses, clearly labeled as mocks.

Only minimal structured context goes to the model. A selector may choose allowed plan IDs and a short fit explanation. A storyteller receives a verified event and a bounded canon; the reviewer uses a conservative vocabulary check to reject newly invented entities and actions. Game rules have no model dependency. Requests are deduplicated and cached for five minutes, capped to 20 provider calls per server minute, and time out quickly. Invalid output is retried at most once. Outages, timeouts and rate limits immediately use authored text.

## Actual prompt and revision log

- Parent task: implement typed authored content and the runtime pipeline, with stable shared interfaces and tests. Output: `src/content.ts`, `src/ai.ts`, prompts, content CLI and test files.
- Runtime selector prompt: select one exact allowed ID and explain fit only. Rejected examples in tests include unsupported plans, a walking plan for seated constraints, extra score fields, malformed JSON, and an injected request to expose an API key.
- Runtime story prompt: retell verified canon in fewer than 32 words without adding people, counts or rewards. The mocked invented friend/reward response is rejected and authored prose is returned.
- Revision: the original content goal label `light activity` did not match the shared API's `light` enum. It was corrected before integration; display copy remains plain language.
- Revision: TypeScript caught a narrow inferred array type in the canon vocabulary builder and a mock-call tuple in the test. Both were corrected; tests were rerun.
- Tradeoff: the story review is deliberately conservative and may reject harmless creative wording. Instant authored content is preferable to an unsupported narrative claim.

## Next improvements

Test the under-30-second first-start hypothesis with real beginners, including seated users. Study whether the shared artifact adds value over a group chat. Add a deliberate guest recovery mechanism, a reviewed accessibility audit, more editorial season content and production observability after selecting a durable hosting target. Do not present these proposed studies as completed research.
