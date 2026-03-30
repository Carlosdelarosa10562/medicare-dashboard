-- ─────────────────────────────────────────────────────────────────────────────
-- Run this in your Supabase SQL editor: Dashboard → SQL Editor → New query
-- ─────────────────────────────────────────────────────────────────────────────

-- Daily performance entries
CREATE TABLE IF NOT EXISTS daily_entries (
  id                      uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  date                    date UNIQUE NOT NULL,
  call_time_minutes       integer NOT NULL DEFAULT 0,
  ready_time_minutes      integer NOT NULL DEFAULT 0,
  calls_taken             integer NOT NULL DEFAULT 0,
  callbacks_made          integer NOT NULL DEFAULT 0,
  medicare_presentations  integer NOT NULL DEFAULT 0,
  ancillary_presentations integer NOT NULL DEFAULT 0,
  medicare_sales          integer NOT NULL DEFAULT 0,
  ancillary_sales         integer NOT NULL DEFAULT 0,
  total_ancillary_premium numeric(10,2) NOT NULL DEFAULT 0,
  stayed_on_script        integer NOT NULL DEFAULT 5 CHECK (stayed_on_script BETWEEN 1 AND 10),
  handled_objections      integer NOT NULL DEFAULT 5 CHECK (handled_objections BETWEEN 1 AND 10),
  energy_level            integer NOT NULL DEFAULT 5 CHECK (energy_level BETWEEN 1 AND 10),
  stayed_focused          integer NOT NULL DEFAULT 5 CHECK (stayed_focused BETWEEN 1 AND 10),
  created_at              timestamptz DEFAULT now(),
  updated_at              timestamptz DEFAULT now()
);

-- User settings (single row)
CREATE TABLE IF NOT EXISTS user_settings (
  id                uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  effectuation_rate numeric(4,3) NOT NULL DEFAULT 0.65,
  monthly_salary    numeric(10,2) NOT NULL DEFAULT 3000,
  updated_at        timestamptz DEFAULT now()
);

-- Seed default settings if none exist
INSERT INTO user_settings (effectuation_rate, monthly_salary)
SELECT 0.65, 3000
WHERE NOT EXISTS (SELECT 1 FROM user_settings);

-- Auto-update updated_at on row changes
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER daily_entries_updated_at
  BEFORE UPDATE ON daily_entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER user_settings_updated_at
  BEFORE UPDATE ON user_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ⚠️  Version 1: RLS is disabled. Add auth + RLS before sharing this instance.
ALTER TABLE daily_entries  DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings  DISABLE ROW LEVEL SECURITY;
