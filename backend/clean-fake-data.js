const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('database.sqlite');

console.log('🧹 Nettoyage des données fictives...');

// Supprimer les données de test fictives
db.run('DELETE FROM page_views WHERE id IN (1, 2, 3, 5)', (err) => {
  if (err) console.error('Erreur page_views:', err);
  else console.log('✅ Données fictives supprimées de page_views');
});

db.run('DELETE FROM visitor_sessions WHERE id IN (1, 2, 3, 5)', (err) => {
  if (err) console.error('Erreur visitor_sessions:', err);
  else console.log('✅ Données fictives supprimées de visitor_sessions');
});

db.run('DELETE FROM page_interactions WHERE visitor_id IN ("visitor_001", "visitor_002", "visitor_003", "test_visitor_123")', (err) => {
  if (err) console.error('Erreur page_interactions:', err);
  else console.log('✅ Interactions fictives supprimées');
});

// Corriger la géolocalisation pour les adresses locales
db.run(`UPDATE page_views SET country_code = NULL WHERE ip_address IN ('::1', '127.0.0.1', 'localhost')`, (err) => {
  if (err) console.error('Erreur géolocalisation page_views:', err);
  else console.log('✅ Géolocalisation corrigée pour page_views');
});

db.run(`UPDATE visitor_sessions SET country_code = NULL WHERE session_id LIKE '%1756435%'`, (err) => {
  if (err) console.error('Erreur géolocalisation sessions:', err);
  else console.log('✅ Géolocalisation corrigée pour sessions');
});

setTimeout(() => {
  console.log('🎯 Nettoyage terminé !');
  db.close();
}, 2000);
