import { Router } from 'express';
import { StatisticsService } from '../services/StatisticsService.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);
router.use(requireRole('manager'));

router.get('/sales/today', (req, res) => {
  const result = StatisticsService.getTodaySales();
  res.json(result);
});

router.get('/sales/ranking', (req, res) => {
  const limit = req.query.limit ? Number(req.query.limit) : 10;
  const result = StatisticsService.getSalesRanking(limit);
  res.json(result);
});

router.get('/sold-out-records', (req, res) => {
  const date = req.query.date as string | undefined;
  const result = StatisticsService.getSoldOutRecords(date);
  res.json(result);
});

export default router;
