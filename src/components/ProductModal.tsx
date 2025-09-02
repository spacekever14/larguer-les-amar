import React, { useState, useEffect } from 'react';
import { X, ShoppingCart, AlertTriangle, Plus, Minus, TrendingDown } from 'lucide-react';
import { Product, ProductVariant } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { calculateTierPrice, calculateSavings, getNextTier } from '../utils/pricing';
import { getImageUrl, getImageFallback } from '../utils/imageUtils';

interface ProductModalProps {
  product: Product;
  onClose: () => void;
}

const ProductModal: React.FC<ProductModalProps> = ({ product, onClose }) => {
  const { isValidatedCustomer, user } = useAuth();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(product.minOrder || 1);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);

  const canViewPrice = isValidatedCustomer || user?.role === 'admin';
  const isLowStock = product.stock <= (product.lowStockThreshold || 10);
  const isOutOfStock = product.stock === 0;

  const handleAddToCart = () => {
    const minOrder = product.minOrder || 1;
    const currentStock = selectedVariant ? selectedVariant.stock : product.stock;
    
    if (quantity >= minOrder && quantity <= currentStock) {
      if (selectedVariant) {
        // Créer un produit temporaire avec les données de la variante
        const variantProduct = {
          ...product,
          name: `${product.name} - ${selectedVariant.name}`,
          price: selectedVariant.price || product.price,
          stock: selectedVariant.stock,
          sku: selectedVariant.sku || product.sku,
          imageUrl: selectedVariant.imageUrl || product.imageUrl
        };
        addToCart(variantProduct, quantity);
      } else {
        addToCart(product, quantity);
      }
      onClose();
    }
  };

  const getCategoryInfo = (category: string) => {
    const categories = {
      fish: { name: 'Poisson', icon: '🐠', color: 'text-blue-600' },
      plants: { name: 'Plante', icon: '🌱', color: 'text-green-600' },
      accessories: { name: 'Accessoire', icon: '⚙️', color: 'text-purple-600' },
      food: { name: 'Nourriture', icon: '🍽️', color: 'text-orange-600' },
      maintenance: { name: 'Maintenance', icon: '🔧', color: 'text-gray-600' },
      decoration: { name: 'Décoration', icon: '🎨', color: 'text-pink-600' }
    };
    return categories[category as keyof typeof categories] || categories.accessories;
  };

  // Récupérer les catégories personnalisées depuis localStorage
  const customCategories = React.useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('customCategories') || '[]');
    } catch {
      return [];
    }
  }, []);

  // Determine legacy base category if still present (transition phase)
  const legacyCategory = (product as any).category || 'accessories';
  const categoryInfo = getCategoryInfo(legacyCategory);

  const getCategoryDisplayName = (): string => {
    let display = 'Produit';
    if (product.customCategoryId) {
      const customCat = customCategories.find((c: any) => c.id === product.customCategoryId);
      if (customCat) display = customCat.name;
    } else if ((product as any).category) {
      display = (product as any).category;
    }
    if (product.subcategory) display += ` > ${product.subcategory}`;
    return display;
  };
  const categoryDisplay = getCategoryDisplayName();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">{product.name}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Image */}
            <div className="space-y-4">
              <div className="relative">
                <img
                  src={getImageUrl(product.imageUrl)}
                  alt={product.name}
                  className="w-full h-80 object-cover rounded-lg"
                  onError={(e) => {
                    e.currentTarget.src = getImageFallback();
                  }}
                />
                
                {/* Status badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {(selectedVariant ? selectedVariant.stock <= (product.lowStockThreshold || 10) : isLowStock) && 
                   !(selectedVariant ? selectedVariant.stock === 0 : isOutOfStock) && (
                    <span className="flex items-center bg-yellow-500 text-white px-3 py-1 rounded text-sm">
                      <AlertTriangle className="w-4 h-4 mr-1" />
                      Stock bas
                    </span>
                  )}
                  {(selectedVariant ? selectedVariant.stock === 0 : isOutOfStock) && (
                    <span className="bg-red-500 text-white px-3 py-1 rounded text-sm font-medium">
                      Rupture de stock
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              {/* Product Variants */}
              {product.hasVariants && product.variants && product.variants.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Variantes disponibles</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {product.variants.map((variant) => (
                      <div
                        key={variant.id}
                        onClick={() => setSelectedVariant(variant)}
                        className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                          selectedVariant?.id === variant.id
                            ? 'border-emerald-500 bg-emerald-50'
                            : 'border-gray-200 hover:border-emerald-300'
                        }`}
                      >
                        {variant.imageUrl && (
                          <div className="mb-3">
                            <img
                              src={getImageUrl(variant.imageUrl)}
                              alt={variant.name}
                              className="w-full h-20 object-cover rounded"
                              onError={(e) => {
                                e.currentTarget.src = getImageFallback();
                              }}
                            />
                          </div>
                        )}
                        <h4 className="font-medium text-gray-900 mb-2">{variant.name}</h4>
                        <div className="space-y-1 text-sm text-gray-600">
                          {variant.sku && <p>SKU: {variant.sku}</p>}
                          <p>Stock: {variant.stock}</p>
                          {variant.price && variant.price !== product.price && (
                            <p className="font-medium text-emerald-600">
                              Prix: {variant.price.toFixed(2)} CAD
                            </p>
                          )}
                          {Object.keys(variant.attributes).length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {Object.entries(variant.attributes).map(([key, value]) => (
                                <span
                                  key={key}
                                  className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700"
                                >
                                  {key}: {value}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        {variant.stock === 0 && (
                          <div className="mt-2 text-xs text-red-600 font-medium">
                            Rupture de stock
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  {selectedVariant && (
                    <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-emerald-900">
                            Variante sélectionnée: {selectedVariant.name}
                          </h4>
                          <p className="text-sm text-emerald-700 mt-1">
                            Stock disponible: {selectedVariant.stock} | 
                            Prix: {(selectedVariant.price || product.price).toFixed(2)} CAD
                          </p>
                        </div>
                        <button
                          onClick={() => setSelectedVariant(null)}
                          className="text-emerald-600 hover:text-emerald-800"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Price and Stock */}
              <div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <span className="text-sm text-gray-600">Prix</span>
                    <div className="text-2xl font-bold text-emerald-600">
                      {canViewPrice ? `${((selectedVariant?.price || product.price) || 0).toFixed(2)} CAD` : 'Sur demande'}
                    </div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Stock disponible</span>
                    <div className="text-2xl font-bold text-gray-900">
                      {selectedVariant ? selectedVariant.stock : product.stock}
                    </div>
                  </div>
                </div>
                
                <div className="text-sm text-gray-600 mb-6">
                  Quantité minimale de commande: <span className="font-medium">{product.minOrder || 1} unité{(product.minOrder || 1) > 1 ? 's' : ''}</span>
                </div>

                {/* Add to Cart */}
                {canViewPrice && !(selectedVariant ? selectedVariant.stock === 0 : isOutOfStock) && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <label className="text-sm font-medium text-gray-700">Quantité:</label>
                      <input
                        type="number"
                        min={product.minOrder || 1}
                        max={selectedVariant ? selectedVariant.stock : product.stock}
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(product.minOrder || 1, parseInt(e.target.value) || (product.minOrder || 1)))}
                        className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-400"
                      />
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <span className="text-lg font-medium">
                        Total: <span className="text-emerald-600">{(((selectedVariant?.price || product.price) || 0) * quantity).toFixed(2)} CAD</span>
                      </span>
                    </div>

                    <button
                      onClick={handleAddToCart}
                      disabled={quantity < (product.minOrder || 1) || quantity > (selectedVariant ? selectedVariant.stock : product.stock)}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
                    >
                      <ShoppingCart className="h-5 w-5" />
                      Ajouter au panier
                    </button>
                  </div>
                )}
                
                {!canViewPrice && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-yellow-800 text-center">
                      Vous devez avoir un compte validé pour voir les prix et commander
                    </p>
                  </div>
                )}
              </div>

              {/* Basic Info */}
              <div className="border-t pt-6">
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`text-lg ${categoryInfo.color}`}>{categoryInfo.icon}</span>
                    <span className="text-sm font-medium text-gray-700">{categoryDisplay}</span>
                  </div>
                  {product.fishSize && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-500 text-white shadow">
                      📏 {product.fishSize}
                    </span>
                  )}
                </div>
                {product.tags && product.tags.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {product.tags.slice(0,6).map(tag => (
                      <span key={tag} className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded">#{tag}</span>
                    ))}
                  </div>
                )}
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">{product.description}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;