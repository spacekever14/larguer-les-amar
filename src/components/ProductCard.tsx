import React from 'react';
import { ShoppingCart, AlertTriangle, Check, TrendingDown } from 'lucide-react';
import { Product, CustomCategory } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { calculateTierPrice, calculateSavings, getNextTier } from '../utils/pricing';
import { getImageUrl, getImageFallback } from '../utils/imageUtils';

interface ProductCardProps {
  product: Product;
  onViewDetails: (product: Product) => void;
  onAddToCart?: (productName: string, quantity: number) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onViewDetails, onAddToCart }) => {
  const { isValidatedCustomer, user } = useAuth();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = React.useState(product.minOrder || 1);
  const [isAdded, setIsAdded] = React.useState(false);

  const canViewPrice = isValidatedCustomer || user?.role === 'admin';
  const isLowStock = product.stock <= (product.lowStockThreshold || 10);
  const isOutOfStock = product.stock === 0;

  // Récupérer les catégories personnalisées depuis localStorage
  const customCategories: CustomCategory[] = React.useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('customCategories') || '[]');
    } catch {
      return [];
    }
  }, []);

  // Fonction pour obtenir le nom d'affichage de la catégorie
  const getCategoryDisplayName = (product: Product): string => {
    let display = 'Produit';
    
    // Priorité aux catégories personnalisées
    if (product.customCategoryId) {
      const customCategory = customCategories.find(cat => cat.id === product.customCategoryId);
      if (customCategory) {
        display = customCategory.name;
      }
    }
    // Fallback pour les anciennes catégories (compatibilité)
    else if ((product as any).category) {
      display = (product as any).category;
    }
    
    // Ajouter la sous-catégorie si elle existe
    if (product.subcategory) {
      display += ` > ${product.subcategory}`;
    }
    
    return display;
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    const minOrder = product.minOrder || 1;
    if (quantity >= minOrder && quantity <= product.stock) {
      addToCart(product, quantity);
      setIsAdded(true);
      // Appeler le callback si fourni
      if (onAddToCart) {
        onAddToCart(product.name, quantity);
      }
      // Réinitialiser l'état après 2 secondes
      setTimeout(() => setIsAdded(false), 2000);
    }
  };

  return (
    <div 
      className={`bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer group ${
        isOutOfStock ? 'opacity-75 ring-2 ring-red-200' : ''
      }`}
      onClick={() => onViewDetails(product)}
    >
      <div className="relative">
        <img
          src={getImageUrl(product.imageUrl)}
          alt={product.name}
          className={`w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300 ${
            isOutOfStock ? 'grayscale-[0.5]' : ''
          }`}
          onError={(e) => {
            e.currentTarget.src = getImageFallback();
          }}
        />
        
        {/* Status badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {isLowStock && !isOutOfStock && (
            <span className="flex items-center bg-yellow-500 text-white px-2 py-1 rounded text-xs">
              <AlertTriangle className="w-3 h-3 mr-1" />
              Stock bas
            </span>
          )}
          {isOutOfStock && (
            <span className="flex items-center bg-red-500 text-white px-2 py-1 rounded text-xs font-medium">
              ❌ RUPTURE DE STOCK
            </span>
          )}
        </div>

        {/* Category badge - improved visibility and hierarchy display */}
        <div className="absolute top-2 right-2 max-w-[65%] z-10">
          <span className="inline-block px-2 py-1 rounded-md text-xs font-medium bg-gradient-to-r from-gray-800 to-gray-700 text-white shadow-lg border border-gray-600 leading-tight">
            <div className="truncate">
              {getCategoryDisplayName(product)}
            </div>
          </span>
        </div>
      </div>

      <div className="p-4">
        <h3 className={`font-semibold text-lg mb-1 ${
          isOutOfStock ? 'text-gray-500' : 'text-gray-900'
        }`}>
          {product.name}
          {isOutOfStock && <span className="text-red-500 ml-2 text-sm">(Indisponible)</span>}
        </h3>

  {/* Removed top fish size pill (kept detailed size info lower) */}
        
        <p className={`text-sm mb-2 line-clamp-2 ${
          isOutOfStock ? 'text-gray-400' : 'text-gray-600'
        }`}>
          {product.description}
        </p>

        {/* Product info section */}
        <div className="mb-3 space-y-1">
          {/* Category hierarchy - responsive layout */}
          <div className="text-xs text-gray-500">
            <span className="font-medium">Catégorie:</span> 
            <span className="ml-1 break-words">{getCategoryDisplayName(product)}</span>
          </div>
          
          {/* Fish size - only if exists */}
          {product.fishSize && (
            <div className="text-xs text-gray-500">
              <span className="font-medium">Taille:</span> 
              <span className="ml-1 font-semibold text-blue-600">{product.fishSize}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mb-3">
          <div className="flex-1">
            {canViewPrice ? (
              <div>
                {/* Prix avec paliers */}
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-primary-600">
                    {calculateTierPrice(product, quantity).toFixed(2)} CAD
                  </span>
                  {/* Afficher l'économie si applicable */}
                  {(() => {
                    const savings = calculateSavings(product, quantity);
                    if (savings.amount > 0) {
                      return (
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full flex items-center gap-1">
                          <TrendingDown className="w-3 h-3" />
                          -{savings.percentage.toFixed(0)}%
                        </span>
                      );
                    }
                    return null;
                  })()}
                </div>
                
                {/* Prix de base barré si différent */}
                {(() => {
                  const tierPrice = calculateTierPrice(product, quantity);
                  const basePrice = product.price || 0;
                  if (tierPrice < basePrice) {
                    return (
                      <div className="text-sm text-gray-500 line-through">
                        Prix de base: {basePrice.toFixed(2)} CAD
                      </div>
                    );
                  }
                  return null;
                })()}
                
                {/* Indication du prochain palier */}
                {(() => {
                  const nextTier = getNextTier(product, quantity);
                  if (nextTier) {
                    const qtyNeeded = nextTier.minQuantity - quantity;
                    return (
                      <div className="text-xs text-blue-600 mt-1">
                        +{qtyNeeded} pour {nextTier.unitPrice.toFixed(2)} CAD/unité
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>
            ) : (
              <div>
                <span className="text-lg text-gray-400">Prix sur demande</span>
              </div>
            )}
          </div>
          <div className="text-right">
            <span className="text-sm text-gray-500">Stock: {product.stock}</span>
            <div className="text-xs text-gray-400">MOQ: {product.minOrder || 1}</div>
          </div>
        </div>

        {canViewPrice && !isOutOfStock && (
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={product.minOrder || 1}
              max={product.stock}
              value={quantity}
              onChange={(e) => {
                const minOrder = product.minOrder || 1;
                setQuantity(Math.max(minOrder, parseInt(e.target.value) || minOrder));
              }}
              className="w-20 px-2 py-1 border rounded text-sm"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={handleAddToCart}
              disabled={quantity < (product.minOrder || 1) || quantity > product.stock}
              className={`flex-1 px-4 py-2 rounded flex items-center justify-center transition-all duration-300 ${
                isAdded 
                  ? 'bg-green-600 text-white' 
                  : 'bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white'
              }`}
            >
              {isAdded ? (
                <>
                  <Check className="w-4 h-4 mr-1" />
                  Ajouté !
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4 mr-1" />
                  Ajouter
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;