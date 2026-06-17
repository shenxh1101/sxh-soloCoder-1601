import { getDb } from '../data/database.js';
import type { SalesStats } from '../../shared/types.js';

export class StatisticsService {
  static getTodaySales() {
    const db = getDb();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayRecords = db.saleRecords.filter(r => {
      const saleTime = new Date(r.saleTime);
      return saleTime >= today && saleTime < tomorrow;
    });

    const dishSalesMap = new Map<number, { dishId: number; dishName: string; quantity: number; amount: number }>();
    const orderNos = new Set<string>();
    let totalSales = 0;

    for (const record of todayRecords) {
      if (record.orderNo) {
        orderNos.add(record.orderNo);
      }

      const existing = dishSalesMap.get(record.dishId);
      if (existing) {
        existing.quantity += record.quantity;
        existing.amount += record.amount;
      } else {
        const dish = db.dishes.find(d => d.id === record.dishId);
        dishSalesMap.set(record.dishId, {
          dishId: record.dishId,
          dishName: dish?.name || record.dishName || '未知菜品',
          quantity: record.quantity,
          amount: record.amount,
        });
      }

      totalSales += record.amount;
    }

    const dishSales = Array.from(dishSalesMap.values()).sort((a, b) => b.amount - a.amount);

    const categorySalesMap = new Map<number, { categoryId: number; categoryName: string; amount: number }>();
    for (const ds of dishSales) {
      const dish = db.dishes.find(d => d.id === ds.dishId);
      if (dish) {
        const cat = db.categories.find(c => c.id === dish.categoryId);
        if (cat) {
          const existing = categorySalesMap.get(cat.id);
          if (existing) {
            existing.amount += ds.amount;
          } else {
            categorySalesMap.set(cat.id, {
              categoryId: cat.id,
              categoryName: cat.name,
              amount: ds.amount,
            });
          }
        }
      }
    }

    const categorySales = Array.from(categorySalesMap.values()).sort((a, b) => b.amount - a.amount);

    const stats: SalesStats = {
      totalSales,
      totalOrders: orderNos.size || Math.ceil(todayRecords.length / 3),
      dishSales,
      categorySales,
    };

    return { success: true, data: stats };
  }

  static getSalesRanking(limit = 10) {
    const db = getDb();

    const dishSalesMap = new Map<number, { dishId: number; quantity: number; amount: number }>();

    for (const record of db.saleRecords) {
      const existing = dishSalesMap.get(record.dishId);
      if (existing) {
        existing.quantity += record.quantity;
        existing.amount += record.amount;
      } else {
        dishSalesMap.set(record.dishId, {
          dishId: record.dishId,
          quantity: record.quantity,
          amount: record.amount,
        });
      }
    }

    const ranking = Array.from(dishSalesMap.values())
      .sort((a, b) => b.amount - a.amount)
      .slice(0, limit)
      .map(item => {
        const dish = db.dishes.find(d => d.id === item.dishId);
        return {
          dish,
          quantity: item.quantity,
          amount: item.amount,
        };
      });

    return { success: true, data: ranking };
  }

  static getSoldOutRecords(date?: string) {
    const db = getDb();
    let records = [...db.soldOutRecords];

    if (date) {
      const targetDate = new Date(date);
      targetDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);

      records = records.filter(r => {
        const recordDate = new Date(r.soldOutAt);
        return recordDate >= targetDate && recordDate < nextDay;
      });
    }

    records.sort((a, b) => new Date(b.soldOutAt).getTime() - new Date(a.soldOutAt).getTime());

    return { success: true, data: records };
  }
}
