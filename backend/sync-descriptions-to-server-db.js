const sqlite3 = require('sqlite3').verbose();

const path = require('path');
const sourcePath = path.resolve(__dirname, '..', 'database.sqlite'); // root DB (cleaned)
const targetPath = path.resolve(__dirname, 'database.sqlite'); // backend DB used by server

console.log('Using source DB:', sourcePath);
console.log('Using target DB:', targetPath);

const sourceDb = new sqlite3.Database(sourcePath, sqlite3.OPEN_READONLY, (err) => {
  if (err) console.error('Failed to open source DB', err.message);
});
const targetDb = new sqlite3.Database(targetPath, (err) => {
  if (err) console.error('Failed to open target DB', err.message);
});

sourceDb.all("SELECT id, name, description FROM products WHERE category = 'Akua Design'", (err, rows) => {
  if (err) {
    console.error('Source DB error', err.message);
    process.exit(1);
  }
  console.log(`Found ${rows.length} Akua rows in source DB`);
  let updated = 0;
  let skipped = 0;

  const tasks = rows.map(r => {
    return new Promise((resolve) => {
      targetDb.get('SELECT id, name, description FROM products WHERE LOWER(name) = LOWER(?)', [r.name], (err, trow) => {
        if (err || !trow) {
          skipped++;
          return resolve();
        }
        // if target description is empty or differs, update
        if (!trow.description || trow.description.trim() !== (r.description || '').trim()) {
          targetDb.run('UPDATE products SET description = ? WHERE id = ?', [r.description || '', trow.id], function(err) {
            if (err) {
              console.warn('Failed to update id', trow.id, err.message);
            } else {
              updated++;
              console.log(`Updated target id=${trow.id} name=${trow.name}`);
            }
            resolve();
          });
        } else {
          skipped++;
          resolve();
        }
      });
    });
  });

  Promise.all(tasks).then(() => {
    console.log(`Sync complete. updated=${updated}, skipped=${skipped}`);
    sourceDb.close();
    targetDb.close();
  });
});
