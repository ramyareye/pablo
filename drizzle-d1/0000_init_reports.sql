-- PABLO Reports (D1 / SQLite)
-- Generated manually to match `pablo/src/db/d1/schema.ts`.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS victim_reports (
  id TEXT PRIMARY KEY NOT NULL,
  full_name TEXT NOT NULL,
  age TEXT,
  gender TEXT,
  date_of_death TEXT NOT NULL,
  location_city TEXT,
  location_area TEXT,
  location_coordinates TEXT,
  circumstances TEXT NOT NULL,
  alleged_responsible_force TEXT,
  source_of_info TEXT NOT NULL,
  source_details TEXT,
  relationship_to_victim TEXT,
  evidence_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS detention_reports (
  id TEXT PRIMARY KEY NOT NULL,
  full_name TEXT NOT NULL,
  date_last_seen TEXT NOT NULL,
  place_last_seen TEXT NOT NULL,
  arresting_authority TEXT,
  status TEXT NOT NULL,
  detention_facility TEXT,
  charges TEXT,
  last_contact_date TEXT,
  health_concerns INTEGER NOT NULL,
  health_concerns_details TEXT,
  evidence_json TEXT NOT NULL,
  family_contact_encrypted TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS perpetrator_reports (
  id TEXT PRIMARY KEY NOT NULL,
  name_or_alias TEXT NOT NULL,
  role TEXT NOT NULL,
  organization_unit TEXT,
  rank_or_position TEXT,
  location_timeframe TEXT,
  actions_allegedly_committed TEXT NOT NULL,
  knowledge_source TEXT NOT NULL,
  evidence_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS witness_testimonies (
  id TEXT PRIMARY KEY NOT NULL,
  is_eyewitness INTEGER NOT NULL,
  event_type TEXT NOT NULL,
  event_date TEXT NOT NULL,
  event_location TEXT NOT NULL,
  narrative TEXT NOT NULL,
  victims_observed TEXT,
  identifiable_units TEXT,
  weapons_used TEXT NOT NULL,
  evidence_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_victim_reports_created_at ON victim_reports(created_at);
CREATE INDEX IF NOT EXISTS idx_detention_reports_created_at ON detention_reports(created_at);
CREATE INDEX IF NOT EXISTS idx_perpetrator_reports_created_at ON perpetrator_reports(created_at);
CREATE INDEX IF NOT EXISTS idx_witness_testimonies_created_at ON witness_testimonies(created_at);

