import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import bankingRoutes from './routes/banking';
import complianceRoutes from './routes/compliance';
import routesRoutes from './routes/routes';
import poolingRoutes from './routes/pooling';
import { connectDatabase } from './infrastructure/db/database';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use('/api/banking', bankingRoutes);
app.use('/api/compliance', complianceRoutes);
app.use('/api/routes', routesRoutes);
app.use('/api/pooling', poolingRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.post('/reset-baseline', async (req, res) => {
  try {
    const { resetBaseline } = await import('./infrastructure/db/seed');
    await resetBaseline();
    res.json({ success: true, message: 'Baseline reset to R001' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reset baseline' });
  }
});

app.post('/create-pooling-tables', async (req, res) => {
  try {
    const { createPoolingTables } = await import('./infrastructure/db/seed');
    await createPoolingTables();
    res.json({ success: true, message: 'Pooling tables created successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create pooling tables' });
  }
});

const startServer = async () => {
  console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'Set' : 'Not set');
  try {
    connectDatabase();
  } catch (error) {
    console.log('Database connection failed:', error);
  }
  app.listen(PORT, () => {
    console.log(`🚀 FuelEU Maritime API server running on port ${PORT}`);
  });
};

startServer().catch(console.error);