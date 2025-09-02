const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

db.all("SELECT id, name, category, subcategory, imageUrl, stock FROM products WHERE category = 'Akua Design' ORDER BY id", (err, rows) => {
  if (err) {
    console.error('Erreur SQL:', err.message);
    process.exit(1);
  }
  console.log(`Found ${rows.length} products in category 'Akua Design':`);
  rows.forEach(r => {
    console.log(`${r.id}\t| ${r.name} | ${r.category} | ${r.subcategory} | image:${r.imageUrl} | stock:${r.stock}`);
  });
  db.close();
});
