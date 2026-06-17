import { Router } from 'express';
import { TimedSlotService } from '../services/TimedSlotService.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/', (req, res) => {
  const result = TimedSlotService.getSlots();
  res.json(result);
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const result = TimedSlotService.getSlot(id);

  if (!result.success) {
    res.status(404).json(result);
    return;
  }

  res.json(result);
});

router.post('/', requireRole('manager'), (req, res) => {
  const { name, startTime, endTime, dishIds } = req.body;

  if (!name || !startTime || !endTime) {
    res.status(400).json({ success: false, message: '缺少必要参数' });
    return;
  }

  const result = TimedSlotService.createSlot({
    name,
    startTime,
    endTime,
    dishIds: dishIds || [],
  });

  res.status(201).json(result);
});

router.put('/:id', requireRole('manager'), (req, res) => {
  const id = Number(req.params.id);
  const result = TimedSlotService.updateSlot(id, req.body);

  if (!result.success) {
    res.status(404).json(result);
    return;
  }

  res.json(result);
});

router.delete('/:id', requireRole('manager'), (req, res) => {
  const id = Number(req.params.id);
  const result = TimedSlotService.deleteSlot(id);

  if (!result.success) {
    res.status(404).json(result);
    return;
  }

  res.json(result);
});

router.patch('/:id/enable', requireRole('manager'), (req, res) => {
  const id = Number(req.params.id);
  const { enabled } = req.body;

  if (enabled === undefined) {
    res.status(400).json({ success: false, message: '缺少enabled参数' });
    return;
  }

  const result = TimedSlotService.toggleEnabled(id, Boolean(enabled));
  res.json(result);
});

export default router;
