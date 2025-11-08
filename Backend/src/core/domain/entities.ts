export interface Route {
  id: string;
  route_id: string;
  year: number;
  ghg_intensity: number;
  fuel_consumption: number;
  distance: number;
  total_emissions: number;
  vessel_type: string;
  fuel_type: string;
  is_baseline: boolean;
}

export interface ShipCompliance {
  id: string;
  ship_id: string;
  year: number;
  cb_gco2eq: number;
}

export interface BankEntry {
  id: string;
  ship_id: string;
  year: number;
  amount_gco2eq: number;
}

export interface Pool {
  id: string;
  year: number;
  created_at: Date;
}

export interface PoolMember {
  pool_id: string;
  ship_id: string;
  cb_before: number;
  cb_after: number;
}

export interface ComparisonData {
  baseline: Route;
  comparison: Route;
  target: number;
  percentDiff: number;
  compliant: boolean;
}

const TARGET_INTENSITY = 89.3368;
const ENERGY_FACTOR = 41000;

export const calculateComplianceBalance = (route: Route): number => {
  const energyInScope = route.fuel_consumption * ENERGY_FACTOR;
  return (TARGET_INTENSITY - route.ghg_intensity) * energyInScope;
};

export const calculatePercentDiff = (baseline: number, comparison: number): number => {
  return ((comparison / baseline) - 1) * 100;
};