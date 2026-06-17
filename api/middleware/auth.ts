import type { Request, Response, NextFunction } from 'express';
import { getDb } from '../data/database.js';
import type { User, UserRole } from '../../shared/types.js';

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

const tokens = new Map<string, User>();

export function generateToken(user: User): string {
  const token = Buffer.from(`${user.id}:${Date.now()}`).toString('base64');
  tokens.set(token, user);
  return token;
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: '未授权访问' });
    return;
  }
  
  const token = authHeader.slice(7);
  const user = tokens.get(token);
  
  if (!user) {
    res.status(401).json({ success: false, message: '无效的token' });
    return;
  }
  
  req.user = user;
  next();
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ success: false, message: '未授权访问' });
      return;
    }
    
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ success: false, message: '权限不足' });
      return;
    }
    
    next();
  };
}
