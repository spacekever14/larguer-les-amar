import React, { useState } from 'react';
import { 
  BarChart3, TrendingUp, Calendar, 
  Package, DollarSign, Users, ShoppingCart, 
  Download
} from 'lucide-react';
import { Product, Order, User } from '../types';

interface ReportsProps {
  products: Product[];
  orders: Order[];
  users: User[];
}

interface SalesData {
  date: string;
  revenue: number;
  orders: number;
  avgOrderValue: number;
}

interface ProductPerformance {
  product: Product;
  totalSales: number;
  revenue: number;
  profitMargin: number;
  stockTurnover: number;
}

const Reports: React.FC<ReportsProps> = ({ products, orders, users }) => {
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [activeReport, setActiveReport] = useState('overview');

  // Calculs des données
  const filteredOrders = orders.filter(order => {
    const orderDate = new Date(order.createdAt || '');
    const startDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);
    return orderDate >= startDate && orderDate <= endDate;
  });

  const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.total, 0);
  const totalOrders = filteredOrders.length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  const activeCustomers = users.filter(u => u.role === 'wholesale_customer').length;

  // Données de vente par jour
  const salesData: SalesData[] = [];
  const days = Math.ceil((new Date(dateRange.end).getTime() - new Date(dateRange.start).getTime()) / (1000 * 60 * 60 * 24));
  
  for (let i = 0; i <= days; i++) {
    const date = new Date(new Date(dateRange.start).getTime() + i * 24 * 60 * 60 * 1000);
    const dateString = date.toISOString().split('T')[0];
    const dayOrders = filteredOrders.filter(order => order.createdAt?.startsWith(dateString));
    const dayRevenue = dayOrders.reduce((sum, order) => sum + order.total, 0);
    
    salesData.push({
      date: dateString,
      revenue: dayRevenue,
      orders: dayOrders.length,
      avgOrderValue: dayOrders.length > 0 ? dayRevenue / dayOrders.length : 0
    });
  }

  // Performance des produits
  const productPerformance: ProductPerformance[] = products.map(product => {
    // Simuler les données de vente (dans un vrai projet, ces données viendraient de la base de données)
    const sales = Math.floor(Math.random() * 50);
    const revenue = sales * product.price;
    const cost = product.supplierPrice || product.price * 0.6;
    const profitMargin = ((product.price - cost) / product.price) * 100;
    const stockTurnover = product.stock > 0 ? sales / product.stock : 0;

    return {
      product,
      totalSales: sales,
      revenue,
      profitMargin,
      stockTurnover
    };
  }).sort((a, b) => b.revenue - a.revenue);

  // Produits les plus vendus
  const topProducts = productPerformance.slice(0, 10);

  // Produits avec faible rotation
  const slowMovingProducts = productPerformance
    .filter(p => p.stockTurnover < 0.1)
    .slice(0, 10);

  // Alertes de stock
  const lowStockProducts = products.filter(p => p.stock <= (p.lowStockThreshold || 10));
  const outOfStockProducts = products.filter(p => p.stock === 0);

  const exportReport = () => {
    const reportData = {
      period: `${dateRange.start} à ${dateRange.end}`,
      summary: {
        totalRevenue,
        totalOrders,
        avgOrderValue,
        activeCustomers
      },
      topProducts: topProducts.slice(0, 5),
      lowStockProducts,
      salesData
    };

    const csvContent = [
      'RAPPORT DE VENTES ET INVENTAIRE',
      `Période: ${reportData.period}`,
      '',
      'RÉSUMÉ EXÉCUTIF',
      `Chiffre d'affaires total,${totalRevenue.toFixed(2)} CAD`,
      `Nombre de commandes,${totalOrders}`,
      `Valeur moyenne des commandes,${avgOrderValue.toFixed(2)} CAD`,
      `Clients actifs,${activeCustomers}`,
      '',
      'TOP 5 PRODUITS',
      'Nom,Ventes,Chiffre d\'affaires,Marge (%)',
      ...topProducts.slice(0, 5).map(p => 
        `"${p.product.name}",${p.totalSales},${p.revenue.toFixed(2)},${p.profitMargin.toFixed(1)}`
      ),
      '',
      'ALERTES STOCK',
      'Produit,Stock actuel,Seuil d\'alerte',
      ...lowStockProducts.map(p => 
        `"${p.name}",${p.stock},${p.lowStockThreshold || 10}`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rapport_${dateRange.start}_${dateRange.end}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Rapports et Analyses</h2>
          <p className="text-sm text-gray-600">
            Analyses de performance et insights business
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-gray-400" />
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
            />
            <span className="text-gray-500">à</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
            />
          </div>
          
          <button
            onClick={exportReport}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', label: 'Vue d\'ensemble', icon: BarChart3 },
            { id: 'products', label: 'Performance produits', icon: Package },
            { id: 'inventory', label: 'Analyse inventaire', icon: TrendingUp },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveReport(tab.id)}
              className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                activeReport === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-5 w-5 mr-2" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeReport === 'overview' && (
        <div className="space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <DollarSign className="h-6 w-6 text-green-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Chiffre d'Affaires
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {totalRevenue.toFixed(2)} CAD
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
                    <ShoppingCart className="h-6 w-6 text-blue-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Commandes
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {totalOrders}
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
                    <TrendingUp className="h-6 w-6 text-purple-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Panier Moyen
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {avgOrderValue.toFixed(2)} CAD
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
                    <Users className="h-6 w-6 text-yellow-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Clients Actifs
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {activeCustomers}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sales Chart */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Évolution des ventes</h3>
            <div className="h-64 flex items-end space-x-1">
              {salesData.slice(-14).map((data, index) => {
                const maxRevenue = Math.max(...salesData.map(d => d.revenue));
                const height = maxRevenue > 0 ? (data.revenue / maxRevenue) * 100 : 0;
                
                return (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <div
                      className="w-full bg-blue-500 rounded-t"
                      style={{ height: `${Math.max(height, 2)}%` }}
                      title={`${data.date}: ${data.revenue.toFixed(2)} CAD`}
                    />
                    <div className="text-xs text-gray-500 mt-2 transform -rotate-45 origin-top-left">
                      {new Date(data.date).toLocaleDateString('fr-CA', { month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Alerts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Alertes Stock</h3>
              {lowStockProducts.length === 0 ? (
                <p className="text-gray-500">Tous les stocks sont OK</p>
              ) : (
                <div className="space-y-2">
                  {lowStockProducts.slice(0, 5).map(product => (
                    <div key={product.id} className="flex items-center justify-between p-2 bg-yellow-50 rounded">
                      <span className="text-sm text-gray-900">{product.name}</span>
                      <span className="text-sm text-yellow-600">
                        Stock: {product.stock}
                      </span>
                    </div>
                  ))}
                  {lowStockProducts.length > 5 && (
                    <p className="text-sm text-gray-500">
                      +{lowStockProducts.length - 5} autres produits
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Top Produits</h3>
              <div className="space-y-2">
                {topProducts.slice(0, 5).map((item, index) => (
                  <div key={item.product.id} className="flex items-center justify-between p-2 bg-green-50 rounded">
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-gray-900 mr-2">
                        #{index + 1}
                      </span>
                      <span className="text-sm text-gray-900">{item.product.name}</span>
                    </div>
                    <span className="text-sm text-green-600">
                      {item.revenue.toFixed(0)} CAD
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Products Tab */}
      {activeReport === 'products' && (
        <div className="space-y-6">
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Performance des Produits
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                Classés par chiffre d'affaires généré
              </p>
            </div>
            <ul className="divide-y divide-gray-200">
              {topProducts.slice(0, 20).map((item, index) => (
                <li key={item.product.id} className="px-4 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        <span className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-blue-100 text-blue-800 text-sm font-medium">
                          {index + 1}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {item.product.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {item.product.category} • Stock: {item.product.stock}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-6 text-sm text-gray-500">
                      <div className="text-right">
                        <p className="text-gray-900 font-medium">{item.totalSales} ventes</p>
                        <p>{item.revenue.toFixed(2)} CAD</p>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-900 font-medium">{item.profitMargin.toFixed(1)}% marge</p>
                        <p>Rotation: {item.stockTurnover.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Inventory Tab */}
      {activeReport === 'inventory' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Slow Moving Products */}
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Produits à Rotation Lente
              </h3>
              {slowMovingProducts.length === 0 ? (
                <p className="text-gray-500">Tous les produits ont une bonne rotation</p>
              ) : (
                <div className="space-y-3">
                  {slowMovingProducts.map(item => (
                    <div key={item.product.id} className="flex items-center justify-between p-3 border border-orange-200 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{item.product.name}</p>
                        <p className="text-xs text-gray-500">Stock: {item.product.stock}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-orange-600">
                          Rotation: {item.stockTurnover.toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {item.totalSales} ventes
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Out of Stock */}
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Ruptures de Stock
              </h3>
              {outOfStockProducts.length === 0 ? (
                <p className="text-gray-500">Aucune rupture de stock</p>
              ) : (
                <div className="space-y-3">
                  {outOfStockProducts.map(product => (
                    <div key={product.id} className="flex items-center justify-between p-3 border border-red-200 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{product.name}</p>
                        <p className="text-xs text-gray-500">{product.category}</p>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                          Stock: 0
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Inventory Value */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Valeur de l'Inventaire</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">
                  {products.reduce((sum, p) => sum + (p.stock * p.price), 0).toFixed(0)} CAD
                </p>
                <p className="text-sm text-gray-500">Valeur de vente totale</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">
                  {products.reduce((sum, p) => sum + (p.stock * (p.supplierPrice || p.price * 0.6)), 0).toFixed(0)} CAD
                </p>
                <p className="text-sm text-gray-500">Valeur d'achat estimée</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">
                  {products.reduce((sum, p) => sum + p.stock, 0)}
                </p>
                <p className="text-sm text-gray-500">Unités en stock</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
