const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

db.get('SELECT COUNT(*) as total FROM products', (err, row) => {
  if (err) return console.error(err);
  console.log('Total products in DB:', row.total);
  db.get("SELECT COUNT(*) as akua FROM products WHERE category = 'Akua Design'", (err2, row2) => {
    if (err2) return console.error(err2);
    console.log('Akua Design products in DB:', row2.akua);
    db.close();
  });
});
