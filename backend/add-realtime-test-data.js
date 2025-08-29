const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('database.sqlite');

console.log('📊 Ajout de données de test pour les statistiques temps réel...');

// Ajouter quelques vues récentes pour tester
const now = new Date();
const testData = [
  {
    url: '/accueil',
    title: 'Accueil - LARGUER LES AMAR',
    visitor_id: `visitor_${Date.now()}_1`,
    session_id: `session_${Date.now()}_1`,
    ip_address: '192.168.1.50',
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    referrer: 'https://google.com',
    device_type: 'desktop',
    browser: 'Chrome',
    created_at: new Date(now.getTime() - 3 * 60 * 1000).toISOString() // 3 minutes ago
  },
  {
    url: '/produits',
    title: 'Nos Produits - LARGUER LES AMAR',
    visitor_id: `visitor_${Date.now()}_2`,
    session_id: `session_${Date.now()}_2`,
    ip_address: '192.168.1.51',
    user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)',
    referrer: 'https://facebook.com',
    device_type: 'mobile',
    browser: 'Safari',
    created_at: new Date(now.getTime() - 2 * 60 * 1000).toISOString() // 2 minutes ago
  },
  {
    url: '/contact',
    title: 'Contact - LARGUER LES AMAR',
    visitor_id: `visitor_${Date.now()}_3`,
    session_id: `session_${Date.now()}_3`,
    ip_address: '192.168.1.52',
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0)',
    referrer: 'direct',
    device_type: 'desktop',
    browser: 'Firefox',
    created_at: new Date(now.getTime() - 1 * 60 * 1000).toISOString() // 1 minute ago
  },
  {
    url: '/accueil',
    title: 'Accueil - LARGUER LES AMAR',
    visitor_id: `visitor_${Date.now()}_1`,
    session_id: `session_${Date.now()}_1`,
    ip_address: '192.168.1.50',
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    referrer: 'https://google.com',
    device_type: 'desktop',
    browser: 'Chrome',
    created_at: new Date(now.getTime() - 30 * 1000).toISOString() // 30 secondes ago
  }
];

// Insérer les données de test
testData.forEach((data, index) => {
  db.run(`
    INSERT INTO page_views (url, title, visitor_id, session_id, ip_address, user_agent, referrer, device_type, browser, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    data.url, data.title, data.visitor_id, data.session_id, 
    data.ip_address, data.user_agent, data.referrer, 
    data.device_type, data.browser, data.created_at
  ], (err) => {
    if (err) {
      console.error(`❌ Erreur insertion ${index + 1}:`, err);
    } else {
      console.log(`✅ Vue ${index + 1} ajoutée: ${data.title} (${data.created_at})`);
    }
  });
});

// Ajouter des sessions correspondantes
testData.slice(0, 3).forEach((data, index) => {
  db.run(`
    INSERT OR REPLACE INTO visitor_sessions (session_id, visitor_id, page_views_count, device_type, browser, referrer, start_time)
    VALUES (?, ?, 1, ?, ?, ?, ?)
  `, [
    data.session_id, data.visitor_id, data.device_type, data.browser, data.referrer, data.created_at
  ], (err) => {
    if (err) {
      console.error(`❌ Erreur session ${index + 1}:`, err);
    } else {
      console.log(`✅ Session ${index + 1} ajoutée: ${data.visitor_id}`);
    }
  });
});

setTimeout(() => {
  console.log('🎯 Données de test temps réel ajoutées !');
  db.close();
}, 2000);
