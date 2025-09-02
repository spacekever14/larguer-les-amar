const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Using DB:', dbPath);

db.serialize(() => {
  db.get("SELECT COUNT(*) AS total FROM products WHERE category='Poissons'", (e, row) => {
    if (e) console.error('Count error before', e);
    console.log('Poissons total before:', row ? row.total : 0);

    db.run("UPDATE products SET status='active' WHERE category='Poissons'", function(err) {
      if (err) {
        console.error('Update error', err);
      } else {
        console.log('Rows updated:', this.changes);
      }

      db.get("SELECT COUNT(*) AS active FROM products WHERE category='Poissons' AND status='active'", (e2, row2) => {
        if (e2) console.error('Count error after', e2);
        console.log('Poissons active after:', row2 ? row2.active : 0);
        db.close();
      });
    });
  });
});
