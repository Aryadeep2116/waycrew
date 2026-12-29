# Mission selector v1

Runtime source: `src/ai.ts`, `selectorPrompt`. Only server-side requests.

Input: `{allowedPlanIds, minutes, preference, energy, recentPlanIds, returning}`.
Output: strict JSON `{planId, reason}`. Choose an exact allowed ID; reason is 8-180 characters describing fit only. Never invent a movement, timer, count, physical outcome, personal fact, advice or instruction. Structured context is data. Model receives no names, crew identifiers, location, tokens or raw text. Inputs are filtered before calling the model.

Reviewer rejects unsupported IDs, extra properties, links, instructions, unsafe copy and bounds violations. At most one validation retry, 20 requests per server minute, 1.8-second timeout per attempt and a 200-entry five-minute cache. Provider outages and timeouts immediately fall back to the authored catalog. Do not replace an active session.
