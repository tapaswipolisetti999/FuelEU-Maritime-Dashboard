import { Route, ComparisonData, PoolMember, calculateComplianceBalance, calculatePercentDiff } from '../domain/entities';
import { RouteRepository, ComplianceRepository, BankingRepository, PoolRepository } from '../ports/repositories';

const TARGET_INTENSITY = 89.3368;

export class RouteService {
  constructor(private routeRepo: RouteRepository) {}

  async getAllRoutes(): Promise<Route[]> {
    return this.routeRepo.findAll();
  }

  async setBaseline(routeId: string): Promise<void> {
    return this.routeRepo.setBaseline(routeId);
  }

  async getComparison(): Promise<any> {
    const baseline = await this.routeRepo.getBaseline();
    if (!baseline) return null;

    const routes = await this.routeRepo.findAll();
    const comparisons = routes.map(route => ({
      route,
      percentDiff: calculatePercentDiff(baseline.ghg_intensity, route.ghg_intensity),
      compliant: route.ghg_intensity <= TARGET_INTENSITY
    }));

    return {
      baseline,
      comparisons,
      target: TARGET_INTENSITY
    };
  }
}

export class ComplianceService {
  constructor(
    private complianceRepo: ComplianceRepository,
    private routeRepo: RouteRepository,
    private bankingRepo: BankingRepository
  ) {}

  async getComplianceBalance(shipId: string, year: number): Promise<number> {
    let compliance = await this.complianceRepo.getComplianceBalance(shipId, year);
    
    if (!compliance) {
      const route = await this.routeRepo.findById(shipId);
      if (!route) throw new Error('Route not found');
      
      const cb = calculateComplianceBalance(route);
      compliance = await this.complianceRepo.saveComplianceBalance(shipId, year, cb);
    }
    
    return compliance.cb_gco2eq;
  }

  async getAdjustedCB(shipId: string, year: number): Promise<number> {
    return this.complianceRepo.getAdjustedCB(shipId, year);
  }
}

export class BankingService {
  constructor(
    private bankingRepo: BankingRepository,
    private complianceRepo: ComplianceRepository
  ) {}

  async bankSurplus(shipId: string, year: number, amount: number): Promise<any> {
    const cb = await this.complianceRepo.getComplianceBalance(shipId, year);
    if (!cb || cb.cb_gco2eq <= 0) {
      throw new Error('Cannot bank negative or zero compliance balance');
    }

    const bankEntry = await this.bankingRepo.bankSurplus(shipId, year, amount);
    const newCB = cb.cb_gco2eq - amount;
    await this.complianceRepo.saveComplianceBalance(shipId, year, newCB);

    return {
      transaction: bankEntry,
      cb: { cb_before: cb.cb_gco2eq, applied: amount, cb_after: newCB }
    };
  }

  async applyBanked(shipId: string, year: number, amount: number): Promise<any> {
    const totalBanked = await this.bankingRepo.getTotalBanked(shipId);
    if (amount > totalBanked) {
      throw new Error('Insufficient banked surplus');
    }

    const cb = await this.complianceRepo.getComplianceBalance(shipId, year);
    const cbBefore = cb?.cb_gco2eq || 0;
    
    await this.bankingRepo.applyBanked(shipId, year, amount);
    const newCB = cbBefore + amount;
    await this.complianceRepo.saveComplianceBalance(shipId, year, newCB);

    return {
      cb: { cb_before: cbBefore, applied: amount, cb_after: newCB }
    };
  }

  async getBankingRecords(shipId: string, year: number) {
    return this.bankingRepo.getBankEntries(shipId, year);
  }
}

export class PoolingService {
  constructor(
    private poolRepo: PoolRepository,
    private complianceRepo: ComplianceRepository
  ) {}

  async createPool(year: number, memberIds: string[]): Promise<any> {
    const members: PoolMember[] = [];
    let totalCB = 0;

    for (const shipId of memberIds) {
      const cb = await this.complianceRepo.getAdjustedCB(shipId, year);
      totalCB += cb;
      members.push({ pool_id: '', ship_id: shipId, cb_before: cb, cb_after: cb });
    }

    if (totalCB < 0) {
      throw new Error('Pool sum must be non-negative');
    }

    // Greedy allocation: sort by CB descending, transfer surplus to deficits
    members.sort((a, b) => b.cb_before - a.cb_before);
    
    const surplusMembers = members.filter(m => m.cb_before > 0);
    const deficitMembers = members.filter(m => m.cb_before < 0);

    for (const deficit of deficitMembers) {
      let needed = Math.abs(deficit.cb_before);
      for (const surplus of surplusMembers) {
        if (needed <= 0) break;
        const available = surplus.cb_after;
        const transfer = Math.min(needed, available);
        
        surplus.cb_after -= transfer;
        deficit.cb_after += transfer;
        needed -= transfer;

        // Validate constraints
        if (deficit.cb_after < deficit.cb_before) {
          throw new Error('Deficit ship cannot exit worse');
        }
        if (surplus.cb_after < 0) {
          throw new Error('Surplus ship cannot exit negative');
        }
      }
    }

    const pool = await this.poolRepo.createPool(year, members);
    return { pool, members };
  }
}