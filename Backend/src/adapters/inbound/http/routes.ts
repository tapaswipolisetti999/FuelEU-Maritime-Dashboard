import { Router } from 'express';
import { RouteService, ComplianceService, BankingService, PoolingService } from '../../../core/application/usecases';
import { PostgresRouteRepository, PostgresComplianceRepository, PostgresBankingRepository, PostgresPoolRepository } from '../../persistence/repositories';

const router = Router();

// Use PostgreSQL repositories with Neon database
const routeRepo = new PostgresRouteRepository();
const complianceRepo = new PostgresComplianceRepository();
const bankingRepo = new PostgresBankingRepository();
const poolRepo = new PostgresPoolRepository();

const routeService = new RouteService(routeRepo);
const complianceService = new ComplianceService(complianceRepo, routeRepo, bankingRepo);
const bankingService = new BankingService(bankingRepo, complianceRepo);
const poolingService = new PoolingService(poolRepo, complianceRepo);

// Routes endpoints
router.get('/routes', async (req, res) => {
  try {
    const routes = await routeService.getAllRoutes();
    res.json(routes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch routes' });
  }
});

router.post('/routes/:id/baseline', async (req, res) => {
  try {
    await routeService.setBaseline(req.params.id);
    res.json({ success: true, message: `Baseline set to ${req.params.id}` });
  } catch (error) {
    res.status(500).json({ error: 'Failed to set baseline' });
  }
});

router.get('/routes/comparison', async (req, res) => {
  try {
    const comparison = await routeService.getComparison();
    if (!comparison) {
      return res.status(404).json({ error: 'No baseline set. Please set a baseline route first.' });
    }
    res.json(comparison);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get comparison data' });
  }
});

// Compliance endpoints
router.get('/compliance/cb', async (req, res) => {
  try {
    const { shipId, year } = req.query;
    if (!shipId || !year) {
      return res.status(400).json({ error: 'shipId and year are required' });
    }
    const cb = await complianceService.getComplianceBalance(shipId as string, parseInt(year as string));
    res.json({ cb_before: cb, applied: 0, cb_after: cb });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get compliance balance' });
  }
});

router.get('/compliance/adjusted-cb', async (req, res) => {
  try {
    const { shipId, year } = req.query;
    if (!shipId || !year) {
      return res.status(400).json({ error: 'shipId and year are required' });
    }
    const adjustedCB = await complianceService.getAdjustedCB(shipId as string, parseInt(year as string));
    res.json({ adjustedCB });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get adjusted compliance balance' });
  }
});

// Banking endpoints
router.get('/banking/records', async (req, res) => {
  try {
    const { shipId, year } = req.query;
    if (!shipId || !year) {
      return res.status(400).json({ error: 'shipId and year are required' });
    }
    const records = await bankingService.getBankingRecords(shipId as string, parseInt(year as string));
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get banking records' });
  }
});

router.post('/banking/bank', async (req, res) => {
  try {
    const { shipId, year, amount } = req.body;
    if (!shipId || !year || !amount) {
      return res.status(400).json({ error: 'shipId, year, and amount are required' });
    }
    const result = await bankingService.bankSurplus(shipId, year, amount);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/banking/apply', async (req, res) => {
  try {
    const { shipId, year, amount } = req.body;
    if (!shipId || !year || !amount) {
      return res.status(400).json({ error: 'shipId, year, and amount are required' });
    }
    const result = await bankingService.applyBanked(shipId, year, amount);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Pooling endpoints
router.post('/pools', async (req, res) => {
  try {
    const { year, members } = req.body;
    if (!year || !members || !Array.isArray(members)) {
      return res.status(400).json({ error: 'year and members array are required' });
    }
    const result = await poolingService.createPool(year, members);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export { router };