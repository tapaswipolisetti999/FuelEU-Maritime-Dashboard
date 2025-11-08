import sqlite3 from 'sqlite3';
import { promisify } from 'util';

const db = new sqlite3.Database(':memory:');
const run = promisify(db.run.bind(db));
const all = promisify(db.all.bind(db));
const get = promisify(db.get.bind(db));

export const sqliteDb = { run, all, get };

export const initSQLite = async () => {
  await run(`CREATE TABLE routes (
    id INTEGER PRIMARY KEY,
    route_id TEXT UNIQUE,
    year INTEGER,
    ghg_intensity REAL,
    fuel_consumption REAL,
    distance REAL,
    total_emissions REAL,
    vessel_type TEXT,
    fuel_type TEXT,
    is_baseline INTEGER DEFAULT 0
  )`);

  await run(`CREATE TABLE ship_compliance (
    id INTEGER PRIMARY KEY,
    ship_id TEXT,
    year INTEGER,
    cb_gco2eq REAL,
    UNIQUE(ship_id, year)
  )`);

  await run(`CREATE TABLE bank_entries (
    id INTEGER PRIMARY KEY,
    ship_id TEXT,
    year INTEGER,
    amount_gco2eq REAL
  )`);

  await run(`CREATE TABLE pools (
    id INTEGER PRIMARY KEY,
    year INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  await run(`CREATE TABLE pool_members (
    pool_id INTEGER,
    ship_id TEXT,
    cb_before REAL,
    cb_after REAL,
    PRIMARY KEY (pool_id, ship_id)
  )`);

  const routes = [
    ['R001', 'Container', 'HFO', 2024, 91.0, 5000, 12000, 4500],
    ['R002', 'BulkCarrier', 'LNG', 2024, 88.0, 4800, 11500, 4200],
    ['R003', 'Tanker', 'MGO', 2024, 93.5, 5100, 12500, 4700],
    ['R004', 'RoRo', 'HFO', 2025, 89.2, 4900, 11800, 4300],
    ['R005', 'Container', 'LNG', 2025, 90.5, 4950, 11900, 4400]
  ];

  for (const route of routes) {
    await run(`INSERT OR IGNORE INTO routes (route_id, vessel_type, fuel_type, year, ghg_intensity, fuel_consumption, distance, total_emissions) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, route);
  }

  await run(`UPDATE routes SET is_baseline = 1 WHERE route_id = 'R001'`);
  console.log('SQLite database initialized');
};