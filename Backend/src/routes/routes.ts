import { Router } from 'express';
import { db } from '../infrastructure/db/database';

const router = Router();

// GET /routes/available
router.get('/available', async (req, res) => {
  try {
    const result = await db.query('SELECT DISTINCT route_id, year FROM routes ORDER BY route_id, year');
    const routes = result.rows;
    
    const ships = [...new Set(routes.map(r => r.route_id))];
    const years = [...new Set(routes.map(r => r.year))];
    const combinations = routes.map(r => ({ ship: r.route_id, year: r.year }));
    
    res.json({ ships, years, combinations });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch available routes' });
  }
});

// POST /routes - Add route
router.post('/', async (req, res) => {
  try {
    const { route_id, year, ghg_intensity, fuel_consumption, distance, total_emissions, vessel_type, fuel_type, is_baseline } = req.body;
    
    await db.query(`
      INSERT INTO routes (route_id, year, ghg_intensity, fuel_consumption, distance, total_emissions, vessel_type, fuel_type, is_baseline)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (route_id, year) DO UPDATE SET
        ghg_intensity = $3, fuel_consumption = $4, distance = $5, total_emissions = $6,
        vessel_type = $7, fuel_type = $8, is_baseline = $9
    `, [route_id, year, ghg_intensity, fuel_consumption, distance, total_emissions, vessel_type, fuel_type, is_baseline || false]);
    
    res.json({ success: true, message: 'Route added successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add route' });
  }
});

export default router;