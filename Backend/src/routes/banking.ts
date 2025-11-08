import { Router } from 'express';
import { db } from '../infrastructure/db/database';

const router = Router();

interface BankEntry {
  id: number;
  ship_id: string;
  year: number;
  type: 'Bank' | 'Apply';
  amount: number;
  date: string;
}

async function calculateCB(shipId: string, year?: number): Promise<number> {
  const result = await db.query('SELECT * FROM routes WHERE route_id = $1' + (year ? ' AND year = $2' : ''), year ? [shipId, year] : [shipId]);
  const route = result.rows[0];
  if (!route) return 0;
  
  const target_intensity = 89.3368;
  const energyInScope = route.fuel_consumption * 41000;
  const cb_grams = (target_intensity - route.ghg_intensity) * energyInScope;
  const cb_base = cb_grams / 1000000;
  
  // Add applied credits if year is specified
  if (year) {
    const appliedResult = await db.query('SELECT COALESCE(SUM(ABS(amount_gco2eq)), 0) as applied FROM bank_entries WHERE ship_id = $1 AND year = $2 AND amount_gco2eq < 0', [shipId, year]);
    const appliedCredits = parseFloat(appliedResult.rows[0].applied) / 1000000;
    return cb_base + appliedCredits;
  }
  
  return cb_base;
}

// GET /banking/records
router.get('/records', async (req, res) => {
  const { shipId, year } = req.query;
  
  try {
    let query = 'SELECT *, CASE WHEN amount_gco2eq > 0 THEN \'Bank\' ELSE \'Apply\' END as type FROM bank_entries WHERE 1=1';
    const params = [];
    
    if (shipId) {
      query += ' AND ship_id = $' + (params.length + 1);
      params.push(shipId);
    }
    
    if (year) {
      query += ' AND year = $' + (params.length + 1);
      params.push(parseInt(year as string));
    }
    
    query += ' ORDER BY id DESC';
    
    const result = await db.query(query, params);
    const records = result.rows.map(row => ({
      id: row.id,
      ship_id: row.ship_id,
      year: row.year,
      type: row.type,
      amount: Math.abs(row.amount_gco2eq) / 1000000, // Convert to tonnes and make positive for display
      date: new Date().toISOString() // Use current date since created_at doesn't exist
    }));
    
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch records' });
  }
});

// POST /banking/bank
router.post('/bank', async (req, res) => {
  const { shipId, year, amount } = req.body;
  
  if (!shipId || !year || !amount || amount <= 0) {
    return res.status(400).json({ error: 'shipId, year, and positive amount required' });
  }

  const bankRouteResult = await db.query('SELECT * FROM routes WHERE route_id = $1 AND year = $2', [shipId, parseInt(year)]);
  const route = bankRouteResult.rows[0];
  if (!route) {
    return res.status(404).json({ error: `Route data not found for ${shipId} in year ${year}` });
  }

  // Article 20: Can only bank surplus from current year
  const currentYearCB = await calculateCB(shipId, parseInt(year));
  if (currentYearCB <= 0) {
    return res.status(400).json({ error: 'Cannot bank deficit CB' });
  }

  // Check already banked amount for this specific year (only positive amounts)
  const bankedResult = await db.query('SELECT COALESCE(SUM(amount_gco2eq), 0) as banked FROM bank_entries WHERE ship_id = $1 AND year = $2 AND amount_gco2eq > 0', [shipId, parseInt(year)]);
  const alreadyBanked = parseFloat(bankedResult.rows[0].banked) / 1000000; // Convert to tonnes

  const availableToBank = currentYearCB - alreadyBanked;
  
  if (availableToBank <= 0) {
    return res.status(400).json({ error: 'No surplus CB available to bank for this year' });
  }

  if (amount > availableToBank) {
    return res.status(400).json({ error: `Cannot bank more than available surplus. Available: ${availableToBank.toFixed(2)} tCO₂e` });
  }

  // Insert into database
  const insertResult = await db.query(`
    INSERT INTO bank_entries (ship_id, year, amount_gco2eq) 
    VALUES ($1, $2, $3) 
    RETURNING *
  `, [shipId, parseInt(year), parseFloat(amount) * 1000000]); // Convert to grams
  
  const entry = insertResult.rows[0];
  
  // Calculate total banked from database
  const totalResult = await db.query('SELECT COALESCE(SUM(amount_gco2eq), 0) as total FROM bank_entries WHERE ship_id = $1', [shipId]);
  const totalBanked = parseFloat(totalResult.rows[0].total) / 1000000; // Convert to tonnes

  res.json({
    total_banked: totalBanked,
    message: `Successfully banked ${amount} tCO₂e`,
    entry
  });
});

// POST /banking/apply
router.post('/apply', async (req, res) => {
  const { shipId, year, amount } = req.body;
  
  if (!shipId || !year || !amount || amount <= 0) {
    return res.status(400).json({ error: 'shipId, year, and positive amount required' });
  }

  const routeResult = await db.query('SELECT * FROM routes WHERE route_id = $1 AND year = $2', [shipId, parseInt(year)]);
  const route = routeResult.rows[0];
  if (!route) {
    return res.status(404).json({ error: `Route data not found for ${shipId} in year ${year}` });
  }

  const cb_before = await calculateCB(shipId, parseInt(year));
  if (cb_before >= 0) {
    return res.status(400).json({ error: 'Cannot apply credits to surplus CB' });
  }

  // Article 20: Can only apply credits from previous years
  const currentYear = parseInt(year);
  const bankedResult = await db.query('SELECT COALESCE(SUM(amount_gco2eq), 0) as banked FROM bank_entries WHERE ship_id = $1 AND amount_gco2eq > 0 AND year < $2', [shipId, currentYear]);
  const appliedResult = await db.query('SELECT COALESCE(SUM(ABS(amount_gco2eq)), 0) as applied FROM bank_entries WHERE ship_id = $1 AND amount_gco2eq < 0', [shipId]);
  
  const totalBanked = parseFloat(bankedResult.rows[0].banked) / 1000000;
  const totalApplied = parseFloat(appliedResult.rows[0].applied) / 1000000;
  const availableBankedCredits = totalBanked - totalApplied;

  if (availableBankedCredits <= 0) {
    return res.status(400).json({ error: 'No banked credits available' });
  }

  if (amount > availableBankedCredits) {
    return res.status(400).json({ error: `Insufficient banked credits. Available: ${availableBankedCredits.toFixed(2)} tCO₂e` });
  }

  // Insert negative amount for apply operation
  await db.query(`
    INSERT INTO bank_entries (ship_id, year, amount_gco2eq) 
    VALUES ($1, $2, $3)
  `, [shipId, parseInt(year), -parseFloat(amount) * 1000000]);
  
  const cb_after = cb_before + parseFloat(amount);
  const remaining_bank = availableBankedCredits - parseFloat(amount);

  res.json({
    cb_before,
    applied: amount,
    cb_after,
    remaining_bank
  });
});

// GET /banking/summary
router.get('/summary', async (req, res) => {
  const { shipId, year } = req.query;
  
  if (!shipId) {
    return res.status(400).json({ error: 'shipId required' });
  }

  try {
    // Article 20: Only show credits from previous years
    const currentYear = year ? parseInt(year as string) : new Date().getFullYear();
    const bankedResult = await db.query('SELECT COALESCE(SUM(amount_gco2eq), 0) as banked FROM bank_entries WHERE ship_id = $1 AND amount_gco2eq > 0 AND year < $2', [shipId, currentYear]);
    const appliedResult = await db.query('SELECT COALESCE(SUM(ABS(amount_gco2eq)), 0) as applied FROM bank_entries WHERE ship_id = $1 AND amount_gco2eq < 0', [shipId]);
    
    const totalBanked = parseFloat(bankedResult.rows[0].banked) / 1000000;
    const totalApplied = parseFloat(appliedResult.rows[0].applied) / 1000000;
    const availableCredits = Math.max(0, totalBanked - totalApplied);

    res.json({
      total_banked: availableCredits
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

export default router;