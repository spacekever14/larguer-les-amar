import { Product, User, Order } from '../types';

export const mockProducts: Product[] = [
  {
    id: 1,
    name: 'Aeneus Corydoras Longfin',
    description: 'Corydoras Aeneus aux nageoires longues, poisson de fond paisible parfait pour aquarium communautaire.',
    price: 4.00,
    customCategoryId: 'poissons-001',
    subcategory: 'Tropical',
    fishSize: '5-8cm',
    imageUrl: '/images/corydoras.jpg',
    stock: 30,
    minOrder: 1,
    lowStockThreshold: 10,
    status: 'active',
    createdAt: '2024-12-01',
    sku: 'COR-001',
    featured: false
  },
  {
    id: 2,
    name: 'Guppy Cobra Mâle',
    description: 'Guppy aux motifs cobra distinctifs, excellent pour la reproduction et aquarium communautaire.',
    price: 3.50,
    customCategoryId: 'poissons-001',
    subcategory: 'Tropical',
    fishSize: '4-5cm',
  imageUrl: '/images/larguer-les-amar-logo.png',
    stock: 50,
    minOrder: 5,
    lowStockThreshold: 15,
    status: 'active',
    createdAt: '2024-12-01',
    sku: 'GUP-001',
    featured: true
  },
  {
    id: 3,
    name: 'Néon Bleu',
    description: 'Petit poisson grégaire aux couleurs vives, parfait pour aquarium planté.',
    price: 2.50,
    customCategoryId: 'poissons-001',
    subcategory: 'Tropical',
    fishSize: '3-4cm',
  imageUrl: '/images/larguer-les-amar-logo.png',
    stock: 80,
    minOrder: 10,
    lowStockThreshold: 20,
    status: 'active',
    createdAt: '2024-12-01',
    sku: 'NEO-001',
    featured: false
  },
  {
    id: 4,
    name: 'Anubias Nana',
    description: 'Plante robuste à croissance lente, idéale pour tous types d\'aquariums.',
    price: 8.50,
    customCategoryId: 'plantes-001',
    subcategory: 'Faciles',
  imageUrl: '/images/larguer-les-amar-logo.png',
    stock: 25,
    minOrder: 1,
    lowStockThreshold: 5,
    status: 'active',
    createdAt: '2024-12-01',
    sku: 'ANU-001',
    featured: false
  },
  {
    id: 5,
    name: 'Granulés Premium',
    description: 'Granulés haute qualité pour poissons tropicaux, enrichis en vitamines.',
    price: 12.50,
    customCategoryId: 'nourriture-001',
  imageUrl: '/images/larguer-les-amar-logo.png',
    stock: 8,
    minOrder: 1,
    lowStockThreshold: 12,
    status: 'active',
    createdAt: '2024-12-01',
    sku: 'GRAN-001',
    featured: false
  }
];

export const mockUsers: User[] = [
  {
    id: 1,
    email: 'admin@aquastore.com',
    firstName: 'Admin',
    lastName: 'System',
    company: 'AquaStore',
    role: 'admin',
    isValidated: true,
    createdAt: '2024-01-01'
  },
  {
    id: 2,
    email: 'manager@petshop.fr',
    firstName: 'Jean',
    lastName: 'Dupont',
    company: 'Pet Shop Paris',
    role: 'wholesale_customer',
    isValidated: true,
    createdAt: '2024-01-15'
  }
];

export const mockOrders: Order[] = [
  {
    id: 1,
    userId: 2,
    customerEmail: 'manager@petshop.fr',
    items: [
      { product: mockProducts[0], quantity: 10 },
      { product: mockProducts[1], quantity: 20 }
    ],
    total: 219.00,
    status: 'confirmed',
    createdAt: '2024-12-01',
    deliveryDate: '2024-12-05',
    shippingAddress: {
      name: 'Jean Dupont',
      address: '123 Rue des Aquariums',
      city: 'Paris',
      postalCode: '75001',
      country: 'France',
      phone: '+33123456789'
    }
  }
];