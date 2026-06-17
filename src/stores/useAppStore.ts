import { create } from 'zustand';
import { api } from '../lib/api';
import type { User, UserRole, Dish, Category, SoldOutRecord, TimedSlot, CostCard, Ingredient, SalesStats } from '../../../shared/types';

interface AppState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  
  dishes: Dish[];
  categories: Category[];
  soldOutRecords: SoldOutRecord[];
  timedSlots: TimedSlot[];
  costCards: CostCard[];
  ingredients: Ingredient[];
  salesStats: SalesStats | null;
  
  loading: boolean;
  error: string | null;

  login: (username: string, password: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => Promise<void>;

  fetchDishes: (params?: { categoryId?: number; status?: string; keyword?: string }) => Promise<void>;
  fetchCategories: () => Promise<void>;
  createDish: (data: Partial<Dish>) => Promise<boolean>;
  updateDish: (id: number, data: Partial<Dish>) => Promise<boolean>;
  deleteDish: (id: number) => Promise<boolean>;
  updateDishStatus: (id: number, status: 'on' | 'off') => Promise<boolean>;
  setDishTop: (id: number) => Promise<boolean>;
  batchUpdateStatus: (ids: number[], status: 'on' | 'off') => Promise<boolean>;

  fetchTodaySoldOut: () => Promise<void>;
  markSoldOut: (dishId: number, reason?: string) => Promise<boolean>;
  restoreDish: (dishId: number) => Promise<boolean>;

  fetchTimedSlots: () => Promise<void>;
  createTimedSlot: (data: Partial<TimedSlot>) => Promise<boolean>;
  updateTimedSlot: (id: number, data: Partial<TimedSlot>) => Promise<boolean>;
  deleteTimedSlot: (id: number) => Promise<boolean>;
  toggleSlotEnabled: (id: number, enabled: boolean) => Promise<boolean>;

  fetchSalesStats: () => Promise<void>;
  fetchSoldOutRecords: (date?: string) => Promise<SoldOutRecord[]>;

  fetchCostCards: () => Promise<void>;
  fetchIngredients: () => Promise<void>;
  saveCostCard: (dishId: number, ingredients: Array<{ ingredientId: number; quantity: number; unit: string }>) => Promise<boolean>;
  createIngredient: (data: Partial<Ingredient>) => Promise<boolean>;

  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  
  dishes: [],
  categories: [],
  soldOutRecords: [],
  timedSlots: [],
  costCards: [],
  ingredients: [],
  salesStats: null,
  
  loading: false,
  error: null,

  login: async (username, password, role) => {
    set({ loading: true, error: null });
    try {
      const result = await api.auth.login(username, password, role);
      if (result.success && result.data) {
        const { token, user } = result.data;
        localStorage.setItem('token', token);
        set({ user, token, isAuthenticated: true, loading: false });
        return true;
      }
      set({ error: result.message || '登录失败', loading: false });
      return false;
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '登录失败', loading: false });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  checkAuth: async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      set({ isAuthenticated: false });
      return;
    }
    
    try {
      const result = await api.auth.me();
      if (result.success && result.data) {
        set({ user: result.data, isAuthenticated: true });
      } else {
        localStorage.removeItem('token');
        set({ isAuthenticated: false, token: null });
      }
    } catch {
      localStorage.removeItem('token');
      set({ isAuthenticated: false, token: null });
    }
  },

  fetchDishes: async (params) => {
    set({ loading: true });
    try {
      const result = await api.dishes.list(params);
      if (result.success && result.data) {
        set({ dishes: result.data.dishes, loading: false });
      } else {
        set({ error: result.message || '获取菜品列表失败', loading: false });
      }
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '获取菜品列表失败', loading: false });
    }
  },

  fetchCategories: async () => {
    try {
      const result = await api.dishes.categories();
      if (result.success && result.data) {
        set({ categories: result.data });
      }
    } catch {
      // ignore
    }
  },

  createDish: async (data) => {
    set({ loading: true, error: null });
    try {
      const result = await api.dishes.create(data);
      if (result.success) {
        await get().fetchDishes();
        return true;
      }
      set({ error: result.message || '创建菜品失败', loading: false });
      return false;
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '创建菜品失败', loading: false });
      return false;
    }
  },

  updateDish: async (id, data) => {
    set({ loading: true, error: null });
    try {
      const result = await api.dishes.update(id, data);
      if (result.success) {
        await get().fetchDishes();
        return true;
      }
      set({ error: result.message || '更新菜品失败', loading: false });
      return false;
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '更新菜品失败', loading: false });
      return false;
    }
  },

  deleteDish: async (id) => {
    set({ loading: true, error: null });
    try {
      const result = await api.dishes.remove(id);
      if (result.success) {
        await get().fetchDishes();
        return true;
      }
      set({ error: result.message || '删除菜品失败', loading: false });
      return false;
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '删除菜品失败', loading: false });
      return false;
    }
  },

  updateDishStatus: async (id, status) => {
    try {
      const result = await api.dishes.updateStatus(id, status);
      if (result.success) {
        set(state => ({
          dishes: state.dishes.map(d => d.id === id ? { ...d, status } : d),
        }));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  setDishTop: async (id) => {
    try {
      const result = await api.dishes.setTop(id);
      if (result.success && result.data) {
        await get().fetchDishes();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  batchUpdateStatus: async (ids, status) => {
    try {
      const result = await api.dishes.batchUpdateStatus(ids, status);
      if (result.success) {
        set(state => ({
          dishes: state.dishes.map(d => ids.includes(d.id) ? { ...d, status } : d),
        }));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  fetchTodaySoldOut: async () => {
    set({ loading: true });
    try {
      const result = await api.soldOut.today();
      if (result.success && result.data) {
        set({ soldOutRecords: result.data, loading: false });
      } else {
        set({ error: result.message || '获取沽清列表失败', loading: false });
      }
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '获取沽清列表失败', loading: false });
    }
  },

  markSoldOut: async (dishId, reason) => {
    set({ loading: true, error: null });
    try {
      const result = await api.soldOut.mark(dishId, reason);
      if (result.success) {
        await get().fetchTodaySoldOut();
        await get().fetchDishes();
        return true;
      }
      set({ error: result.message || '沽清失败', loading: false });
      return false;
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '沽清失败', loading: false });
      return false;
    }
  },

  restoreDish: async (dishId) => {
    set({ loading: true, error: null });
    try {
      const result = await api.soldOut.restore(dishId);
      if (result.success) {
        await get().fetchTodaySoldOut();
        await get().fetchDishes();
        return true;
      }
      set({ error: result.message || '恢复失败', loading: false });
      return false;
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '恢复失败', loading: false });
      return false;
    }
  },

  fetchTimedSlots: async () => {
    set({ loading: true });
    try {
      const result = await api.timedSlots.list();
      if (result.success && result.data) {
        set({ timedSlots: result.data, loading: false });
      } else {
        set({ error: result.message || '获取时段列表失败', loading: false });
      }
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '获取时段列表失败', loading: false });
    }
  },

  createTimedSlot: async (data) => {
    set({ loading: true, error: null });
    try {
      const result = await api.timedSlots.create(data);
      if (result.success) {
        await get().fetchTimedSlots();
        return true;
      }
      set({ error: result.message || '创建时段失败', loading: false });
      return false;
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '创建时段失败', loading: false });
      return false;
    }
  },

  updateTimedSlot: async (id, data) => {
    set({ loading: true, error: null });
    try {
      const result = await api.timedSlots.update(id, data);
      if (result.success) {
        await get().fetchTimedSlots();
        return true;
      }
      set({ error: result.message || '更新时段失败', loading: false });
      return false;
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '更新时段失败', loading: false });
      return false;
    }
  },

  deleteTimedSlot: async (id) => {
    set({ loading: true, error: null });
    try {
      const result = await api.timedSlots.remove(id);
      if (result.success) {
        await get().fetchTimedSlots();
        return true;
      }
      set({ error: result.message || '删除时段失败', loading: false });
      return false;
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '删除时段失败', loading: false });
      return false;
    }
  },

  toggleSlotEnabled: async (id, enabled) => {
    try {
      const result = await api.timedSlots.toggleEnable(id, enabled);
      if (result.success && result.data) {
        set(state => ({
          timedSlots: state.timedSlots.map(s => s.id === id ? result.data! : s),
        }));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  fetchSalesStats: async () => {
    set({ loading: true });
    try {
      const result = await api.statistics.todaySales();
      if (result.success && result.data) {
        set({ salesStats: result.data, loading: false });
      } else {
        set({ error: result.message || '获取销售统计失败', loading: false });
      }
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '获取销售统计失败', loading: false });
    }
  },

  fetchSoldOutRecords: async (date) => {
    try {
      const result = await api.statistics.soldOutRecords(date);
      if (result.success && result.data) {
        return result.data;
      }
      return [];
    } catch {
      return [];
    }
  },

  fetchCostCards: async () => {
    set({ loading: true });
    try {
      const result = await api.costCards.list();
      if (result.success && result.data) {
        set({ costCards: result.data, loading: false });
      } else {
        set({ error: result.message || '获取成本卡列表失败', loading: false });
      }
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '获取成本卡列表失败', loading: false });
    }
  },

  fetchIngredients: async () => {
    try {
      const result = await api.costCards.ingredients();
      if (result.success && result.data) {
        set({ ingredients: result.data });
      }
    } catch {
      // ignore
    }
  },

  saveCostCard: async (dishId, ingredients) => {
    set({ loading: true, error: null });
    try {
      const result = await api.costCards.save(dishId, ingredients);
      if (result.success) {
        await get().fetchCostCards();
        return true;
      }
      set({ error: result.message || '保存成本卡失败', loading: false });
      return false;
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '保存成本卡失败', loading: false });
      return false;
    }
  },

  createIngredient: async (data) => {
    set({ loading: true, error: null });
    try {
      const result = await api.costCards.createIngredient(data);
      if (result.success) {
        await get().fetchIngredients();
        return true;
      }
      set({ error: result.message || '创建原材料失败', loading: false });
      return false;
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '创建原材料失败', loading: false });
      return false;
    }
  },

  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}));
