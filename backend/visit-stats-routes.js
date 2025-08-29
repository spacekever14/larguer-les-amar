// Routes pour les statistiques de visite - API complète similaire à Jetpack Stats
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const router = express.Router();

// Fonction utilitaire pour obtenir la période SQL
function getPeriodFilter(period) {
  const periodMap = {
    '7d': "datetime('now', '-7 days')",
    '30d': "datetime('now', '-30 days')",
    '90d': "datetime('now', '-90 days')",
    '365d': "datetime('now', '-365 days')"
  };
  return periodMap[period] || periodMap['30d'];
}

// Fonction pour détecter le type d'appareil depuis user_agent
function getDeviceType(userAgent) {
  if (!userAgent) return 'desktop';
  
  const ua = userAgent.toLowerCase();
  if (ua.includes('mobile') || ua.includes('iphone') || ua.includes('android')) {
    return 'mobile';
  } else if (ua.includes('tablet') || ua.includes('ipad')) {
    return 'tablet';
  }
  return 'desktop';
}

// Fonction pour détecter le navigateur depuis user_agent
function getBrowser(userAgent) {
  if (!userAgent) return 'unknown';
  
  const ua = userAgent.toLowerCase();
  if (ua.includes('chrome') && !ua.includes('edge')) return 'Chrome';
  if (ua.includes('firefox')) return 'Firefox';
  if (ua.includes('safari') && !ua.includes('chrome')) return 'Safari';
  if (ua.includes('edge')) return 'Edge';
  if (ua.includes('opera')) return 'Opera';
  return 'Autres';
}

// Middleware pour initialiser la base de données
router.use((req, res, next) => {
  req.db = new sqlite3.Database(path.join(__dirname, 'database.sqlite'));
  next();
});

// === ENDPOINTS API ===

// 1. Vue d'ensemble des statistiques
router.get('/overview', (req, res) => {
  const period = req.query.period || '30d';
  const periodFilter = getPeriodFilter(period);
  
  const queries = {
    // Vues totales
    views: `SELECT COUNT(*) as count FROM page_views WHERE created_at >= ${periodFilter}`,
    
    // Visiteurs uniques
    visitors: `SELECT COUNT(DISTINCT visitor_id) as count FROM page_views WHERE created_at >= ${periodFilter}`,
    
    // J'aime
    likes: `SELECT COUNT(*) as count FROM page_interactions WHERE interaction_type = 'like' AND created_at >= ${periodFilter}`,
    
    // Commentaires
    comments: `SELECT COUNT(*) as count FROM page_interactions WHERE interaction_type = 'comment' AND created_at >= ${periodFilter}`,
    
    // Tendances (comparaison avec période précédente)
    prevViews: `SELECT COUNT(*) as count FROM page_views WHERE created_at >= ${periodFilter.replace("'-", "'-" + (period === '7d' ? '14' : period === '30d' ? '60' : period === '90d' ? '180' : '730'))} AND created_at < ${periodFilter}`,
    
    prevVisitors: `SELECT COUNT(DISTINCT visitor_id) as count FROM page_views WHERE created_at >= ${periodFilter.replace("'-", "'-" + (period === '7d' ? '14' : period === '30d' ? '60' : period === '90d' ? '180' : '730'))} AND created_at < ${periodFilter}`,
    
    prevLikes: `SELECT COUNT(*) as count FROM page_interactions WHERE interaction_type = 'like' AND created_at >= ${periodFilter.replace("'-", "'-" + (period === '7d' ? '14' : period === '30d' ? '60' : period === '90d' ? '180' : '730'))} AND created_at < ${periodFilter}`,
    
    prevComments: `SELECT COUNT(*) as count FROM page_interactions WHERE interaction_type = 'comment' AND created_at >= ${periodFilter.replace("'-", "'-" + (period === '7d' ? '14' : period === '30d' ? '60' : period === '90d' ? '180' : '730'))} AND created_at < ${periodFilter}`
  };

  Promise.all([
    new Promise((resolve, reject) => req.db.get(queries.views, (err, row) => err ? reject(err) : resolve(row?.count || 0))),
    new Promise((resolve, reject) => req.db.get(queries.visitors, (err, row) => err ? reject(err) : resolve(row?.count || 0))),
    new Promise((resolve, reject) => req.db.get(queries.likes, (err, row) => err ? reject(err) : resolve(row?.count || 0))),
    new Promise((resolve, reject) => req.db.get(queries.comments, (err, row) => err ? reject(err) : resolve(row?.count || 0))),
    new Promise((resolve, reject) => req.db.get(queries.prevViews, (err, row) => err ? reject(err) : resolve(row?.count || 0))),
    new Promise((resolve, reject) => req.db.get(queries.prevVisitors, (err, row) => err ? reject(err) : resolve(row?.count || 0))),
    new Promise((resolve, reject) => req.db.get(queries.prevLikes, (err, row) => err ? reject(err) : resolve(row?.count || 0))),
    new Promise((resolve, reject) => req.db.get(queries.prevComments, (err, row) => err ? reject(err) : resolve(row?.count || 0)))
  ]).then(([views, visitors, likes, comments, prevViews, prevVisitors, prevLikes, prevComments]) => {
    
    const calculateTrend = (current, previous) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous * 100).toFixed(1);
    };

    res.json({
      views,
      visitors,
      likes,
      comments,
      trend: {
        views: parseFloat(calculateTrend(views, prevViews)),
        visitors: parseFloat(calculateTrend(visitors, prevVisitors)),
        likes: parseFloat(calculateTrend(likes, prevLikes)),
        comments: parseFloat(calculateTrend(comments, prevComments))
      }
    });
  }).catch(err => {
    console.error('Error fetching overview:', err);
    res.status(500).json({ error: 'Failed to fetch overview data' });
  });
});

// 2. Statistiques par pays
router.get('/countries', (req, res) => {
  const period = req.query.period || '30d';
  const periodFilter = getPeriodFilter(period);
  
  const query = `
    SELECT 
      country_code,
      COUNT(*) as views,
      COUNT(DISTINCT visitor_id) as visitors
    FROM page_views 
    WHERE created_at >= ${periodFilter} AND country_code IS NOT NULL
    GROUP BY country_code 
    ORDER BY views DESC
    LIMIT 10
  `;

  req.db.all(query, (err, rows) => {
    if (err) {
      console.error('Error fetching countries:', err);
      return res.status(500).json({ error: 'Failed to fetch country data' });
    }

    const total = rows.reduce((sum, row) => sum + row.views, 0);
    
    const countryNames = {
      'FR': { name: 'France', flag: '🇫🇷' },
      'CA': { name: 'Canada', flag: '🇨🇦' },
      'BE': { name: 'Belgique', flag: '🇧🇪' },
      'CH': { name: 'Suisse', flag: '🇨🇭' },
      'US': { name: 'États-Unis', flag: '🇺🇸' },
      'DE': { name: 'Allemagne', flag: '🇩🇪' },
      'GB': { name: 'Royaume-Uni', flag: '🇬🇧' },
      'ES': { name: 'Espagne', flag: '🇪🇸' },
      'IT': { name: 'Italie', flag: '🇮🇹' },
      'NL': { name: 'Pays-Bas', flag: '🇳🇱' }
    };

    const result = rows.map(row => ({
      country: countryNames[row.country_code]?.name || row.country_code,
      countryCode: row.country_code,
      flag: countryNames[row.country_code]?.flag || '🌍',
      views: row.views,
      percentage: total > 0 ? ((row.views / total) * 100).toFixed(1) : 0
    }));

    res.json(result);
  });
});

// 3. Sources de trafic (référents)
router.get('/referrers', (req, res) => {
  const period = req.query.period || '30d';
  const periodFilter = getPeriodFilter(period);
  
  const query = `
    SELECT 
      referrer,
      COUNT(*) as views
    FROM page_views 
    WHERE created_at >= ${periodFilter} AND referrer IS NOT NULL
    GROUP BY referrer 
    ORDER BY views DESC
    LIMIT 10
  `;

  req.db.all(query, (err, rows) => {
    if (err) {
      console.error('Error fetching referrers:', err);
      return res.status(500).json({ error: 'Failed to fetch referrer data' });
    }

    const total = rows.reduce((sum, row) => sum + row.views, 0);
    
    const getSourceType = (referrer) => {
      if (!referrer || referrer === 'direct') return 'direct';
      if (referrer.includes('google') || referrer.includes('bing') || referrer.includes('yahoo')) return 'search';
      if (referrer.includes('facebook') || referrer.includes('twitter') || referrer.includes('linkedin')) return 'social';
      return 'referral';
    };

    const getSourceName = (referrer) => {
      if (!referrer || referrer === 'direct') return 'Accès direct';
      if (referrer.includes('google')) return 'Google';
      if (referrer.includes('facebook')) return 'Facebook';
      if (referrer.includes('twitter')) return 'Twitter';
      if (referrer.includes('bing')) return 'Bing';
      if (referrer.includes('linkedin')) return 'LinkedIn';
      try {
        return new URL(referrer).hostname;
      } catch {
        return referrer;
      }
    };

    const result = rows.map(row => ({
      source: getSourceName(row.referrer),
      views: row.views,
      percentage: total > 0 ? ((row.views / total) * 100).toFixed(1) : 0,
      type: getSourceType(row.referrer)
    }));

    res.json(result);
  });
});

// 4. Articles/pages populaires
router.get('/posts', (req, res) => {
  const period = req.query.period || '30d';
  const periodFilter = getPeriodFilter(period);
  
  const query = `
    SELECT 
      url,
      title,
      COUNT(*) as views
    FROM page_views 
    WHERE created_at >= ${periodFilter}
    GROUP BY url, title 
    ORDER BY views DESC
    LIMIT 10
  `;

  req.db.all(query, (err, rows) => {
    if (err) {
      console.error('Error fetching posts:', err);
      return res.status(500).json({ error: 'Failed to fetch posts data' });
    }

    const total = rows.reduce((sum, row) => sum + row.views, 0);
    
    const result = rows.map((row, index) => ({
      id: index + 1,
      title: row.title || row.url,
      url: row.url,
      views: row.views,
      percentage: total > 0 ? ((row.views / total) * 100).toFixed(1) : 0
    }));

    res.json(result);
  });
});

// 5. Termes de recherche
router.get('/search-terms', (req, res) => {
  const period = req.query.period || '30d';
  const periodFilter = getPeriodFilter(period);
  
  const query = `
    SELECT 
      referrer as search_engine,
      COUNT(*) as views
    FROM page_views 
    WHERE created_at >= ${periodFilter} 
      AND referrer LIKE '%google%' 
      OR referrer LIKE '%bing%' 
      OR referrer LIKE '%yahoo%'
      OR referrer LIKE '%duckduckgo%'
    GROUP BY referrer 
    ORDER BY views DESC
    LIMIT 10
  `;

  req.db.all(query, (err, rows) => {
    if (err) {
      console.error('Error fetching search terms:', err);
      return res.status(500).json({ error: 'Failed to fetch search terms data' });
    }

    const total = rows.reduce((sum, row) => sum + row.views, 0);
    
    const result = rows.map(row => {
      // Extraire le moteur de recherche de l'URL
      let engine = 'Autre';
      if (row.search_engine.includes('google')) engine = 'Google';
      else if (row.search_engine.includes('bing')) engine = 'Bing';
      else if (row.search_engine.includes('yahoo')) engine = 'Yahoo';
      else if (row.search_engine.includes('duckduckgo')) engine = 'DuckDuckGo';
      
      return {
        term: `Recherche via ${engine}`,
        views: row.views,
        percentage: total > 0 ? ((row.views / total) * 100).toFixed(1) : 0,
        engine: engine
      };
    });

    res.json(result);
  });
});

// 6. Statistiques d'appareils
router.get('/devices', (req, res) => {
  const period = req.query.period || '30d';
  const periodFilter = getPeriodFilter(period);
  
  const query = `
    SELECT 
      device_type,
      COUNT(*) as views
    FROM page_views 
    WHERE created_at >= ${periodFilter}
    GROUP BY device_type 
    ORDER BY views DESC
  `;

  req.db.all(query, (err, rows) => {
    if (err) {
      console.error('Error fetching devices:', err);
      return res.status(500).json({ error: 'Failed to fetch device data' });
    }

    const total = rows.reduce((sum, row) => sum + row.views, 0);
    
    const result = rows.map(row => ({
      type: row.device_type,
      views: row.views,
      percentage: total > 0 ? ((row.views / total) * 100).toFixed(1) : 0
    }));

    res.json(result);
  });
});

// 7. Statistiques de navigateurs
router.get('/browsers', (req, res) => {
  const period = req.query.period || '30d';
  const periodFilter = getPeriodFilter(period);
  
  const query = `
    SELECT 
      browser,
      COUNT(*) as views
    FROM page_views 
    WHERE created_at >= ${periodFilter}
    GROUP BY browser 
    ORDER BY views DESC
    LIMIT 5
  `;

  req.db.all(query, (err, rows) => {
    if (err) {
      console.error('Error fetching browsers:', err);
      return res.status(500).json({ error: 'Failed to fetch browser data' });
    }

    const total = rows.reduce((sum, row) => sum + row.views, 0);
    
    const result = rows.map(row => ({
      browser: row.browser,
      version: 'Latest', // Simplification
      views: row.views,
      percentage: total > 0 ? ((row.views / total) * 100).toFixed(1) : 0
    }));

    res.json(result);
  });
});

// 8. Statistiques temps réel
router.get('/realtime', (req, res) => {
  // Visiteurs actuels (actifs dans les 5 dernières minutes)
  const realtimeQuery = `
    SELECT COUNT(DISTINCT visitor_id) as current_visitors
    FROM page_views 
    WHERE created_at >= datetime('now', '-5 minutes')
  `;

  // Vues par minute (dernières 10 minutes)
  const viewsPerMinuteQuery = `
    SELECT COUNT(*) as total_views
    FROM page_views 
    WHERE created_at >= datetime('now', '-10 minutes')
  `;

  // Taux de rebond (sessions avec une seule page)
  const bounceRateQuery = `
    SELECT 
      COUNT(*) as single_page_sessions,
      (SELECT COUNT(*) FROM visitor_sessions WHERE start_time >= datetime('now', '-1 hour')) as total_sessions
    FROM visitor_sessions 
    WHERE page_views_count = 1 AND start_time >= datetime('now', '-1 hour')
  `;

  // Durée de session moyenne (en secondes)
  const sessionDurationQuery = `
    SELECT AVG(duration) as avg_duration
    FROM visitor_sessions 
    WHERE duration > 0 AND start_time >= datetime('now', '-1 hour')
  `;

  // Pages populaires en temps réel
  const topPagesQuery = `
    SELECT 
      url,
      title,
      COUNT(DISTINCT visitor_id) as active_visitors
    FROM page_views 
    WHERE created_at >= datetime('now', '-10 minutes')
    GROUP BY url, title
    ORDER BY active_visitors DESC
    LIMIT 5
  `;

  Promise.all([
    new Promise((resolve, reject) => req.db.get(realtimeQuery, (err, row) => err ? reject(err) : resolve(row))),
    new Promise((resolve, reject) => req.db.get(viewsPerMinuteQuery, (err, row) => err ? reject(err) : resolve(row))),
    new Promise((resolve, reject) => req.db.get(bounceRateQuery, (err, row) => err ? reject(err) : resolve(row))),
    new Promise((resolve, reject) => req.db.get(sessionDurationQuery, (err, row) => err ? reject(err) : resolve(row))),
    new Promise((resolve, reject) => req.db.all(topPagesQuery, (err, rows) => err ? reject(err) : resolve(rows)))
  ]).then(([realtime, viewsData, bounceData, durationData, topPages]) => {
    const viewsPerMinute = viewsData.total_views > 0 ? (viewsData.total_views / 10).toFixed(1) : '0.0';
    const bounceRate = bounceData.total_sessions > 0 ? 
      ((bounceData.single_page_sessions / bounceData.total_sessions) * 100).toFixed(1) : '0.0';
    const avgDurationSeconds = durationData.avg_duration || 0;
    const avgDurationFormatted = avgDurationSeconds > 0 ? 
      `${Math.floor(avgDurationSeconds / 60)}:${String(Math.floor(avgDurationSeconds % 60)).padStart(2, '0')}` : '0:00';

    res.json({
      currentVisitors: realtime.current_visitors || 0,
      viewsPerMinute: parseFloat(viewsPerMinute),
      bounceRate: parseFloat(bounceRate),
      averageSessionDuration: avgDurationFormatted,
      topPages: topPages.map(page => ({
        url: page.url,
        title: page.title || page.url,
        activeVisitors: page.active_visitors
      }))
    });
  }).catch(err => {
    console.error('Error fetching realtime:', err);
    res.status(500).json({ error: 'Failed to fetch realtime data' });
  });
});

// 9. Enregistrer une vue de page (endpoint pour le tracking frontend)
router.post('/track', (req, res) => {
  const {
    url,
    title,
    visitor_id,
    session_id,
    referrer,
    user_agent
  } = req.body;

  const ip_address = req.ip || req.connection.remoteAddress;
  const device_type = getDeviceType(user_agent);
  const browser = getBrowser(user_agent);
  
  // Déterminer le code pays basé sur l'IP
  let country_code = 'FR'; // Par défaut France pour compatibilité
  
  // Détection localhost/développement -> Canada
  if (ip_address === '::1' || ip_address === '127.0.0.1' || ip_address === 'localhost' || ip_address?.startsWith('192.168.') || ip_address?.startsWith('10.') || ip_address?.startsWith('172.')) {
    country_code = 'CA'; // Canada pour développement local
  }
  // TODO: Ajouter service de géolocalisation IP pour production (ex: MaxMind, ipapi.co)
  
  // Insérer la vue de page
  const insertQuery = `
    INSERT INTO page_views (url, title, visitor_id, session_id, ip_address, user_agent, referrer, country_code, device_type, browser)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  req.db.run(insertQuery, [url, title, visitor_id, session_id, ip_address, user_agent, referrer, country_code, device_type, browser], function(err) {
    if (err) {
      console.error('Error tracking page view:', err);
      return res.status(500).json({ error: 'Failed to track page view' });
    }

    // Mettre à jour ou créer la session
    const sessionQuery = `
      INSERT OR REPLACE INTO visitor_sessions (session_id, visitor_id, page_views_count, device_type, browser, referrer)
      VALUES (?, ?, COALESCE((SELECT page_views_count FROM visitor_sessions WHERE session_id = ?) + 1, 1), ?, ?, ?)
    `;

    req.db.run(sessionQuery, [session_id, visitor_id, session_id, device_type, browser, referrer], (err) => {
      if (err) {
        console.error('Error updating session:', err);
      }
    });

    res.json({ success: true, id: this.lastID });
  });
});

// 10. Enregistrer une interaction
router.post('/interaction', (req, res) => {
  const {
    page_url,
    visitor_id,
    session_id,
    interaction_type,
    content
  } = req.body;

  const insertQuery = `
    INSERT INTO page_interactions (page_url, visitor_id, session_id, interaction_type, content)
    VALUES (?, ?, ?, ?, ?)
  `;

  req.db.run(insertQuery, [page_url, visitor_id, session_id, interaction_type, content], function(err) {
    if (err) {
      console.error('Error tracking interaction:', err);
      return res.status(500).json({ error: 'Failed to track interaction' });
    }

    res.json({ success: true, id: this.lastID });
  });
});

// 11. Données d'évolution temporelle (timeline)
router.get('/timeline', (req, res) => {
  const period = req.query.period || '30d';
  const periodFilter = getPeriodFilter(period);
  
  // Déterminer l'intervalle de regroupement basé sur la période
  let dateFormat;
  let groupBy;
  
  switch(period) {
    case '7d':
      dateFormat = '%Y-%m-%d'; // Par jour
      groupBy = 'day';
      break;
    case '30d':
      dateFormat = '%Y-%m-%d'; // Par jour
      groupBy = 'day';
      break;
    case '90d':
      dateFormat = '%Y-%W'; // Par semaine
      groupBy = 'week';
      break;
    case '365d':
      dateFormat = '%Y-%m'; // Par mois
      groupBy = 'month';
      break;
    default:
      dateFormat = '%Y-%m-%d';
      groupBy = 'day';
  }

  const query = `
    SELECT 
      strftime('${dateFormat}', created_at) as period,
      COUNT(*) as views,
      COUNT(DISTINCT visitor_id) as visitors,
      COALESCE(interactions.likes, 0) as likes,
      COALESCE(interactions.comments, 0) as comments,
      DATE(created_at) as date
    FROM page_views 
    LEFT JOIN (
      SELECT 
        strftime('${dateFormat}', created_at) as period,
        SUM(CASE WHEN interaction_type = 'like' THEN 1 ELSE 0 END) as likes,
        SUM(CASE WHEN interaction_type = 'comment' THEN 1 ELSE 0 END) as comments
      FROM page_interactions 
      WHERE created_at >= ${periodFilter}
      GROUP BY strftime('${dateFormat}', created_at)
    ) interactions ON strftime('${dateFormat}', page_views.created_at) = interactions.period
    WHERE page_views.created_at >= ${periodFilter}
    GROUP BY strftime('${dateFormat}', created_at)
    ORDER BY created_at ASC
  `;

  req.db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Error fetching timeline data:', err);
      return res.status(500).json({ error: 'Failed to fetch timeline data' });
    }

    // Formater les données pour le frontend
    const timelineData = rows.map(row => ({
      date: row.date || row.period,
      period: row.period,
      views: row.views,
      visitors: row.visitors,
      likes: row.likes,
      comments: row.comments,
      groupBy: groupBy
    }));

    res.json({
      success: true,
      period: period,
      groupBy: groupBy,
      data: timelineData,
      totalDays: timelineData.length
    });
  });
});

// 12. Export des données
router.get('/export', (req, res) => {
  const period = req.query.period || '30d';
  const format = req.query.format || 'csv';
  const periodFilter = getPeriodFilter(period);
  
  const query = `
    SELECT 
      DATE(pv.created_at) as date,
      COUNT(*) as views,
      COUNT(DISTINCT pv.visitor_id) as visitors,
      pv.device_type,
      pv.browser,
      pv.referrer,
      COALESCE(interactions.likes, 0) as likes,
      COALESCE(interactions.comments, 0) as comments
    FROM page_views pv
    LEFT JOIN (
      SELECT 
        DATE(created_at) as date,
        SUM(CASE WHEN interaction_type = 'like' THEN 1 ELSE 0 END) as likes,
        SUM(CASE WHEN interaction_type = 'comment' THEN 1 ELSE 0 END) as comments
      FROM page_interactions 
      WHERE created_at >= ${periodFilter}
      GROUP BY DATE(created_at)
    ) interactions ON DATE(pv.created_at) = interactions.date
    WHERE pv.created_at >= ${periodFilter}
    GROUP BY DATE(pv.created_at), pv.device_type, pv.browser, pv.referrer
    ORDER BY pv.created_at DESC
  `;

  req.db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Error fetching export data:', err);
      return res.status(500).json({ error: 'Failed to fetch export data' });
    }

    if (format === 'csv') {
      // Générer CSV
      const headers = ['Date', 'Vues', 'Visiteurs', 'Appareil', 'Navigateur', 'Référent', 'Likes', 'Commentaires'];
      const csvData = [
        headers.join(','),
        ...rows.map(row => [
          row.date,
          row.views,
          row.visitors,
          row.device_type || 'inconnu',
          row.browser || 'inconnu',
          row.referrer || 'direct',
          row.likes,
          row.comments
        ].join(','))
      ].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="visit-stats-${period}.csv"`);
      res.send(csvData);
    } else {
      // Format JSON
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="visit-stats-${period}.json"`);
      res.json({
        period: period,
        exported_at: new Date().toISOString(),
        total_records: rows.length,
        data: rows
      });
    }
  });
});

// Middleware pour fermer la connexion DB
router.use((req, res, next) => {
  if (req.db) {
    req.db.close();
  }
  next();
});

module.exports = router;
