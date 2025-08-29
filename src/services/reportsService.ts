import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001';

// Configuration axios pour les rapports
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token d'authentification
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface ReportOverview {
  period: { start: string; end: string };
  revenue: {
    total: number;
    avgOrderValue: number;
  };
  orders: {
    total: number;
    avgPerDay: number;
  };
  customers: {
    active: number;
    total: number;
    conversionRate: number;
  };
  inventory: {
    sellValue: number;
    costValue: number;
    totalUnits: number;
    potentialProfit: number;
    outOfStock: number;
    lowStock: number;
  };
}

export interface SalesTimelineData {
  period: string;
  orders: number;
  revenue: number;
  customers: number;
  avgOrderValue: number;
}

export interface SalesTimeline {
  period: { start: string; end: string };
  groupBy: string;
  data: SalesTimelineData[];
}

export interface ProductPerformance {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  supplierPrice?: number;
  lowStockThreshold?: number;
  totalSales: number;
  revenue: number;
  orderCount: number;
  avgSellPrice: number;
  stockTurnover: number;
  profitMargin: number;
}

export interface ProductPerformanceResponse {
  period: { start: string; end: string };
  data: ProductPerformance[];
}

export interface InventoryProduct {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  supplierPrice?: number;
  lowStockThreshold?: number;
  stockStatus: 'out_of_stock' | 'low_stock' | 'overstocked' | 'normal';
  sellValue: number;
  costValue: number;
  sales30d: number;
  daysOfStock: number;
}

export interface InventoryAnalysis {
  products: InventoryProduct[];
  summary: {
    total: number;
    outOfStock: number;
    lowStock: number;
    overstocked: number;
    totalSellValue: number;
    totalCostValue: number;
  };
}

export interface TopProduct {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  totalSales: number;
  revenue: number;
  orderCount: number;
  totalProfit: number;
}

export interface TopProductsResponse {
  period: { start: string; end: string };
  metric: string;
  data: TopProduct[];
}

export interface CustomerAnalysisData {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  company?: string;
  role: string;
  province?: string;
  totalOrders: number;
  totalSpent: number;
  avgOrderValue: number;
  firstOrder?: string;
  lastOrder?: string;
  customerSegment: 'vip' | 'regular' | 'occasional' | 'new';
}

export interface CustomerAnalysis {
  period: { start: string; end: string };
  customers: CustomerAnalysisData[];
  summary: {
    total: number;
    active: number;
    segments: {
      vip: number;
      regular: number;
      occasional: number;
      new: number;
    };
    geography: Record<string, number>;
  };
}

export const reportsService = {
  // Vue d'ensemble des KPIs
  async getOverview(startDate?: string, endDate?: string): Promise<ReportOverview> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await api.get(`/api/reports/overview?${params}`);
    return response.data;
  },

  // Évolution des ventes dans le temps
  async getSalesTimeline(
    startDate?: string, 
    endDate?: string, 
    groupBy: 'day' | 'week' | 'month' = 'day'
  ): Promise<SalesTimeline> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    params.append('groupBy', groupBy);
    
    const response = await api.get(`/api/reports/sales-timeline?${params}`);
    return response.data;
  },

  // Performance des produits
  async getProductPerformance(
    startDate?: string, 
    endDate?: string, 
    limit: number = 50
  ): Promise<ProductPerformanceResponse> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    params.append('limit', limit.toString());
    
    const response = await api.get(`/api/reports/product-performance?${params}`);
    return response.data;
  },

  // Analyse de l'inventaire
  async getInventoryAnalysis(): Promise<InventoryAnalysis> {
    const response = await api.get('/api/reports/inventory-analysis');
    return response.data;
  },

  // Top produits par critère
  async getTopProducts(
    startDate?: string, 
    endDate?: string, 
    metric: 'revenue' | 'quantity' | 'orders' | 'margin' = 'revenue',
    limit: number = 10
  ): Promise<TopProductsResponse> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    params.append('metric', metric);
    params.append('limit', limit.toString());
    
    const response = await api.get(`/api/reports/top-products?${params}`);
    return response.data;
  },

  // Analyse des clients
  async getCustomerAnalysis(startDate?: string, endDate?: string): Promise<CustomerAnalysis> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await api.get(`/api/reports/customer-analysis?${params}`);
    return response.data;
  },

  // Export de rapport
  async exportReport(
    startDate?: string, 
    endDate?: string, 
    format: 'csv' | 'json' = 'csv'
  ): Promise<Blob> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    params.append('format', format);
    
    const response = await api.get(`/api/reports/export?${params}`, {
      responseType: 'blob'
    });
    return response.data;
  }
};
