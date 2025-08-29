const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('database.sqlite');

console.log('🗑️ Suppression complète de toutes les données de tracking...');

// Supprimer TOUTES les données de tracking
db.run('DELETE FROM page_views', (err) => {
  if (err) console.error('Erreur page_views:', err);
  else console.log('✅ Toutes les données page_views supprimées');
});

db.run('DELETE FROM visitor_sessions', (err) => {
  if (err) console.error('Erreur visitor_sessions:', err);
  else console.log('✅ Toutes les sessions supprimées');
});

db.run('DELETE FROM page_interactions', (err) => {
  if (err) console.error('Erreur page_interactions:', err);
  else console.log('✅ Toutes les interactions supprimées');
});

db.run('DELETE FROM search_terms', (err) => {
  if (err) console.error('Erreur search_terms:', err);
  else console.log('✅ Tous les termes de recherche supprimés');
});

db.run('DELETE FROM realtime_visitors', (err) => {
  if (err) console.error('Erreur realtime_visitors:', err);
  else console.log('✅ Tous les visiteurs temps réel supprimés');
});

// Réinitialiser les compteurs auto-increment
db.run('DELETE FROM sqlite_sequence WHERE name IN ("page_views", "visitor_sessions", "page_interactions", "search_terms", "realtime_visitors")', (err) => {
  if (err) console.error('Erreur réinitialisation:', err);
  else console.log('✅ Compteurs réinitialisés');
});

setTimeout(() => {
  console.log('🎯 Base de données complètement nettoyée ! Prête pour de vraies données uniquement.');
  db.close();
}, 2000);
