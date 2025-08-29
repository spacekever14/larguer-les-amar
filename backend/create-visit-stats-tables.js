const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Créer ou ouvrir la base de données
const db = new sqlite3.Database(path.join(__dirname, 'database.sqlite'));

console.log('🗄️ Création des tables pour les statistiques de visite...');

// Exécuter les requêtes SQL séquentiellement
db.serialize(() => {
  // Table pour les vues de pages
  db.run(`
    CREATE TABLE IF NOT EXISTS page_views (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      url TEXT NOT NULL,
      title TEXT,
      visitor_id TEXT NOT NULL,
      session_id TEXT NOT NULL,
      ip_address TEXT,
      user_agent TEXT,
      referrer TEXT,
      country_code TEXT DEFAULT 'FR',
      device_type TEXT DEFAULT 'desktop',
      browser TEXT DEFAULT 'unknown',
      browser_version TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('❌ Erreur page_views:', err);
    else console.log('✅ Table page_views créée');
  });

  // Table pour les sessions de visiteurs
  db.run(`
    CREATE TABLE IF NOT EXISTS visitor_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT UNIQUE NOT NULL,
      visitor_id TEXT NOT NULL,
      start_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      end_time DATETIME,
      page_views_count INTEGER DEFAULT 0,
      bounce BOOLEAN DEFAULT 0,
      duration INTEGER DEFAULT 0,
      country_code TEXT DEFAULT 'FR',
      device_type TEXT DEFAULT 'desktop',
      browser TEXT DEFAULT 'unknown',
      referrer TEXT
    )
  `, (err) => {
    if (err) console.error('❌ Erreur visitor_sessions:', err);
    else console.log('✅ Table visitor_sessions créée');
  });

  // Table pour les interactions (likes, commentaires)
  db.run(`
    CREATE TABLE IF NOT EXISTS page_interactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      page_url TEXT NOT NULL,
      visitor_id TEXT NOT NULL,
      session_id TEXT NOT NULL,
      interaction_type TEXT NOT NULL, -- 'like', 'comment', 'share'
      content TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('❌ Erreur page_interactions:', err);
    else console.log('✅ Table page_interactions créée');
  });

  // Table pour les termes de recherche
  db.run(`
    CREATE TABLE IF NOT EXISTS search_terms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      term TEXT NOT NULL,
      search_engine TEXT NOT NULL,
      visitor_id TEXT NOT NULL,
      session_id TEXT NOT NULL,
      resulting_page TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('❌ Erreur search_terms:', err);
    else console.log('✅ Table search_terms créée');
  });

  // Table pour les visiteurs en temps réel
  db.run(`
    CREATE TABLE IF NOT EXISTS realtime_visitors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      visitor_id TEXT UNIQUE NOT NULL,
      session_id TEXT NOT NULL,
      current_page TEXT NOT NULL,
      last_activity DATETIME DEFAULT CURRENT_TIMESTAMP,
      country_code TEXT DEFAULT 'FR',
      device_type TEXT DEFAULT 'desktop',
      browser TEXT DEFAULT 'unknown'
    )
  `, (err) => {
    if (err) console.error('❌ Erreur realtime_visitors:', err);
    else console.log('✅ Table realtime_visitors créée');
  });

  // Insérer quelques données de test
  console.log('📊 Insertion de données de test...');
  
  const testData = [
    {
      url: '/guide-aquariophilie',
      title: 'Guide complet de l\'aquariophilie',
      visitor_id: 'visitor_001',
      session_id: 'session_001',
      ip_address: '192.168.1.100',
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      referrer: 'https://google.com',
      country_code: 'FR',
      device_type: 'desktop',
      browser: 'Chrome'
    },
    {
      url: '/poissons-tropicaux',
      title: 'Top 10 des poissons tropicaux',
      visitor_id: 'visitor_002',
      session_id: 'session_002',
      ip_address: '192.168.1.101',
      user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)',
      referrer: 'https://facebook.com',
      country_code: 'CA',
      device_type: 'mobile',
      browser: 'Safari'
    },
    {
      url: '/equipement',
      title: 'Équipement essentiel',
      visitor_id: 'visitor_003',
      session_id: 'session_003',
      ip_address: '192.168.1.102',
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0)',
      referrer: 'direct',
      country_code: 'BE',
      device_type: 'desktop',
      browser: 'Firefox'
    }
  ];

  const insertStmt = db.prepare(`
    INSERT INTO page_views (url, title, visitor_id, session_id, ip_address, user_agent, referrer, country_code, device_type, browser)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  testData.forEach(data => {
    insertStmt.run([
      data.url, data.title, data.visitor_id, data.session_id,
      data.ip_address, data.user_agent, data.referrer,
      data.country_code, data.device_type, data.browser
    ]);
  });

  insertStmt.finalize();

  // Insérer des sessions de test
  const sessionStmt = db.prepare(`
    INSERT INTO visitor_sessions (session_id, visitor_id, page_views_count, country_code, device_type, browser, referrer)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const sessionData = [
    ['session_001', 'visitor_001', 3, 'FR', 'desktop', 'Chrome', 'https://google.com'],
    ['session_002', 'visitor_002', 1, 'CA', 'mobile', 'Safari', 'https://facebook.com'],
    ['session_003', 'visitor_003', 2, 'BE', 'desktop', 'Firefox', 'direct']
  ];

  sessionData.forEach(data => {
    sessionStmt.run(data);
  });

  sessionStmt.finalize();

  // Insérer des interactions de test
  const interactionStmt = db.prepare(`
    INSERT INTO page_interactions (page_url, visitor_id, session_id, interaction_type)
    VALUES (?, ?, ?, ?)
  `);

  const interactions = [
    ['/guide-aquariophilie', 'visitor_001', 'session_001', 'like'],
    ['/poissons-tropicaux', 'visitor_002', 'session_002', 'like'],
    ['/guide-aquariophilie', 'visitor_003', 'session_003', 'comment'],
    ['/equipement', 'visitor_001', 'session_001', 'like']
  ];

  interactions.forEach(data => {
    interactionStmt.run(data);
  });

  interactionStmt.finalize();

  console.log('✅ Données de test insérées');
});

// Fermer la base de données
db.close((err) => {
  if (err) {
    console.error('❌ Erreur fermeture DB:', err);
  } else {
    console.log('🎉 Base de données fermée. Tables de statistiques créées avec succès!');
  }
});
