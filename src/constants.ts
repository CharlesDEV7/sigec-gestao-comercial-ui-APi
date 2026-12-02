import { Product, Supplier, User, UserRole, PurchaseOrder, OrderStatus, Sale } from './types';

export const APP_NAME = "SIGEC";

// Seed Data
export const SEED_USERS: User[] = [
  { id: 'u1', name: 'Alice Admin', email: 'admin@sigec.com', role: UserRole.ADMIN, password: '123' },
  { id: 'u2', name: 'Bob Gerente', email: 'manager@sigec.com', role: UserRole.MANAGER, password: '123' },
  { id: 'u3', name: 'Carlos Vendas', email: 'sales@sigec.com', role: UserRole.SALESPERSON, password: '123' },
];

export const SEED_SUPPLIERS: Supplier[] = [
  { id: 's1', name: 'Global Tech Distribuidora', contact: 'João Silva', email: 'supply@globaltech.com' },
  { id: 's2', name: 'Alimentos Frescos Ltda.', contact: 'Maria Souza', email: 'orders@freshfoods.com' },
];

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Mouse Sem Fio',
    sku: 'TECH-001',
    description: 'Mouse ergonômico sem fio',
    costPrice: 15.00,
    sellingPrice: 35.00,
    stockQuantity: 45,
    minStockLevel: 10,
    supplierId: 's1',
    expiryDate: '2026-12-31',
    category: 'Eletrônicos'
  },
  {
    id: 'p2',
    name: 'Teclado Mecânico',
    sku: 'TECH-002',
    description: 'Teclado Mecânico RGB',
    costPrice: 45.00,
    sellingPrice: 120.00,
    stockQuantity: 5, // Low stock!
    minStockLevel: 8,
    supplierId: 's1',
    expiryDate: '2026-12-31',
    category: 'Eletrônicos'
  },
  {
    id: 'p3',
    name: 'Café em Grãos Premium',
    sku: 'FOOD-001',
    description: '1kg torra escura',
    costPrice: 12.00,
    sellingPrice: 28.00,
    stockQuantity: 100,
    minStockLevel: 20,
    supplierId: 's2',
    expiryDate: '2024-05-01', // Approaching expiry (hypothetically)
    category: 'Alimentos'
  }
];

export const SEED_ORDERS: PurchaseOrder[] = [
  {
    id: 'o1',
    supplierId: 's1',
    requestDate: '2024-03-01',
    expectedDate: '2024-03-10',
    status: OrderStatus.RECEIVED,
    items: [{ productId: 'p1', quantity: 50, unitCost: 15.00 }],
    totalCost: 750.00
  },
  {
    id: 'o2',
    supplierId: 's1',
    requestDate: '2024-05-15',
    expectedDate: '2024-05-20',
    status: OrderStatus.PENDING,
    items: [{ productId: 'p2', quantity: 20, unitCost: 45.00 }],
    totalCost: 900.00
  }
];

export const SEED_SALES: Sale[] = [
  {
    id: 'sale1',
    date: '2024-05-01T10:00:00Z',
    productId: 'p1',
    quantity: 2,
    totalPrice: 70.00,
    totalCost: 30.00,
    profit: 40.00,
    sellerId: 'u3'
  },
  {
    id: 'sale2',
    date: '2024-05-02T14:30:00Z',
    productId: 'p2',
    quantity: 1,
    totalPrice: 120.00,
    totalCost: 45.00,
    profit: 75.00,
    sellerId: 'u3'
  },
  {
    id: 'sale3',
    date: '2024-05-03T09:15:00Z',
    productId: 'p3',
    quantity: 5,
    totalPrice: 140.00,
    totalCost: 60.00,
    profit: 80.00,
    sellerId: 'u3'
  }
];