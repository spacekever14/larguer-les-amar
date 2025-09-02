const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, rows) => {
  if (err) {
    console.error('Erreur:', err);
  } else {
    console.log('Tables dans la base de données:');
    rows.forEach(row => console.log('- ' + row.name));
  }
  db.close();
});
