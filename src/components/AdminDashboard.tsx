import { useState, useEffect } from 'react';
import { BarChart3, Package, Users, ShoppingBag, AlertTriangle, TrendingUp, UserCheck, UserX, Clock, Archive, FileText, Download, Search, SortAsc, SortDesc, Mail, Menu, Grid3X3, List, Layout } from 'lucide-react';
import { adminApi, productsApi } from '../services/api';
import { Product, User, Order, StockAlert, AccountRequest } from '../types';
import ProductManagement from './ProductManagement';
import StockManagement from './StockManagement';
import ImportExport from './ImportExport';
import ReportsEnhanced from './ReportsEnhanced';
import SupplierManagement from './SupplierManagement';
import OrderManagement from './OrderManagement';
import CustomerDetails from './CustomerDetails';
import EmailManager from './EmailManager';
import VisitStats from './VisitStats';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState(() => {
    // Restaurer l'onglet sauvegardé lors du rafraîchissement
    const savedTab = localStorage.getItem('adminActiveTab');
    const validTabs = ['overview', 'products', 'stock', 'suppliers', 'import-export', 'reports', 'account-requests', 'customers', 'orders', 'emails', 'alerts', 'visit-stats'];
    if (savedTab && validTabs.includes(savedTab)) {
      return savedTab;
    }
    return 'overview';
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [accountRequests, setAccountRequests] = useState<AccountRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<User | null>(null);
  // Ajout : état pour afficher l’alerte de reconnexion
  const [showSessionAlert, setShowSessionAlert] = useState(false);
  const [tabDisplayMode, setTabDisplayMode] = useState<'classic' | 'cards' | 'sidebar' | 'compact'>(() => {
    // Restaurer le mode d'affichage sauvegardé lors du rafraîchissement
    const savedDisplayMode = localStorage.getItem('adminTabDisplayMode');
    const validModes = ['classic', 'cards', 'sidebar', 'compact'];
    if (savedDisplayMode && validModes.includes(savedDisplayMode)) {
      return savedDisplayMode as 'classic' | 'cards' | 'sidebar' | 'compact';
    }
    return 'classic';
  });
  
  // États pour la recherche et le tri des clients
  const [customerSearchTerm, setCustomerSearchTerm] = useState('');
  const [customerSortField, setCustomerSortField] = useState<'name' | 'email' | 'company' | 'status' | 'date'>('name');
  const [customerSortDirection, setCustomerSortDirection] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Sauvegarder l'onglet actif lors des changements
  const handleTabChange = (tabId: string) => {
    // Sauvegarder la position de scroll de l'onglet actuel
    if (activeTab) {
      sessionStorage.setItem(`adminScroll:${activeTab}`, String(window.scrollY));
    }
    
    setActiveTab(tabId);
    localStorage.setItem('adminActiveTab', tabId);
    
    // Restaurer la position de scroll du nouvel onglet
    setTimeout(() => {
      const savedScroll = sessionStorage.getItem(`adminScroll:${tabId}`);
      if (savedScroll) {
        window.scrollTo(0, parseInt(savedScroll, 10));
      } else {
        window.scrollTo(0, 0);
      }
    }, 100);
  };

  // Sauvegarder la position de scroll avant de quitter la page
  useEffect(() => {
    const saveScrollOnUnload = () => {
      if (activeTab) {
        sessionStorage.setItem(`adminScroll:${activeTab}`, String(window.scrollY));
      }
    };

    window.addEventListener('beforeunload', saveScrollOnUnload);
    return () => window.removeEventListener('beforeunload', saveScrollOnUnload);
  }, [activeTab]);

  // Restaurer la position de scroll au premier rendu
  useEffect(() => {
    if (activeTab) {
      const savedScroll = sessionStorage.getItem(`adminScroll:${activeTab}`);
      if (savedScroll) {
        setTimeout(() => {
          window.scrollTo(0, parseInt(savedScroll, 10));
        }, 100);
      }
    }
  }, []);

  // Sauvegarder la préférence d'affichage des onglets
  useEffect(() => {
    localStorage.setItem('adminTabDisplayMode', tabDisplayMode);
  }, [tabDisplayMode]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [productsData, usersData, ordersData, accountRequestsData] = await Promise.all([
        productsApi.getAll(),
        adminApi.getUsers(),
        adminApi.getOrders(),
        adminApi.getAccountRequests()
      ]);
      setProducts(productsData);
      setUsers(usersData);
      setOrders(ordersData);
      setAccountRequests(accountRequestsData);
      // Si on reçoit des données mock côté admin, afficher l’alerte
      if ((usersData as any)?.length && (usersData as any)[0]?.email === 'admin@larguerlesamar.com' && (usersData as any)[0]?.id === 1) {
        setShowSessionAlert(true);
      } else {
        setShowSessionAlert(false);
      }
    } catch (err: any) {
      setError('Erreur lors du chargement des données');
      // Si erreur 401/403, afficher l’alerte reconnexion
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        setShowSessionAlert(true);
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Fonctions pour la recherche et le tri des clients
  const handleCustomerSort = (field: 'name' | 'email' | 'company' | 'status' | 'date') => {
    if (customerSortField === field) {
      setCustomerSortDirection(customerSortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setCustomerSortField(field);
      setCustomerSortDirection('asc');
    }
  };

  const getFilteredAndSortedCustomers = () => {
    let filteredCustomers = users.filter(user => user.role === 'wholesale_customer');

    // Appliquer la recherche
    if (customerSearchTerm) {
      const searchLower = customerSearchTerm.toLowerCase();
      filteredCustomers = filteredCustomers.filter(user => 
        `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower) ||
        (user.company || '').toLowerCase().includes(searchLower)
      );
    }

    // Appliquer le tri
    filteredCustomers.sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (customerSortField) {
        case 'name':
          aValue = `${a.firstName} ${a.lastName}`.toLowerCase();
          bValue = `${b.firstName} ${b.lastName}`.toLowerCase();
          break;
        case 'email':
          aValue = a.email.toLowerCase();
          bValue = b.email.toLowerCase();
          break;
        case 'company':
          aValue = (a.company || '').toLowerCase();
          bValue = (b.company || '').toLowerCase();
          break;
        case 'status':
          aValue = a.isValidated ? 'actif' : 'en attente';
          bValue = b.isValidated ? 'actif' : 'en attente';
          break;
        case 'date':
          aValue = new Date(a.createdAt || '').getTime();
          bValue = new Date(b.createdAt || '').getTime();
          break;
        default:
          aValue = 0;
          bValue = 0;
      }

      if (aValue < bValue) return customerSortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return customerSortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filteredCustomers;
  };

  const stockAlerts: StockAlert[] = products
    .filter(product => product.stock <= (product.lowStockThreshold || 10))
    .map(product => ({
      id: product.id,
      productName: product.name,
      currentStock: product.stock,
      threshold: product.lowStockThreshold || 10,
      severity: product.stock === 0 ? 'critical' : 'warning'
    }));

  const stats = {
    totalProducts: products.length,
    totalCustomers: users.filter(u => u.role === 'wholesale_customer').length,
    totalOrders: orders.length,
    lowStockProducts: stockAlerts.length,
    totalRevenue: orders.reduce((sum, order) => sum + order.total, 0),
    averageOrderValue: orders.length > 0 ? orders.reduce((sum, order) => sum + order.total, 0) / orders.length : 0
  };

  const handleValidateAccount = async (requestId: number) => {
    try {
      await adminApi.validateUser(requestId);
      await loadDashboardData();
    } catch (err) {
      setError('Erreur lors de la validation du compte');
    }
  };

  const handleRejectAccount = async (requestId: number) => {
    if (confirm('Êtes-vous sûr de vouloir rejeter cette demande d\'ouverture de compte ?')) {
      try {
        await adminApi.rejectAccountRequest(requestId);
        await loadDashboardData();
      } catch (err) {
        setError('Erreur lors du rejet de la demande');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto" />
          <p className="mt-4 text-red-600">{error}</p>
          <button
            onClick={loadDashboardData}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {showSessionAlert && (
        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-4 mb-6 max-w-2xl mx-auto mt-6 rounded shadow">
          <div className="flex items-center">
            <AlertTriangle className="h-6 w-6 mr-2 text-yellow-600" />
            <span>
              Votre session a expiré ou vous n’êtes plus connecté. <b>Veuillez vous reconnecter</b> pour accéder à toutes les fonctionnalités de l’administration.
            </span>
          </div>
        </div>
      )}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-3xl font-bold text-gray-900">
              Tableau de Bord Administrateur
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Gérez votre magasin d'aquariophilie
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Sélecteur de mode d'affichage */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h2 className="text-lg font-semibold text-gray-900">Mode d'affichage:</h2>
            <div className="flex space-x-2">
              {/*
                { mode: 'classic', label: 'Classique', icon: List },
                { mode: 'cards', label: 'Cartes', icon: Grid3X3 },
                { mode: 'sidebar', label: 'Sidebar', icon: Layout },
                { mode: 'compact', label: 'Compact', icon: Menu }
              */}
              { [
                { mode: 'classic', label: 'Classique', icon: List },
                { mode: 'cards', label: 'Cartes', icon: Grid3X3 },
                { mode: 'sidebar', label: 'Sidebar', icon: Layout },
                { mode: 'compact', label: 'Compact', icon: Menu }
              ].map((option) => (
                <button
                  key={option.mode}
                  onClick={() => {
                    setTabDisplayMode(option.mode as any);
                    localStorage.setItem('adminTabDisplayMode', option.mode);
                  }}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    tabDisplayMode === option.mode
                      ? 'bg-blue-100 text-blue-700 border border-blue-300'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200'
                  }`}
                >
                  <option.icon className="h-4 w-4" />
                  <span>{option.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Navigation tabs - Version Classique */}
        {tabDisplayMode === 'classic' && (
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-6 overflow-x-auto">
              {/*
                { id: 'overview', name: 'Vue d\'ensemble', icon: BarChart3 },
                { id: 'products', name: 'Produits', icon: Package },
                { id: 'stock', name: 'Stocks', icon: Archive },
                { id: 'suppliers', name: 'Fournisseurs', icon: Users },
                { id: 'import-export', name: 'Import/Export', icon: Download },
                { id: 'reports', name: 'Rapports', icon: FileText },
                { id: 'account-requests', name: 'Demandes', icon: Clock },
                { id: 'customers', name: 'Clients', icon: Users },
                { id: 'orders', name: 'Commandes', icon: ShoppingBag },
                { id: 'emails', name: 'Emails', icon: Mail },
                { id: 'alerts', name: 'Alertes', icon: AlertTriangle }
              */}
              { [
                { id: 'overview', name: 'Vue d\'ensemble', icon: BarChart3 },
                { id: 'products', name: 'Produits', icon: Package },
                { id: 'stock', name: 'Stocks', icon: Archive },
                { id: 'suppliers', name: 'Fournisseurs', icon: Users },
                { id: 'import-export', name: 'Import/Export', icon: Download },
                { id: 'reports', name: 'Rapports', icon: FileText },
                { id: 'visit-stats', name: 'Statistiques', icon: TrendingUp },
                { id: 'account-requests', name: 'Demandes', icon: Clock },
                { id: 'customers', name: 'Clients', icon: Users },
                { id: 'orders', name: 'Commandes', icon: ShoppingBag },
                { id: 'emails', name: 'Emails', icon: Mail },
                { id: 'alerts', name: 'Alertes', icon: AlertTriangle }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-1.5 px-0.5 border-b-2 font-medium text-xs flex items-center space-x-1.5`}
                >
                  <tab.icon className="h-4 w-4" />
                  <span>{tab.name}</span>
                </button>
              ))}
            </nav>
          </div>
        )}

        {/* Navigation tabs - Version Cartes */}
        {tabDisplayMode === 'cards' && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 mb-6">
            {/*
              { id: 'overview', name: 'Vue d\'ensemble', icon: BarChart3, color: 'bg-blue-500' },
              { id: 'products', name: 'Produits', icon: Package, color: 'bg-green-500' },
              { id: 'stock', name: 'Stocks', icon: Archive, color: 'bg-yellow-500' },
              { id: 'suppliers', name: 'Fournisseurs', icon: Users, color: 'bg-purple-500' },
              { id: 'import-export', name: 'Import/Export', icon: Download, color: 'bg-indigo-500' },
              { id: 'reports', name: 'Rapports', icon: FileText, color: 'bg-pink-500' },
              { id: 'account-requests', name: 'Demandes', icon: Clock, color: 'bg-orange-500' },
              { id: 'customers', name: 'Clients', icon: Users, color: 'bg-teal-500' },
              { id: 'orders', name: 'Commandes', icon: ShoppingBag, color: 'bg-red-500' },
              { id: 'emails', name: 'Emails', icon: Mail, color: 'bg-cyan-500' },
              { id: 'alerts', name: 'Alertes', icon: AlertTriangle, color: 'bg-amber-500' }
            */}
            {Object.entries({
              overview: { name: 'Vue d\'ensemble', icon: BarChart3, color: 'bg-blue-500' },
              products: { name: 'Produits', icon: Package, color: 'bg-green-500' },
              stock: { name: 'Stocks', icon: Archive, color: 'bg-yellow-500' },
              suppliers: { name: 'Fournisseurs', icon: Users, color: 'bg-purple-500' },
              'import-export': { name: 'Import/Export', icon: Download, color: 'bg-indigo-500' },
              reports: { name: 'Rapports', icon: FileText, color: 'bg-pink-500' },
              'visit-stats': { name: 'Statistiques', icon: TrendingUp, color: 'bg-emerald-500' },
              'account-requests': { name: 'Demandes', icon: Clock, color: 'bg-orange-500' },
              customers: { name: 'Clients', icon: Users, color: 'bg-teal-500' },
              orders: { name: 'Commandes', icon: ShoppingBag, color: 'bg-red-500' },
              emails: { name: 'Emails', icon: Mail, color: 'bg-cyan-500' },
              alerts: { name: 'Alertes', icon: AlertTriangle, color: 'bg-amber-500' }
            }).map(([tabId, tab]) => (
              <button
                key={tabId}
                onClick={() => handleTabChange(tabId)}
                className={`${
                  activeTab === tabId
                    ? 'ring-2 ring-blue-500 ring-offset-2 transform scale-105'
                    : 'hover:transform hover:scale-105'
                } ${tab.color} text-white p-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex flex-col items-center space-y-1.5`}
              >
                <tab.icon className="h-6 w-6" />
                <span className="text-xs font-medium text-center">{tab.name}</span>
              </button>
            ))}
          </div>
        )}

        {/* Navigation tabs - Version Sidebar */}
        {tabDisplayMode === 'sidebar' && (
          <div className="flex gap-6">
            <div className="w-52 flex-shrink-0">
              <div className="bg-white rounded-lg shadow-lg p-3">
                <h3 className="text-base font-semibold text-gray-900 mb-3">Navigation</h3>
                <div className="space-y-1.5">
                  {Object.entries({
                    overview: { name: 'Vue d\'ensemble', icon: BarChart3 },
                    products: { name: 'Produits', icon: Package },
                    stock: { name: 'Stocks', icon: Archive },
                    suppliers: { name: 'Fournisseurs', icon: Users },
                    'import-export': { name: 'Import/Export', icon: Download },
                    reports: { name: 'Rapports', icon: FileText },
                    'visit-stats': { name: 'Statistiques', icon: TrendingUp },
                    'account-requests': { name: 'Demandes', icon: Clock },
                    customers: { name: 'Clients', icon: Users },
                    orders: { name: 'Commandes', icon: ShoppingBag },
                    emails: { name: 'Emails', icon: Mail },
                    alerts: { name: 'Alertes', icon: AlertTriangle }
                  }).map(([tabId, tab]) => (
                    <button
                      key={tabId}
                      onClick={() => handleTabChange(tabId)}
                      className={`${
                        activeTab === tabId
                          ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-500'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                      } w-full text-left px-3 py-2.5 rounded-lg font-medium text-sm flex items-center space-x-2.5 transition-colors`}
                    >
                      <tab.icon className="h-4 w-4" />
                      <span>{tab.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex-1">
              {/* Content area for sidebar mode */}
              <div className="mt-8">
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="mt-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                      <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                          <div className="flex items-center">
                            <div className="flex-shrink-0">
                              <Package className="h-6 w-6 text-gray-400" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                              <dl>
                                <dt className="text-sm font-medium text-gray-500 truncate">
                                  Total Produits
                                </dt>
                                <dd className="text-lg font-medium text-gray-900">
                                  {stats.totalProducts}
                                </dd>
                              </dl>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                          <div className="flex items-center">
                            <div className="flex-shrink-0">
                              <Users className="h-6 w-6 text-gray-400" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                              <dl>
                                <dt className="text-sm font-medium text-gray-500 truncate">
                                  Clients Actifs
                                </dt>
                                <dd className="text-lg font-medium text-gray-900">
                                  {stats.totalCustomers}
                                </dd>
                              </dl>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                          <div className="flex items-center">
                            <div className="flex-shrink-0">
                              <ShoppingBag className="h-6 w-6 text-gray-400" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                              <dl>
                                <dt className="text-sm font-medium text-gray-500 truncate">
                                  Commandes
                                </dt>
                                <dd className="text-lg font-medium text-gray-900">
                                  {stats.totalOrders}
                                </dd>
                              </dl>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="p-5">
                          <div className="flex items-center">
                            <div className="flex-shrink-0">
                              <TrendingUp className="h-6 w-6 text-gray-400" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                              <dl>
                                <dt className="text-sm font-medium text-gray-500 truncate">
                                  Chiffre d\'Affaires
                                </dt>
                                <dd className="text-lg font-medium text-gray-900">
                                  {stats.totalRevenue.toFixed(2)} CAD
                                </dd>
                              </dl>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Quick alerts */}
                    {stockAlerts.length > 0 && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <div className="flex">
                          <AlertTriangle className="h-5 w-5 text-yellow-400" />
                          <div className="ml-3">
                            <h3 className="text-sm font-medium text-yellow-800">
                              Alertes Stock
                            </h3>
                            <p className="mt-1 text-sm text-yellow-700">
                              {stockAlerts.length} produit(s) en rupture ou stock faible
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Products Tab - Advanced Product Management */}
                {activeTab === 'products' && (
                  <div className="mt-8">
                    <ProductManagement 
                      products={products} 
                      onProductsChange={loadDashboardData}
                    />
                  </div>
                )}

                {/* Stock Management Tab */}
                {activeTab === 'stock' && (
                  <div className="mt-8">
                    <StockManagement 
                      products={products} 
                      onProductsChange={loadDashboardData}
                    />
                  </div>
                )}

                {/* Suppliers Tab */}
                {activeTab === 'suppliers' && (
                  <div className="mt-8">
                    <SupplierManagement 
                      products={products}
                    />
                  </div>
                )}

                {/* Import/Export Tab */}
                {activeTab === 'import-export' && (
                  <div className="mt-8">
                    <ImportExport 
                      products={products} 
                      onProductsChange={loadDashboardData}
                    />
                  </div>
                )}

                {/* Reports Tab */}
                {activeTab === 'reports' && (
                  <div className="mt-8">
                    <ReportsEnhanced 
                      products={products} 
                      orders={orders}
                      users={users}
                    />
                  </div>
                )}

                {/* Visit Stats Tab */}
                {activeTab === 'visit-stats' && (
                  <div className="mt-8">
                    <VisitStats />
                  </div>
                )}

                {/* Account Requests Tab */}
                {activeTab === 'account-requests' && (
                  <div className="mt-8">
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-xl font-semibold text-gray-900">Demandes d'ouverture de compte</h2>
                      <div className="bg-blue-50 px-3 py-1 rounded-full">
                        <span className="text-sm text-blue-700 font-medium">
                          {accountRequests.length} demande{accountRequests.length !== 1 ? 's' : ''} en attente
                        </span>
                      </div>
                    </div>
                    
                    {accountRequests.length === 0 ? (
                      <div className="text-center py-12">
                        <Clock className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune demande en attente</h3>
                        <p className="mt-1 text-sm text-gray-500">
                          Toutes les demandes d'ouverture de compte ont été traitées.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                        <table className="min-w-full divide-y divide-gray-300">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Entreprise / Contact
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Email
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                NEQ / Province
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Téléphone
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Date de demande
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {accountRequests.map((request) => (
                              <tr key={request.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div>
                                    <div className="text-sm font-medium text-gray-900">
                                      {request.company}
                                    </div>
                                    <div className="text-sm text-gray-500">
                                      {request.firstName} {request.lastName}
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {request.email}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div>
                                    <div className="text-sm text-gray-900">
                                      NEQ: {request.neq || 'Non fourni'}
                                    </div>
                                    <div className="text-sm text-gray-500">
                                      {request.province || 'Non fourni'}
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {request.phone || 'Non fourni'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {new Date(request.createdAt).toLocaleDateString('fr-CA')}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                  <div className="flex space-x-2">
                                    <button
                                      onClick={() => handleValidateAccount(request.id)}
                                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-md text-xs flex items-center space-x-1"
                                    >
                                      <UserCheck className="h-3 w-3" />
                                      <span>Valider</span>
                                    </button>
                                    <button
                                      onClick={() => handleRejectAccount(request.id)}
                                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-md text-xs flex items-center space-x-1"
                                    >
                                      <UserX className="h-3 w-3" />
                                      <span>Rejeter</span>
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* Customers Tab */}
                {activeTab === 'customers' && (
                  <div className="mt-8">
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-xl font-semibold text-gray-900">Gestion des Clients</h2>
                      
                      {/* Barre de recherche */}
                      <div className="relative max-w-md">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Search className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          type="text"
                          placeholder="Rechercher un client..."
                          value={customerSearchTerm}
                          onChange={(e) => setCustomerSearchTerm(e.target.value)}
                          className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                      <table className="min-w-full divide-y divide-gray-300">
                        <thead className="bg-gray-50">
                          <tr>
                            <th 
                              onClick={() => handleCustomerSort('name')}
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                            >
                              <div className="flex items-center space-x-1">
                                <span>Client</span>
                                {customerSortField === 'name' && (
                                  customerSortDirection === 'asc' ? 
                                    <SortAsc className="h-4 w-4" /> : 
                                    <SortDesc className="h-4 w-4" />
                                )}
                              </div>
                            </th>
                            <th 
                              onClick={() => handleCustomerSort('email')}
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                            >
                              <div className="flex items-center space-x-1">
                                <span>Email</span>
                                {customerSortField === 'email' && (
                                  customerSortDirection === 'asc' ? 
                                    <SortAsc className="h-4 w-4" /> : 
                                    <SortDesc className="h-4 w-4" />
                                )}
                              </div>
                            </th>
                            <th 
                              onClick={() => handleCustomerSort('company')}
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                            >
                              <div className="flex items-center space-x-1">
                                <span>Entreprise</span>
                                {customerSortField === 'company' && (
                                  customerSortDirection === 'asc' ? 
                                    <SortAsc className="h-4 w-4" /> : 
                                    <SortDesc className="h-4 w-4" />
                                )}
                              </div>
                            </th>
                            <th 
                              onClick={() => handleCustomerSort('status')}
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                            >
                              <div className="flex items-center space-x-1">
                                <span>Statut</span>
                                {customerSortField === 'status' && (
                                  customerSortDirection === 'asc' ? 
                                    <SortAsc className="h-4 w-4" /> : 
                                    <SortDesc className="h-4 w-4" />
                                )}
                              </div>
                            </th>
                            <th 
                              onClick={() => handleCustomerSort('date')}
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                            >
                              <div className="flex items-center space-x-1">
                                <span>Date d'inscription</span>
                                {customerSortField === 'date' && (
                                  customerSortDirection === 'asc' ? 
                                    <SortAsc className="h-4 w-4" /> : 
                                    <SortDesc className="h-4 w-4" />
                                )}
                              </div>
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {getFilteredAndSortedCustomers().map((user) => (
                            <tr 
                              key={user.id}
                              onClick={() => setSelectedCustomer(user)}
                              className="hover:bg-gray-50 cursor-pointer transition-colors"
                            >
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
                                  {user.firstName} {user.lastName}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {user.email}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {user.company}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                  user.isValidated 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {user.isValidated ? 'Actif' : 'En attente'}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {new Date(user.createdAt || '').toLocaleDateString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      
                      {/* Affichage du nombre de résultats */}
                      <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
                        <p className="text-sm text-gray-700">
                          {getFilteredAndSortedCustomers().length} client(s) trouvé(s)
                          {customerSearchTerm && (
                            <span className="ml-2">
                              pour "{customerSearchTerm}"
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    
                    {/* Modal des détails client */}
                    {selectedCustomer && (
                      <CustomerDetails
                        customer={selectedCustomer}
                        onClose={() => setSelectedCustomer(null)}
                        onUpdate={loadDashboardData}
                      />
                    )}
                  </div>
                )}

                {/* Orders Tab */}
                {activeTab === 'orders' && (
                  <div className="mt-8">
                    <OrderManagement 
                      orders={orders}
                      products={products}
                      customers={users}
                      onOrdersChange={loadDashboardData}
                    />
                  </div>
                )}

                {/* Emails Tab */}
                {activeTab === 'emails' && (
                  <div className="mt-8">
                    <EmailManager />
                  </div>
                )}

                {/* Stock Alerts Tab */}
                {activeTab === 'alerts' && (
                  <div className="mt-8">
                    <h2 className="text-xl font-semibold text-gray-900 mb-6">Alertes de Stock</h2>
                    {stockAlerts.length === 0 ? (
                      <div className="text-center py-12">
                        <Package className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune alerte</h3>
                        <p className="mt-1 text-sm text-gray-500">
                          Tous vos produits ont un stock suffisant.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {stockAlerts.map((alert) => (
                          <div
                            key={alert.id}
                            className={`p-4 rounded-lg border ${
                              alert.severity === 'critical'
                                ? 'bg-red-50 border-red-200'
                                : 'bg-yellow-50 border-yellow-200'
                            }`}
                          >
                            <div className="flex items-center">
                              <AlertTriangle
                                className={`h-5 w-5 ${
                                  alert.severity === 'critical' ? 'text-red-400' : 'text-yellow-400'
                                }`}
                              />
                              <div className="ml-3">
                                <h3 className={`text-sm font-medium ${
                                  alert.severity === 'critical' ? 'text-red-800' : 'text-yellow-800'
                                }`}>
                                  {alert.productName}
                                </h3>
                                <p className={`mt-1 text-sm ${
                                  alert.severity === 'critical' ? 'text-red-700' : 'text-yellow-700'
                                }`}>
                                  Stock actuel: {alert.currentStock} (Seuil: {alert.threshold})
                                  {alert.severity === 'critical' && ' - RUPTURE DE STOCK'}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Navigation tabs - Version Compact */}
        {tabDisplayMode === 'compact' && (
          <div className="flex items-center space-x-1.5 mb-5 overflow-x-auto">
            {/*
              { id: 'overview', name: 'Vue d\'ensemble', icon: BarChart3 },
              { id: 'products', name: 'Produits', icon: Package },
              { id: 'stock', name: 'Stocks', icon: Archive },
              { id: 'suppliers', name: 'Fournisseurs', icon: Users },
              { id: 'import-export', name: 'Import/Export', icon: Download },
              { id: 'reports', name: 'Rapports', icon: FileText },
              { id: 'account-requests', name: 'Demandes', icon: Clock },
              { id: 'customers', name: 'Clients', icon: Users },
              { id: 'orders', name: 'Commandes', icon: ShoppingBag },
              { id: 'emails', name: 'Emails', icon: Mail },
              { id: 'alerts', name: 'Alertes', icon: AlertTriangle }
            */}
            {Object.entries({
              overview: { name: 'Vue d\'ensemble', icon: BarChart3 },
              products: { name: 'Produits', icon: Package },
              stock: { name: 'Stocks', icon: Archive },
              suppliers: { name: 'Fournisseurs', icon: Users },
              'import-export': { name: 'Import/Export', icon: Download },
              reports: { name: 'Rapports', icon: FileText },
              'visit-stats': { name: 'Statistiques', icon: TrendingUp },
              'account-requests': { name: 'Demandes', icon: Clock },
              customers: { name: 'Clients', icon: Users },
              orders: { name: 'Commandes', icon: ShoppingBag },
              emails: { name: 'Emails', icon: Mail },
              alerts: { name: 'Alertes', icon: AlertTriangle }
            }).map(([tabId, tab]) => (
              <button
                key={tabId}
                onClick={() => handleTabChange(tabId)}
                className={`${
                  activeTab === tabId
                    ? 'bg-blue-500 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                } flex-shrink-0 px-3 py-1.5 rounded-full font-medium text-xs flex items-center space-x-1.5 transition-all duration-200`}
              >
                <tab.icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{tab.name}</span>
              </button>
            ))}
          </div>
        )}

        {/* Content area - Only show for non-sidebar modes */}
        {tabDisplayMode !== 'sidebar' && (
          <div className="mt-8">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="mt-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <Package className="h-6 w-6 text-gray-400" />
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">
                            Total Produits
                          </dt>
                          <dd className="text-lg font-medium text-gray-900">
                            {stats.totalProducts}
                          </dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <Users className="h-6 w-6 text-gray-400" />
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">
                            Clients Actifs
                          </dt>
                          <dd className="text-lg font-medium text-gray-900">
                            {stats.totalCustomers}
                          </dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <ShoppingBag className="h-6 w-6 text-gray-400" />
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">
                            Commandes
                          </dt>
                          <dd className="text-lg font-medium text-gray-900">
                            {stats.totalOrders}
                          </dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <TrendingUp className="h-6 w-6 text-gray-400" />
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">
                            Chiffre d\'Affaires
                          </dt>
                          <dd className="text-lg font-medium text-gray-900">
                            {stats.totalRevenue.toFixed(2)} CAD
                          </dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick alerts */}
              {stockAlerts.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex">
                    <AlertTriangle className="h-5 w-5 text-yellow-400" />
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-yellow-800">
                        Alertes Stock
                      </h3>
                      <p className="mt-1 text-sm text-yellow-700">
                        {stockAlerts.length} produit(s) en rupture ou stock faible
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Products Tab - Advanced Product Management */}
          {activeTab === 'products' && (
            <div className="mt-8">
              <ProductManagement 
                products={products} 
                onProductsChange={loadDashboardData}
              />
            </div>
          )}

          {/* Stock Management Tab */}
          {activeTab === 'stock' && (
            <div className="mt-8">
              <StockManagement 
                products={products} 
                onProductsChange={loadDashboardData}
              />
            </div>
          )}

          {/* Suppliers Tab */}
          {activeTab === 'suppliers' && (
            <div className="mt-8">
              <SupplierManagement 
                products={products}
              />
            </div>
          )}

          {/* Import/Export Tab */}
          {activeTab === 'import-export' && (
            <div className="mt-8">
              <ImportExport 
                products={products} 
                onProductsChange={loadDashboardData}
              />
            </div>
          )}

          {/* Reports Tab */}
          {activeTab === 'reports' && (
            <div className="mt-8">
              <ReportsEnhanced 
                products={products} 
                orders={orders}
                users={users}
              />
            </div>
          )}

          {/* Visit Stats Tab */}
          {activeTab === 'visit-stats' && (
            <div className="mt-8">
              <VisitStats />
            </div>
          )}

          {/* Account Requests Tab */}
          {activeTab === 'account-requests' && (
            <div className="mt-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Demandes d'ouverture de compte</h2>
                <div className="bg-blue-50 px-3 py-1 rounded-full">
                  <span className="text-sm text-blue-700 font-medium">
                    {accountRequests.length} demande{accountRequests.length !== 1 ? 's' : ''} en attente
                  </span>
                </div>
              </div>
              
              {accountRequests.length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune demande en attente</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Toutes les demandes d'ouverture de compte ont été traitées.
                  </p>
                </div>
              ) : (
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                  <table className="min-w-full divide-y divide-gray-300">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Entreprise / Contact
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Email
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          NEQ / Province
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Téléphone
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date de demande
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {accountRequests.map((request) => (
                        <tr key={request.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {request.company}
                              </div>
                              <div className="text-sm text-gray-500">
                                {request.firstName} {request.lastName}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {request.email}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm text-gray-900">
                                NEQ: {request.neq || 'Non fourni'}
                              </div>
                              <div className="text-sm text-gray-500">
                                {request.province || 'Non fourni'}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {request.phone || 'Non fourni'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {new Date(request.createdAt).toLocaleDateString('fr-CA')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleValidateAccount(request.id)}
                                className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-md text-xs flex items-center space-x-1"
                              >
                                <UserCheck className="h-3 w-3" />
                                <span>Valider</span>
                              </button>
                              <button
                                onClick={() => handleRejectAccount(request.id)}
                                className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-md text-xs flex items-center space-x-1"
                              >
                                <UserX className="h-3 w-3" />
                                <span>Rejeter</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Customers Tab */}
          {activeTab === 'customers' && (
            <div className="mt-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Gestion des Clients</h2>
                
                {/* Barre de recherche */}
                <div className="relative max-w-md">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Rechercher un client..."
                    value={customerSearchTerm}
                    onChange={(e) => setCustomerSearchTerm(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                <table className="min-w-full divide-y divide-gray-300">
                  <thead className="bg-gray-50">
                    <tr>
                      <th 
                        onClick={() => handleCustomerSort('name')}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Client</span>
                          {customerSortField === 'name' && (
                            customerSortDirection === 'asc' ? 
                              <SortAsc className="h-4 w-4" /> : 
                              <SortDesc className="h-4 w-4" />
                          )}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleCustomerSort('email')}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Email</span>
                          {customerSortField === 'email' && (
                            customerSortDirection === 'asc' ? 
                              <SortAsc className="h-4 w-4" /> : 
                              <SortDesc className="h-4 w-4" />
                          )}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleCustomerSort('company')}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Entreprise</span>
                          {customerSortField === 'company' && (
                            customerSortDirection === 'asc' ? 
                              <SortAsc className="h-4 w-4" /> : 
                              <SortDesc className="h-4 w-4" />
                          )}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleCustomerSort('status')}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Statut</span>
                          {customerSortField === 'status' && (
                            customerSortDirection === 'asc' ? 
                              <SortAsc className="h-4 w-4" /> : 
                              <SortDesc className="h-4 w-4" />
                          )}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleCustomerSort('date')}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Date d'inscription</span>
                          {customerSortField === 'date' && (
                            customerSortDirection === 'asc' ? 
                              <SortAsc className="h-4 w-4" /> : 
                              <SortDesc className="h-4 w-4" />
                          )}
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {getFilteredAndSortedCustomers().map((user) => (
                      <tr 
                        key={user.id}
                        onClick={() => setSelectedCustomer(user)}
                        className="hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {user.firstName} {user.lastName}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {user.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {user.company}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            user.isValidated 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {user.isValidated ? 'Actif' : 'En attente'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(user.createdAt || '').toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {/* Affichage du nombre de résultats */}
                <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
                  <p className="text-sm text-gray-700">
                    {getFilteredAndSortedCustomers().length} client(s) trouvé(s)
                    {customerSearchTerm && (
                      <span className="ml-2">
                        pour "{customerSearchTerm}"
                      </span>
                    )}
                  </p>
                </div>
              </div>
              
              {/* Modal des détails client */}
              {selectedCustomer && (
                <CustomerDetails
                  customer={selectedCustomer}
                  onClose={() => setSelectedCustomer(null)}
                  onUpdate={loadDashboardData}
                />
              )}
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="mt-8">
              <OrderManagement 
                orders={orders}
                products={products}
                customers={users}
                onOrdersChange={loadDashboardData}
              />
            </div>
          )}

          {/* Emails Tab */}
          {activeTab === 'emails' && (
            <div className="mt-8">
              <EmailManager />
            </div>
          )}

          {/* Stock Alerts Tab */}
          {activeTab === 'alerts' && (
            <div className="mt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Alertes de Stock</h2>
              {stockAlerts.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune alerte</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Tous vos produits ont un stock suffisant.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {stockAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`p-4 rounded-lg border ${
                        alert.severity === 'critical'
                          ? 'bg-red-50 border-red-200'
                          : 'bg-yellow-50 border-yellow-200'
                      }`}
                    >
                      <div className="flex items-center">
                        <AlertTriangle
                          className={`h-5 w-5 ${
                            alert.severity === 'critical' ? 'text-red-400' : 'text-yellow-400'
                          }`}
                        />
                        <div className="ml-3">
                          <h3 className={`text-sm font-medium ${
                            alert.severity === 'critical' ? 'text-red-800' : 'text-yellow-800'
                          }`}>
                            {alert.productName}
                          </h3>
                          <p className={`mt-1 text-sm ${
                            alert.severity === 'critical' ? 'text-red-700' : 'text-yellow-700'
                          }`}>
                            Stock actuel: {alert.currentStock} (Seuil: {alert.threshold})
                            {alert.severity === 'critical' && ' - RUPTURE DE STOCK'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;