# Data, time and identity contract

The server derives crew-day keys from UTC event receipt time and the crew's fixed IANA time zone. A queued offline completion is credited on the server day when accepted, rather than trusting a client clock. This prevents backdated claims; the app must display pending status until acceptance. Crossing midnight can therefore place delayed activity on the next day. Daylight saving changes affect the day boundary through the IANA zone, not a fixed 24-hour timer.

One guest can contribute at most once per crew day, with at least 180 confirmed active seconds or explicitly self-reported activity of at least three minutes. Idempotency keys identify retries and belong to their original guest and crew. Membership changes must not reuse one event for a second crew. Historical crew progress remains after a member leaves. New activity uses current membership. The owner role transfers when its holder leaves; the last departure closes access while retaining historical records.

Demo guests and sample contributions are separate from real crews. Reset affects only the current visitor's demo. Anonymous browser cookies identify guests; clearing cookies loses that access. Data export is private to the current guest. Shared crew reads expose contribution events and nicknames, not private preferences or session credentials.

The SQLite database is authoritative. Completion, daily credit, chapter state, feed event and collectible changes belong in a single transaction with uniqueness constraints. UI statistics must derive from these events or maintained projections. A client animation or offline optimistic state is not evidence that a reward was saved.

This document states the intended contract. The final QA matrix records which boundaries were actually verified.
