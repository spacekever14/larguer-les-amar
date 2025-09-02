const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.all('SELECT name, description FROM products WHERE category = "Polyp Lab"', (err, rows) => {
  if (err) {
    console.error('Erreur:', err);
  } else {
    console.log(`Produits Polyplab trouvés: ${rows.length}`);
    rows.forEach(row => {
      console.log(`- ${row.name}`);
      console.log(`  Description: ${row.description ? row.description.substring(0, 100) + '...' : 'Aucune'}`);
      console.log('');
    });
  }
  db.close();
});
