const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.all('SELECT id, name, category FROM products LIMIT 5', (err, rows) => {
  if (err) {
    console.error('Erreur:', err);
  } else {
    console.log('Premiers produits dans la base de données:');
    rows.forEach(row => {
      console.log(`- ${row.name} (ID: ${row.id}, catégorie: ${row.category || 'aucune'})`);
    });
  }
  db.close();
});
