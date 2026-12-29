# Persistence map

The authoritative SQL definition is `migrations/001_initial.sql`. This diagram summarizes relationships; JSON `value`/`payload` columns hold typed preferences, catalog entries and event detail.

```mermaid
erDiagram
  guests ||--o{ sessions : authenticates
  guests ||--|| preferences : owns
  guests ||--o| memberships : joins
  crews ||--o{ memberships : contains
  crews ||--o{ invites : grants
  crews ||--o{ expeditions : retains
  crews ||--o{ chapter_states : advances
  crews ||--o{ signals : receives
  crews ||--o{ fork_choices : resolves
  guests ||--o{ mission_assignments : receives
  plans ||--o{ mission_assignments : selects
  plans ||--o{ plan_blocks : contains
  exercises ||--o{ plan_blocks : defines
  guests ||--o{ workout_sessions : performs
  plans ||--o{ workout_sessions : times
  workout_sessions ||--o| completions : confirms
  guests ||--o{ completions : records
  crews ||--o{ completions : retains
  completions ||--o| daily_credits : earns
  completions ||--o{ activity_events : explains
  activity_events ||--o{ reactions : receives
  guests ||--o{ reactions : sends
  crews ||--o{ challenge_progress : earns
  crews ||--o{ collectibles : archives
```

## Integrity boundaries

- `sessions.token_hash` stores a digest, not the opaque cookie. Session records expire.
- A guest has at most one current membership. Crew progress and historical contributions are separate from membership.
- Invitation token and short-code digests are unique. Expiry and revocation are explicit.
- `daily_credits` has a composite primary key `(guest_id, crew_id, day_key)` and a unique completion reference.
- A guided workout can have only one completion. Completion IDs are retry/idempotency keys.
- `fork_choices` is unique per crew, season and chapter, so competing valid submissions cannot overwrite the winning route.
- A chapter collectible is unique per crew, season and chapter. Challenge completion is unique per crew, challenge and season.
- Foreign keys are enabled; user-dependent sessions/preferences/membership cascade on guest deletion. Historical event relations otherwise constrain deletion.
- Indexes cover membership-by-crew, workout-by-guest/status, and chronological completion/activity reads.
- SQLite WAL, foreign keys and busy timeout are enabled by `server/db.ts`. Game mutations use transactions. A persistent deployment runs one service instance.

`schema_version` records application migration version. `content_cache` is reserved for validated versioned runtime content; consult implementation and tests before assuming every runtime cache entry is persisted. Re-running initialization refreshes stable catalog IDs without clearing guest history.
