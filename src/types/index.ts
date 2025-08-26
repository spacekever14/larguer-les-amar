export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  company: string;
  businessName?: string;
  role: 'admin' | 'stock_manager' | 'wholesale_customer';
  isValidated: boolean;
  createdAt: string;
  password?: string;
  phone?: string;
  siret?: string;
  address?: string;
  city?: string;
  postalCode?: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  wholesalePrice?: number;
  category: string;
  imageUrl?: string;
  stock: number;
  minOrder?: number;
  lowStockThreshold?: number;
  createdAt?: string;
}

export type ProductCategory = 'fish' | 'plants' | 'accessories' | 'food' | 'maintenance' | 'decoration';

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: number;
  userId: number;
  items?: CartItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered';
  createdAt: string;
  deliveryDate?: string;
}

export interface StockAlert {
  id: number;
  productName: string;
  currentStock: number;
  threshold: number;
  severity: 'warning' | 'critical';
}