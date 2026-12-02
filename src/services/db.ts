import { Product, Supplier, User, PurchaseOrder, Sale, OrderStatus } from '../types';
import { SEED_PRODUCTS, SEED_SUPPLIERS, SEED_USERS, SEED_ORDERS, SEED_SALES } from '../constants';
import { apiClient, setAuthToken } from './api';

const KEYS = {
  PRODUCTS: 'sigec_products',
  SUPPLIERS: 'sigec_suppliers',
  USERS: 'sigec_users',
  ORDERS: 'sigec_orders',
  SALES: 'sigec_sales',
  USER_SESSION: 'sigec_session',
};

const useMockOnly = (): boolean => import.meta.env.VITE_USE_MOCK_API === 'true';

const initLocalDB = () => {
  if (!localStorage.getItem(KEYS.PRODUCTS)) localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(SEED_PRODUCTS));
  if (!localStorage.getItem(KEYS.SUPPLIERS)) localStorage.setItem(KEYS.SUPPLIERS, JSON.stringify(SEED_SUPPLIERS));
  if (!localStorage.getItem(KEYS.USERS)) localStorage.setItem(KEYS.USERS, JSON.stringify(SEED_USERS));
  if (!localStorage.getItem(KEYS.ORDERS)) localStorage.setItem(KEYS.ORDERS, JSON.stringify(SEED_ORDERS));
  if (!localStorage.getItem(KEYS.SALES)) localStorage.setItem(KEYS.SALES, JSON.stringify(SEED_SALES));
};

initLocalDB();

const getLocalItems = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const setLocalItems = <T>(key: string, items: T[]) => {
  localStorage.setItem(key, JSON.stringify(items));
};

export const DB = {
  products: {
    getAll: async (): Promise<Product[]> => {
      if (!useMockOnly()) {
        try {
          const remote = await apiClient.get<Product[]>('/products');
          setLocalItems(KEYS.PRODUCTS, remote);
          return remote;
        } catch (err) {
          console.warn('API /products indisponível, utilizando cache local:', err);
        }
      }
      return getLocalItems<Product>(KEYS.PRODUCTS);
    },
    add: async (item: Product): Promise<Product> => {
      if (!useMockOnly()) {
        try {
          const { id: _ignored, ...payload } = item;
          const created = await apiClient.post<Product>('/products', payload);
          const items = getLocalItems<Product>(KEYS.PRODUCTS);
          setLocalItems(KEYS.PRODUCTS, [...items, created]);
          return created;
        } catch (err) {
          console.warn('Falha ao criar produto na API, salvando localmente:', err);
        }
      }
      const items = getLocalItems<Product>(KEYS.PRODUCTS);
      setLocalItems(KEYS.PRODUCTS, [...items, item]);
      return item;
    },
    update: async (item: Product): Promise<Product> => {
      if (!useMockOnly()) {
        try {
          const updated = await apiClient.put<Product>(`/products/${item.id}`, item);
          const items = getLocalItems<Product>(KEYS.PRODUCTS);
          setLocalItems(KEYS.PRODUCTS, items.map(i => (i.id === updated.id ? updated : i)));
          return updated;
        } catch (err) {
          console.warn('Falha ao atualizar produto na API, atualizando localmente:', err);
        }
      }
      const items = getLocalItems<Product>(KEYS.PRODUCTS);
      setLocalItems(KEYS.PRODUCTS, items.map(i => (i.id === item.id ? item : i)));
      return item;
    },
    delete: async (id: string): Promise<void> => {
      if (!useMockOnly()) {
        try {
          await apiClient.delete(`/products/${id}`);
        } catch (err) {
          console.warn('Falha ao remover produto na API, removendo localmente:', err);
        }
      }
      const items = getLocalItems<Product>(KEYS.PRODUCTS);
      setLocalItems(KEYS.PRODUCTS, items.filter(i => i.id !== id));
    },
    updateStock: (id: string, qtyChange: number) => {
      const items = getLocalItems<Product>(KEYS.PRODUCTS);
      const updated = items.map(p => (p.id === id ? { ...p, stockQuantity: p.stockQuantity + qtyChange } : p));
      setLocalItems(KEYS.PRODUCTS, updated);
    },
  },

  suppliers: {
    getAll: async (): Promise<Supplier[]> => {
      if (!useMockOnly()) {
        try {
          const remote = await apiClient.get<Supplier[]>('/suppliers');
          setLocalItems(KEYS.SUPPLIERS, remote);
          return remote;
        } catch (err) {
          console.warn('API /suppliers indisponível, utilizando cache local:', err);
        }
      }
      return getLocalItems<Supplier>(KEYS.SUPPLIERS);
    },
  },

  users: {
    getAll: async (): Promise<User[]> => {
      if (!useMockOnly()) {
        try {
          const remote = await apiClient.get<User[]>('/users');
          setLocalItems(KEYS.USERS, remote);
          return remote;
        } catch (err) {
          console.warn('API /users indisponível, utilizando cache local:', err);
        }
      }
      return getLocalItems<User>(KEYS.USERS);
    },
    login: async (email: string, pass: string): Promise<User | null> => {
      if (!useMockOnly()) {
        try {
          const res = await apiClient.post<{ user?: User; token?: string } & Partial<User>>('/auth/login', {
            email,
            password: pass,
          });
          if (res.token) {
            setAuthToken(res.token);
          }
          const loggedUser = res.user ?? (res.id ? (res as User) : null);
          if (loggedUser) return loggedUser;
        } catch (err) {
          console.warn('API /auth/login indisponível ou credenciais recusadas, verificando fallback local:', err);
        }
      }
      const users = getLocalItems<User>(KEYS.USERS);
      return users.find(u => u.email === email && u.password === pass) || null;
    },
    logout: () => {
      setAuthToken(null);
    },
    delete: async (id: string): Promise<void> => {
      if (!useMockOnly()) {
        try {
          await apiClient.delete(`/users/${id}`);
        } catch (err) {
          console.warn('Falha ao excluir usuário na API, removendo localmente:', err);
        }
      }
      const items = getLocalItems<User>(KEYS.USERS);
      setLocalItems(KEYS.USERS, items.filter(u => u.id !== id));
    },
  },

  orders: {
    getAll: async (): Promise<PurchaseOrder[]> => {
      if (!useMockOnly()) {
        try {
          const remote = await apiClient.get<PurchaseOrder[]>('/orders');
          setLocalItems(KEYS.ORDERS, remote);
          return remote;
        } catch (err) {
          console.warn('API /orders indisponível, utilizando cache local:', err);
        }
      }
      return getLocalItems<PurchaseOrder>(KEYS.ORDERS);
    },
    add: async (order: PurchaseOrder): Promise<PurchaseOrder> => {
      if (!useMockOnly()) {
        try {
          const { id: _ignored, ...payload } = order;
          const created = await apiClient.post<PurchaseOrder>('/orders', payload);
          const items = getLocalItems<PurchaseOrder>(KEYS.ORDERS);
          setLocalItems(KEYS.ORDERS, [...items, created]);
          return created;
        } catch (err) {
          console.warn('Falha ao criar pedido na API, salvando localmente:', err);
        }
      }
      const items = getLocalItems<PurchaseOrder>(KEYS.ORDERS);
      setLocalItems(KEYS.ORDERS, [...items, order]);
      return order;
    },
    updateStatus: async (id: string, status: OrderStatus): Promise<void> => {
      if (!useMockOnly()) {
        try {
          await apiClient.patch(`/orders/${id}/status`, { status });
        } catch (err) {
          console.warn('Falha ao atualizar status do pedido na API, atualizando localmente:', err);
        }
      }
      const orders = getLocalItems<PurchaseOrder>(KEYS.ORDERS);
      const order = orders.find(o => o.id === id);
      if (order && order.status !== OrderStatus.RECEIVED && status === OrderStatus.RECEIVED) {
        order.items.forEach(item => {
          DB.products.updateStock(item.productId, item.quantity);
        });
      }
      const updatedOrders = orders.map(o => (o.id === id ? { ...o, status } : o));
      setLocalItems(KEYS.ORDERS, updatedOrders);
    },
  },

  sales: {
    getAll: async (): Promise<Sale[]> => {
      if (!useMockOnly()) {
        try {
          const remote = await apiClient.get<Sale[]>('/sales');
          setLocalItems(KEYS.SALES, remote);
          return remote;
        } catch (err) {
          console.warn('API /sales indisponível, utilizando cache local:', err);
        }
      }
      return getLocalItems<Sale>(KEYS.SALES);
    },
    add: async (sale: Sale): Promise<Sale> => {
      if (!useMockOnly()) {
        try {
          const { id: _ignored, ...payload } = sale;
          const created = await apiClient.post<Sale>('/sales', payload);
          const items = getLocalItems<Sale>(KEYS.SALES);
          setLocalItems(KEYS.SALES, [...items, created]);
          DB.products.updateStock(sale.productId, -sale.quantity);
          return created;
        } catch (err) {
          console.warn('Falha ao registrar venda na API, salvando localmente:', err);
        }
      }
      const items = getLocalItems<Sale>(KEYS.SALES);
      setLocalItems(KEYS.SALES, [...items, sale]);
      DB.products.updateStock(sale.productId, -sale.quantity);
      return sale;
    },
  },

  backup: {
    export: (): string => {
      const payload = {
        exportedAt: new Date().toISOString(),
        version: 1,
        data: {
          products: getLocalItems<Product>(KEYS.PRODUCTS),
          suppliers: getLocalItems<Supplier>(KEYS.SUPPLIERS),
          users: getLocalItems<User>(KEYS.USERS),
          orders: getLocalItems<PurchaseOrder>(KEYS.ORDERS),
          sales: getLocalItems<Sale>(KEYS.SALES),
        },
      };
      return JSON.stringify(payload, null, 2);
    },
    import: (jsonString: string): void => {
      let parsed: any;
      try {
        parsed = JSON.parse(jsonString);
      } catch {
        throw new Error('Arquivo inválido: não é um JSON válido.');
      }

      const data = parsed?.data;
      const requiredKeys = ['products', 'suppliers', 'users', 'orders', 'sales'];
      const missing = requiredKeys.filter(k => !Array.isArray(data?.[k]));
      if (!data || missing.length > 0) {
        throw new Error('Arquivo de backup incompleto ou em formato não reconhecido.');
      }

      setLocalItems(KEYS.PRODUCTS, data.products);
      setLocalItems(KEYS.SUPPLIERS, data.suppliers);
      setLocalItems(KEYS.USERS, data.users);
      setLocalItems(KEYS.ORDERS, data.orders);
      setLocalItems(KEYS.SALES, data.sales);
    },
  },
};
