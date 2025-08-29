import { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Eye, 
  Globe, 
  Clock,
  MousePointer,
  Monitor,
  Smartphone,
  Tablet,
  Search,
  ExternalLink,
  RefreshCw,
  Download,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { visitStatsService, CountryStats, ReferrerStats, PostStats, SearchTermStats, DeviceStats, RealtimeStats, TimelineData } from '../services/visitStatsService';

const VisitStats = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | '365d'>('30d');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showDetails, setShowDetails] = useState({
    countries: false,
    referrers: false,
    posts: false,
    searchTerms: false,
    devices: false
  });

  // États pour les données réelles de l'API
  const [stats, setStats] = useState({
    views: 0,
    visitors: 0,
    likes: 0,
    comments: 0,
    trend: { views: 0, visitors: 0, likes: 0, comments: 0 }
  });
  const [countries, setCountries] = useState<CountryStats[]>([]);
  const [referrers, setReferrers] = useState<ReferrerStats[]>([]);
  const [posts, setPosts] = useState<PostStats[]>([]);
  const [searchTerms, setSearchTerms] = useState<SearchTermStats[]>([]);
  const [devices, setDevices] = useState<DeviceStats[]>([]);
  const [realtimeStats, setRealtimeStats] = useState<RealtimeStats>({
    currentVisitors: 0,
    viewsPerMinute: 0,
    bounceRate: 0,
    averageSessionDuration: '0:00',
    topPages: []
  });

  // État pour les données d'évolution (remplace les données simulées)
  const [timelineData, setTimelineData] = useState<TimelineData[]>([]);
  const [timelineLoading, setTimelineLoading] = useState(true);

  // Charger les données depuis l'API
  useEffect(() => {
    loadStats();
  }, [selectedPeriod]);

  // Charger les données temps réel toutes les 30 secondes
  useEffect(() => {
    loadRealtimeStats();
    const interval = setInterval(loadRealtimeStats, 30000); // 30 secondes
    return () => clearInterval(interval);
  }, []);

  const loadRealtimeStats = async () => {
    try {
      const realtimeData = await visitStatsService.getRealtimeStats();
      setRealtimeStats(realtimeData);
    } catch (error) {
      console.error('❌ Erreur lors du chargement des stats temps réel:', error);
    }
  };

  const loadStats = async () => {
    setLoading(true);
    setTimelineLoading(true);
    try {
      console.log('🔄 Chargement des statistiques...');
      
      // Charger toutes les données en parallèle
      const [
        statsData,
        countriesData,
        referrersData,
        postsData,
        searchTermsData,
        devicesData,
        timelineResponse
      ] = await Promise.all([
        visitStatsService.getStats(selectedPeriod),
        visitStatsService.getCountryStats(selectedPeriod),
        visitStatsService.getReferrerStats(selectedPeriod),
        visitStatsService.getPostStats(selectedPeriod),
        visitStatsService.getSearchTermStats(selectedPeriod),
        visitStatsService.getDeviceStats(selectedPeriod),
        visitStatsService.getTimelineData(selectedPeriod)
      ]);

      console.log('📊 Données reçues:', { statsData, countriesData, referrersData, postsData, timelineResponse });

      setStats(statsData);
      setCountries(countriesData);
      setReferrers(referrersData);
      setPosts(postsData);
      setSearchTerms(searchTermsData);
      setDevices(devicesData);
      setTimelineData(timelineResponse.data);
    } catch (error) {
      console.error('❌ Erreur chargement stats:', error);
    } finally {
      setLoading(false);
      setTimelineLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([
      loadStats(),
      loadRealtimeStats()
    ]);
    setIsRefreshing(false);
  };

  const handleExport = async (format: 'csv' | 'json' = 'csv') => {
    try {
      const blob = await visitStatsService.exportStats(selectedPeriod, format);
      
      // Créer un lien de téléchargement
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `visit-stats-${selectedPeriod}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('❌ Erreur lors de l\'export:', error);
      alert('Erreur lors de l\'export des données');
    }
  };

  const toggleDetails = (section: keyof typeof showDetails) => {
    setShowDetails(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const StatCard = ({ title, value, trend, icon: Icon, color }: {
    title: string;
    value: number;
    trend: number;
    icon: any;
    color: string;
  }) => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value.toLocaleString()}</p>
          <div className="flex items-center mt-2">
            {trend > 0 ? (
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
            )}
            <span className={`text-sm font-medium ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {Math.abs(trend)}%
            </span>
            <span className="text-sm text-gray-500 ml-1">vs période précédente</span>
          </div>
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* En-tête avec contrôles */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Statistiques de Visite</h2>
          <p className="text-sm text-gray-600">Analyse détaillée du trafic de votre site</p>
        </div>
        <div className="flex items-center space-x-4">
          {/* Sélecteur de période */}
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="7d">7 derniers jours</option>
            <option value="30d">30 derniers jours</option>
            <option value="90d">90 derniers jours</option>
            <option value="365d">365 derniers jours</option>
          </select>
          
          {/* Bouton de rafraîchissement */}
          <button
            onClick={handleRefresh}
            disabled={isRefreshing || loading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${(isRefreshing || loading) ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Chargement...' : isRefreshing ? 'Actualisation...' : 'Actualiser'}</span>
          </button>
          
          {/* Bouton d'export */}
          <button 
            onClick={() => handleExport('csv')}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
          >
            <Download className="h-4 w-4" />
            <span>Exporter</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-2 text-lg text-gray-600">Chargement des statistiques...</span>
        </div>
      ) : (
        <>
      {/* Cartes de statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Vues totales"
          value={stats.views}
          trend={stats.trend.views}
          icon={Eye}
          color="bg-blue-500"
        />
        <StatCard
          title="Visiteurs uniques"
          value={stats.visitors}
          trend={stats.trend.visitors}
          icon={Users}
          color="bg-green-500"
        />
        <StatCard
          title="J'aime"
          value={stats.likes}
          trend={stats.trend.likes}
          icon={TrendingUp}
          color="bg-purple-500"
        />
        <StatCard
          title="Commentaires"
          value={stats.comments}
          trend={stats.trend.comments}
          icon={MousePointer}
          color="bg-orange-500"
        />
      </div>

      {/* Graphique des visites */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Évolution des visites</h3>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
              <span>Vues</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
              <span>Visiteurs</span>
            </div>
          </div>
        </div>
        
        {/* Graphique simplifié */}
        {timelineLoading ? (
          <div className="h-64 flex items-center justify-center">
            <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
            <span className="ml-2 text-gray-500">Chargement des données d'évolution...</span>
          </div>
        ) : timelineData.length === 0 ? (
          <div className="h-64 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <BarChart3 className="h-12 w-12 mx-auto mb-2 text-gray-300" />
              <p>Aucune donnée d'évolution disponible</p>
              <p className="text-sm">Les données apparaîtront une fois que vous aurez des visites</p>
            </div>
          </div>
        ) : (
          <div className="h-64 flex items-end justify-between space-x-2">
            {timelineData.map((day, index) => {
              // Calculer les hauteurs proportionnelles
              const maxViews = Math.max(...timelineData.map(d => d.views));
              const maxVisitors = Math.max(...timelineData.map(d => d.visitors));
              const viewHeight = maxViews > 0 ? (day.views / maxViews) * 150 : 0;
              const visitorHeight = maxVisitors > 0 ? (day.visitors / maxVisitors) * 100 : 0;
              
              return (
                <div key={index} className="flex-1 flex flex-col items-center group">
                  <div className="w-full flex flex-col items-center space-y-1 relative">
                    {/* Tooltip au hover */}
                    <div className="absolute -top-20 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10 whitespace-nowrap">
                      <div>📅 {new Date(day.date).toLocaleDateString('fr-FR')}</div>
                      <div>👁️ {day.views} vues</div>
                      <div>👥 {day.visitors} visiteurs</div>
                      {day.likes > 0 && <div>❤️ {day.likes} likes</div>}
                      {day.comments > 0 && <div>💬 {day.comments} commentaires</div>}
                    </div>
                    
                    {/* Barres du graphique */}
                    <div 
                      className="w-full bg-blue-500 rounded-t transition-all duration-300 hover:bg-blue-600"
                      style={{ height: `${viewHeight}px`, minHeight: day.views > 0 ? '3px' : '0px' }}
                    ></div>
                    <div 
                      className="w-full bg-green-500 rounded-t transition-all duration-300 hover:bg-green-600"
                      style={{ height: `${visitorHeight}px`, minHeight: day.visitors > 0 ? '2px' : '0px' }}
                    ></div>
                  </div>
                  <div className="text-xs text-gray-500 mt-2 transform rotate-45">
                    {new Date(day.date).getDate()}/{new Date(day.date).getMonth() + 1}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Grille de statistiques détaillées */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Pays/Régions */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Globe className="h-5 w-5 mr-2" />
              Pays et régions
            </h3>
            <button 
              onClick={() => toggleDetails('countries')}
              className="text-blue-600 hover:text-blue-800"
            >
              {showDetails.countries ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
            </button>
          </div>
          <div className="space-y-3">
            {countries.slice(0, showDetails.countries ? countries.length : 3).map((country, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="text-lg mr-2">{country.flag}</span>
                  <span className="text-sm font-medium">{country.country}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-20 h-2 bg-gray-200 rounded-full">
                    <div 
                      className="h-2 bg-blue-500 rounded-full"
                      style={{ width: `${country.percentage}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-12">{country.views}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sources de trafic */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <ExternalLink className="h-5 w-5 mr-2" />
              Sources de trafic
            </h3>
            <button 
              onClick={() => toggleDetails('referrers')}
              className="text-blue-600 hover:text-blue-800"
            >
              {showDetails.referrers ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
            </button>
          </div>
          <div className="space-y-3">
            {referrers.slice(0, showDetails.referrers ? referrers.length : 3).map((referrer, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm font-medium">{referrer.source}</span>
                <div className="flex items-center space-x-2">
                  <div className="w-20 h-2 bg-gray-200 rounded-full">
                    <div 
                      className="h-2 bg-green-500 rounded-full"
                      style={{ width: `${referrer.percentage}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-12">{referrer.views}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Articles populaires */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <BarChart3 className="h-5 w-5 mr-2" />
              Articles populaires
            </h3>
            <button 
              onClick={() => toggleDetails('posts')}
              className="text-blue-600 hover:text-blue-800"
            >
              {showDetails.posts ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
            </button>
          </div>
          <div className="space-y-3">
            {posts.slice(0, showDetails.posts ? posts.length : 3).map((post, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{post.title}</p>
                  <p className="text-xs text-gray-500">{post.url}</p>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <div className="w-16 h-2 bg-gray-200 rounded-full">
                    <div 
                      className="h-2 bg-purple-500 rounded-full"
                      style={{ width: `${post.percentage}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-10">{post.views}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Termes de recherche */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Search className="h-5 w-5 mr-2" />
              Termes de recherche
            </h3>
            <button 
              onClick={() => toggleDetails('searchTerms')}
              className="text-blue-600 hover:text-blue-800"
            >
              {showDetails.searchTerms ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
            </button>
          </div>
          <div className="space-y-3">
            {searchTerms.slice(0, showDetails.searchTerms ? searchTerms.length : 3).map((term, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm font-medium">{term.term}</span>
                <div className="flex items-center space-x-2">
                  <div className="w-20 h-2 bg-gray-200 rounded-full">
                    <div 
                      className="h-2 bg-orange-500 rounded-full"
                      style={{ width: `${term.percentage}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-12">{term.views}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Statistiques d'appareils */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Monitor className="h-5 w-5 mr-2" />
            Répartition par appareil
          </h3>
          <button 
            onClick={() => toggleDetails('devices')}
            className="text-blue-600 hover:text-blue-800"
          >
            {showDetails.devices ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {devices.map((device, index) => {
            const IconComponent = device.type === 'desktop' ? Monitor :
                                 device.type === 'mobile' ? Smartphone : Tablet;
            return (
              <div key={index} className="text-center">
                <div className="flex justify-center mb-3">
                  <div className="p-3 bg-gray-100 rounded-full">
                    <IconComponent className="h-6 w-6 text-gray-600" />
                  </div>
                </div>
                <h4 className="text-lg font-semibold text-gray-900">{device.type}</h4>
                <p className="text-2xl font-bold text-blue-600">{device.views.toLocaleString()}</p>
                <p className="text-sm text-gray-500">{device.percentage}% du trafic</p>
                <div className="mt-2 w-full h-2 bg-gray-200 rounded-full">
                  <div 
                    className="h-2 bg-blue-500 rounded-full transition-all duration-300"
                    style={{ width: `${device.percentage}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Résumé en temps réel */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Clock className="h-5 w-5 mr-2" />
          Activité en temps réel
          <div className="ml-2 h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Visiteurs actuels</p>
            <p className="text-2xl font-bold text-green-600">{realtimeStats.currentVisitors}</p>
            <p className="text-xs text-gray-500 mt-1">Dernières 5 minutes</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Vues/minute</p>
            <p className="text-2xl font-bold text-blue-600">{realtimeStats.viewsPerMinute}</p>
            <p className="text-xs text-gray-500 mt-1">Moyenne 10 min</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Taux de rebond</p>
            <p className="text-2xl font-bold text-orange-600">{realtimeStats.bounceRate}%</p>
            <p className="text-xs text-gray-500 mt-1">Dernière heure</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Temps moyen</p>
            <p className="text-2xl font-bold text-purple-600">{realtimeStats.averageSessionDuration}</p>
            <p className="text-xs text-gray-500 mt-1">Durée de session</p>
          </div>
        </div>
        
        {/* Pages populaires en temps réel */}
        {realtimeStats.topPages.length > 0 && (
          <div className="mt-6">
            <h4 className="text-md font-semibold text-gray-800 mb-3">Pages les plus visitées maintenant</h4>
            <div className="space-y-2">
              {realtimeStats.topPages.slice(0, 3).map((page, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="text-sm text-gray-700 truncate flex-1">{page.title || page.url}</span>
                  <span className="text-sm font-semibold text-green-600 ml-2">{page.activeVisitors} visiteurs</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
        </>
      )}
    </div>
  );
};

export default VisitStats;
