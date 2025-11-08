import { Client } from 'pg';
import fs from 'fs';

const client = new Client({
  connectionString: 'postgresql://neondb_owner:npg_hS7QLMPlYod6@ep-nameless-voice-a4av6con-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require'
});

async function createPoolingTables() {
  try {
    await client.connect();
    console.log('Connected to database');
    
    const sql = fs.readFileSync('./src/infrastructure/db/migrations/003_create_pooling_tables.sql', 'utf8');
    await client.query(sql);
    
    console.log('Pooling tables created successfully');
  } catch (error) {
    console.error('Error creating pooling tables:', error);
  } finally {
    await client.end();
  }
}

createPoolingTables();