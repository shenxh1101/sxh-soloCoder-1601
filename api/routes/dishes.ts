import { Router } from 'express';
import { DishService } from '../services/DishService.js';
import { CostCardService } from '../services/CostCardService.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/', (req, res) => {
  const { categoryId, status, keyword } = req.query;
  
  const result = DishService.getDishes({
    categoryId: categoryId ? Number(categoryId) : undefined,
    status: status as string | undefined,
    keyword: keyword as string | undefined,
  });

  res.json(result);
});

router.get('/categories', (req, res) => {
  const result = CostCardService.getCategories();
  res.json(result);
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const result = DishService.getDish(id);
  
  if (!result.success) {
    res.status(404).json(result);
    return;
  }

  res.json(result);
});

router.post('/', requireRole('manager'), (req, res) => {
  const { name, categoryId, price, image, description } = req.body;

  if (!name || !categoryId || !price) {
    res.status(400).json({ success: false, message: '缺少必要参数' });
    return;
  }

  const result = DishService.createDish({
    name,
    categoryId: Number(categoryId),
    price: Number(price),
    image: image || '',
    description: description || '',
    status: 'off',
    isSoldOut: false,
    isRecommended: false,
    sortOrder: 0,
  });

  res.status(201).json(result);
});

router.put('/:id', requireRole('manager'), (req, res) => {
  const id = Number(req.params.id);
  const result = DishService.updateDish(id, req.body);

  if (!result.success) {
    res.status(404).json(result);
    return;
  }

  res.json(result);
});

router.delete('/:id', requireRole('manager'), (req, res) => {
  const id = Number(req.params.id);
  const result = DishService.deleteDish(id);

  if (!result.success) {
    res.status(404).json(result);
    return;
  }

  res.json(result);
});

router.patch('/:id/status', requireRole('manager'), (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;

  if (!status || !['on', 'off'].includes(status)) {
    res.status(400).json({ success: false, message: '无效的状态值' });
    return;
  }

  const result = DishService.updateStatus(id, status as 'on' | 'off');
  res.json(result);
});

router.patch('/batch-status', requireRole('manager'), (req, res) => {
  const { ids, status } = req.body;

  if (!ids || !Array.isArray(ids) || !status) {
    res.status(400).json({ success: false, message: '缺少必要参数' });
    return;
  }

  const result = DishService.batchUpdateStatus(ids, status as 'on' | 'off');
  res.json(result);
});

router.patch('/:id/sort', requireRole('manager'), (req, res) => {
  const id = Number(req.params.id);
  const { sortOrder, isRecommended } = req.body;

  if (sortOrder === undefined) {
    res.status(400).json({ success: false, message: '缺少排序值' });
    return;
  }

  const result = DishService.updateSort(id, Number(sortOrder), isRecommended);
  res.json(result);
});

router.patch('/:id/top', requireRole('manager'), (req, res) => {
  const id = Number(req.params.id);
  const result = DishService.setTop(id);
  
  if (!result.success) {
    res.status(404).json(result);
    return;
  }

  res.json(result);
});

export default router;
