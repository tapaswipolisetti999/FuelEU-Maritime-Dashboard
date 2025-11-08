import { connectDatabase } from './database.js';
import { seedData } from './seed.js';

const initAndSeed = async () => {
  try {
    const db = connectDatabase();
    
    // Drop and recreate tables
    await db.query('DROP TABLE IF EXISTS routes CASCADE;');
    await db.query('DROP TABLE IF EXISTS bank_entries CASCADE;');
    
    await db.query(`
      CREATE TABLE routes (
        id SERIAL PRIMARY KEY,
        route_id VARCHAR(50) NOT NULL,
        year INTEGER NOT NULL,
        ghg_intensity DECIMAL(10,4) NOT NULL,
        fuel_consumption DECIMAL(10,2) NOT NULL,
        distance DECIMAL(10,2) NOT NULL,
        total_emissions DECIMAL(10,2) NOT NULL,
        vessel_type VARCHAR(50) NOT NULL,
        fuel_type VARCHAR(50) NOT NULL,
        is_baseline BOOLEAN DEFAULT FALSE,
        UNIQUE(route_id, year)
      );
    `);

    await db.query(`
      CREATE TABLE bank_entries (
        id SERIAL PRIMARY KEY,
        ship_id VARCHAR(50) NOT NULL,
        year INTEGER NOT NULL,
        amount_gco2eq DECIMAL(15,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('Tables created successfully');
    
    // Seed data
    await seedData();
    
    console.log('Database initialized and seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Initialization failed:', error);
    process.exit(1);
  }
};

initAndSeed();