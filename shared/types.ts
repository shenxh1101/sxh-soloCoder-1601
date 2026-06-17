export type UserRole = 'chef' | 'manager';

export interface User {
  id: number;
  username: string;
  name: string;
  role: UserRole;
}

export interface Category {
  id: number;
  name: string;
  type: string;
  sortOrder: number;
}

export interface Dish {
  id: number;
  name: string;
  categoryId: number;
  price: number;
  image: string;
  description: string;
  status: 'on' | 'off';
  isSoldOut: boolean;
  isRecommended: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface SoldOutRecord {
  id: number;
  dishId: number;
  dishName?: string;
  reason?: string;
  soldOutAt: string;
  restoredAt?: string;
  operatorId?: number;
  operatorName?: string;
  status: 'active' | 'restored';
}

export interface TimedSlot {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  enabled: boolean;
  dishIds: number[];
  createdAt: string;
}

export interface SaleRecord {
  id: number;
  dishId: number;
  dishName?: string;
  quantity: number;
  amount: number;
  saleTime: string;
  orderNo?: string;
}

export interface Ingredient {
  id: number;
  name: string;
  unit: string;
  price: number;
  createdAt: string;
}

export interface CostCardIngredient {
  id: number;
  costCardId: number;
  ingredientId: number;
  ingredientName?: string;
  quantity: number;
  unit: string;
  subtotal: number;
}

export interface CostCard {
  id: number;
  dishId: number;
  dishName?: string;
  dishPrice?: number;
  totalCost: number;
  grossProfit: number;
  grossMargin: number;
  ingredients: CostCardIngredient[];
  updatedAt: string;
}

export interface SalesStats {
  totalSales: number;
  totalOrders: number;
  dishSales: Array<{
    dishId: number;
    dishName: string;
    quantity: number;
    amount: number;
  }>;
  categorySales: Array<{
    categoryId: number;
    categoryName: string;
    amount: number;
  }>;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}
