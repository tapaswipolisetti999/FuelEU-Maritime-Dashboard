// Application use cases

import { Route, ComparisonData, BankingTransaction, PoolingGroup } from '../domain/types';
import { RouteRepository, ComplianceRepository, BankingRepository, PoolingRepository } from '../ports/repositories';

export class RouteUseCases {
  constructor(private routeRepo: RouteRepository) {}

  async getAllRoutes(): Promise<Route[]> {
    return this.routeRepo.getAll();
  }

  async createRoute(route: Omit<Route, 'id'>): Promise<Route> {
    return this.routeRepo.create(route);
  }
}

export class ComplianceUseCases {
  constructor(private complianceRepo: ComplianceRepository) {}

  async getComparisonData(routeIds: string[]): Promise<ComparisonData> {
    return this.complianceRepo.getComparisonData(routeIds);
  }
}

export class BankingUseCases {
  constructor(private bankingRepo: BankingRepository) {}

  async getAllTransactions(): Promise<BankingTransaction[]> {
    return this.bankingRepo.getTransactions();
  }

  async createTransaction(transaction: Omit<BankingTransaction, 'id'>): Promise<BankingTransaction> {
    return this.bankingRepo.createTransaction(transaction);
  }
}

export class PoolingUseCases {
  constructor(private poolingRepo: PoolingRepository) {}

  async getAllGroups(): Promise<PoolingGroup[]> {
    return this.poolingRepo.getGroups();
  }

  async createGroup(group: Omit<PoolingGroup, 'id'>): Promise<PoolingGroup> {
    return this.poolingRepo.createGroup(group);
  }
}