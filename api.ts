// API服务文件，封装所有与后端的通信

// const API_BASE_URL = 'http://localhost:8080/api';
const API_BASE_URL = 'https://50765fo65fl2.vicp.fun:29532/api';

// 存储JWT令牌
let token: string | null = null;

// 设置令牌
export const setToken = (newToken: string) => {
  token = newToken;
  localStorage.setItem('token', newToken);
};

// 获取令牌
export const getToken = (): string | null => {
  if (!token) {
    token = localStorage.getItem('token');
  }
  return token;
};

// 清除令牌
export const clearToken = () => {
  token = null;
  localStorage.removeItem('token');
};

// 通用请求函数
const request = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    ...options.headers,
  };

  // 暂时禁用JWT令牌
  // if (getToken()) {
  //   headers['Authorization'] = `Bearer ${getToken()}`;
  // }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(`API请求失败: ${response.status} ${await response.text()}`);
  }

  // 处理空响应体，例如DELETE请求
  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return {} as T;
  }

  // 尝试解析JSON响应
  try {
    return await response.json();
  } catch (error) {
    // 如果JSON解析失败，返回空对象
    return {} as T;
  }
};

// 认证相关API
export const authApi = {
  // 登录
  login: async (username: string, password: string) => {
    const response = await request<{ accessToken: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setToken(response.accessToken);
    return response;
  },

  // 登出
  logout: async () => {
    await request('/auth/logout', {
      method: 'POST',
    });
    clearToken();
  },
};

// 菜品相关API
export const dishApi = {
  // 获取所有菜品
  getAllDishes: async () => {
    return request<any[]>('/dishes');
  },

  // 获取单个菜品
  getDishById: async (id: number) => {
    return request<any>(`/dishes/${id}`);
  },

  // 创建菜品
  createDish: async (dish: {
    name: string;
    price: number;
    category: string;
    stock: number;
    status: string;
    image?: string;
  }) => {
    return request<any>('/dishes', {
      method: 'POST',
      body: JSON.stringify(dish),
    });
  },

  // 更新菜品
  updateDish: async (id: number, dish: {
    name: string;
    price: number;
    category: string;
    stock: number;
    status: string;
    image?: string;
  }) => {
    return request<any>(`/dishes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dish),
    });
  },

  // 删除菜品
  deleteDish: async (id: number) => {
    return request(`/dishes/${id}`, {
      method: 'DELETE',
    });
  },
};

// 桌子相关API
export const tableApi = {
  // 获取所有桌子
  getAllTables: async () => {
    return request<any[]>('/tables');
  },

  // 获取单个桌子
  getTableById: async (id: number) => {
    return request<any>(`/tables/${id}`);
  },

  // 创建桌子
  createTable: async (table: {
    name: string;
    type: string;
    status: string;
    pax: number;
    isQrEnabled?: boolean;
  }) => {
    return request<any>('/tables', {
      method: 'POST',
      body: JSON.stringify(table),
    });
  },

  // 更新桌子
  updateTable: async (id: number, table: {
    name: string;
    type: string;
    status: string;
    pax: number;
    isQrEnabled?: boolean;
  }) => {
    return request<any>(`/tables/${id}`, {
      method: 'PUT',
      body: JSON.stringify(table),
    });
  },

  // 删除桌子
  deleteTable: async (id: number) => {
    return request(`/tables/${id}`, {
      method: 'DELETE',
    });
  },

  // 更新桌子状态
  updateTableStatus: async (id: number, status: string) => {
    return request<any>(`/tables/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};

// 账户相关API
export const accountApi = {
  // 获取所有账户
  getAllAccounts: async () => {
    return request<any[]>('/finance/accounts');
  },

  // 更新账户余额
  updateAccountBalance: async (id: number, balance: number) => {
    return request<any>(`/finance/accounts/${id}/balance`, {
      method: 'PUT',
      body: JSON.stringify({ balance }),
    });
  },

  // 初始化账户
  initAccounts: async (cashAmount: number = 0, wechatAmount: number = 0, alipayAmount: number = 0, bankAmount: number = 0) => {
    return request('/finance/init-accounts', {
      method: 'POST',
      body: JSON.stringify({ cashAmount, wechatAmount, alipayAmount, bankAmount }),
    });
  },

  // 创建收支记录
  createTransaction: async (type: string, amount: number, category: string, paymentMethod: string, description: string, date: string) => {
    const params = new URLSearchParams();
    params.append('type', type);
    params.append('amount', amount.toString());
    params.append('category', category);
    params.append('paymentMethod', paymentMethod);
    if (description) params.append('description', description);
    if (date) params.append('date', date);
    
    console.log('API createTransaction params:', params.toString());
    
    return request<any>(`/finance/transactions?${params.toString()}`, {
      method: 'POST'
    });
  },

  // 获取所有应收账款
  getAllReceivables: async () => {
    return request<any[]>('/finance/receivables');
  },

  // 支付应收账款
  payReceivable: async (id: number, paymentMethod: string, amount: number) => {
    return request<any>(`/finance/receivables/${id}/pay?paymentMethod=${paymentMethod}&amount=${amount}`, {
      method: 'POST',
    });
  },

  // 获取所有应付账款
  getAllPayables: async () => {
    return request<any[]>('/finance/payables');
  },

  // 支付应付账款
  payPayable: async (id: number, paymentMethod: string, amount: number) => {
    return request<any>(`/finance/payables/${id}/pay?paymentMethod=${paymentMethod}&amount=${amount}`, {
      method: 'POST',
    });
  },

  // 获取所有流水记录
  getAllTransactions: async () => {
    return request<any[]>('/finance/transactions');
  },
};

// 订单相关API
export const orderApi = {
  // 创建订单
  createOrder: async (order: {
    tableId: number;
    items: {
      dishId: number;
      quantity: number;
      unitPrice: number;
    }[];
    discount?: number;
  }) => {
    return request<any>('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    });
  },

  // 获取订单列表
  getAllOrders: async () => {
    return request<any[]>('/orders');
  },

  // 获取单个订单
  getOrderById: async (id: number) => {
    return request<any>(`/orders/${id}`);
  },

  // 获取桌位的订单
  getOrdersByTableId: async (tableId: number) => {
    return request<any[]>(`/orders/table/${tableId}`);
  },

  // 加菜
  addItems: async (orderId: number, items: {
    dishId: number;
    quantity: number;
  }[]) => {
    return request<any>(`/orders/${orderId}/items`, {
      method: 'POST',
      body: JSON.stringify({ items }),
    });
  },

  // 支付订单
  payOrder: async (id: number, data: { paymentMethod: string; discount?: number; customerName?: string }) => {
    return request<any>(`/orders/${id}/pay`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

// 统计相关API
export const statsApi = {
  // 获取销售统计
  getSalesStats: async (days: number = 30) => {
    return request<any>(`/stats/sales?days=${days}`);
  },

  // 获取菜品销售统计
  getDishSalesStats: async (days: number = 30) => {
    return request<any[]>(`/stats/dish-sales?days=${days}`);
  },

  // 获取财务统计
  getFinanceStats: async () => {
    return request<any>('/stats/finance');
  },
};
