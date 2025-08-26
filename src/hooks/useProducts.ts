import { useState, useEffect } from 'react';
import { productsApi } from '../services/api';

export interface ApiProduct {
  id: number;
  name: string;
  description: string;
  price: number;
  wholesalePrice: number;
  category: string;
  imageUrl: string;
  stock: number;
  minOrder: number;
  createdAt: string;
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
