-- Pooling tables for FuelEU Article 21

-- Pools table
CREATE TABLE IF NOT EXISTS pools (
  id SERIAL PRIMARY KEY,
  pool_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  operator_id TEXT NOT NULL,
  year INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  dissolved_at TIMESTAMPTZ NULL
);

-- Pool members
CREATE TABLE IF NOT EXISTS pool_members (
  id SERIAL PRIMARY KEY,
  pool_id TEXT NOT NULL REFERENCES pools(pool_id) ON DELETE CASCADE,
  ship_id TEXT NOT NULL,
  joined_at TIMESTAMPTZ DEFAULT now(),
  consented BOOLEAN DEFAULT FALSE,
  UNIQUE(pool_id, ship_id)
);

-- Pool snapshots for CB tracking
CREATE TABLE IF NOT EXISTS pool_snapshots (
  id SERIAL PRIMARY KEY,
  pool_id TEXT NOT NULL,
  year INT NOT NULL,
  total_cb_tonnes NUMERIC(18,6) NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Surplus','Deficit','Neutral')),
  computed_at TIMESTAMPTZ DEFAULT now()
);

-- Pool transfers ledger
CREATE TABLE IF NOT EXISTS pool_transfers (
  id SERIAL PRIMARY KEY,
  pool_id TEXT NOT NULL,
  from_ship TEXT NOT NULL,
  to_ship TEXT NOT NULL,
  year INT NOT NULL,
  amount_tonnes NUMERIC(18,6) NOT NULL CHECK (amount_tonnes > 0),
  created_at TIMESTAMPTZ DEFAULT now(),
  verified BOOLEAN DEFAULT TRUE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_pools_year ON pools(year);
CREATE INDEX IF NOT EXISTS idx_pool_members_pool_id ON pool_members(pool_id);
CREATE INDEX IF NOT EXISTS idx_pool_transfers_pool_id ON pool_transfers(pool_id);