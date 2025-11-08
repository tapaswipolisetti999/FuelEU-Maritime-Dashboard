import express from 'express';
import { db } from '../infrastructure/db/database';

const router = express.Router();

// Create pool with greedy allocation
router.post('/', async (req, res) => {
  const { year, members } = req.body;
  
  try {
    // Get CB for all members
    const memberCBs = [];
    const target_intensity = 89.3368;
    
    for (const shipId of members) {
      const cbResult = await db.query(`
        SELECT (${target_intensity} - ghg_intensity) * fuel_consumption * 41000 / 1000000 as cb
        FROM routes WHERE route_id = $1 AND year = $2
      `, [shipId, year]);
      
      if (cbResult.rows.length === 0) {
        return res.status(400).json({ error: `Ship ${shipId} not found for year ${year}` });
      }
      
      memberCBs.push({
        ship_id: shipId,
        cb_before: Number(cbResult.rows[0].cb)
      });
    }
    
    // Validate sum CB >= 0
    const totalCB = memberCBs.reduce((sum, m) => sum + m.cb_before, 0);
    if (totalCB < 0) {
      return res.status(400).json({ error: 'Pool total CB must be >= 0' });
    }
    
    // Greedy allocation: sort desc by CB, transfer surplus to deficits
    const sorted = [...memberCBs].sort((a, b) => b.cb_before - a.cb_before);
    const result = sorted.map(m => ({ ...m, cb_after: m.cb_before }));
    
    // Transfer from surplus to deficit
    for (let i = 0; i < result.length; i++) {
      if (result[i].cb_after <= 0) continue;
      
      for (let j = result.length - 1; j > i; j--) {
        if (result[j].cb_after >= 0) continue;
        
        const transfer = Math.min(result[i].cb_after, -result[j].cb_after);
        
        // Validate constraints
        if (result[i].cb_after - transfer < 0) continue; // Surplus cannot go negative
        if (result[j].cb_after + transfer > result[j].cb_before) continue; // Deficit cannot exit worse
        
        result[i].cb_after -= transfer;
        result[j].cb_after += transfer;
        
        if (result[i].cb_after === 0) break;
      }
    }
    
    // Save pool to database
    await db.query('BEGIN');
    
    // Insert pool and get generated ID
    const poolResult = await db.query(
      'INSERT INTO pools (year, created_at) VALUES ($1, now()) RETURNING id',
      [year]
    );
    const poolId = poolResult.rows[0].id;
    
    // Insert pool members with allocations
    for (const member of result) {
      await db.query(
        'INSERT INTO pool_members (pool_id, ship_id, cb_before, cb_after) VALUES ($1, $2, $3, $4)',
        [poolId, member.ship_id, member.cb_before, member.cb_after]
      );
    }
    
    await db.query('COMMIT');
    
    res.json({
      success: true,
      pool_id: poolId,
      total_cb: totalCB,
      members: result
    });
  } catch (error: any) {
    await db.query('ROLLBACK');
    res.status(400).json({ error: error.message });
  }
});

// Get saved pools
router.get('/saved', async (req, res) => {
  try {
    const pools = await db.query(`
      SELECT p.id as pool_id, p.year, p.created_at,
             pm.ship_id, pm.cb_before, pm.cb_after
      FROM pools p
      JOIN pool_members pm ON p.id = pm.pool_id
      ORDER BY p.created_at DESC, pm.ship_id
    `);
    
    res.json(pools.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;