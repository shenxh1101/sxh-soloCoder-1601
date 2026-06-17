import { getDb, generateId, saveDb } from '../data/database.js';
import type { Dish } from '../../shared/types.js';

export class DishService {
  static getDishes(params: {
    categoryId?: number;
    status?: string;
    keyword?: string;
  }) {
    const db = getDb();
    let dishes = [...db.dishes];

    if (params.categoryId) {
      dishes = dishes.filter(d => d.categoryId === params.categoryId);
    }

    if (params.status) {
      dishes = dishes.filter(d => d.status === params.status);
    }

    if (params.keyword) {
      const keyword = params.keyword.toLowerCase();
      dishes = dishes.filter(d => 
        d.name.toLowerCase().includes(keyword) ||
        d.description.toLowerCase().includes(keyword)
      );
    }

    dishes.sort((a, b) => {
      if (a.isRecommended !== b.isRecommended) return b.isRecommended ? 1 : -1;
      return a.sortOrder - b.sortOrder;
    });

    return {
      success: true,
      data: {
        dishes,
        total: dishes.length,
      },
    };
  }

  static getDish(id: number) {
    const db = getDb();
    const dish = db.dishes.find(d => d.id === id);

    if (!dish) {
      return { success: false, message: '菜品不存在' };
    }

    return { success: true, data: dish };
  }

  static createDish(data: Omit<Dish, 'id' | 'createdAt' | 'updatedAt'>) {
    const db = getDb();
    const now = new Date().toISOString();
    const newDish: Dish = {
      id: generateId(db.dishes),
      ...data,
      createdAt: now,
      updatedAt: now,
    };

    db.dishes.push(newDish);
    saveDb();

    return { success: true, data: newDish };
  }

  static updateDish(id: number, data: Partial<Dish>) {
    const db = getDb();
    const index = db.dishes.findIndex(d => d.id === id);

    if (index === -1) {
      return { success: false, message: '菜品不存在' };
    }

    db.dishes[index] = {
      ...db.dishes[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };

    saveDb();

    return { success: true, data: db.dishes[index] };
  }

  static deleteDish(id: number) {
    const db = getDb();
    const index = db.dishes.findIndex(d => d.id === id);

    if (index === -1) {
      return { success: false, message: '菜品不存在' };
    }

    db.dishes.splice(index, 1);
    saveDb();

    return { success: true };
  }

  static updateStatus(id: number, status: 'on' | 'off') {
    return this.updateDish(id, { status });
  }

  static batchUpdateStatus(ids: number[], status: 'on' | 'off') {
    const db = getDb();
    const now = new Date().toISOString();

    for (const id of ids) {
      const index = db.dishes.findIndex(d => d.id === id);
      if (index !== -1) {
        db.dishes[index].status = status;
        db.dishes[index].updatedAt = now;
      }
    }

    saveDb();
    return { success: true };
  }

  static updateSort(id: number, sortOrder: number, isRecommended?: boolean) {
    const data: Partial<Dish> = { sortOrder };
    if (isRecommended !== undefined) {
      data.isRecommended = isRecommended;
    }
    return this.updateDish(id, data);
  }

  static setTop(id: number) {
    const db = getDb();
    const dish = db.dishes.find(d => d.id === id);

    if (!dish) {
      return { success: false, message: '菜品不存在' };
    }

    const minSort = Math.min(...db.dishes.map(d => d.sortOrder));
    dish.sortOrder = minSort - 1;
    dish.isRecommended = true;
    dish.updatedAt = new Date().toISOString();

    saveDb();
    return { success: true, data: dish };
  }

  static toggleSoldOut(id: number, isSoldOut: boolean) {
    return this.updateDish(id, { isSoldOut });
  }
}
