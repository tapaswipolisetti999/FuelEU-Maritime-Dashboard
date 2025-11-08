import { describe, it, expect } from 'vitest'
import type { Route, ComplianceBalance, BankingTransaction, PoolingGroup } from './types'

describe('Domain Types', () => {
  it('should validate Route interface', () => {
    const route: Route = {
      routeId: 'R001',
      vesselType: 'Container',
      fuelType: 'MGO',
      year: 2024,
      ghgIntensity: 85.5,
      fuelConsumption: 1000,
      distance: 500,
      totalEmissions: 85500
    }
    
    expect(route.routeId).toBe('R001')
    expect(route.year).toBeGreaterThan(2020)
    expect(route.ghgIntensity).toBeGreaterThan(0)
    expect(route.fuelConsumption).toBeGreaterThan(0)
  })

  it('should validate ComplianceBalance interface', () => {
    const cb: ComplianceBalance = {
      year: 2024,
      cb_before: 232.4,
      applied: 0,
      cb_after: 232.4
    }
    
    expect(cb.year).toBe(2024)
    expect(typeof cb.cb_before).toBe('number')
    expect(typeof cb.applied).toBe('number')
    expect(typeof cb.cb_after).toBe('number')
  })

  it('should validate BankingTransaction interface', () => {
    const transaction: BankingTransaction = {
      id: 'T001',
      type: 'bank',
      amount: 100,
      year: 2024,
      cb_before: 232.4,
      cb_after: 132.4
    }
    
    expect(transaction.id).toBeDefined()
    expect(['bank', 'apply']).toContain(transaction.type)
    expect(transaction.amount).toBeGreaterThan(0)
  })

  it('should calculate compliance balance correctly', () => {
    const target = 91.16
    const actual = 85.5
    const fuelConsumption = 1000
    
    const cb = (target - actual) * fuelConsumption * 41000 / 1000000
    
    expect(cb).toBeCloseTo(232.06, 1)
    expect(cb).toBeGreaterThan(0) // Surplus
  })
})