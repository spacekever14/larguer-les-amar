const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('database.sqlite');

console.log('🚀 Démarrage du simulateur d\'activité temps réel...');

const pages = [
  { url: '/accueil', title: 'Accueil - LARGUER LES AMAR' },
  { url: '/produits', title: 'Nos Produits - LARGUER LES AMAR' },
  { url: '/contact', title: 'Contact - LARGUER LES AMAR' },
  { url: '/catalogue', title: 'Catalogue - LARGUER LES AMAR' },
  { url: '/panier', title: 'Panier - LARGUER LES AMAR' }
];

const userAgents = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0)',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36'
];

const referrers = ['https://google.com', 'https://facebook.com', 'direct', 'https://instagram.com'];
const devices = ['desktop', 'mobile', 'tablet'];
const browsers = ['Chrome', 'Safari', 'Firefox', 'Edge'];

let visitorCounter = 0;
let sessionCounter = 0;

function getRandomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateRandomVisit() {
  const now = new Date();
  const page = getRandomElement(pages);
  const visitorId = `visitor_sim_${Date.now()}_${++visitorCounter}`;
  const sessionId = `session_sim_${Date.now()}_${++sessionCounter}`;
  
  const visitData = {
    url: page.url,
    title: page.title,
    visitor_id: visitorId,
    session_id: sessionId,
    ip_address: `192.168.1.${50 + (visitorCounter % 50)}`,
    user_agent: getRandomElement(userAgents),
    referrer: getRandomElement(referrers),
    device_type: getRandomElement(devices),
    browser: getRandomElement(browsers),
    created_at: now.toISOString()
  };

  // Insérer la vue de page
  db.run(`
    INSERT INTO page_views (url, title, visitor_id, session_id, ip_address, user_agent, referrer, device_type, browser, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    visitData.url, visitData.title, visitData.visitor_id, visitData.session_id,
    visitData.ip_address, visitData.user_agent, visitData.referrer,
    visitData.device_type, visitData.browser, visitData.created_at
  ], (err) => {
    if (err) {
      console.error('❌ Erreur insertion vue:', err);
    } else {
      console.log(`📊 Nouvelle visite: ${visitData.title} (${visitData.device_type})`);
    }
  });

  // Insérer la session
  db.run(`
    INSERT OR REPLACE INTO visitor_sessions (session_id, visitor_id, page_views_count, device_type, browser, referrer, start_time)
    VALUES (?, ?, 1, ?, ?, ?, ?)
  `, [
    visitData.session_id, visitData.visitor_id, visitData.device_type,
    visitData.browser, visitData.referrer, visitData.created_at
  ], (err) => {
    if (err) {
      console.error('❌ Erreur insertion session:', err);
    }
  });

  // Parfois ajouter une interaction (like/comment)
  if (Math.random() < 0.3) { // 30% de chance
    const interactionType = Math.random() < 0.7 ? 'like' : 'comment';
    db.run(`
      INSERT INTO page_interactions (page_url, visitor_id, session_id, interaction_type, content, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      visitData.url, visitData.visitor_id, visitData.session_id,
      interactionType, `${interactionType} sur ${visitData.title}`, visitData.created_at
    ], (err) => {
      if (!err) {
        console.log(`❤️ Interaction: ${interactionType} sur ${visitData.title}`);
      }
    });
  }
}

// Générer une visite toutes les 5-15 secondes
function startSimulation() {
  generateRandomVisit();
  
  // Programmer la prochaine visite (entre 5 et 15 secondes)
  const nextInterval = Math.random() * 10000 + 5000; // 5-15 secondes
  setTimeout(startSimulation, nextInterval);
}

console.log('⏰ Simulation démarrée - Nouvelle visite toutes les 5-15 secondes');
console.log('💡 Appuyez sur Ctrl+C pour arrêter');

// Démarrer la simulation
startSimulation();

// Gérer l'arrêt propre
process.on('SIGINT', () => {
  console.log('\n🛑 Arrêt de la simulation...');
  db.close();
  process.exit(0);
});
