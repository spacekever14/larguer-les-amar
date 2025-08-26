import { Product, User, Order } from '../types';

export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Poisson-clown',
    scientificName: 'Amphiprion ocellaris',
    category: 'fish',
    subcategory: 'Poissons marins',
    description: 'Poisson-clown orange et blanc, parfait pour les aquariums récifaux débutants.',
    image: 'https://images.pexels.com/photos/128756/pexels-photo-128756.jpeg?auto=compress&cs=tinysrgb&w=400',
    wholesalePrice: 15.50,
    stock: 45,
    moq: 5,
    lowStockThreshold: 10,
    isArchived: false,
    specifications: {
      size: '8-10 cm',
      waterType: 'saltwater',
      difficulty: 'easy',
      compatibility: ['Récifal', 'Communautaire']
    }
  },
  {
    id: '2',
    name: 'Guppy Cobra',
    scientificName: 'Poecilia reticulata',
    category: 'fish',
    subcategory: 'Poissons eau douce',
    description: 'Guppy aux motifs cobra distinctifs, excellent pour la reproduction.',
    image: 'https://images.pexels.com/photos/1618606/pexels-photo-1618606.jpeg?auto=compress&cs=tinysrgb&w=400',
    wholesalePrice: 3.20,
    stock: 120,
    moq: 10,
    lowStockThreshold: 20,
    isArchived: false,
    specifications: {
      size: '4-5 cm',
      waterType: 'freshwater',
      difficulty: 'easy',
      compatibility: ['Communautaire', 'Reproduction']
    }
  },
  {
    id: '3',
    name: 'Anubias Nana',
    scientificName: 'Anubias barteri nana',
    category: 'plants',
    subcategory: 'Plantes faciles',
    description: 'Plante robuste à croissance lente, idéale pour tous types d\'aquariums.',
    image: 'https://images.pexels.com/photos/1021145/pexels-photo-1021145.jpeg?auto=compress&cs=tinysrgb&w=400',
    wholesalePrice: 8.90,
    stock: 75,
    moq: 3,
    lowStockThreshold: 15,
    isArchived: false,
    specifications: {
      size: '10-15 cm',
      difficulty: 'easy',
      compatibility: ['Eau douce', 'Faible éclairage']
    }
  },
  {
    id: '4',
    name: 'Filtre externe 1000L/h',
    scientificName: undefined,
    category: 'accessories',
    subcategory: 'Filtration',
    description: 'Filtre externe haute performance pour aquariums jusqu\'à 400L.',
    image: 'https://images.pexels.com/photos/1327376/pexels-photo-1327376.jpeg?auto=compress&cs=tinysrgb&w=400',
    wholesalePrice: 89.99,
    stock: 12,
    moq: 1,
    lowStockThreshold: 5,
    isArchived: false,
    specifications: {
      compatibility: ['Eau douce', 'Eau salée']
    }
  },
  {
    id: '5',
    name: 'Granulés Premium',
    scientificName: undefined,
    category: 'food',
    subcategory: 'Nourriture poissons',
    description: 'Granulés haute qualité pour poissons tropicaux, enrichis en vitamines.',
    image: 'https://images.pexels.com/photos/1327376/pexels-photo-1327376.jpeg?auto=compress&cs=tinysrgb&w=400',
    wholesalePrice: 12.50,
    stock: 8,
    moq: 6,
    lowStockThreshold: 12,
    isArchived: false,
    specifications: {
      compatibility: ['Tous poissons tropicaux']
    }
  }
];

export const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@aquastore.com',
    name: 'Admin',
    company: 'AquaStore',
    role: 'admin',
    isValidated: true,
    createdAt: '2024-01-01'
  },
  {
    id: '2',
    email: 'manager@petshop.fr',
    name: 'Jean Dupont',
    company: 'Pet Shop Paris',
    role: 'wholesale_customer',
    isValidated: true,
    createdAt: '2024-01-15'
  }
];

export const mockOrders: Order[] = [
  {
    id: 'ORD-001',
    customerId: '2',
    items: [
      { product: mockProducts[0], quantity: 10 },
      { product: mockProducts[1], quantity: 20 }
    ],
    total: 219.00,
    status: 'confirmed',
    createdAt: '2024-12-01',
    deliveryDate: '2024-12-05'
  }
];