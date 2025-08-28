import React, { useState } from 'react';
import { X, Package, Calendar, CreditCard, Eye, Filter, FileText } from 'lucide-react';
import { Order, OrderItem, CartItem, Invoice } from '../types';
import InvoiceTemplate from './InvoiceTemplate';

interface OrderHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: Order[];
}

const OrderHistoryModal: React.FC<OrderHistoryModalProps> = ({ isOpen, onClose, orders }) => {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [orderInvoice, setOrderInvoice] = useState<Invoice | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);

  if (!isOpen) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'shipped':
        return 'bg-purple-100 text-purple-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'processing':
        return 'En cours';
      case 'shipped':
        return 'Expédiée';
      case 'delivered':
        return 'Livrée';
      case 'cancelled':
        return 'Annulée';
      default:
        return status;
    }
  };

  const filteredOrders = orders.filter(order => {
    const statusMatch = statusFilter === 'all' || order.status === statusFilter;
    
    const orderDate = new Date(order.createdAt);
    const now = new Date();
    let dateMatch = true;
    
    if (dateFilter === '30days') {
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      dateMatch = orderDate >= thirtyDaysAgo;
    } else if (dateFilter === '90days') {
      const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      dateMatch = orderDate >= ninetyDaysAgo;
    } else if (dateFilter === 'year') {
      const oneYearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      dateMatch = orderDate >= oneYearAgo;
    }
    
    return statusMatch && dateMatch;
  });

  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order);
  };

  const handleViewInvoice = async (orderId: number) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Vous devez être connecté pour voir les factures');
        return;
      }

      const response = await fetch(`http://localhost:3001/api/orders/${orderId}/invoice`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const invoice = await response.json();
        setOrderInvoice(invoice);
        setShowInvoice(true);
      } else if (response.status === 401) {
        alert('Session expirée. Veuillez vous reconnecter.');
      } else if (response.status === 404) {
        alert('Aucune facture trouvée pour cette commande');
      } else {
        alert('Erreur lors de la récupération de la facture');
      }
    } catch (error) {
      console.error('Erreur lors de la récupération de la facture:', error);
      alert('Erreur lors de la récupération de la facture');
    }
  };

  const handlePrintInvoice = (downloadMode = false) => {
    if (!orderInvoice) return;

    const printContent = document.getElementById('invoice-print-content');
    if (!printContent) {
      alert('Erreur: Impossible de trouver le contenu de la facture');
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Facture ${orderInvoice.invoiceNumber}</title>
          <style>
            body { margin: 0; padding: 0; font-family: Arial, sans-serif; }
            @media print {
              body { margin: 0; padding: 0; }
              @page { margin: 0; size: A4; }
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    
    if (downloadMode) {
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    } else {
      printWindow.print();
    }
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center">
                <Package className="h-6 w-6 text-blue-600 mr-2" />
                <h2 className="text-xl font-semibold text-gray-900">Historique des Commandes</h2>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Filters */}
            <div className="p-6 border-b border-gray-200 bg-gray-50">
              <div className="flex flex-wrap gap-4 items-center">
                <div className="flex items-center">
                  <Filter className="h-4 w-4 text-gray-500 mr-2" />
                  <span className="text-sm font-medium text-gray-700">Filtres:</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <label className="text-sm text-gray-600">Statut:</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">Tous</option>
                    <option value="pending">En attente</option>
                    <option value="processing">En cours</option>
                    <option value="shipped">Expédiée</option>
                    <option value="delivered">Livrée</option>
                    <option value="cancelled">Annulée</option>
                  </select>
                </div>

                <div className="flex items-center space-x-2">
                  <label className="text-sm text-gray-600">Période:</label>
                  <select
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">Toutes</option>
                    <option value="30days">30 derniers jours</option>
                    <option value="90days">3 derniers mois</option>
                    <option value="year">Dernière année</option>
                  </select>
                </div>

                <div className="text-sm text-gray-500">
                  {filteredOrders.length} commande(s) trouvée(s)
                </div>
              </div>
            </div>

            {/* Orders List */}
            <div className="overflow-y-auto max-h-96">
              {filteredOrders.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Aucune commande trouvée avec ces filtres.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {filteredOrders.map((order) => (
                    <div key={order.id} className="p-6 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="text-lg font-medium text-gray-900">
                              Commande #{order.id}
                            </h3>
                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                              {getStatusText(order.status)}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                            <div className="flex items-center">
                              <Calendar className="h-4 w-4 mr-2" />
                              {new Date(order.createdAt).toLocaleDateString('fr-CA', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </div>
                            
                            <div className="flex items-center">
                              <CreditCard className="h-4 w-4 mr-2" />
                              {order.total.toFixed(2)} CAD
                            </div>
                            
                            <div className="flex items-center">
                              <Package className="h-4 w-4 mr-2" />
                              {(order.items?.length || order.orderItems?.length || 0)} article(s)
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 ml-4">
                          <button
                            onClick={() => handleViewDetails(order)}
                            className="inline-flex items-center px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Détails
                          </button>
                          <button
                            onClick={() => handleViewInvoice(order.id)}
                            className="inline-flex items-center px-3 py-1 border border-indigo-300 rounded-md text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          >
                            <FileText className="h-4 w-4 mr-1" />
                            Facture
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-600">
                  Total: {filteredOrders.length} commande(s) • 
                  Montant total: {filteredOrders.reduce((sum, order) => sum + order.total, 0).toFixed(2)} CAD
                </p>
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Order Details Modal - Separate modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4" style={{ zIndex: 9999 }}>
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Détails de la commande #{selectedOrder.id}
              </h3>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-96">
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Informations générales</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Date:</span>
                      <p className="font-medium">{new Date(selectedOrder.createdAt).toLocaleDateString('fr-CA')}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Statut:</span>
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ml-2 ${getStatusColor(selectedOrder.status)}`}>
                        {getStatusText(selectedOrder.status)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Total:</span>
                      <p className="font-medium">{selectedOrder.total.toFixed(2)} CAD</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Facture:</span>
                      <button
                        onClick={() => handleViewInvoice(selectedOrder.id)}
                        className="inline-flex items-center px-3 py-1 text-sm font-medium text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-md hover:bg-indigo-100 ml-2"
                      >
                        <FileText className="h-4 w-4 mr-1" />
                        Voir Facture
                      </button>
                    </div>
                  </div>
                </div>

                {(selectedOrder.items || selectedOrder.orderItems) && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Articles commandés</h4>
                    <div className="space-y-2">
                      {(selectedOrder.orderItems || selectedOrder.items || []).map((item, index) => {
                        // Gérer les deux types d'items - OrderItem ou CartItem
                        let itemName: string;
                        let itemPrice: number;
                        
                        if ('name' in item) {
                          // C'est un OrderItem
                          itemName = item.name;
                          itemPrice = item.price;
                        } else {
                          // C'est un CartItem
                          itemName = item.product?.name || `Produit ${item.product?.id}`;
                          itemPrice = item.product?.price || 0;
                        }
                        
                        return (
                          <div key={index} className="flex justify-between items-center p-3 border border-gray-200 rounded-lg">
                            <div>
                              <p className="font-medium">{itemName}</p>
                              <p className="text-sm text-gray-600">Quantité: {item.quantity}</p>
                            </div>
                            <p className="font-medium">{(itemPrice * item.quantity).toFixed(2)} CAD</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Modal */}
      {showInvoice && orderInvoice && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                Facture {orderInvoice.invoiceNumber}
              </h2>
              <div className="flex space-x-2">
                <button
                  onClick={() => handlePrintInvoice(false)}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm"
                >
                  Imprimer
                </button>
                <button
                  onClick={() => handlePrintInvoice(true)}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
                >
                  Télécharger PDF
                </button>
                <button
                  onClick={() => setShowInvoice(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            {/* Invoice Content */}
            <div className="p-6 overflow-y-auto max-h-[70vh]">
              <div id="invoice-print-content">
                <InvoiceTemplate invoice={orderInvoice} />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default OrderHistoryModal;
