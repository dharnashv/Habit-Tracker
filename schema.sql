-- SQLite schema for the habit tracker (sqflite / Room / expo-sqlite)
CREATE TABLE IF NOT EXISTS habits (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT    NOT NULL UNIQUE COLLATE NOCASE,   -- no duplicates, case-insensitive
  daily_target INTEGER NOT NULL DEFAULT 1 CHECK (daily_target >= 1),
  color        TEXT    NOT NULL DEFAULT '#1cb0f6',
  created_at   TEXT    NOT NULL                          -- 'YYYY-MM-DD'
);

CREATE TABLE IF NOT EXISTS completions (
  habit_id INTEGER NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  day      TEXT    NOT NULL,                             -- 'YYYY-MM-DD' in the phone's local time
  count    INTEGER NOT NULL DEFAULT 1 CHECK (count >= 0),
  PRIMARY KEY (habit_id, day)
);

-- Mark one more unit done today:
-- INSERT INTO completions (habit_id, day, count) VALUES (?, ?, 1)
--   ON CONFLICT(habit_id, day) DO UPDATE SET count = count + 1;
-- Last 7 days for the weekly view:
-- SELECT day, count FROM completions WHERE habit_id = ? AND day >= ? ORDER BY day;
-- Remember: SQLite needs PRAGMA foreign_keys = ON; for ON DELETE CASCADE to work.
