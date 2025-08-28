import axios from 'axios';
import { Order, User, AccountRequest, OrderStatus } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

// Configuration axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 5000, // 5 secondes timeout
});

// Données mock pour le développement
const mockUsers: User[] = [
  {
    id: 1,
    email: 'admin@larguerlesamar.com',
    firstName: 'Admin',
    lastName: 'System',
    company: 'Larguer les Amar',
    role: 'admin',
    isValidated: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    email: 'jean.dupont@email.com',
    firstName: 'Jean',
    lastName: 'Dupont',
    company: 'Aquarium Plus',
    role: 'wholesale_customer',
    isValidated: true,
    createdAt: '2024-01-15T00:00:00Z'
  },
  {
    id: 3,
    email: 'marie.tremblay@email.com',
    firstName: 'Marie',
    lastName: 'Tremblay',
    company: 'Particulier',
    role: 'customer',
    isValidated: true,
    createdAt: '2024-02-01T00:00:00Z'
  }
];

const mockOrders: Order[] = [
  {
    id: 1001,
    userId: 2,
    customerEmail: 'jean.dupont@email.com',
    items: [
      {
        product: {
          id: 1,
          name: 'Poisson Tropical Barbus',
          price: 12.99,
          // legacy category replaced by customCategoryId or removed
          description: 'Beau poisson tropical',
          stock: 25,
          status: 'active',
          createdAt: '2024-01-01',
          sku: 'FIS001',
          imageUrl: '/images/barbus.jpg'
        },
        quantity: 3
      },
      {
        product: {
          id: 4,
          name: 'Nourriture Premium',
          price: 8.50,
          // legacy category removed
          description: 'Nourriture de qualité',
          stock: 50,
          status: 'active',
          createdAt: '2024-01-01',
          sku: 'FOO001',
          imageUrl: '/images/larguer-les-amar-logo.png'
        },
        quantity: 2
      }
    ],
    total: 55.97,
    status: 'pending' as OrderStatus,
    createdAt: '2024-08-20T10:30:00Z',
    shippingAddress: {
      name: 'Jean Dupont',
      address: '123 Rue des Poissons',
      city: 'Montréal',
      postalCode: 'H1A 2B3',
      country: 'Canada',
      phone: '514-555-0123'
    }
  },
  {
    id: 1002,
    userId: 3,
    customerEmail: 'marie.tremblay@email.com',
    items: [
      {
        product: {
          id: 2,
          name: 'Plante Aquatique Anubias',
          price: 15.99,
          // legacy category removed
          description: 'Plante facile d\'entretien',
          stock: 15,
          status: 'active',
          createdAt: '2024-01-01',
          sku: 'PLT001',
          imageUrl: '/images/larguer-les-amar-logo.png'
        },
        quantity: 2
      }
    ],
    total: 31.98,
    status: 'confirmed' as OrderStatus,
    createdAt: '2024-08-22T14:15:00Z',
    shippingAddress: {
      name: 'Marie Tremblay',
      address: '456 Boulevard Vert',
      city: 'Laval',
      postalCode: 'H7G 1J2',
      country: 'Canada',
      phone: '450-555-0456'
    }
  },
  {
    id: 1003,
    userId: 2,
    customerEmail: 'jean.dupont@email.com',
    items: [
      {
        product: {
          id: 3,
          name: 'Filtre Externe 300L/h',
          price: 89.99,
          // legacy category removed
          description: 'Filtre externe efficace',
          stock: 8,
          status: 'active',
          createdAt: '2024-01-01',
          sku: 'ACC001',
          imageUrl: '/images/larguer-les-amar-logo.png'
        },
        quantity: 1
      }
    ],
    total: 89.99,
    status: 'shipped' as OrderStatus,
    createdAt: '2024-08-18T09:45:00Z',
    updatedAt: '2024-08-24T16:30:00Z',
    shippingAddress: {
      name: 'Jean Dupont',
      address: '123 Rue des Poissons',
      city: 'Montréal',
      postalCode: 'H1A 2B3',
      country: 'Canada',
      phone: '514-555-0123'
    }
  },
  {
    id: 1004,
    userId: 1,
    customerEmail: 'admin@larguerlesamar.com',
    items: [
      {
        product: {
          id: 5,
          name: 'Aquarium 100L',
          price: 199.99,
          // legacy category removed
          description: 'Aquarium complet avec équipements',
          stock: 5,
          status: 'active',
          createdAt: '2024-01-01',
          sku: 'AQU001',
          imageUrl: '/images/larguer-les-amar-logo.png'
        },
        quantity: 1
      }
    ],
    total: 199.99,
    status: 'delivered' as OrderStatus,
    createdAt: '2024-08-15T16:20:00Z',
    updatedAt: '2024-08-19T10:15:00Z',
    shippingAddress: {
      name: 'Admin System',
      address: '789 Rue Principale',
      city: 'Québec',
      postalCode: 'G1A 1A1',
      country: 'Canada',
      phone: '418-555-0789'
    }
  },
  {
    id: 1005,
    userId: 3,
    customerEmail: 'marie.tremblay@email.com',
    items: [
      {
        product: {
          id: 6,
          name: 'Éclairage LED',
          price: 45.99,
          // legacy category removed
          description: 'Éclairage LED pour aquarium',
          stock: 12,
          status: 'active',
          createdAt: '2024-01-01',
          sku: 'LED001',
          imageUrl: '/images/larguer-les-amar-logo.png'
        },
        quantity: 1
      }
    ],
    total: 45.99,
    status: 'cancelled' as OrderStatus,
    createdAt: '2024-08-10T11:30:00Z',
    updatedAt: '2024-08-12T14:45:00Z',
    shippingAddress: {
      name: 'Marie Tremblay',
      address: '456 Boulevard Vert',
      city: 'Laval',
      postalCode: 'H7G 1J2',
      country: 'Canada',
      phone: '450-555-0456'
    },
    notes: 'Commande annulée à la demande du client'
  }
];

const mockAccountRequests: AccountRequest[] = [
  {
    id: 1,
    email: 'nouveau.client@email.com',
    firstName: 'Pierre',
    lastName: 'Martin',
    company: 'Aquarium Pro',
    phone: '514-555-0789',
    neq: '1234567890',
    province: 'Québec',
    address: '789 Rue de l\'Eau',
    city: 'Québec',
    postalCode: 'G1A 1A1',
    createdAt: '2024-08-25T08:00:00Z'
  }
];

// Intercepteur pour ajouter le token d'authentification
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur pour gérer les erreurs d'authentification
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: async (email: string, password: string) => {
    const response = await api.post('/login', { email, password });
    return response.data;
  },

  register: async (userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    company: string;
    phone?: string;
    neq?: string;
    province?: string;
    address?: string;
    city?: string;
    postalCode?: string;
  }) => {
    const response = await api.post('/register', userData);
    return response.data;
  },
};

export const productsApi = {
  getAll: async () => {
    const response = await api.get('/products');
    return response.data;
  },

  getById: async (id: number) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  create: async (productData: any) => {
    const response = await api.post('/products', productData);
    return response.data;
  },

  update: async (id: number, productData: any) => {
    const response = await api.put(`/products/${id}`, productData);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },
};

export const ordersApi = {
  create: async (orderData: {
    items: Array<{
      productId: number;
      quantity: number;
      price: number;
    }>;
    total: number;
    paymentMethod?: string;
  }) => {
    const response = await api.post('/orders', orderData);
    return response.data;
  },

  getMyOrders: async () => {
    const response = await api.get('/orders');
    return response.data;
  },
};

export const adminApi = {
  getUsers: async (): Promise<User[]> => {
    try {
      const response = await api.get('/admin/users');
      return response.data;
    } catch (error) {
      console.warn('Utilisation des données mock pour les utilisateurs');
      return mockUsers;
    }
  },

  validateUser: async (userId: number) => {
    try {
      const response = await api.put(`/admin/users/${userId}/validate`);
      return response.data;
    } catch (error) {
      console.warn('Mock: Validation utilisateur', userId);
      return { success: true };
    }
  },

  getOrders: async (): Promise<Order[]> => {
    try {
      const response = await api.get('/admin/orders');
      return response.data;
    } catch (error) {
      console.warn('Utilisation des données mock pour les commandes');
      return mockOrders;
    }
  },

  getAccountRequests: async (): Promise<AccountRequest[]> => {
    try {
      const response = await api.get('/admin/account-requests');
      return response.data;
    } catch (error) {
      console.warn('Utilisation des données mock pour les demandes de compte');
      return mockAccountRequests;
    }
  },

  rejectAccountRequest: async (requestId: number) => {
    try {
      const response = await api.delete(`/admin/account-requests/${requestId}`);
      return response.data;
    } catch (error) {
      console.warn('Mock: Rejet demande de compte', requestId);
      return { success: true };
    }
  },

  changeUserPassword: async (userId: number, newPassword: string) => {
    try {
      const response = await api.put(`/admin/users/${userId}/password`, { password: newPassword });
      return response.data;
    } catch (error) {
      console.warn('Mock: Changement mot de passe utilisateur', userId);
      return { success: true };
    }
  },
};

export const healthApi = {
  check: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};

export const uploadApi = {
  uploadImage: async (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    
    const response = await api.post('/upload-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

export default api;
