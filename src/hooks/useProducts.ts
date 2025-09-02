import { useState, useEffect } from 'react';
import { productsApi } from '../services/api';
import { PriceTier, ProductVariant } from '../types';

export interface ApiProduct {
  id: number;
  name: string;
  description: string;
  price: number;
  priceTiers?: PriceTier[]; // ✅ Ajout des paliers de prix
  category?: string; // legacy category (optional)
  imageUrl?: string;
  stock: number;
  minOrder: number;
  createdAt: string;
  customCategoryId?: string;
  subcategory?: string;
  fishSize?: string;
  lowStockThreshold?: number;
  status?: string;
  hasVariants?: boolean;
  variants?: ProductVariant[];
}

export const useProducts = () => {
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await productsApi.getAll();
      setProducts(data);
    } catch (err) {
      setError('Erreur lors du chargement des produits');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return {
    products,
    loading,
    error,
    refetch: fetchProducts
  };
};
