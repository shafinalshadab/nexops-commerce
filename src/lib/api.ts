import {
  User,
  Product,
  Order,
  Customer,
  Reseller,
  StockMovement,
  AuditLog,
  AppNotification,
  SystemSettings,
  ImportValidationResult
} from '../types.js';

let currentUserId = 'usr-1';

export function setApiUserId(userId: string) {
  currentUserId = userId;
  localStorage.setItem('nexops_user_id', userId);
}

export function getApiUserId(): string {
  const saved = localStorage.getItem('nexops_user_id');
  if (saved) currentUserId = saved;
  return currentUserId;
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('x-user-id', getApiUserId());
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(endpoint, {
    ...options,
    headers
  });

  if (!response.ok) {
    let errorMsg = `HTTP Error ${response.status}`;
    try {
      const errData = await response.json();
      if (errData.error) errorMsg = errData.error;
    } catch {
      // ignore
    }
    throw new Error(errorMsg);
  }

  return response.json();
}

export const api = {
  // Auth
  getMe: () => request<{ success: boolean; user: User }>('/api/auth/me'),
  getUsers: () => request<{ success: boolean; users: User[] }>('/api/auth/users'),
  switchUser: (userId: string) => {
    setApiUserId(userId);
    return request<{ success: boolean; user: User }>('/api/auth/switch-user', {
      method: 'POST',
      body: JSON.stringify({ userId })
    });
  },

  // Products
  getProducts: (params?: { search?: string; categoryId?: string; stockStatus?: string }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.categoryId) query.set('categoryId', params.categoryId);
    if (params?.stockStatus) query.set('stockStatus', params.stockStatus);
    return request<{ success: boolean; products: Product[] }>(`/api/products?${query.toString()}`);
  },
  getProduct: (id: string) => request<{ success: boolean; product: Product }>(`/api/products/${id}`),
  createProduct: (data: Partial<Product>) =>
    request<{ success: boolean; product: Product }>('/api/products', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updateProduct: (id: string, data: Partial<Product>) =>
    request<{ success: boolean; product: Product }>(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  deleteProduct: (id: string) =>
    request<{ success: boolean; message: string }>(`/api/products/${id}`, {
      method: 'DELETE'
    }),

  // Inventory
  getStockMovements: () => request<{ success: boolean; movements: StockMovement[] }>('/api/inventory/movements'),
  adjustStock: (productId: string, type: 'STOCK_IN' | 'STOCK_OUT' | 'ADJUSTMENT', quantity: number, reason: string) =>
    request<{ success: boolean; product: Product; movement: StockMovement }>('/api/inventory/adjust', {
      method: 'POST',
      body: JSON.stringify({ productId, type, quantity, reason })
    }),

  // Orders
  getOrders: () => request<{ success: boolean; orders: Order[] }>('/api/orders'),
  getOrder: (id: string) => request<{ success: boolean; order: Order }>(`/api/orders/${id}`),
  createOrder: (data: any) =>
    request<{ success: boolean; order: Order }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updateOrderStatus: (orderId: string, status: Order['orderStatus']) =>
    request<{ success: boolean; order: Order }>(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    }),
  updateShipment: (orderId: string, courier: string, trackingNumber: string, shippingCharge: number) =>
    request<{ success: boolean; order: Order }>(`/api/orders/${orderId}/shipment`, {
      method: 'POST',
      body: JSON.stringify({ courier, trackingNumber, shippingCharge })
    }),

  // Resellers
  getResellers: () => request<{ success: boolean; resellers: Reseller[] }>('/api/resellers'),
  createReseller: (data: Partial<Reseller>) =>
    request<{ success: boolean; reseller: Reseller }>('/api/resellers', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updateReseller: (id: string, data: Partial<Reseller>) =>
    request<{ success: boolean; reseller: Reseller }>(`/api/resellers/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    }),

  // Customers
  getCustomers: () => request<{ success: boolean; customers: Customer[] }>('/api/customers'),

  // CSV Import
  validateCsv: (rows: any[]) =>
    request<{ success: boolean; result: ImportValidationResult }>('/api/import/validate', {
      method: 'POST',
      body: JSON.stringify({ rows })
    }),
  executeCsv: (validRows: any[], autoMigrateImages: boolean) =>
    request<{ success: boolean; importedCount: number }>('/api/import/execute', {
      method: 'POST',
      body: JSON.stringify({ validRows, autoMigrateImages })
    }),
  importProductsCsv: async (csvText: string, autoMigrateImages: boolean, updateExisting: boolean) => {
    // Parse CSV lines
    const lines = csvText.trim().split('\n');
    if (lines.length < 2) {
      throw new Error('CSV must have a header row and at least one data row.');
    }
    const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      const values = lines[i].split(',').map(v => v.trim().replace(/^["']|["']$/g, ''));
      const rowObj: Record<string, any> = {};
      headers.forEach((h, idx) => {
        rowObj[h] = values[idx] !== undefined ? values[idx] : '';
      });
      rows.push(rowObj);
    }

    const valRes = await api.validateCsv(rows);
    if (!valRes.success) {
      throw new Error('Validation failed');
    }

    const execRes = await api.executeCsv(valRes.result.previewData, autoMigrateImages);
    return {
      success: true,
      summary: {
        success: true,
        insertedCount: execRes.importedCount,
        updatedCount: 0,
        failedCount: valRes.result.invalidRows,
        errors: valRes.result.errors.map(e => ({ row: e.row, error: e.message }))
      }
    };
  },

  // Digital Assets & Image Migration
  migrateImageUrl: (imageUrl: string, sku: string, title: string) =>
    request<{ success: boolean; storageUrl: string; originalUrl: string; size: number; message: string }>(
      '/api/assets/migrate-url',
      {
        method: 'POST',
        body: JSON.stringify({ imageUrl, sku, title })
      }
    ),

  // Analytics & Audit
  getAnalytics: (range?: string) =>
    request<{ success: boolean; data: any }>(`/api/analytics?range=${range || '30d'}`),
  getAuditLogs: () => request<{ success: boolean; logs: AuditLog[] }>('/api/audit-logs'),

  // Notifications
  getNotifications: () => request<{ success: boolean; notifications: AppNotification[] }>('/api/notifications'),
  markNotificationRead: (id: string) =>
    request<{ success: boolean }>(`/api/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () =>
    request<{ success: boolean }>('/api/notifications/mark-all-read', { method: 'POST' }),

  // Settings
  getSettings: () => request<{ success: boolean; settings: SystemSettings }>('/api/settings'),
  updateSettings: (settings: Partial<SystemSettings>) =>
    request<{ success: boolean; settings: SystemSettings }>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(settings)
    }),

  // Global Search
  search: (query: string) =>
    request<{ success: boolean; results: { products: Product[]; orders: Order[]; customers: Customer[]; resellers: Reseller[] } }>(
      `/api/search?q=${encodeURIComponent(query)}`
    )
};
