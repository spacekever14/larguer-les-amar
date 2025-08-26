import React from 'react';
import { ShoppingCart, AlertTriangle, Check } from 'lucide-react';
import { Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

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

  const getCategoryColor = (category: string) => {
    const colors = {
      fish: 'bg-primary-100 text-primary-800',
      plants: 'bg-green-100 text-green-800',
      accessories: 'bg-blue-100 text-blue-800',
      food: 'bg-orange-100 text-orange-800',
      maintenance: 'bg-gray-100 text-gray-800',
      decoration: 'bg-pink-100 text-pink-800'
    };
    return colors[category as keyof typeof colors] || colors.accessories;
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
          src={product.imageUrl || '/images/placeholder.jpg'}
          alt={product.name}
          className={`w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300 ${
            isOutOfStock ? 'grayscale-[0.5]' : ''
          }`}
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

        {/* Category badge */}
        <span className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-medium ${getCategoryColor(product.category)}`}>
          {product.category}
        </span>
      </div>

      <div className="p-4">
        <h3 className={`font-semibold text-lg mb-1 ${
          isOutOfStock ? 'text-gray-500' : 'text-gray-900'
        }`}>
          {product.name}
          {isOutOfStock && <span className="text-red-500 ml-2 text-sm">(Indisponible)</span>}
        </h3>
        
        <p className={`text-sm mb-3 line-clamp-2 ${
          isOutOfStock ? 'text-gray-400' : 'text-gray-600'
        }`}>
          {product.description}
        </p>

        <div className="flex items-center justify-between mb-3">
          <div>
            {canViewPrice ? (
              <span className="text-xl font-bold text-primary-600">
                {(product.price || 0).toFixed(2)} CAD
              </span>
            ) : (
              <span className="text-lg text-gray-400">Prix sur demande</span>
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