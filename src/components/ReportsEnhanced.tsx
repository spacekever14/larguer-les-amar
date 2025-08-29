import React, { useState, useEffect } from 'react';
import { 
  BarChart3, TrendingUp, Calendar, 
  Package, DollarSign, Users, ShoppingCart, 
  Download, AlertTriangle, Star, Award,
  ArrowUp, ArrowDown, Activity, Target
} from 'lucide-react';
import { reportsService, ReportOverview, SalesTimeline, ProductPerformanceResponse, InventoryAnalysis, TopProductsResponse, CustomerAnalysis } from '../services/reportsService';

interface ReportsEnhancedProps {
  products: any[];
  orders: any[];
  users: any[];
}

const ReportsEnhanced: React.FC<ReportsEnhancedProps> = () => {
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [activeReport, setActiveReport] = useState('overview');
  const [loading, setLoading] = useState(false);
  
  // États pour les données
  const [overview, setOverview] = useState<ReportOverview | null>(null);
  const [salesTimeline, setSalesTimeline] = useState<SalesTimeline | null>(null);
  const [productPerformance, setProductPerformance] = useState<ProductPerformanceResponse | null>(null);
  const [inventoryAnalysis, setInventoryAnalysis] = useState<InventoryAnalysis | null>(null);
  const [topProducts, setTopProducts] = useState<TopProductsResponse | null>(null);
  const [customerAnalysis, setCustomerAnalysis] = useState<CustomerAnalysis | null>(null);

  // Charger les données lors du changement de dates
  useEffect(() => {
    loadReportData();
  }, [dateRange]);

  const loadReportData = async () => {
    setLoading(true);
    try {
      const [
        overviewData,
        timelineData,
        performanceData,
        inventoryData,
        topProductsData,
        customerData
      ] = await Promise.all([
        reportsService.getOverview(dateRange.start, dateRange.end),
        reportsService.getSalesTimeline(dateRange.start, dateRange.end),
        reportsService.getProductPerformance(dateRange.start, dateRange.end),
        reportsService.getInventoryAnalysis(),
        reportsService.getTopProducts(dateRange.start, dateRange.end),
        reportsService.getCustomerAnalysis(dateRange.start, dateRange.end)
      ]);

      setOverview(overviewData);
      setSalesTimeline(timelineData);
      setProductPerformance(performanceData);
      setInventoryAnalysis(inventoryData);
      setTopProducts(topProductsData);
      setCustomerAnalysis(customerData);
    } catch (error) {
      console.error('Error loading report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await reportsService.exportReport(dateRange.start, dateRange.end, 'csv');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `rapport_${dateRange.start}_${dateRange.end}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting report:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  if (loading && !overview) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Rapports et Analyses</h2>
          <p className="text-sm text-gray-600">
            Analyses de performance basées sur les données réelles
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
            onClick={handleExport}
            disabled={loading}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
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
            { id: 'sales', label: 'Ventes', icon: TrendingUp },
            { id: 'products', label: 'Produits', icon: Package },
            { id: 'inventory', label: 'Inventaire', icon: Activity },
            { id: 'customers', label: 'Clients', icon: Users },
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

      {/* Vue d'ensemble */}
      {activeReport === 'overview' && overview && (
        <div className="space-y-6">
          {/* KPIs principaux */}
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
                        {formatCurrency(overview.revenue.total)}
                      </dd>
                      <dd className="text-xs text-gray-500">
                        Panier moyen: {formatCurrency(overview.revenue.avgOrderValue)}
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
                        {overview.orders.total}
                      </dd>
                      <dd className="text-xs text-gray-500">
                        {overview.orders.avgPerDay.toFixed(1)}/jour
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
                    <Users className="h-6 w-6 text-purple-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Clients
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {overview.customers.active}/{overview.customers.total}
                      </dd>
                      <dd className="text-xs text-gray-500">
                        Taux: {formatPercent(overview.customers.conversionRate)}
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
                    <Package className="h-6 w-6 text-yellow-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Inventaire
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {formatCurrency(overview.inventory.sellValue)}
                      </dd>
                      <dd className="text-xs text-gray-500">
                        {overview.inventory.totalUnits} unités
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Graphique des ventes */}
          {salesTimeline && (
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Évolution des ventes</h3>
              <div className="h-64 flex items-end space-x-1">
                {salesTimeline.data.slice(-14).map((data, index) => {
                  const maxRevenue = Math.max(...salesTimeline.data.map(d => d.revenue));
                  const height = maxRevenue > 0 ? (data.revenue / maxRevenue) * 100 : 0;
                  
                  return (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div
                        className="w-full bg-blue-500 rounded-t hover:bg-blue-600 transition-colors cursor-pointer"
                        style={{ height: `${Math.max(height, 2)}%` }}
                        title={`${data.period}: ${formatCurrency(data.revenue)} (${data.orders} commandes)`}
                      />
                      <div className="text-xs text-gray-500 mt-2 transform -rotate-45 origin-top-left">
                        {new Date(data.period).toLocaleDateString('fr-CA', { month: 'short', day: 'numeric' })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Alertes et indicateurs */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Alertes stock */}
            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Alertes Stock</h3>
                <AlertTriangle className="h-5 w-5 text-yellow-500" />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Ruptures de stock</span>
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                    {overview.inventory.outOfStock}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Stock faible</span>
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                    {overview.inventory.lowStock}
                  </span>
                </div>
              </div>
            </div>

            {/* Rentabilité */}
            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Rentabilité</h3>
                <Target className="h-5 w-5 text-green-500" />
              </div>
              <div className="space-y-3">
                <div>
                  <span className="text-sm text-gray-600">Profit potentiel</span>
                  <p className="text-xl font-semibold text-green-600">
                    {formatCurrency(overview.inventory.potentialProfit)}
                  </p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Marge théorique</span>
                  <p className="text-sm text-gray-900">
                    {formatPercent((overview.inventory.potentialProfit / overview.inventory.sellValue) * 100)}
                  </p>
                </div>
              </div>
            </div>

            {/* Top performances */}
            {topProducts && (
              <div className="bg-white shadow rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Top Produits</h3>
                  <Star className="h-5 w-5 text-yellow-500" />
                </div>
                <div className="space-y-2">
                  {topProducts.data.slice(0, 3).map((product, index) => (
                    <div key={product.id} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-blue-100 text-blue-800 text-xs font-medium mr-2">
                          {index + 1}
                        </span>
                        <span className="text-sm text-gray-900 truncate">
                          {product.name}
                        </span>
                      </div>
                      <span className="text-sm text-green-600 font-medium">
                        {formatCurrency(product.revenue)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Autres onglets - à implémenter selon les besoins */}
      {activeReport !== 'overview' && (
        <div className="bg-white shadow rounded-lg p-6">
          <div className="text-center py-12">
            <Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {activeReport === 'sales' && 'Analyse des Ventes'}
              {activeReport === 'products' && 'Performance des Produits'}
              {activeReport === 'inventory' && 'Analyse de l\'Inventaire'}
              {activeReport === 'customers' && 'Analyse des Clients'}
            </h3>
            <p className="text-gray-500">
              Fonctionnalité en cours de développement avec données réelles
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsEnhanced;
