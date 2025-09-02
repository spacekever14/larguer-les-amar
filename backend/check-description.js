const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.get('SELECT name, description FROM products WHERE name = "Pro-Carbon from" AND category = "Polyp Lab"', (err, row) => {
  if (err) {
    console.error('Erreur:', err);
  } else if (row) {
    console.log(`📋 Description complète de "${row.name}":\n`);
    console.log(row.description);
  } else {
    console.log('Produit non trouvé');
  }
  db.close();
});
