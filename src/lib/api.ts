import type { User, UserRole, Dish, Category, SoldOutRecord, TimedSlot, CostCard, Ingredient, SalesStats } from '../../shared/types';

const API_BASE = '/api';

interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}

async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = localStorage.getItem('token');
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  try {
    const response = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers,
    });
    
    const data = await response.json();
    return data as ApiResponse<T>;
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : '请求失败',
    };
  }
}

export const api = {
  auth: {
    login: (username: string, password: string, role: UserRole) =>
      request<{ token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password, role }),
      }),
    
    me: () => request<User>('/auth/me'),
  },

  dishes: {
    list: (params?: { categoryId?: number; status?: string; keyword?: string }) => {
      const query = new URLSearchParams();
      if (params?.categoryId) query.append('categoryId', String(params.categoryId));
      if (params?.status) query.append('status', params.status);
      if (params?.keyword) query.append('keyword', params.keyword);
      return request<{ dishes: Dish[]; total: number }>(`/dishes?${query.toString()}`);
    },

    get: (id: number) => request<Dish>(`/dishes/${id}`),

    create: (data: Partial<Dish>) =>
      request<Dish>('/dishes', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    update: (id: number, data: Partial<Dish>) =>
      request<Dish>(`/dishes/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

    remove: (id: number) => request(`/dishes/${id}`, { method: 'DELETE' }),

    updateStatus: (id: number, status: 'on' | 'off') =>
      request<Dish>(`/dishes/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),

    batchUpdateStatus: (ids: number[], status: 'on' | 'off') =>
      request('/dishes/batch-status', {
        method: 'PATCH',
        body: JSON.stringify({ ids, status }),
      }),

    setTop: (id: number) =>
      request<Dish>(`/dishes/${id}/top`, { method: 'PATCH' }),

    updateSort: (id: number, sortOrder: number, isRecommended?: boolean) =>
      request<Dish>(`/dishes/${id}/sort`, {
        method: 'PATCH',
        body: JSON.stringify({ sortOrder, isRecommended }),
      }),

    categories: () => request<Category[]>('/dishes/categories'),
  },

  soldOut: {
    today: () => request<SoldOutRecord[]>('/sold-out/today'),

    records: (params?: { date?: string; page?: number; pageSize?: number }) => {
      const query = new URLSearchParams();
      if (params?.date) query.append('date', params.date);
      if (params?.page) query.append('page', String(params.page));
      if (params?.pageSize) query.append('pageSize', String(params.pageSize));
      return request<{ records: SoldOutRecord[]; total: number }>(`/sold-out/records?${query.toString()}`);
    },

    mark: (dishId: number, reason?: string) =>
      request<SoldOutRecord>(`/sold-out/${dishId}`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      }),

    restore: (dishId: number) =>
      request(`/sold-out/${dishId}/restore`, { method: 'POST' }),
  },

  timedSlots: {
    list: () => request<TimedSlot[]>('/timed-slots'),

    get: (id: number) => request<TimedSlot>(`/timed-slots/${id}`),

    create: (data: Partial<TimedSlot>) =>
      request<TimedSlot>('/timed-slots', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    update: (id: number, data: Partial<TimedSlot>) =>
      request<TimedSlot>(`/timed-slots/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

    remove: (id: number) => request(`/timed-slots/${id}`, { method: 'DELETE' }),

    toggleEnable: (id: number, enabled: boolean) =>
      request<TimedSlot>(`/timed-slots/${id}/enable`, {
        method: 'PATCH',
        body: JSON.stringify({ enabled }),
      }),
  },

  statistics: {
    todaySales: () => request<SalesStats>('/statistics/sales/today'),

    ranking: (limit = 10) =>
      request<Array<{ dish: Dish; quantity: number; amount: number }>>(
        `/statistics/sales/ranking?limit=${limit}`
      ),

    soldOutRecords: (date?: string) => {
      const query = date ? `?date=${date}` : '';
      return request<SoldOutRecord[]>(`/statistics/sold-out-records${query}`);
    },
  },

  costCards: {
    list: () => request<CostCard[]>('/cost-cards'),

    getByDishId: (dishId: number) => request<CostCard>(`/cost-cards/${dishId}`),

    save: (dishId: number, ingredients: Array<{ ingredientId: number; quantity: number; unit: string }>) =>
      request<CostCard>(`/cost-cards/${dishId}`, {
        method: 'PUT',
        body: JSON.stringify({ ingredients }),
      }),

    ingredients: () => request<Ingredient[]>('/cost-cards/ingredients/list'),

    createIngredient: (data: Partial<Ingredient>) =>
      request<Ingredient>('/cost-cards/ingredients', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
};
