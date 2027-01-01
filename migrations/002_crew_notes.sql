CREATE TABLE IF NOT EXISTS crew_notes(
 id TEXT PRIMARY KEY,
 crew_id TEXT NOT NULL REFERENCES crews(id),
 guest_id TEXT NOT NULL REFERENCES guests(id),
 kind TEXT NOT NULL CHECK(kind IN ('message','reminder')),
 body TEXT NOT NULL,
 remind_on TEXT,
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS crew_notes_crew_time ON crew_notes(crew_id, created_at DESC);
CREATE TABLE IF NOT EXISTS crew_note_receipts(
 note_id TEXT NOT NULL REFERENCES crew_notes(id) ON DELETE CASCADE,
 guest_id TEXT NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
 created_at TEXT NOT NULL,
 PRIMARY KEY(note_id, guest_id)
);
