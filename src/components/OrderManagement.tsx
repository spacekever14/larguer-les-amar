import React, { useState, useEffect } from 'react';
import { 
  Search, Filter, Eye, Package, X,
  Calendar, DollarSign, User, Phone, MapPin, Clock
} from 'lucide-react';
import { Order, OrderStatus, Product, User as CustomerUser } from '../types';

interface OrderManagementProps {
  orders: Order[];
  products: Product[];
  customers: CustomerUser[];
  onOrdersChange?: () => void; // Optionnel car pas utilisé actuellement
}

const OrderManagement: React.FC<OrderManagementProps> = ({ 
  orders = [], // Valeur par défaut
  products = [], 
  customers = []
  // onOrdersChange supprimé car non utilisé
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  
  // État local pour gérer les commandes et permettre les mises à jour
  const [localOrders, setLocalOrders] = useState<Order[]>([]);

  // Vérification des données d'entrée
  const safeOrders = Array.isArray(orders) ? orders : [];
  const safeProducts = Array.isArray(products) ? products : [];
  const safeCustomers = Array.isArray(customers) ? customers : [];

  // Synchroniser les commandes locales avec les props
  useEffect(() => {
    setLocalOrders(safeOrders);
  }, [orders]);

  const statusColors: Record<OrderStatus, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    processing: 'bg-blue-100 text-blue-800',
    shipped: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  };

  const statusLabels: Record<OrderStatus, string> = {
    pending: 'En attente',
    confirmed: 'Confirmée',
    processing: 'En traitement',
    shipped: 'Expédiée',
    delivered: 'Livrée',
    cancelled: 'Annulée'
  };

  const filteredOrders = localOrders.filter(order => {
    const matchesSearch = 
      order.id.toString().includes(searchTerm) ||
      (order.customerEmail && order.customerEmail.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (order.shippingAddress?.name && order.shippingAddress.name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (orderId: number, newStatus: OrderStatus) => {
    try {
      // Mettre à jour l'état local immédiatement
      setLocalOrders(prevOrders => 
        prevOrders.map(order => 
          order.id === orderId 
            ? { ...order, status: newStatus }
            : order
        )
      );

      // Mettre à jour la commande sélectionnée si elle est affichée
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null);
      }
      
      // Simuler une mise à jour du statut
      console.log(`Mise à jour commande ${orderId} vers statut ${newStatus}`);
      
      // Dans un vrai scénario, on ferait un appel API
      // await adminApi.updateOrderStatus(orderId, newStatus);
      
      // Afficher une notification de succès (optionnel)
      console.log(`Commande #${orderId} mise à jour avec succès vers: ${statusLabels[newStatus]}`);
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut de la commande:', error);
      // En cas d'erreur, restaurer l'état précédent
      setLocalOrders(safeOrders);
    }
  };

  const getCustomerInfo = (email: string) => {
    return safeCustomers.find(customer => customer.email === email);
  };

  const getProductInfo = (productId: number) => {
    return safeProducts.find(product => product.id === productId);
  };

  const getOrderTotal = (order: Order) => {
    if (order.items && order.items.length > 0) {
      return order.items.reduce((total, item) => {
        // Vérifier que item.product existe et a un prix
        if (item.product && typeof item.product.price === 'number') {
          return total + (item.product.price * item.quantity);
        }
        return total;
      }, 0);
    }
    return order.total || 0;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusStats = () => {
    return {
      total: localOrders.length,
      pending: localOrders.filter(o => o.status === 'pending').length,
      confirmed: localOrders.filter(o => o.status === 'confirmed').length,
      processing: localOrders.filter(o => o.status === 'processing').length,
      shipped: localOrders.filter(o => o.status === 'shipped').length,
      delivered: localOrders.filter(o => o.status === 'delivered').length,
      cancelled: localOrders.filter(o => o.status === 'cancelled').length,
    };
  };

  const stats = getStatusStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestion des Commandes</h2>
          <p className="text-sm text-gray-600">
            Gérez et suivez toutes les commandes clients
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4">
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
          <div className="text-sm text-gray-500">Total</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
          <div className="text-sm text-gray-500">En attente</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-blue-600">{stats.confirmed}</div>
          <div className="text-sm text-gray-500">Confirmées</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-blue-600">{stats.processing}</div>
          <div className="text-sm text-gray-500">En traitement</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-purple-600">{stats.shipped}</div>
          <div className="text-sm text-gray-500">Expédiées</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-green-600">{stats.delivered}</div>
          <div className="text-sm text-gray-500">Livrées</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="text-2xl font-bold text-red-600">{stats.cancelled}</div>
          <div className="text-sm text-gray-500">Annulées</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par numéro, email ou nom..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'all')}
            className="pl-10 pr-8 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="confirmed">Confirmées</option>
            <option value="processing">En traitement</option>
            <option value="shipped">Expédiées</option>
            <option value="delivered">Livrées</option>
            <option value="cancelled">Annulées</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Commande
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Client
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Montant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredOrders.map((order) => {
                const total = getOrderTotal(order);
                
                return (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Package className="h-5 w-5 text-gray-400 mr-2" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            #{order.id}
                          </div>
                          <div className="text-sm text-gray-500">
                            {order.items?.length || 0} article(s)
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <User className="h-5 w-5 text-gray-400 mr-2" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {order.shippingAddress?.name || 'N/A'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {order.customerEmail || 'N/A'}
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900">
                        <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                        {formatDate(order.createdAt)}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm font-medium text-gray-900">
                        <DollarSign className="h-4 w-4 text-gray-400 mr-1" />
                        {total.toFixed(2)} CAD
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                        className={`text-xs font-semibold px-2 py-1 rounded-full border-0 ${statusColors[order.status]}`}
                      >
                        <option value="pending">En attente</option>
                        <option value="confirmed">Confirmée</option>
                        <option value="processing">En traitement</option>
                        <option value="shipped">Expédiée</option>
                        <option value="delivered">Livrée</option>
                        <option value="cancelled">Annulée</option>
                      </select>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setSelectedOrder(order);
                            setShowOrderDetails(true);
                          }}
                          className="text-blue-600 hover:text-blue-900"
                          title="Voir les détails"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {filteredOrders.length === 0 && (
          <div className="text-center py-12">
            <Package className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune commande trouvée</h3>
            <p className="mt-1 text-sm text-gray-500">
              Aucune commande ne correspond à vos critères de recherche.
            </p>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {showOrderDetails && selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          customer={getCustomerInfo(selectedOrder.customerEmail || '')}
          getProductInfo={getProductInfo}
          onClose={() => {
            setShowOrderDetails(false);
            setSelectedOrder(null);
          }}
          onStatusChange={handleStatusChange}
          statusColors={statusColors}
          statusLabels={statusLabels}
        />
      )}
    </div>
  );
};

// Order Details Modal Component
interface OrderDetailsModalProps {
  order: Order;
  customer?: CustomerUser;
  getProductInfo: (productId: number) => Product | undefined;
  onClose: () => void;
  onStatusChange: (orderId: number, status: OrderStatus) => void;
  statusColors: Record<OrderStatus, string>;
  statusLabels: Record<OrderStatus, string>;
}

const OrderDetailsModal: React.FC<OrderDetailsModalProps> = ({
  order,
  onClose,
  onStatusChange,
  statusColors,
  statusLabels
}) => {
  const total = order.items ? 
    order.items.reduce((sum, item) => {
      if (item.product && typeof item.product.price === 'number') {
        return sum + (item.product.price * item.quantity);
      }
      return sum;
    }, 0) : 
    order.total;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-gray-900">
              Détails de la commande #{order.id}
            </h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Order Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Order Status */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-900">Statut de la commande</h4>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusColors[order.status]}`}>
                    {statusLabels[order.status]}
                  </span>
                </div>
                
                <div className="flex space-x-2 flex-wrap">
                  {(['pending', 'confirmed', 'processing', 'shipped', 'delivered'] as OrderStatus[]).map((status) => (
                    <button
                      key={status}
                      onClick={() => onStatusChange(order.id, status)}
                      className={`px-3 py-1 text-xs rounded-md border mb-2 ${
                        order.status === status
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {statusLabels[status]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Articles commandés</h4>
                <div className="bg-white border rounded-lg overflow-hidden">
                  {order.items && order.items.length > 0 ? (
                    <table className="min-w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Produit</th>
                          <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Quantité</th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Prix unitaire</th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {order.items.map((item, index) => {
                          // Vérifier que item.product existe
                          if (!item.product) return null;
                          
                          return (
                            <tr key={index}>
                              <td className="px-4 py-3">
                                <div className="flex items-center">
                                  <img
                                    src={item.product.imageUrl || '/images/larguer-les-amar-logo.png'}
                                    alt={item.product.name}
                                    className="h-10 w-10 rounded-lg object-cover mr-3"
                                  />
                                  <div>
                                    <div className="text-sm font-medium text-gray-900">{item.product.name}</div>
                                    <div className="text-sm text-gray-500">SKU: {item.product.sku || 'N/A'}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-center text-sm text-gray-900">
                                {item.quantity}
                              </td>
                              <td className="px-4 py-3 text-right text-sm text-gray-900">
                                {item.product.price ? item.product.price.toFixed(2) : '0.00'} CAD
                              </td>
                              <td className="px-4 py-3 text-right text-sm font-medium text-gray-900">
                                {item.product.price ? (item.product.price * item.quantity).toFixed(2) : '0.00'} CAD
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot className="bg-gray-50">
                        <tr>
                          <td colSpan={3} className="px-4 py-3 text-right text-sm font-medium text-gray-900">
                            Total:
                          </td>
                          <td className="px-4 py-3 text-right text-sm font-bold text-gray-900">
                            {total.toFixed(2)} CAD
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  ) : (
                    <div className="p-8 text-center text-gray-500">
                      <p>Aucun article dans cette commande</p>
                      <p className="text-sm mt-1">Total: {order.total.toFixed(2)} CAD</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Customer & Shipping Info */}
            <div className="space-y-6">
              {/* Customer Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-3">Informations client</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center">
                    <User className="h-4 w-4 text-gray-400 mr-2" />
                    <span>{order.shippingAddress?.name || 'N/A'}</span>
                  </div>
                  <div className="flex items-center">
                    <Phone className="h-4 w-4 text-gray-400 mr-2" />
                    <span>{order.shippingAddress?.phone || 'N/A'}</span>
                  </div>
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                    <span>{order.customerEmail || 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              {order.shippingAddress && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-3">Adresse de livraison</h4>
                  <div className="text-sm text-gray-700">
                    <p>{order.shippingAddress.name}</p>
                    <p>{order.shippingAddress.address}</p>
                    <p>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
                    <p>{order.shippingAddress.country}</p>
                  </div>
                </div>
              )}

              {/* Order Timeline */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-3">Chronologie</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 text-gray-400 mr-2" />
                    <span>Créée le {new Date(order.createdAt).toLocaleDateString('fr-CA')}</span>
                  </div>
                  {order.updatedAt && (
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 text-gray-400 mr-2" />
                      <span>Mise à jour le {new Date(order.updatedAt).toLocaleDateString('fr-CA')}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-6 border-t mt-6">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderManagement;
