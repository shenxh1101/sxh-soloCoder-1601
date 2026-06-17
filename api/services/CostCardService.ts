import { getDb, generateId, saveDb } from '../data/database.js';
import type { CostCard, CostCardIngredient, Ingredient } from '../../shared/types.js';

export class CostCardService {
  static getCostCards() {
    const db = getDb();
    const costCards = db.costCards.map(cc => {
      const dish = db.dishes.find(d => d.id === cc.dishId);
      const ingredients = db.costCardIngredients.filter(
        i => i.costCardId === cc.id
      );
      return {
        ...cc,
        dishName: dish?.name,
        dishPrice: dish?.price,
        ingredients,
      };
    });

    return { success: true, data: costCards };
  }

  static getCostCardByDishId(dishId: number) {
    const db = getDb();
    const costCard = db.costCards.find(cc => cc.dishId === dishId);

    if (!costCard) {
      return { success: false, message: '成本卡不存在' };
    }

    const dish = db.dishes.find(d => d.id === dishId);
    const ingredients = db.costCardIngredients.filter(
      i => i.costCardId === costCard.id
    );

    return {
      success: true,
      data: {
        ...costCard,
        dishName: dish?.name,
        dishPrice: dish?.price,
        ingredients,
      },
    };
  }

  static saveCostCard(dishId: number, ingredientData: Array<{
    ingredientId: number;
    quantity: number;
    unit: string;
  }>) {
    const db = getDb();
    const dish = db.dishes.find(d => d.id === dishId);

    if (!dish) {
      return { success: false, message: '菜品不存在' };
    }

    let costCard = db.costCards.find(cc => cc.dishId === dishId);

    if (!costCard) {
      costCard = {
        id: generateId(db.costCards),
        dishId,
        totalCost: 0,
        grossProfit: 0,
        grossMargin: 0,
        ingredients: [],
        updatedAt: new Date().toISOString(),
      };
      db.costCards.push(costCard);
    }

    const existingIngredients = db.costCardIngredients.filter(
      i => i.costCardId === costCard!.id
    );
    for (const ing of existingIngredients) {
      const idx = db.costCardIngredients.findIndex(i => i.id === ing.id);
      if (idx !== -1) {
        db.costCardIngredients.splice(idx, 1);
      }
    }

    let totalCost = 0;
    const newIngredients: CostCardIngredient[] = [];

    for (const data of ingredientData) {
      const ingredient = db.ingredients.find(i => i.id === data.ingredientId);
      if (!ingredient) continue;

      const subtotal = Number((ingredient.price * data.quantity).toFixed(2));
      totalCost += subtotal;

      const newIng: CostCardIngredient = {
        id: generateId(db.costCardIngredients),
        costCardId: costCard.id,
        ingredientId: data.ingredientId,
        ingredientName: ingredient.name,
        quantity: data.quantity,
        unit: data.unit,
        subtotal,
      };

      db.costCardIngredients.push(newIng);
      newIngredients.push(newIng);
    }

    costCard.totalCost = Number(totalCost.toFixed(2));
    costCard.grossProfit = Number((dish.price - totalCost).toFixed(2));
    costCard.grossMargin = dish.price > 0 
      ? Number((((dish.price - totalCost) / dish.price) * 100).toFixed(1))
      : 0;
    costCard.updatedAt = new Date().toISOString();

    saveDb();

    return {
      success: true,
      data: {
        ...costCard,
        dishName: dish.name,
        dishPrice: dish.price,
        ingredients: newIngredients,
      },
    };
  }

  static getIngredients() {
    const db = getDb();
    return { success: true, data: db.ingredients };
  }

  static createIngredient(data: Omit<Ingredient, 'id' | 'createdAt'>) {
    const db = getDb();
    const newIngredient: Ingredient = {
      id: generateId(db.ingredients),
      ...data,
      createdAt: new Date().toISOString(),
    };

    db.ingredients.push(newIngredient);
    saveDb();

    return { success: true, data: newIngredient };
  }

  static getCategories() {
    const db = getDb();
    const categories = [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder);
    return { success: true, data: categories };
  }
}
