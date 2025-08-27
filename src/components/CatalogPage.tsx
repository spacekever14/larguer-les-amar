import React, { useState, useMemo, useEffect } from 'react';
import { Grid, List, ChevronLeft, ChevronRight } from 'lucide-react';
import { Product } from '../types';
import { useProducts } from '../hooks/useProducts';
import { useNotification } from '../hooks/useNotification';
import ProductCard from './ProductCard';
import ProductModal from './ProductModal';
import NotificationContainer from './NotificationContainer';

interface CatalogPageProps {
  onNavigate: (page: string) => void;
}

const PRODUCTS_PER_PAGE = 24;

// Extend Product with legacy category support (optional) for catalog filtering
type CatalogProduct = Product & { category?: string };

const CatalogPage: React.FC<CatalogPageProps> = ({ onNavigate: _onNavigate }) => {
  const { products: apiProducts, loading, error } = useProducts();
  const { notifications, showNotification, removeNotification } = useNotification();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | 'all'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'stock'>('name');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Gérer la page actuelle avec les paramètres URL
  const [currentPage, setCurrentPage] = useState(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const pageParam = urlParams.get('page');
    return pageParam ? parseInt(pageParam, 10) : 1;
  });

  // Mettre à jour l'URL quand la page change
  const updatePageInUrl = (page: number) => {
    const url = new URL(window.location.href);
    if (page === 1) {
      url.searchParams.delete('page');
    } else {
      url.searchParams.set('page', page.toString());
    }
    window.history.pushState({}, '', url.toString());
  };

  const handleAddToCartNotification = (productName: string, quantity: number) => {
    showNotification(
      `${productName} (${quantity} unité${quantity > 1 ? 's' : ''}) ajouté au panier avec succès !`,
      'success',
      3000
    );
  };

  // Convertir les produits de l'API au format attendu par l'interface
  const products: CatalogProduct[] = useMemo(() => {
    return apiProducts.map(apiProduct => ({
      id: apiProduct.id,
      name: apiProduct.name,
      // legacy category (kept for filtering); new flow uses customCategoryId inside Product (not present in apiProducts shape yet)
      category: (apiProduct as any).category,
      description: apiProduct.description,
  imageUrl: apiProduct.imageUrl || '/images/larguer-les-amar-logo.png',
      price: apiProduct.price,
      stock: apiProduct.stock,
      minOrder: apiProduct.minOrder,
  lowStockThreshold: apiProduct.lowStockThreshold || 5,
  customCategoryId: apiProduct.customCategoryId,
  subcategory: apiProduct.subcategory,
  fishSize: apiProduct.fishSize,
  images: (apiProduct as any).images || [],
  tags: (apiProduct as any).tags || [],
      status: 'active'
    } as CatalogProduct));
  }, [apiProducts]);

  const categories = [
    { key: 'all', name: 'Tous les produits' },
    { key: 'fish', name: 'Poissons' },
    { key: 'plants', name: 'Plantes' },
    { key: 'accessories', name: 'Accessoires' },
    { key: 'food', name: 'Nourriture' },
    { key: 'maintenance', name: 'Maintenance' },
    { key: 'decoration', name: 'Décoration' }
  ];

  const filteredProducts = useMemo(() => {
    let filteredProducts = products.filter(product => {
  if (selectedCategory !== 'all' && product.category !== selectedCategory) return false;
      if (searchTerm && !product.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    });

    filteredProducts.sort((a, b) => {
      // Les produits en rupture de stock vont toujours en dernier
      if (a.stock === 0 && b.stock > 0) return 1;
      if (a.stock > 0 && b.stock === 0) return -1;
      
      // Si les deux ont du stock ou sont tous les deux en rupture, appliquer le tri normal
      switch (sortBy) {
        case 'price':
          return (a.price || 0) - (b.price || 0);
        case 'stock':
          return b.stock - a.stock;
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return filteredProducts;
  }, [products, searchTerm, selectedCategory, sortBy]);

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);
  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
  const endIndex = startIndex + PRODUCTS_PER_PAGE;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  // Reset à la page 1 quand les filtres changent
  React.useEffect(() => {
    setCurrentPage(1);
    updatePageInUrl(1);
  }, [searchTerm, selectedCategory, sortBy]);

  // Écouter les changements d'URL (boutons précédent/suivant du navigateur)
  useEffect(() => {
    const handlePopState = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const pageParam = urlParams.get('page');
      const newPage = pageParam ? parseInt(pageParam, 10) : 1;
      setCurrentPage(newPage);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    updatePageInUrl(page);
    // Scroll vers le haut quand on change de page
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Gestion du loading et des erreurs
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des produits...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Catalogue Produits</h1>
          <p className="text-gray-600">Découvrez notre sélection de produits professionnels</p>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            {/* Search */}
            <div className="flex-1 max-w-md">
              <input
                type="text"
                placeholder="Rechercher par nom ou nom scientifique..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
              />
            </div>

            {/* Controls */}
            <div className="flex items-center gap-4 flex-wrap">
              {/* Category Filter */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as string | 'all')}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-400"
              >
                {categories.map(cat => (
                  <option key={cat.key} value={cat.key}>{cat.name}</option>
                ))}
              </select>

              {/* Sort */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'name' | 'price' | 'stock')}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-400"
              >
                <option value="name">Trier par nom</option>
                <option value="price">Trier par prix</option>
                <option value="stock">Trier par stock</option>
              </select>

              {/* View Mode */}
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded ${viewMode === 'grid' ? 'bg-white shadow' : ''}`}
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded ${viewMode === 'list' ? 'bg-white shadow' : ''}`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Results Info */}
          <div className="mt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center text-sm text-gray-600 gap-2">
            <div>
              {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''} trouvé{filteredProducts.length > 1 ? 's' : ''}
              {totalPages > 1 && (
                <span className="ml-2">
                  • Page {currentPage} sur {totalPages}
                  • Affichage de {startIndex + 1}-{Math.min(endIndex, filteredProducts.length)} sur {filteredProducts.length}
                </span>
              )}
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                {filteredProducts.filter(p => p.stock > 0).length} en stock
              </span>
              <span className="flex items-center">
                <div className="w-2 h-2 bg-red-500 rounded-full mr-1"></div>
                {filteredProducts.filter(p => p.stock === 0).length} rupture
              </span>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {currentProducts.length > 0 ? (
          <div className={`grid gap-6 ${
            viewMode === 'grid' 
              ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4' 
              : 'grid-cols-1'
          }`}>
            {currentProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onViewDetails={setSelectedProduct}
                onAddToCart={handleAddToCartNotification}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 text-lg mb-2">Aucun produit trouvé</div>
            <p className="text-gray-500">Essayez de modifier vos critères de recherche</p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex justify-center items-center space-x-4">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="flex items-center px-4 py-2 text-sm font-medium text-primary-600 bg-white border border-primary-300 rounded-lg hover:bg-primary-50 hover:text-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Précédent
            </button>

            <div className="flex items-center space-x-2">
              {Array.from({ length: totalPages }, (_, index) => {
                const page = index + 1;
                const isCurrentPage = page === currentPage;
                
                // Afficher seulement certaines pages pour éviter l'encombrement
                if (totalPages <= 7) {
                  // Si 7 pages ou moins, afficher toutes
                  return (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`px-3 py-2 text-sm font-medium rounded-lg ${
                        isCurrentPage
                          ? 'bg-primary-600 text-white'
                          : 'text-primary-600 bg-white border border-primary-300 hover:bg-primary-50 hover:text-primary-700'
                      }`}
                    >
                      {page}
                    </button>
                  );
                } else {
                  // Si plus de 7 pages, afficher avec ellipses
                  if (page === 1 || page === totalPages || 
                      (page >= currentPage - 1 && page <= currentPage + 1)) {
                    return (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`px-3 py-2 text-sm font-medium rounded-lg ${
                          isCurrentPage
                            ? 'bg-primary-600 text-white'
                            : 'text-primary-600 bg-white border border-primary-300 hover:bg-primary-50 hover:text-primary-700'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  } else if (page === currentPage - 2 || page === currentPage + 2) {
                    return <span key={page} className="px-2 text-gray-400">...</span>;
                  }
                  return null;
                }
              })}
            </div>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="flex items-center px-4 py-2 text-sm font-medium text-primary-600 bg-white border border-primary-300 rounded-lg hover:bg-primary-50 hover:text-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Suivant
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        )}
      </div>

      {/* Product Modal */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {/* Notifications */}
      <NotificationContainer
        notifications={notifications}
        onRemove={removeNotification}
      />
    </div>
  );
};

export default CatalogPage;