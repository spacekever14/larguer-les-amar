const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('database.sqlite');

console.log('🧹 Remise à zéro complète des statistiques de visite...');

// Supprimer toutes les données des tables de statistiques
const tables = [
  'page_views',
  'visitor_sessions', 
  'page_interactions',
  'search_terms',
  'realtime_visitors'
];

const clearTables = async () => {
  for (const table of tables) {
    await new Promise((resolve, reject) => {
      db.run(`DELETE FROM ${table}`, (err) => {
        if (err) {
          console.error(`❌ Erreur suppression table ${table}:`, err);
          reject(err);
        } else {
          console.log(`✅ Table ${table} vidée`);
          resolve();
        }
      });
    });
  }

  // Réinitialiser les compteurs auto-increment
  for (const table of tables) {
    await new Promise((resolve, reject) => {
      db.run(`DELETE FROM sqlite_sequence WHERE name='${table}'`, (err) => {
        if (err && !err.message.includes('no such table')) {
          console.error(`❌ Erreur reset sequence ${table}:`, err);
          reject(err);
        } else {
          console.log(`🔄 Compteur ${table} réinitialisé`);
          resolve();
        }
      });
    });
  }
};

clearTables().then(() => {
  console.log('✅ Toutes les statistiques de visite ont été supprimées');
  console.log('📊 Base de données prête pour de nouvelles données');
  db.close();
}).catch((error) => {
  console.error('❌ Erreur lors de la suppression:', error);
  db.close();
});
