import { Router } from 'express';
import { db } from '../infrastructure/db/database';

const router = Router();

// Remove in-memory bankEntries

// GET /compliance/cb?shipId=R001&year=2025
router.get('/cb', async (req, res) => {
  const { shipId, year } = req.query;
  
  if (!shipId || !year) {
    return res.status(400).json({ error: 'shipId and year required' });
  }

  const result = await db.query('SELECT * FROM routes WHERE route_id = $1 AND year = $2', [shipId, parseInt(year as string)]);
  const route = result.rows[0];
  if (!route) {
    return res.status(404).json({ error: `Route data not found for ${shipId} in year ${year}` });
  }

  // Calculate base CB: (target - actual) * fuel * 41000 / 1000000
  const target_intensity = 89.3368; // Standard target
  const energyInScope = route.fuel_consumption * 41000;
  const cb_grams = (target_intensity - route.ghg_intensity) * energyInScope;
  const cb_base = cb_grams / 1000000;

  // CB Before is always the base CB (original deficit/surplus)
  const cb_before = cb_base;
  
  // Get applied credits for display only
  const appliedResult = await db.query('SELECT COALESCE(SUM(ABS(amount_gco2eq)), 0) as applied FROM bank_entries WHERE ship_id = $1 AND year = $2 AND amount_gco2eq < 0', [shipId, parseInt(year as string)]);
  const appliedCredits = parseFloat(appliedResult.rows[0].applied) / 1000000;

  res.json({
    ship_id: shipId,
    year: parseInt(year as string),
    target_intensity: target_intensity,
    actual_intensity: route.ghg_intensity,
    cb_before: Math.round(cb_before * 100) / 100,
    status: cb_before > 0 ? 'Surplus' : cb_before < 0 ? 'Deficit' : 'Neutral'
  });
});

// GET /compliance/adjusted-cb?shipId=R001&year=2025
router.get('/adjusted-cb', async (req, res) => {
  const { shipId, year } = req.query;
  
  if (!shipId || !year) {
    return res.status(400).json({ error: 'shipId and year required' });
  }

  const result = await db.query('SELECT * FROM routes WHERE route_id = $1 AND year = $2', [shipId, parseInt(year as string)]);
  const route = result.rows[0];
  if (!route) {
    return res.status(404).json({ error: `Route data not found for ${shipId} in year ${year}` });
  }

  // Calculate base CB
  const target_intensity = 89.3368;
  const energyInScope = route.fuel_consumption * 41000;
  const cb_grams = (target_intensity - route.ghg_intensity) * energyInScope;
  const cb_base = cb_grams / 1000000;

  // Get applied credits from database (negative values become positive credits)
  const appliedResult = await db.query('SELECT COALESCE(SUM(ABS(amount_gco2eq)), 0) as applied FROM bank_entries WHERE ship_id = $1 AND year = $2 AND amount_gco2eq < 0', [shipId, parseInt(year as string)]);
  const appliedCredits = parseFloat(appliedResult.rows[0].applied) / 1000000; // Convert to tonnes

  const adjusted_cb = cb_base + appliedCredits;

  res.json({
    ship_id: shipId,
    year: parseInt(year as string),
    cb_base: Math.round(cb_base * 100) / 100,
    applied_credits: Math.round(appliedCredits * 100) / 100,
    adjusted_cb: Math.round(adjusted_cb * 100) / 100
  });
});

export default router;