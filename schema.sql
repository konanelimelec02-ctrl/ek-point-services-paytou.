CREATE TABLE IF NOT EXISTS registrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  last_name TEXT NOT NULL,
  first_names TEXT NOT NULL,
  phone TEXT NOT NULL,
  agency_code TEXT NOT NULL DEFAULT '179905',
  device_type TEXT NOT NULL DEFAULT 'unknown',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  consent INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_registrations_created_at
ON registrations(created_at);

CREATE INDEX IF NOT EXISTS idx_registrations_phone
ON registrations(phone);
