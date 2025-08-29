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
  averageSessionDuration: string | number;
  topPages: Array<{
    url: string;
    title: string;
    activeVisitors: number;
  }>;
}

export interface TimelineData {
  date: string;
  period: string;
  views: number;
  visitors: number;
  likes: number;
  comments: number;
  groupBy: 'day' | 'week' | 'month';
}

export interface TimelineResponse {
  success: boolean;
  period: string;
  groupBy: 'day' | 'week' | 'month';
  data: TimelineData[];
  totalDays: number;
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
      // Retourner des données vides en cas d'erreur
      return {
        views: 0,
        visitors: 0,
        likes: 0,
        comments: 0,
        trend: { views: 0, visitors: 0, likes: 0, comments: 0 }
      };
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
      return { period, data: [] };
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
      return [];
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
      return [];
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
      return [];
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
      return [];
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
      return [];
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
      return [];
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
      return { currentVisitors: 0, viewsPerMinute: 0, bounceRate: 0, averageSessionDuration: "0:00", topPages: [] };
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
      return [];
    }
  }

  // Obtenir les données d'évolution temporelle (timeline)
  async getTimelineData(period: '7d' | '30d' | '90d' | '365d' = '30d'): Promise<TimelineResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/timeline?period=${period}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch timeline data');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching timeline data:', error);
      // Retourner des données vides en cas d'erreur
      return { success: true, period, groupBy: "day", data: [], totalDays: 0 };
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
}
export const visitStatsService = new VisitStatsService();
