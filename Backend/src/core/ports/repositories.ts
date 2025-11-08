import { Route, ShipCompliance, BankEntry, Pool, PoolMember } from '../domain/entities';

export interface RouteRepository {
  findAll(): Promise<Route[]>;
  findById(id: string): Promise<Route | null>;
  setBaseline(routeId: string): Promise<void>;
  getBaseline(): Promise<Route | null>;
}

export interface ComplianceRepository {
  getComplianceBalance(shipId: string, year: number): Promise<ShipCompliance | null>;
  saveComplianceBalance(shipId: string, year: number, cb: number): Promise<ShipCompliance>;
  getAdjustedCB(shipId: string, year: number): Promise<number>;
}

export interface BankingRepository {
  getBankEntries(shipId: string, year: number): Promise<BankEntry[]>;
  bankSurplus(shipId: string, year: number, amount: number): Promise<BankEntry>;
  applyBanked(shipId: string, year: number, amount: number): Promise<void>;
  getTotalBanked(shipId: string): Promise<number>;
}

export interface PoolRepository {
  createPool(year: number, members: PoolMember[]): Promise<Pool>;
  getPoolsByYear(year: number): Promise<Pool[]>;
}