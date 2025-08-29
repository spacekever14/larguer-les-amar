// Service API pour les statistiques de visite - similaire à Jetpack Stats

export interface VisitStatsData {
  views: number;
  visitors: number;
  likes: number;
  comments: number;
  trend: {
    views: number;
    visitors: number;
    likes: number;
    comments: number;
  };
}

export interface CountryStats {
  country: string;
  countryCode: string;
  flag: string;
  views: number;
  percentage: number;
}

export interface ReferrerStats {
  source: string;
  views: number;
  percentage: number;
  type: 'search' | 'social' | 'direct' | 'referral';
}

export interface PostStats {
  id: number;
  title: string;
  url: string;
  views: number;
  percentage: number;
}

export interface SearchTermStats {
  term: string;
  views: number;
  percentage: number;
  engine: string;
}

export interface DeviceStats {
  type: 'desktop' | 'mobile' | 'tablet';
  views: number;
  percentage: number;
}

export interface BrowserStats {
  browser: string;
  version: string;
  views: number;
  percentage: number;
}

export interface TimeStats {
  hour: number;
  views: number;
  visitors: number;
}

export interface RealtimeStats {
  currentVisitors: number;
  viewsPerMinute: number;
  bounceRate: number;
  averageSessionDuration: number;
  topPages: Array<{
    url: string;
    title: string;
    activeVisitors: number;
  }>;
}

export interface PeriodStats {
  period: '7d' | '30d' | '90d' | '365d';
  data: Array<{
    date: string;
    views: number;
    visitors: number;
    likes: number;
    comments: number;
  }>;
}

class VisitStatsService {
  private baseUrl = '/api/visit-stats';

  // Obtenir les statistiques générales pour une période
  async getStats(period: '7d' | '30d' | '90d' | '365d' = '30d'): Promise<VisitStatsData> {
    try {
      const response = await fetch(`${this.baseUrl}/overview?period=${period}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch visit stats');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching visit stats:', error);
      // Retourner des données simulées en cas d'erreur
      return this.getMockStats();
    }
  }

  // Obtenir les données détaillées par période
  async getPeriodData(period: '7d' | '30d' | '90d' | '365d' = '30d'): Promise<PeriodStats> {
    try {
      const response = await fetch(`${this.baseUrl}/period?period=${period}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch period data');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching period data:', error);
      return this.getMockPeriodData(period);
    }
  }

  // Obtenir les statistiques par pays
  async getCountryStats(period: '7d' | '30d' | '90d' | '365d' = '30d'): Promise<CountryStats[]> {
    try {
      const response = await fetch(`${this.baseUrl}/countries?period=${period}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch country stats');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching country stats:', error);
      return this.getMockCountryStats();
    }
  }

  // Obtenir les sources de trafic
  async getReferrerStats(period: '7d' | '30d' | '90d' | '365d' = '30d'): Promise<ReferrerStats[]> {
    try {
      const response = await fetch(`${this.baseUrl}/referrers?period=${period}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch referrer stats');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching referrer stats:', error);
      return this.getMockReferrerStats();
    }
  }

  // Obtenir les articles populaires
  async getPostStats(period: '7d' | '30d' | '90d' | '365d' = '30d'): Promise<PostStats[]> {
    try {
      const response = await fetch(`${this.baseUrl}/posts?period=${period}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch post stats');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching post stats:', error);
      return this.getMockPostStats();
    }
  }

  // Obtenir les termes de recherche
  async getSearchTermStats(period: '7d' | '30d' | '90d' | '365d' = '30d'): Promise<SearchTermStats[]> {
    try {
      const response = await fetch(`${this.baseUrl}/search-terms?period=${period}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch search term stats');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching search term stats:', error);
      return this.getMockSearchTermStats();
    }
  }

  // Obtenir les statistiques d'appareils
  async getDeviceStats(period: '7d' | '30d' | '90d' | '365d' = '30d'): Promise<DeviceStats[]> {
    try {
      const response = await fetch(`${this.baseUrl}/devices?period=${period}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch device stats');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching device stats:', error);
      return this.getMockDeviceStats();
    }
  }

  // Obtenir les statistiques de navigateurs
  async getBrowserStats(period: '7d' | '30d' | '90d' | '365d' = '30d'): Promise<BrowserStats[]> {
    try {
      const response = await fetch(`${this.baseUrl}/browsers?period=${period}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch browser stats');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching browser stats:', error);
      return this.getMockBrowserStats();
    }
  }

  // Obtenir les statistiques en temps réel
  async getRealtimeStats(): Promise<RealtimeStats> {
    try {
      const response = await fetch(`${this.baseUrl}/realtime`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch realtime stats');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching realtime stats:', error);
      return this.getMockRealtimeStats();
    }
  }

  // Obtenir les statistiques horaires
  async getTimeStats(period: '7d' | '30d' = '7d'): Promise<TimeStats[]> {
    try {
      const response = await fetch(`${this.baseUrl}/time?period=${period}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch time stats');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching time stats:', error);
      return this.getMockTimeStats();
    }
  }

  // Exporter les données
  async exportStats(period: '7d' | '30d' | '90d' | '365d', format: 'csv' | 'json' = 'csv'): Promise<Blob> {
    try {
      const response = await fetch(`${this.baseUrl}/export?period=${period}&format=${format}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to export stats');
      }
      
      return await response.blob();
    } catch (error) {
      console.error('Error exporting stats:', error);
      throw error;
    }
  }

  // Données simulées
  private getMockStats(): VisitStatsData {
    return {
      views: 2534,
      visitors: 1567,
      likes: 189,
      comments: 156,
      trend: {
        views: 12.5,
        visitors: 8.3,
        likes: -2.1,
        comments: 15.7
      }
    };
  }

  private getMockPeriodData(period: string): PeriodStats {
    const days = period === '7d' ? 7 : period === '30d' ? 30 : period === '90d' ? 90 : 365;
    const data = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      data.push({
        date: date.toISOString().split('T')[0],
        views: Math.floor(Math.random() * 300) + 100,
        visitors: Math.floor(Math.random() * 200) + 50,
        likes: Math.floor(Math.random() * 30) + 5,
        comments: Math.floor(Math.random() * 25) + 3
      });
    }
    
    return { period: period as any, data };
  }

  private getMockCountryStats(): CountryStats[] {
    return [
      { country: 'Canada', countryCode: 'CA', flag: '🇨🇦', views: 456, percentage: 35.2 },
      { country: 'États-Unis', countryCode: 'US', flag: '🇺🇸', views: 234, percentage: 18.1 },
      { country: 'France', countryCode: 'FR', flag: '🇫🇷', views: 189, percentage: 14.6 },
      { country: 'Royaume-Uni', countryCode: 'GB', flag: '🇬🇧', views: 156, percentage: 12.0 },
      { country: 'Allemagne', countryCode: 'DE', flag: '🇩🇪', views: 134, percentage: 10.3 },
      { country: 'Autres', countryCode: 'XX', flag: '🌍', views: 126, percentage: 9.8 }
    ];
  }

  private getMockReferrerStats(): ReferrerStats[] {
    return [
      { source: 'Google', views: 567, percentage: 43.8, type: 'search' },
      { source: 'Direct', views: 298, percentage: 23.0, type: 'direct' },
      { source: 'Facebook', views: 187, percentage: 14.4, type: 'social' },
      { source: 'Twitter', views: 123, percentage: 9.5, type: 'social' },
      { source: 'LinkedIn', views: 89, percentage: 6.9, type: 'social' },
      { source: 'Autres', views: 31, percentage: 2.4, type: 'referral' }
    ];
  }

  private getMockPostStats(): PostStats[] {
    return [
      { id: 1, title: 'Guide complet de l\'aquariophilie', url: '/guide-aquariophilie', views: 234, percentage: 18.1 },
      { id: 2, title: 'Top 10 des poissons tropicaux', url: '/poissons-tropicaux', views: 189, percentage: 14.6 },
      { id: 3, title: 'Maintenance d\'aquarium récifal', url: '/aquarium-recifal', views: 156, percentage: 12.0 },
      { id: 4, title: 'Équipement essentiel', url: '/equipement', views: 134, percentage: 10.3 },
      { id: 5, title: 'Plantes aquatiques', url: '/plantes', views: 98, percentage: 7.6 }
    ];
  }

  private getMockSearchTermStats(): SearchTermStats[] {
    return [
      { term: 'aquarium poisson', views: 123, percentage: 19.2, engine: 'Google' },
      { term: 'équipement aquariophilie', views: 89, percentage: 13.9, engine: 'Google' },
      { term: 'poisson tropical', views: 67, percentage: 10.5, engine: 'Bing' },
      { term: 'filtre aquarium', views: 45, percentage: 7.0, engine: 'Google' },
      { term: 'plante aquatique', views: 34, percentage: 5.3, engine: 'DuckDuckGo' }
    ];
  }

  private getMockDeviceStats(): DeviceStats[] {
    return [
      { type: 'desktop', views: 689, percentage: 53.2 },
      { type: 'mobile', views: 456, percentage: 35.2 },
      { type: 'tablet', views: 150, percentage: 11.6 }
    ];
  }

  private getMockBrowserStats(): BrowserStats[] {
    return [
      { browser: 'Chrome', version: '120.0', views: 789, percentage: 60.9 },
      { browser: 'Firefox', version: '121.0', views: 234, percentage: 18.1 },
      { browser: 'Safari', version: '17.2', views: 156, percentage: 12.0 },
      { browser: 'Edge', version: '120.0', views: 89, percentage: 6.9 },
      { browser: 'Autres', version: 'Various', views: 27, percentage: 2.1 }
    ];
  }

  private getMockRealtimeStats(): RealtimeStats {
    return {
      currentVisitors: 23,
      viewsPerMinute: 5.2,
      bounceRate: 45.3,
      averageSessionDuration: 154, // en secondes
      topPages: [
        { url: '/guide-aquariophilie', title: 'Guide complet de l\'aquariophilie', activeVisitors: 8 },
        { url: '/poissons-tropicaux', title: 'Top 10 des poissons tropicaux', activeVisitors: 5 },
        { url: '/equipement', title: 'Équipement essentiel', activeVisitors: 4 },
        { url: '/aquarium-recifal', title: 'Maintenance d\'aquarium récifal', activeVisitors: 3 },
        { url: '/plantes', title: 'Plantes aquatiques', activeVisitors: 3 }
      ]
    };
  }

  private getMockTimeStats(): TimeStats[] {
    const stats = [];
    for (let hour = 0; hour < 24; hour++) {
      stats.push({
        hour,
        views: Math.floor(Math.random() * 100) + 20,
        visitors: Math.floor(Math.random() * 60) + 10
      });
    }
    return stats;
  }
}

export const visitStatsService = new VisitStatsService();
