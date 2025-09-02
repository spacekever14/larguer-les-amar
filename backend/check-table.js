const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

db.all('PRAGMA table_info(products)', (err, rows) => {
  if (err) {
    console.error('Erreur:', err);
  } else {
    console.log('Structure de la table products:');
    rows.forEach(row => {
      console.log(`- ${row.name}: ${row.type}`);
    });
  }
  db.close();
});
