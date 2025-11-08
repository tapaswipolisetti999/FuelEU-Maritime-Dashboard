/**
 * API client implementation (outbound adapter)
 * Handles HTTP communication with FuelEU Maritime backend services
 */

import { Route, ComparisonData, BankingTransaction, PoolingGroup, ComplianceBalance } from '../../core/domain/types';
import { RouteRepository, ComplianceRepository, BankingRepository, PoolingRepository } from '../../core/ports/repositories';

const API_BASE_URL = 'http://localhost:3001/api';

/**
 * HTTP client for backend API communication
 */
class ApiClient {
  /**
   * Makes HTTP request to backend API
   * @param endpoint - API endpoint path
   * @param options - Fetch request options
   * @returns Promise resolving to typed response data
   */
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Route API methods
  async getRoutes(): Promise<Route[]> {
    return this.request<Route[]>('/routes');
  }

  async getRoute(id: string): Promise<Route> {
    return this.request<Route>(`/routes/${id}`);
  }

  async createRoute(route: Omit<Route, 'id'>): Promise<Route> {
    return this.request<Route>('/routes', {
      method: 'POST',
      body: JSON.stringify(route),
    });
  }

  // Compliance API methods
  async getComparisonData(routeIds: string[]): Promise<ComparisonData> {
    const params = new URLSearchParams({ routeIds: routeIds.join(',') });
    return this.request<ComparisonData>(`/compliance/compare?${params}`);
  }

  // Banking API methods
  async getBankingTransactions(): Promise<BankingTransaction[]> {
    return this.request<BankingTransaction[]>('/banking/transactions');
  }

  async createBankingTransaction(transaction: Omit<BankingTransaction, 'id'>): Promise<BankingTransaction> {
    return this.request<BankingTransaction>('/banking/transactions', {
      method: 'POST',
      body: JSON.stringify(transaction),
    });
  }

  // Pooling API methods
  async getPoolingGroups(): Promise<PoolingGroup[]> {
    return this.request<PoolingGroup[]>('/pooling/groups');
  }

  async createPoolingGroup(group: Omit<PoolingGroup, 'id'>): Promise<PoolingGroup> {
    return this.request<PoolingGroup>('/pooling/groups', {
      method: 'POST',
      body: JSON.stringify(group),
    });
  }
}

export const apiClient = new ApiClient();

// Repository implementations
/**
 * HTTP-based implementation of RouteRepository
 * Communicates with /api/routes endpoints
 */
export class ApiRouteRepository implements RouteRepository {
  async getAll(): Promise<Route[]> {
    return apiClient.getRoutes();
  }

  async create(route: Omit<Route, 'id'>): Promise<Route> {
    return apiClient.createRoute(route);
  }
}

/**
 * HTTP-based implementation of ComplianceRepository
 * Communicates with /api/compliance endpoints
 */
export class ApiComplianceRepository implements ComplianceRepository {
  async getComparisonData(routeIds: string[]): Promise<ComparisonData> {
    return apiClient.getComparisonData(routeIds);
  }
}

/**
 * HTTP-based implementation of BankingRepository
 * Communicates with /api/banking endpoints for Article 20 operations
 */
export class ApiBankingRepository implements BankingRepository {
  async getTransactions(): Promise<BankingTransaction[]> {
    return apiClient.getBankingTransactions();
  }

  async createTransaction(transaction: Omit<BankingTransaction, 'id'>): Promise<BankingTransaction> {
    return apiClient.createBankingTransaction(transaction);
  }
}

/**
 * HTTP-based implementation of PoolingRepository
 * Communicates with /api/pooling endpoints for Article 21 operations
 */
export class ApiPoolingRepository implements PoolingRepository {
  async getGroups(): Promise<PoolingGroup[]> {
    return apiClient.getPoolingGroups();
  }

  async createGroup(group: Omit<PoolingGroup, 'id'>): Promise<PoolingGroup> {
    return apiClient.createPoolingGroup(group);
  }
}