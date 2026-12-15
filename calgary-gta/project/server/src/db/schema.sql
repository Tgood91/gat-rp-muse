-- Calgary GTA schema v1 (apply via migrations/)
CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY, cash BIGINT NOT NULL DEFAULT 2500, bank BIGINT NOT NULL DEFAULT 10000,
  city TEXT NOT NULL DEFAULT 'atlanta-1017', x DOUBLE PRECISION DEFAULT 0, y DOUBLE PRECISION DEFAULT 0,
  vehicle_id TEXT, owned_vehicles JSONB NOT NULL DEFAULT '["panto"]',
  inventory JSONB NOT NULL DEFAULT '{}', created_at TIMESTAMPTZ DEFAULT now(), updated_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS street_log (
  player_id TEXT REFERENCES players(id), road_id TEXT NOT NULL, city TEXT NOT NULL,
  best_m INT NOT NULL DEFAULT 0, total_m BIGINT NOT NULL DEFAULT 0, drives INT NOT NULL DEFAULT 0,
  verified BOOLEAN NOT NULL DEFAULT false, last_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (player_id, road_id));
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY, player_id TEXT REFERENCES players(id),
  expires_at TIMESTAMPTZ NOT NULL, created_at TIMESTAMPTZ DEFAULT now());
