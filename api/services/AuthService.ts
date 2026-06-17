import { getDb, generateId, saveDb } from '../data/database.js';
import { generateToken } from '../middleware/auth.js';
import type { User, UserRole } from '../../shared/types.js';

export class AuthService {
  static login(username: string, password: string, role: UserRole) {
    const db = getDb();
    const user = db.users.find(u => u.username === username && u.role === role);
    
    if (!user) {
      return { success: false, message: '用户名或密码错误' };
    }
    
    const token = generateToken(user);
    
    return {
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          role: user.role,
        },
      },
    };
  }

  static getCurrentUser(userId: number) {
    const db = getDb();
    const user = db.users.find(u => u.id === userId);
    
    if (!user) {
      return { success: false, message: '用户不存在' };
    }
    
    return {
      success: true,
      data: user,
    };
  }
}
