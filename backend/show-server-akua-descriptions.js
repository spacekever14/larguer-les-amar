const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.all("SELECT id, name, description FROM products WHERE category = 'Akua Design' ORDER BY id", (err, rows) => {
  if (err) {
    console.error('Erreur SQL:', err.message);
    process.exit(1);
  }
  console.log(`Found ${rows.length} Akua products in server DB (${dbPath}):`);
  rows.forEach(r => {
    console.log('---');
    console.log(`${r.id} | ${r.name}`);
    const desc = r.description || '';
    console.log(desc.length ? (desc.length > 800 ? desc.slice(0,800) + '...[truncated]' : desc) : '[EMPTY]');
  });
  db.close();
});
