const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('database.sqlite');

db.all("PRAGMA table_info(products);", (err, rows) => {
  if (err) { console.error('Error table_info', err); return db.close(); }
  console.log('table_info:', JSON.stringify(rows, null, 2));

  db.get("SELECT COUNT(*) AS total FROM products WHERE category='Poissons'", (err2, row) => {
    if (err2) { console.error('Error count total', err2); return db.close(); }
    console.log('Poissons count:', row.total);

    db.get("SELECT COUNT(*) AS published FROM products WHERE category='Poissons' AND status='active'", (err3, row3) => {
      if (err3) { console.error('Error count active', err3); return db.close(); }
      console.log('Poissons active:', row3.published);
      db.close();
    });
  });
});
