// Core domain types for FuelEU Maritime compliance

export interface Route {
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number;
  fuelConsumption: number;
  distance: number;
  totalEmissions: number;
  isBaseline?: boolean;
}

export interface ComparisonData {
  baseline: Route;
  comparison: Route;
  target: number;
  percentDiff: number;
  compliant: boolean;
}

export interface ComplianceBalance {
  year: number;
  cb_before: number;
  applied: number;
  cb_after: number;
}

export interface BankingTransaction {
  id: string;
  type: 'bank' | 'apply';
  amount: number;
  year: number;
  cb_before: number;
  cb_after: number;
}

export interface PoolMember {
  shipId: string;
  adjustedCB: number;
  afterPoolCB: number;
}

export interface PoolingGroup {
  id: string;
  members: PoolMember[];
  poolSum: number;
  valid: boolean;
}