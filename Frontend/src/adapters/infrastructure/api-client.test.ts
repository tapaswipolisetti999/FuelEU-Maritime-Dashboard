import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ApiRouteRepository, ApiComplianceRepository, ApiBankingRepository, ApiPoolingRepository } from './api-client'

// Mock fetch globally
global.fetch = vi.fn()

describe('API Client', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  describe('ApiRouteRepository', () => {
    it('should fetch all routes', async () => {
      const mockRoutes = [
        { routeId: 'R001', vesselType: 'Container', year: 2024 },
        { routeId: 'R002', vesselType: 'Bulk', year: 2024 }
      ]

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockRoutes,
      } as Response)

      const repository = new ApiRouteRepository()
      const routes = await repository.getAll()

      expect(fetch).toHaveBeenCalledWith('http://localhost:3001/api/routes', expect.any(Object))
      expect(routes).toEqual(mockRoutes)
    })

    it('should create a new route', async () => {
      const newRoute = { routeId: 'R003', vesselType: 'Tanker', year: 2024 }
      const createdRoute = { ...newRoute, id: 'generated-id' }

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => createdRoute,
      } as Response)

      const repository = new ApiRouteRepository()
      const result = await repository.create(newRoute)

      expect(fetch).toHaveBeenCalledWith('http://localhost:3001/api/routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRoute),
      })
      expect(result).toEqual(createdRoute)
    })
  })

  describe('ApiBankingRepository', () => {
    it('should fetch banking transactions', async () => {
      const mockTransactions = [
        { id: 'T001', type: 'bank', amount: 100, year: 2024 }
      ]

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions,
      } as Response)

      const repository = new ApiBankingRepository()
      const transactions = await repository.getTransactions()

      expect(fetch).toHaveBeenCalledWith('http://localhost:3001/api/banking/transactions', expect.any(Object))
      expect(transactions).toEqual(mockTransactions)
    })
  })

  describe('Error Handling', () => {
    it('should throw error when API request fails', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        statusText: 'Internal Server Error',
      } as Response)

      const repository = new ApiRouteRepository()
      
      await expect(repository.getAll()).rejects.toThrow('API request failed: Internal Server Error')
    })
  })
})