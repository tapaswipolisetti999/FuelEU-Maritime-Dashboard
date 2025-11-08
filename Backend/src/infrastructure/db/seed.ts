import { db } from './database';

export const createPoolingTables = async () => {
  // Create pooling tables
  await db.query(`
    CREATE TABLE IF NOT EXISTS pools (
      id SERIAL PRIMARY KEY,
      pool_id TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      operator_id TEXT NOT NULL,
      year INT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT now(),
      dissolved_at TIMESTAMPTZ NULL
    )
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS pool_members (
      id SERIAL PRIMARY KEY,
      pool_id TEXT NOT NULL REFERENCES pools(pool_id) ON DELETE CASCADE,
      ship_id TEXT NOT NULL,
      joined_at TIMESTAMPTZ DEFAULT now(),
      consented BOOLEAN DEFAULT FALSE,
      UNIQUE(pool_id, ship_id)
    )
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS pool_snapshots (
      id SERIAL PRIMARY KEY,
      pool_id TEXT NOT NULL,
      year INT NOT NULL,
      total_cb_tonnes NUMERIC(18,6) NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('Surplus','Deficit','Neutral')),
      computed_at TIMESTAMPTZ DEFAULT now()
    )
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS pool_transfers (
      id SERIAL PRIMARY KEY,
      pool_id TEXT NOT NULL,
      from_ship TEXT NOT NULL,
      to_ship TEXT NOT NULL,
      year INT NOT NULL,
      amount_tonnes NUMERIC(18,6) NOT NULL CHECK (amount_tonnes > 0),
      created_at TIMESTAMPTZ DEFAULT now(),
      verified BOOLEAN DEFAULT TRUE
    )
  `);

  console.log('Pooling tables created successfully');
};

export const seedData = async () => {
  const routes = [
    // R001-R004 in 2024
    { route_id: 'R001', vessel_type: 'Container', fuel_type: 'HFO', year: 2024, ghg_intensity: 88.0, fuel_consumption: 4800, distance: 12000, total_emissions: 4200 },
    { route_id: 'R002', vessel_type: 'BulkCarrier', fuel_type: 'LNG', year: 2024, ghg_intensity: 91.0, fuel_consumption: 5000, distance: 11500, total_emissions: 4550 },
    { route_id: 'R003', vessel_type: 'Tanker', fuel_type: 'MGO', year: 2024, ghg_intensity: 93.5, fuel_consumption: 4700, distance: 12500, total_emissions: 4395 },
    { route_id: 'R004', vessel_type: 'RoRo', fuel_type: 'HFO', year: 2024, ghg_intensity: 89.2, fuel_consumption: 4900, distance: 11800, total_emissions: 4371 },
    
    // R001-R005 in 2025 (R001 and R004 with deficit)
    { route_id: 'R001', vessel_type: 'Container', fuel_type: 'HFO', year: 2025, ghg_intensity: 92.0, fuel_consumption: 4800, distance: 12000, total_emissions: 4416 },
    { route_id: 'R002', vessel_type: 'BulkCarrier', fuel_type: 'LNG', year: 2025, ghg_intensity: 90.8, fuel_consumption: 5100, distance: 11500, total_emissions: 4631 },
    { route_id: 'R003', vessel_type: 'Tanker', fuel_type: 'MGO', year: 2025, ghg_intensity: 93.0, fuel_consumption: 4750, distance: 12500, total_emissions: 4418 },
    { route_id: 'R004', vessel_type: 'RoRo', fuel_type: 'HFO', year: 2025, ghg_intensity: 91.5, fuel_consumption: 4950, distance: 11800, total_emissions: 4529 },
    { route_id: 'R005', vessel_type: 'Container', fuel_type: 'LNG', year: 2025, ghg_intensity: 90.5, fuel_consumption: 4950, distance: 11900, total_emissions: 4480 }
  ];

  for (const route of routes) {
    await db.query(`
      INSERT INTO routes (route_id, vessel_type, fuel_type, year, ghg_intensity, fuel_consumption, distance, total_emissions, is_baseline)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (route_id, year) DO UPDATE SET
        vessel_type = $2, fuel_type = $3, ghg_intensity = $5,
        fuel_consumption = $6, distance = $7, total_emissions = $8, is_baseline = $9
    `, [route.route_id, route.vessel_type, route.fuel_type, route.year, route.ghg_intensity, route.fuel_consumption, route.distance, route.total_emissions, route.route_id === 'R001' && route.year === 2024]);
  }

  console.log('Routes seeded with proper route_id, year combinations');
  
  // Create pooling tables
  await createPoolingTables();
};

export const resetBaseline = async () => {
  try {
    await db.query('UPDATE routes SET is_baseline = FALSE');
    await db.query('UPDATE routes SET is_baseline = TRUE WHERE route_id = $1', ['R001']);
    console.log('Baseline reset to R001');
  } catch (error) {
    console.error('Failed to reset baseline:', error);
  }
};