import React, { useState } from 'react';
import { X, ShoppingCart, AlertTriangle, Info } from 'lucide-react';
import { Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

interface ProductModalProps {
  product: Product;
  onClose: () => void;
}

const ProductModal: React.FC<ProductModalProps> = ({ product, onClose }) => {
  const { isValidatedCustomer, user } = useAuth();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(product.moq);

  const canViewPrice = isValidatedCustomer || user?.role === 'admin';
  const isLowStock = product.stock <= product.lowStockThreshold;
  const isOutOfStock = product.stock === 0;

  const handleAddToCart = () => {
    if (quantity >= product.moq && quantity <= product.stock) {
      addToCart(product, quantity);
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

  const categoryInfo = getCategoryInfo(product.category);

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
                  src={product.image}
                  alt={product.name}
                  className="w-full h-80 object-cover rounded-lg"
                />
                
                {/* Status badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {product.isArchived && (
                    <span className="bg-gray-800 text-white px-3 py-1 rounded text-sm font-medium">
                      Archivé
                    </span>
                  )}
                  {isLowStock && !isOutOfStock && (
                    <span className="flex items-center bg-yellow-500 text-white px-3 py-1 rounded text-sm">
                      <AlertTriangle className="w-4 h-4 mr-1" />
                      Stock bas
                    </span>
                  )}
                  {isOutOfStock && (
                    <span className="bg-red-500 text-white px-3 py-1 rounded text-sm font-medium">
                      Rupture de stock
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              {/* Basic Info */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-lg ${categoryInfo.color}`}>{categoryInfo.icon}</span>
                  <span className="text-sm text-gray-500">{categoryInfo.name} • {product.subcategory}</span>
                </div>
                
                {product.scientificName && (
                  <p className="text-lg text-gray-600 italic mb-2">{product.scientificName}</p>
                )}
                
                <p className="text-gray-700 leading-relaxed">{product.description}</p>
              </div>

              {/* Specifications */}
              {Object.keys(product.specifications).length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    <Info className="h-5 w-5 text-emerald-600" />
                    Spécifications
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {product.specifications.size && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Taille:</span>
                        <span className="font-medium">{product.specifications.size}</span>
                      </div>
                    )}
                    {product.specifications.waterType && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Type d'eau:</span>
                        <span className="font-medium">
                          {product.specifications.waterType === 'freshwater' ? 'Eau douce' : 'Eau salée'}
                        </span>
                      </div>
                    )}
                    {product.specifications.difficulty && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Difficulté:</span>
                        <span className={`font-medium ${
                          product.specifications.difficulty === 'easy' ? 'text-green-600' :
                          product.specifications.difficulty === 'medium' ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {product.specifications.difficulty === 'easy' ? 'Facile' :
                           product.specifications.difficulty === 'medium' ? 'Moyen' : 'Difficile'}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {product.specifications.compatibility && (
                    <div className="mt-3">
                      <span className="text-gray-600">Compatibilité:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {product.specifications.compatibility.map((comp, index) => (
                          <span key={index} className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded text-sm">
                            {comp}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Price and Stock */}
              <div className="border-t pt-6">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <span className="text-sm text-gray-600">Prix grossiste</span>
                    <div className="text-2xl font-bold text-emerald-600">
                      {canViewPrice ? `${(product.wholesalePrice || product.price || 0).toFixed(2)} CAD` : 'Sur demande'}
                    </div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Stock disponible</span>
                    <div className="text-2xl font-bold text-gray-900">{product.stock}</div>
                  </div>
                </div>
                
                <div className="text-sm text-gray-600 mb-6">
                  Quantité minimale de commande: <span className="font-medium">{product.moq} unité{product.moq > 1 ? 's' : ''}</span>
                </div>

                {/* Add to Cart */}
                {canViewPrice && !isOutOfStock && !product.isArchived && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <label className="text-sm font-medium text-gray-700">Quantité:</label>
                      <input
                        type="number"
                        min={product.moq}
                        max={product.stock}
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(product.moq, parseInt(e.target.value) || product.moq))}
                        className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-400"
                      />
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <span className="text-lg font-medium">
                        Total: <span className="text-emerald-600">{((product.wholesalePrice || product.price || 0) * quantity).toFixed(2)} CAD</span>
                      </span>
                    </div>

                    <button
                      onClick={handleAddToCart}
                      disabled={quantity < product.moq || quantity > product.stock}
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;