# Story writer v1

Runtime source: `src/ai.ts`, `storyPrompt`.

Input: `{chapterId,checkpointId,branchId,verifiedEventType,canon}` after server verification.
Output: strict JSON `{headline,reveal}`. Headline is 3-55 characters; reveal is 8-240 characters and fewer than 32 words. Use canon vocabulary and ordinary connecting words. No people, new events, numbers, scores, rewards, instructions or physical outcomes. The model does not cause unlocks.

The reviewer rejects out-of-canon words as well as unsafe content. This intentionally conservative constraint gives up creative range to protect factual grounding. Authored text is ready immediately. Only validated output enters the bounded server cache.
