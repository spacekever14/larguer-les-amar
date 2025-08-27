import React, { useState } from 'react';
import { ShoppingCart, Plus, Minus, Trash2, ArrowRight, TrendingDown } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { calculateTierPrice, calculateTotalPrice, calculateSavings } from '../utils/pricing';

interface CartPageProps {
  onNavigate: (page: string) => void;
}

const CartPage: React.FC<CartPageProps> = ({ onNavigate }) => {
  const { items, updateQuantity, removeFromCart, getTotalPrice, clearCart, checkout } = useCart();
  const { isValidatedCustomer } = useAuth();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const handleCheckout = async () => {
    setIsCheckingOut(true);
    try {
      const success = await checkout();
      if (success) {
        alert('Commande passée avec succès !');
        onNavigate('orders'); // Rediriger vers la page des commandes
      } else {
        alert('Erreur lors de la commande. Veuillez réessayer.');
      }
    } catch (error) {
      alert('Erreur lors de la commande. Veuillez réessayer.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (!isValidatedCustomer) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow p-8 text-center max-w-md">
          <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Accès restreint</h2>
          <p className="text-gray-600 mb-4">
            Vous devez avoir un compte validé pour accéder au panier
          </p>
          <button
            onClick={() => onNavigate('home')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Mon Panier</h1>
          
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <ShoppingCart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Votre panier est vide</h2>
            <p className="text-gray-600 mb-6">
              Découvrez notre catalogue et ajoutez des produits à votre panier
            </p>
            <button
              onClick={() => onNavigate('catalog')}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-semibold"
            >
              Voir le catalogue
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalPrice = getTotalPrice();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Mon Panier</h1>
          <button
            onClick={clearCart}
            className="text-red-600 hover:text-red-700 text-sm font-medium flex items-center gap-1"
          >
            <Trash2 className="h-4 w-4" />
            Vider le panier
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div key={item.product.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex items-start gap-4">
                  <img
                    src={item.product.imageUrl || '/images/larguer-les-amar-logo.png'}
                    alt={item.product.name}
                    className="w-20 h-20 object-cover rounded-lg"
                    onError={(e) => {
                      e.currentTarget.src = '/images/larguer-les-amar-logo.png';
                    }}
                  />
                  
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-gray-900 mb-1">
                      {item.product.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">
                      {/* Display legacy category or custom category hierarchy if available */}
                      {(() => {
                        const product: any = item.product as any;
                        if (product.customCategoryId) return product.customCategoryId; // could map to name if categories loaded
                        return product.category || 'Produit';
                      })()}
                    </p>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-emerald-600">
                            {calculateTierPrice(item.product, item.quantity).toFixed(2)} CAD / unité
                          </span>
                          {/* Économie si applicable */}
                          {(() => {
                            const savings = calculateSavings(item.product, item.quantity);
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
                          const tierPrice = calculateTierPrice(item.product, item.quantity);
                          const basePrice = item.product.price || 0;
                          if (tierPrice < basePrice) {
                            return (
                              <div className="text-sm text-gray-500 line-through">
                                Prix de base: {basePrice.toFixed(2)} CAD / unité
                              </div>
                            );
                          }
                          return null;
                        })()}
                      </div>
                      <div className="text-sm text-gray-500">
                        MOQ: {item.product.minOrder || 1} | Stock: {item.product.stock}
                      </div>
                    </div>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      disabled={item.quantity <= (item.product.minOrder || 1)}
                      className="p-1 rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    
                    <span className="min-w-[3rem] text-center font-medium">
                      {item.quantity}
                    </span>
                    
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stock}
                      className="p-1 rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Item Total */}
                <div className="mt-4 pt-4 border-t flex justify-between items-center">
                  <span className="text-sm text-gray-600">
                    Sous-total ({item.quantity} unité{item.quantity > 1 ? 's' : ''})
                  </span>
                    <span className="text-lg font-bold text-gray-900">
                      {calculateTotalPrice(item.product, item.quantity).toFixed(2)} CAD
                    </span>
                </div>

                {/* MOQ Warning */}
                {item.quantity < (item.product.minOrder || 1) && (
                  <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
                    ⚠️ Quantité minimale requise: {item.product.minOrder || 1} unité{(item.product.minOrder || 1) > 1 ? 's' : ''}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-4">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Récapitulatif</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Nombre d'articles:</span>
                  <span className="font-medium">{totalItems}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Sous-total:</span>
                  <span className="font-medium">{totalPrice.toFixed(2)} CAD</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Livraison:</span>
                  <span className="font-medium text-green-600">À calculer</span>
                </div>
                <hr />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total TTC:</span>
                  <span className="text-emerald-600">{totalPrice.toFixed(2)} CAD</span>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleCheckout}
                  disabled={isCheckingOut}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white py-3 px-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  {isCheckingOut ? 'Commande en cours...' : 'Commander'}
                  {!isCheckingOut && <ArrowRight className="h-4 w-4" />}
                </button>
                
                <button
                  onClick={() => onNavigate('catalog')}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-900 py-3 px-4 rounded-lg font-semibold transition-colors"
                >
                  Continuer les achats
                </button>
              </div>

              {/* Additional Info */}
              <div className="mt-6 p-4 bg-emerald-50 rounded-lg">
                <h3 className="font-medium text-emerald-900 mb-2">Avantages B2B</h3>
                <ul className="text-sm text-emerald-800 space-y-1">
                  <li>• Tarifs grossiste</li>
                  <li>• Livraison gratuite dès 500 CAD</li>
                  <li>• Paiement à 30 jours</li>
                  <li>• Support dédié</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;