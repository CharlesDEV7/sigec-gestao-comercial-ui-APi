export enum UserRole {
  ADMIN = 'Administrador',
  MANAGER = 'Gerente',
  SALESPERSON = 'Vendedor'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string; // For mock auth only
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  costPrice: number;
  sellingPrice: number;
  stockQuantity: number;
  minStockLevel: number;
  supplierId: string;
  expiryDate: string; // ISO date string
  category: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  email: string;
}

export enum OrderStatus {
  PENDING = 'Pendente',
  RECEIVED = 'Recebido',
  CANCELLED = 'Cancelado'
}

export interface OrderItem {
  productId: string;
  quantity: number;
  unitCost: number;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  requestDate: string;
  expectedDate: string;
  status: OrderStatus;
  items: OrderItem[];
  totalCost: number;
}

export interface Sale {
  id: string;
  date: string;
  productId: string;
  quantity: number;
  totalPrice: number;
  totalCost: number; // Stored to calculate profit historically
  profit: number;
  sellerId: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}