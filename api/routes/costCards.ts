import { Router } from 'express';
import { CostCardService } from '../services/CostCardService.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);
router.use(requireRole('manager'));

router.get('/', (req, res) => {
  const result = CostCardService.getCostCards();
  res.json(result);
});

router.get('/:dishId', (req, res) => {
  const dishId = Number(req.params.dishId);
  const result = CostCardService.getCostCardByDishId(dishId);

  if (!result.success) {
    res.status(404).json(result);
    return;
  }

  res.json(result);
});

router.put('/:dishId', (req, res) => {
  const dishId = Number(req.params.dishId);
  const { ingredients } = req.body;

  if (!ingredients || !Array.isArray(ingredients)) {
    res.status(400).json({ success: false, message: '缺少原材料数据' });
    return;
  }

  const result = CostCardService.saveCostCard(dishId, ingredients);
  
  if (!result.success) {
    res.status(400).json(result);
    return;
  }

  res.json(result);
});

router.get('/ingredients/list', (req, res) => {
  const result = CostCardService.getIngredients();
  res.json(result);
});

router.post('/ingredients', (req, res) => {
  const { name, unit, price } = req.body;

  if (!name || !unit || price === undefined) {
    res.status(400).json({ success: false, message: '缺少必要参数' });
    return;
  }

  const result = CostCardService.createIngredient({
    name,
    unit,
    price: Number(price),
  });

  res.status(201).json(result);
});

export default router;
