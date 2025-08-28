export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  company: string;
  businessName?: string;
  role: 'admin' | 'stock_manager' | 'wholesale_customer' | 'customer';
  isValidated: boolean;
  createdAt: string;
  password?: string;
  phone?: string;
  siret?: string;
  neq?: string;
  province?: string;
  address?: string;
  city?: string;
  postalCode?: string;
}

export interface AccountRequest {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  company: string;
  phone?: string;
  neq?: string;
  province?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  createdAt: string;
}

// Interface pour les paliers de prix dégressifs
export interface PriceTier {
  id: string;
  minQuantity: number;
  unitPrice: number;
  discountPercent?: number; // Calculé automatiquement
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  priceTiers?: PriceTier[]; // Paliers de prix dégressifs
  customCategoryId?: string; // ID de la catégorie personnalisée (obligatoire maintenant)
  subcategory?: string; // Sous-catégorie libre (pas liée aux catégories par défaut)
  fishSize?: string; // Taille du poisson (petit, moyen, grand, etc.)
  imageUrl?: string;
  images?: string[]; // Multiple images
  stock: number;
  minOrder?: number;
  lowStockThreshold?: number;
  createdAt?: string;
  updatedAt?: string;
  // New fields for complete management
  sku?: string; // Product code
  barcode?: string;
  weight?: number;
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
  };
  status: 'active' | 'inactive' | 'draft' | 'archived';
  featured?: boolean;
  tags?: string[];
  supplier?: string;
  supplierPrice?: number;
  margin?: number;
  // SEO fields
  slug?: string;
  metaTitle?: string;
  metaDescription?: string;
  // Promotion fields
  salePrice?: number;
  saleStartDate?: string;
  saleEndDate?: string;
  // Variants
  hasVariants?: boolean;
  variants?: ProductVariant[];
  // Additional info
  notes?: string;
  lastRestockDate?: string;
  popularity?: number;
  viewCount?: number;
}

export interface ProductVariant {
  id: number;
  productId: number;
  name: string;
  sku?: string;
  price?: number;
  stock: number;
  attributes: { [key: string]: string }; // e.g., {color: "red", size: "M"}
  imageUrl?: string;
}

// Nouvelle interface pour les catégories personnalisables
export interface CustomCategory {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  parentId?: string;
  subcategories?: CustomCategory[];
  createdAt: string;
  updatedAt?: string;
}

// Interface pour l'upload d'images
export interface ImageUpload {
  id?: number; // ID unique pour identifier l'upload
  file: File;
  preview: string;
  uploading?: boolean;
  uploaded?: boolean;
  url?: string;
  error?: string;
}

export type ProductSubcategory = {
  fish: 'tropical' | 'coldwater' | 'marine' | 'cichlids' | 'catfish' | 'livebearers';
  plants: 'foreground' | 'midground' | 'background' | 'floating' | 'mosses';
  accessories: 'filters' | 'heaters' | 'lighting' | 'pumps' | 'decorations';
  food: 'flakes' | 'pellets' | 'frozen' | 'live' | 'treats';
  maintenance: 'water-treatment' | 'cleaning' | 'test-kits' | 'medications';
  decoration: 'rocks' | 'driftwood' | 'artificial-plants' | 'ornaments';
};

export interface ProductFilter {
  category?: string;
  subcategory?: string;
  status?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  featured?: boolean;
  supplier?: string;
  tags?: string[];
  search?: string;
}

export interface StockMovement {
  id: number;
  productId: number;
  type: 'in' | 'out' | 'adjustment' | 'return';
  quantity: number;
  reason: string;
  date: string;
  userId: number;
  cost?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface ShippingAddress {
  name: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
}

export interface OrderItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  sku?: string;
}

export interface Order {
  id: number;
  userId: number;
  customerEmail: string;
  items?: CartItem[];
  orderItems?: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
  deliveryDate?: string;
  shippingAddress: ShippingAddress;
  notes?: string;
}

export interface StockAlert {
  id: number;
  productName: string;
  currentStock: number;
  threshold: number;
  severity: 'warning' | 'critical';
}

export interface InvoiceItem {
  productId: number;
  name: string;
  sku?: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice {
  id: number;
  invoiceNumber: string;
  orderId: number;
  userId: number;
  customerName: string;
  customerEmail: string;
  customerCompany: string;
  customerAddress: {
    address: string;
    city: string;
    province: string;
    postalCode: string;
  };
  items: InvoiceItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  issueDate: string;
  dueDate: string;
  paymentDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}