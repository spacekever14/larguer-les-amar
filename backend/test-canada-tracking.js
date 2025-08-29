const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Simuler une requête de tracking localhost pour tester la géolocalisation Canada
const db = new sqlite3.Database(path.join(__dirname, 'database.sqlite'));

// Données de test simulant localhost
const testData = {
  url: '/test-canada',
  title: 'Test Géolocalisation Canada',
  visitor_id: 'visitor_test_canada',
  session_id: 'session_test_canada',
  ip_address: '::1', // localhost IPv6
  user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
  referrer: 'direct',
  device_type: 'desktop',
  browser: 'Chrome'
};

// Logique de géolocalisation (copiée du visit-stats-routes.js)
let country_code = 'FR'; // Par défaut France

if (testData.ip_address === '::1' || testData.ip_address === '127.0.0.1' || testData.ip_address === 'localhost' || testData.ip_address?.startsWith('192.168.') || testData.ip_address?.startsWith('10.') || testData.ip_address?.startsWith('172.')) {
  country_code = 'CA'; // Canada pour développement local
}

console.log(`🔍 Test géolocalisation:`);
console.log(`IP: ${testData.ip_address}`);
console.log(`Code pays détecté: ${country_code}`);

// Insérer les données de test
const insertQuery = `
  INSERT INTO page_views (url, title, visitor_id, session_id, ip_address, user_agent, referrer, country_code, device_type, browser)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

db.run(insertQuery, [
  testData.url, testData.title, testData.visitor_id, testData.session_id,
  testData.ip_address, testData.user_agent, testData.referrer,
  country_code, testData.device_type, testData.browser
], function(err) {
  if (err) {
    console.error('❌ Erreur insertion:', err);
  } else {
    console.log(`✅ Vue de page insérée avec ID: ${this.lastID}`);
    
    // Vérifier les données
    db.get('SELECT * FROM page_views WHERE id = ?', [this.lastID], (err, row) => {
      if (err) {
        console.error('❌ Erreur lecture:', err);
      } else {
        console.log('📊 Données insérées:');
        console.log(`- URL: ${row.url}`);
        console.log(`- IP: ${row.ip_address}`);
        console.log(`- Pays: ${row.country_code}`);
        console.log(`- Créé: ${row.created_at}`);
      }
      
      // Vérifier les statistiques pays
      db.all('SELECT country_code, COUNT(*) as count FROM page_views GROUP BY country_code ORDER BY count DESC', [], (err, rows) => {
        if (err) {
          console.error('❌ Erreur stats:', err);
        } else {
          console.log('\n📈 Statistiques par pays:');
          rows.forEach(row => {
            const pays = row.country_code === 'FR' ? 'France' : 
                        row.country_code === 'CA' ? 'Canada' : 
                        row.country_code === 'BE' ? 'Belgique' : 
                        row.country_code || 'Inconnu';
            console.log(`${row.country_code}: ${pays} (${row.count} vues)`);
          });
        }
        
        db.close();
      });
    });
  }
});
