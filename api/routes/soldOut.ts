import { Router } from 'express';
import { SoldOutService } from '../services/SoldOutService.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/today', (req, res) => {
  const result = SoldOutService.getTodaySoldOut();
  res.json(result);
});

router.get('/records', (req, res) => {
  const { date, page, pageSize } = req.query;
  
  const result = SoldOutService.getRecords({
    date: date as string | undefined,
    page: page ? Number(page) : undefined,
    pageSize: pageSize ? Number(pageSize) : undefined,
  });

  res.json(result);
});

router.post('/:dishId', (req, res) => {
  const dishId = Number(req.params.dishId);
  const { reason } = req.body;

  const result = SoldOutService.markSoldOut(dishId, reason, req.user);
  
  if (!result.success) {
    res.status(400).json(result);
    return;
  }

  res.json(result);
});

router.post('/:dishId/restore', (req, res) => {
  const dishId = Number(req.params.dishId);
  const result = SoldOutService.restore(dishId, req.user);

  if (!result.success) {
    res.status(400).json(result);
    return;
  }

  res.json(result);
});

export default router;
