// Repository interfaces (outbound ports)

import { Route, ComplianceBalance, BankingTransaction, PoolingGroup, ComparisonData } from '../domain/types';

/**
 * Repository for managing shipping route data
 */
export interface RouteRepository {
  /**
   * Retrieves all routes from the database
   * @returns Promise resolving to array of all routes
   */
  getAll(): Promise<Route[]>;
  
  /**
   * Creates a new route in the database
   * @param route - Route data without ID (auto-generated)
   * @returns Promise resolving to created route with ID
   */
  create(route: Omit<Route, 'id'>): Promise<Route>;
}

/**
 * Repository for compliance calculations and comparisons
 */
export interface ComplianceRepository {
  /**
   * Compares multiple routes for compliance metrics
   * @param routeIds - Array of route IDs to compare
   * @returns Promise resolving to comparison data with compliance status
   */
  getComparisonData(routeIds: string[]): Promise<ComparisonData>;
}

/**
 * Repository for FuelEU Maritime Article 20 banking operations
 */
export interface BankingRepository {
  /**
   * Retrieves all banking transactions from database
   * @returns Promise resolving to array of banking transactions
   */
  getTransactions(): Promise<BankingTransaction[]>;
  
  /**
   * Creates a new banking transaction (bank surplus or apply banked credits)
   * @param transaction - Transaction data without ID (auto-generated)
   * @returns Promise resolving to created transaction with ID
   */
  createTransaction(transaction: Omit<BankingTransaction, 'id'>): Promise<BankingTransaction>;
}

/**
 * Repository for FuelEU Maritime Article 21 pooling operations
 */
export interface PoolingRepository {
  /**
   * Retrieves all pooling groups from database
   * @returns Promise resolving to array of pooling groups with members
   */
  getGroups(): Promise<PoolingGroup[]>;
  
  /**
   * Creates a new pooling group with specified members
   * @param group - Pooling group data without ID (auto-generated)
   * @returns Promise resolving to created group with calculated pool sum
   */
  createGroup(group: Omit<PoolingGroup, 'id'>): Promise<PoolingGroup>;
}