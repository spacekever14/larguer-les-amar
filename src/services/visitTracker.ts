// Service de tracking des visiteurs - Collecte automatique de données
export class VisitTracker {
  private visitorId: string;
  private sessionId: string;
  private startTime: number;
  private lastActivityTime: number;
  private pageViews: number;
  private baseUrl: string;

  constructor() {
    this.baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
    this.startTime = Date.now();
    this.lastActivityTime = Date.now();
    this.pageViews = 0;
    
    // Générer ou récupérer l'ID du visiteur (persistant dans localStorage)
    this.visitorId = this.getOrCreateVisitorId();
    
    // Générer un nouvel ID de session à chaque visite
    this.sessionId = this.generateSessionId();
    
    // Initialiser le tracking
    this.initializeTracking();
  }

  private getOrCreateVisitorId(): string {
    let visitorId = localStorage.getItem('visitor_id');
    if (!visitorId) {
      visitorId = 'visitor_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('visitor_id', visitorId);
    }
    return visitorId;
  }

  private generateSessionId(): string {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  private initializeTracking() {
    // Tracker la page actuelle au chargement
    this.trackPageView();

    // Tracker les changements de page (SPA)
    this.setupSPATracking();

    // Tracker l'activité utilisateur
    this.setupActivityTracking();

    // Tracker la fermeture de session
    this.setupSessionEnd();
  }

  private setupSPATracking() {
    // Écouter les changements d'URL dans les SPA
    let currentUrl = window.location.href;
    
    // Observer les changements d'historique
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = (...args) => {
      originalPushState.apply(history, args);
      this.onUrlChange();
    };

    history.replaceState = (...args) => {
      originalReplaceState.apply(history, args);
      this.onUrlChange();
    };

    window.addEventListener('popstate', () => {
      this.onUrlChange();
    });

    // Vérifier périodiquement les changements d'URL (fallback)
    setInterval(() => {
      if (currentUrl !== window.location.href) {
        currentUrl = window.location.href;
        this.onUrlChange();
      }
    }, 1000);
  }

  private onUrlChange() {
    // Petite pause pour laisser le DOM se mettre à jour
    setTimeout(() => {
      this.trackPageView();
    }, 100);
  }

  private setupActivityTracking() {
    // Tracker l'activité utilisateur pour mettre à jour "temps réel"
    const activityEvents = ['click', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    
    const updateActivity = () => {
      this.lastActivityTime = Date.now();
      this.updateRealtimeStatus();
    };

    activityEvents.forEach(event => {
      document.addEventListener(event, updateActivity, { passive: true });
    });

    // Mettre à jour l'activité périodiquement
    setInterval(() => {
      this.updateRealtimeStatus();
    }, 30000); // Toutes les 30 secondes
  }

  private setupSessionEnd() {
    // Tracker la fin de session
    window.addEventListener('beforeunload', () => {
      this.endSession();
    });

    // Tracker l'inactivité (plus de 30 minutes sans activité)
    setInterval(() => {
      if (Date.now() - this.lastActivityTime > 30 * 60 * 1000) { // 30 minutes
        this.endSession();
      }
    }, 60000); // Vérifier toutes les minutes
  }

  public trackPageView() {
    const url = window.location.pathname + window.location.search;
    const title = document.title;
    const referrer = document.referrer || 'direct';
    const userAgent = navigator.userAgent;

    const data = {
      url,
      title,
      visitor_id: this.visitorId,
      session_id: this.sessionId,
      referrer,
      user_agent: userAgent
    };

    this.sendTrackingData('/visit-stats/track', data);
    this.pageViews++;
  }

  public trackInteraction(type: 'like' | 'comment' | 'share', content?: string) {
    const data = {
      page_url: window.location.pathname + window.location.search,
      visitor_id: this.visitorId,
      session_id: this.sessionId,
      interaction_type: type,
      content: content || ''
    };

    this.sendTrackingData('/visit-stats/interaction', data);
  }

  private updateRealtimeStatus() {
    // Mettre à jour le statut en temps réel (page actuelle)
    // const data = {
    //   visitor_id: this.visitorId,
    //   session_id: this.sessionId,
    //   current_page: window.location.pathname + window.location.search,
    //   last_activity: new Date().toISOString()
    // };

    // Note: Ceci pourrait être implémenté côté serveur si nécessaire
    // this.sendTrackingData('/visit-stats/realtime-update', data);
  }

  private endSession() {
    const sessionDuration = Date.now() - this.startTime;
    const isBounc = this.pageViews <= 1;

    const data = {
      session_id: this.sessionId,
      visitor_id: this.visitorId,
      duration: Math.floor(sessionDuration / 1000), // en secondes
      page_views_count: this.pageViews,
      bounce: isBounc
    };

    // Envoyer avec sendBeacon pour garantir l'envoi même si la page se ferme
    if (navigator.sendBeacon) {
      const formData = new FormData();
      formData.append('data', JSON.stringify(data));
      navigator.sendBeacon(`${this.baseUrl}/visit-stats/end-session`, formData);
    }
  }

  private async sendTrackingData(endpoint: string, data: any) {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        console.warn('Tracking failed:', response.status);
      }
    } catch (error) {
      // Erreur silencieuse - ne pas interrompre l'expérience utilisateur
      console.warn('Tracking error:', error);
    }
  }

  // Méthodes publiques pour les interactions manuelles
  public trackLike() {
    this.trackInteraction('like');
  }

  public trackComment(content: string) {
    this.trackInteraction('comment', content);
  }

  public trackShare() {
    this.trackInteraction('share');
  }

  // Informations de session pour debug
  public getSessionInfo() {
    return {
      visitorId: this.visitorId,
      sessionId: this.sessionId,
      pageViews: this.pageViews,
      sessionDuration: Date.now() - this.startTime,
      lastActivity: this.lastActivityTime
    };
  }
}

// Instance globale du tracker
export const visitTracker = new VisitTracker();

// Fonctions utilitaires pour une utilisation facile
export const trackPageView = () => visitTracker.trackPageView();
export const trackLike = () => visitTracker.trackLike();
export const trackComment = (content: string) => visitTracker.trackComment(content);
export const trackShare = () => visitTracker.trackShare();

// Auto-start du tracking
if (typeof window !== 'undefined') {
  console.log('📊 Visit tracking initialized');
}
