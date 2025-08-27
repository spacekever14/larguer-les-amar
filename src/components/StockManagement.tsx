import React, { useState, useEffect } from 'react';
import { Calendar, Package, TrendingUp, TrendingDown, RefreshCw, ArrowLeft, ArrowRight, Filter } from 'lucide-react';
import { StockMovement, Product } from '../types';
import { productsApi } from '../services/api';

interface StockManagementProps {
  products: Product[];
  onProductsChange: () => void;
}

const StockManagement: React.FC<StockManagementProps> = ({ products, onProductsChange }) => {
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [showAddMovement, setShowAddMovement] = useState(false);
  const [filters, setFilters] = useState({
    productId: '',
    type: '',
    dateFrom: '',
    dateTo: ''
  });
  const [newMovement, setNewMovement] = useState({
    productId: 0,
    type: 'in' as 'in' | 'out' | 'adjustment' | 'return',
    quantity: 0,
    reason: '',
    cost: 0
  });

  useEffect(() => {
    loadStockMovements();
  }, [filters]);

  const loadStockMovements = async () => {
    try {
      // Simuler l'API - dans un vrai projet, vous auriez une API pour les mouvements de stock
      const movements: StockMovement[] = [
        {
          id: 1,
          productId: 1,
          type: 'in',
          quantity: 50,
          reason: 'Réapprovisionnement fournisseur',
          date: '2024-01-15',
          userId: 1,
          cost: 250
        },
        {
          id: 2,
          productId: 1,
          type: 'out',
          quantity: -5,
          reason: 'Vente client',
          date: '2024-01-16',
          userId: 1
        },
        {
          id: 3,
          productId: 2,
          type: 'adjustment',
          quantity: -2,
          reason: 'Inventaire - produits endommagés',
          date: '2024-01-14',
          userId: 1
        }
      ];
      setStockMovements(movements);
    } catch (error) {
      console.error('Error loading stock movements:', error);
    }
  };

  const handleAddMovement = async () => {
    try {
      const product = products.find(p => p.id === newMovement.productId);
      if (!product) return;

      // Calculer le nouveau stock
      let newStock = product.stock;
      if (newMovement.type === 'in' || newMovement.type === 'return') {
        newStock += newMovement.quantity;
      } else if (newMovement.type === 'out') {
        newStock -= newMovement.quantity;
      } else if (newMovement.type === 'adjustment') {
        newStock = newMovement.quantity; // Ajustement absolu
      }

      // Mettre à jour le stock du produit
      await productsApi.update(newMovement.productId, { 
        stock: Math.max(0, newStock),
        lastRestockDate: newMovement.type === 'in' ? new Date().toISOString().split('T')[0] : product.lastRestockDate
      });

      // Ajouter le mouvement (dans un vrai projet, vous auriez une API dédiée)
      const movement: StockMovement = {
        id: Date.now(),
        ...newMovement,
        date: new Date().toISOString().split('T')[0],
        userId: 1 // ID de l'utilisateur connecté
      };

      setStockMovements([movement, ...stockMovements]);
      onProductsChange();
      setShowAddMovement(false);
      resetNewMovement();
    } catch (error) {
      console.error('Error adding stock movement:', error);
    }
  };

  const resetNewMovement = () => {
    setNewMovement({
      productId: 0,
      type: 'in',
      quantity: 0,
      reason: '',
      cost: 0
    });
  };

  const getMovementIcon = (type: string) => {
    switch (type) {
      case 'in':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'out':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      case 'adjustment':
        return <RefreshCw className="h-4 w-4 text-blue-500" />;
      case 'return':
        return <ArrowLeft className="h-4 w-4 text-yellow-500" />;
      default:
        return <Package className="h-4 w-4 text-gray-500" />;
    }
  };

  const getMovementLabel = (type: string) => {
    switch (type) {
      case 'in': return 'Entrée';
      case 'out': return 'Sortie';
      case 'adjustment': return 'Ajustement';
      case 'return': return 'Retour';
      default: return type;
    }
  };

  const getMovementColor = (type: string) => {
    switch (type) {
      case 'in': return 'bg-green-100 text-green-800';
      case 'out': return 'bg-red-100 text-red-800';
      case 'adjustment': return 'bg-blue-100 text-blue-800';
      case 'return': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredMovements = stockMovements.filter(movement => {
    if (filters.productId && movement.productId !== parseInt(filters.productId)) return false;
    if (filters.type && movement.type !== filters.type) return false;
    if (filters.dateFrom && movement.date < filters.dateFrom) return false;
    if (filters.dateTo && movement.date > filters.dateTo) return false;
    return true;
  });

  const lowStockProducts = products.filter(product => 
    product.stock <= (product.lowStockThreshold || 10)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestion des Stocks</h2>
          <p className="text-sm text-gray-600">
            Suivez les mouvements de stock et gérez vos inventaires
          </p>
        </div>
        
        <button
          onClick={() => setShowAddMovement(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          <Package className="h-4 w-4 mr-2" />
          Nouveau Mouvement
        </button>
      </div>

      {/* Low Stock Alerts */}
      {lowStockProducts.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="text-lg font-medium text-yellow-800 mb-3">
            ⚠️ Alertes Stock Faible ({lowStockProducts.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStockProducts.map(product => (
              <div key={product.id} className="bg-white rounded-lg p-3 border border-yellow-200">
                <div className="flex items-center space-x-3">
                  <img
                    src={product.imageUrl || '/images/larguer-les-amar-logo.png'}
                    alt={product.name}
                    className="h-10 w-10 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{product.name}</p>
                    <p className="text-xs text-gray-500">
                      Stock: {product.stock} | Seuil: {product.lowStockThreshold || 10}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center mb-4">
          <Filter className="h-5 w-5 text-gray-400 mr-2" />
          <h3 className="text-lg font-medium text-gray-900">Filtres</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Produit
            </label>
            <select
              value={filters.productId}
              onChange={(e) => setFilters({ ...filters, productId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Tous les produits</option>
              {products.map(product => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type de mouvement
            </label>
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Tous les types</option>
              <option value="in">Entrée</option>
              <option value="out">Sortie</option>
              <option value="adjustment">Ajustement</option>
              <option value="return">Retour</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date de début
            </label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date de fin
            </label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Stock Movements Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Historique des Mouvements
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            {filteredMovements.length} mouvement(s) affiché(s)
          </p>
        </div>
        
        <ul className="divide-y divide-gray-200">
          {filteredMovements.map((movement) => {
            const product = products.find(p => p.id === movement.productId);
            return (
              <li key={movement.id} className="px-4 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      {getMovementIcon(movement.type)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {product?.name || `Produit #${movement.productId}`}
                        </p>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getMovementColor(movement.type)}`}>
                          {getMovementLabel(movement.type)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">{movement.reason}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="text-right">
                      <p className={`font-medium ${
                        movement.type === 'in' || movement.type === 'return' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {movement.type === 'in' || movement.type === 'return' ? '+' : ''}
                        {movement.quantity}
                      </p>
                      {movement.cost && (
                        <p className="text-xs text-gray-400">
                          {movement.cost.toFixed(2)} CAD
                        </p>
                      )}
                    </div>
                    
                    <div className="text-right">
                      <p className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(movement.date).toLocaleDateString('fr-CA')}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {filteredMovements.length === 0 && (
          <div className="text-center py-12">
            <Package className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun mouvement</h3>
            <p className="mt-1 text-sm text-gray-500">
              Aucun mouvement de stock trouvé avec les filtres actuels.
            </p>
          </div>
        )}
      </div>

      {/* Add Movement Modal */}
      {showAddMovement && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Nouveau Mouvement de Stock</h3>
                <button
                  onClick={() => setShowAddMovement(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <ArrowRight className="h-6 w-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Produit *
                  </label>
                  <select
                    value={newMovement.productId}
                    onChange={(e) => setNewMovement({ ...newMovement, productId: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value={0}>Sélectionner un produit</option>
                    {products.map(product => (
                      <option key={product.id} value={product.id}>
                        {product.name} (Stock: {product.stock})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type de mouvement *
                  </label>
                  <select
                    value={newMovement.type}
                    onChange={(e) => setNewMovement({ ...newMovement, type: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="in">Entrée (Réapprovisionnement)</option>
                    <option value="out">Sortie (Vente/Consommation)</option>
                    <option value="adjustment">Ajustement (Inventaire)</option>
                    <option value="return">Retour (Client/Fournisseur)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantité *
                  </label>
                  <input
                    type="number"
                    value={newMovement.quantity}
                    onChange={(e) => setNewMovement({ ...newMovement, quantity: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    required
                    min="0"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {newMovement.type === 'adjustment' ? 'Nouveau stock total' : 'Quantité à ajouter/retirer'}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Raison *
                  </label>
                  <input
                    type="text"
                    value={newMovement.reason}
                    onChange={(e) => setNewMovement({ ...newMovement, reason: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ex: Réapprovisionnement fournisseur, Vente client, Inventaire..."
                    required
                  />
                </div>

                {(newMovement.type === 'in' || newMovement.type === 'return') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Coût unitaire (CAD)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={newMovement.cost}
                      onChange={(e) => setNewMovement({ ...newMovement, cost: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      min="0"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowAddMovement(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  onClick={handleAddMovement}
                  disabled={!newMovement.productId || !newMovement.reason}
                  className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400"
                >
                  Enregistrer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockManagement;
