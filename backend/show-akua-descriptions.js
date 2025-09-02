const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

db.all("SELECT id, name, description FROM products WHERE category = 'Akua Design' ORDER BY id LIMIT 20", (err, rows) => {
  if (err) {
    console.error('Erreur SQL:', err.message);
    process.exit(1);
  }
  console.log(`Found ${rows.length} Akua products:`);
  rows.forEach(r => {
    console.log('---');
    console.log(`${r.id} | ${r.name}`);
    const desc = r.description || '';
    console.log(desc.length ? (desc.length > 800 ? desc.slice(0,800) + '...[truncated]' : desc) : '[EMPTY]');
  });
  db.close();
});
