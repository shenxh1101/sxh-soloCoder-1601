import { Router } from 'express';
import { AuthService } from '../services/AuthService.js';
import { authMiddleware } from '../middleware/auth.js';
import type { UserRole } from '../../shared/types.js';

const router = Router();

router.post('/login', (req, res) => {
  const { username, password, role } = req.body;
  
  if (!username || !password || !role) {
    res.status(400).json({ success: false, message: '缺少必要参数' });
    return;
  }

  const result = AuthService.login(username, password, role as UserRole);
  
  if (!result.success) {
    res.status(401).json(result);
    return;
  }

  res.json(result);
});

router.get('/me', authMiddleware, (req, res) => {
  if (!req.user) {
    res.status(401).json({ success: false, message: '未授权' });
    return;
  }

  res.json({ success: true, data: req.user });
});

export default router;
