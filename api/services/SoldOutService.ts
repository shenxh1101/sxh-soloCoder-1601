import { getDb, generateId, saveDb } from '../data/database.js';
import { DishService } from './DishService.js';
import type { SoldOutRecord, User } from '../../shared/types.js';

export class SoldOutService {
  static getTodaySoldOut() {
    const db = getDb();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const records = db.soldOutRecords
      .filter(r => {
        const soldOutDate = new Date(r.soldOutAt);
        soldOutDate.setHours(0, 0, 0, 0);
        return soldOutDate.getTime() === today.getTime() && r.status === 'active';
      })
      .sort((a, b) => new Date(b.soldOutAt).getTime() - new Date(a.soldOutAt).getTime());

    return {
      success: true,
      data: records,
    };
  }

  static getRecords(params: { date?: string; page?: number; pageSize?: number }) {
    const db = getDb();
    let records = [...db.soldOutRecords];

    if (params.date) {
      const targetDate = new Date(params.date);
      targetDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);

      records = records.filter(r => {
        const date = new Date(r.soldOutAt);
        return date >= targetDate && date < nextDay;
      });
    }

    records.sort((a, b) => new Date(b.soldOutAt).getTime() - new Date(a.soldOutAt).getTime());

    const page = params.page || 1;
    const pageSize = params.pageSize || 20;
    const start = (page - 1) * pageSize;
    const paginated = records.slice(start, start + pageSize);

    return {
      success: true,
      data: {
        records: paginated,
        total: records.length,
        page,
        pageSize,
      },
    };
  }

  static markSoldOut(dishId: number, reason?: string, operator?: User) {
    const db = getDb();
    const dishResult = DishService.getDish(dishId);

    if (!dishResult.success || !dishResult.data) {
      return { success: false, message: '菜品不存在' };
    }

    const dish = dishResult.data;

    const existingActive = db.soldOutRecords.find(
      r => r.dishId === dishId && r.status === 'active'
    );

    if (existingActive) {
      return { success: false, message: '菜品已处于沽清状态' };
    }

    const now = new Date().toISOString();
    const record: SoldOutRecord = {
      id: generateId(db.soldOutRecords),
      dishId,
      dishName: dish.name,
      reason,
      soldOutAt: now,
      operatorId: operator?.id,
      operatorName: operator?.name,
      status: 'active',
    };

    db.soldOutRecords.push(record);
    DishService.toggleSoldOut(dishId, true);
    saveDb();

    return { success: true, data: record };
  }

  static restore(dishId: number, operator?: User) {
    const db = getDb();
    const record = db.soldOutRecords.find(
      r => r.dishId === dishId && r.status === 'active'
    );

    if (!record) {
      return { success: false, message: '该菜品当前未处于沽清状态' };
    }

    record.status = 'restored';
    record.restoredAt = new Date().toISOString();
    if (operator) {
      record.operatorId = operator.id;
      record.operatorName = operator.name;
    }

    DishService.toggleSoldOut(dishId, false);
    saveDb();

    return { success: true };
  }
}
