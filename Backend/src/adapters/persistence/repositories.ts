import { db } from '../../infrastructure/db/database';
import { Route, ShipCompliance, BankEntry, Pool, PoolMember, calculateComplianceBalance } from '../../core/domain/entities';
import { RouteRepository, ComplianceRepository, BankingRepository, PoolRepository } from '../../core/ports/repositories';

export class PostgresRouteRepository implements RouteRepository {
  async findAll(): Promise<Route[]> {
    const result = await db.query('SELECT * FROM routes ORDER BY year, route_id');
    return result.rows;
  }

  async findById(id: string): Promise<Route | null> {
    const result = await db.query('SELECT * FROM routes WHERE route_id = $1', [id]);
    return result.rows[0] || null;
  }

  async setBaseline(routeId: string): Promise<void> {
    await db.query('UPDATE routes SET is_baseline = FALSE');
    await db.query('UPDATE routes SET is_baseline = TRUE WHERE route_id = $1', [routeId]);
  }

  async getBaseline(): Promise<Route | null> {
    const result = await db.query('SELECT * FROM routes WHERE is_baseline = TRUE LIMIT 1');
    return result.rows[0] || null;
  }
}

export class PostgresComplianceRepository implements ComplianceRepository {
  async getComplianceBalance(shipId: string, year: number): Promise<ShipCompliance | null> {
    const result = await db.query('SELECT * FROM ship_compliance WHERE ship_id = $1 AND year = $2', [shipId, year]);
    return result.rows[0] || null;
  }

  async saveComplianceBalance(shipId: string, year: number, cb: number): Promise<ShipCompliance> {
    const result = await db.query(`
      INSERT INTO ship_compliance (ship_id, year, cb_gco2eq) 
      VALUES ($1, $2, $3) 
      ON CONFLICT (ship_id, year) 
      DO UPDATE SET cb_gco2eq = $3 
      RETURNING *
    `, [shipId, year, cb]);
    return result.rows[0];
  }

  async getAdjustedCB(shipId: string, year: number): Promise<number> {
    const compliance = await this.getComplianceBalance(shipId, year);
    if (!compliance) return 0;

    const bankResult = await db.query('SELECT COALESCE(SUM(amount_gco2eq), 0) as banked FROM bank_entries WHERE ship_id = $1', [shipId]);
    const banked = parseFloat(bankResult.rows[0].banked);

    return compliance.cb_gco2eq + banked;
  }
}

export class PostgresBankingRepository implements BankingRepository {
  async getBankEntries(shipId: string, year: number): Promise<BankEntry[]> {
    const result = await db.query('SELECT * FROM bank_entries WHERE ship_id = $1 AND year = $2', [shipId, year]);
    return result.rows;
  }

  async bankSurplus(shipId: string, year: number, amount: number): Promise<BankEntry> {
    const result = await db.query(`
      INSERT INTO bank_entries (ship_id, year, amount_gco2eq) 
      VALUES ($1, $2, $3) 
      RETURNING *
    `, [shipId, year, amount]);
    return result.rows[0];
  }

  async applyBanked(shipId: string, year: number, amount: number): Promise<void> {
    await db.query(`
      INSERT INTO bank_entries (ship_id, year, amount_gco2eq) 
      VALUES ($1, $2, $3)
    `, [shipId, year, -amount]);
  }

  async getTotalBanked(shipId: string): Promise<number> {
    const result = await db.query('SELECT COALESCE(SUM(amount_gco2eq), 0) as total FROM bank_entries WHERE ship_id = $1', [shipId]);
    return parseFloat(result.rows[0].total);
  }
}

export class PostgresPoolRepository implements PoolRepository {
  async createPool(year: number, members: PoolMember[]): Promise<Pool> {
    const client = await db.connect();
    try {
      await client.query('BEGIN');
      
      const poolResult = await client.query('INSERT INTO pools (year) VALUES ($1) RETURNING *', [year]);
      const pool = poolResult.rows[0];

      for (const member of members) {
        await client.query(`
          INSERT INTO pool_members (pool_id, ship_id, cb_before, cb_after) 
          VALUES ($1, $2, $3, $4)
        `, [pool.id, member.ship_id, member.cb_before, member.cb_after]);
      }

      await client.query('COMMIT');
      return pool;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getPoolsByYear(year: number): Promise<Pool[]> {
    const result = await db.query('SELECT * FROM pools WHERE year = $1', [year]);
    return result.rows;
  }
}