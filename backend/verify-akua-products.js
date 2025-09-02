const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

db.all('SELECT name, category, subcategory, price FROM products WHERE category = "Akua Design" ORDER BY name', (err, rows) => {
  if (err) {
    console.error('Erreur:', err);
  } else {
    console.log('📦 Produits Akua Design importés:');
    rows.forEach((row, index) => {
      console.log(`${index + 1}. ${row.name} - ${row.price} CAD`);
    });
    console.log(`\nTotal: ${rows.length} produits`);
  }
  db.close();
});
