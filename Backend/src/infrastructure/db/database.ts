import { Pool } from 'pg';

let db: Pool;

const createConnection = () => {
  const config = process.env.DATABASE_URL ? 
    { connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } } :
    {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME || 'fueleu_maritime',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
    };
  
  console.log('Database config:', process.env.DATABASE_URL ? 'Using DATABASE_URL' : 'Using individual params');
  console.log('DATABASE_URL exists:', !!process.env.DATABASE_URL);
  
  return new Pool(config);
};

export const connectDatabase = () => {
  if (!db) {
    db = createConnection();
    console.log('Database connection established');
  }
  return db;
};

export { db };