const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');
const DEFAULT = '/images/larguer-les-amar-logo.png';

const ids = [51,52,55,61];
console.log('Force default logo for Akua product ids:', ids.join(','));

ids.forEach(id => {
  db.run('UPDATE products SET imageUrl = ?, images = ? WHERE id = ?', [DEFAULT, JSON.stringify([DEFAULT]), id], function(err) {
    if (err) console.error('ERR id', id, err.message);
    else console.log(`Updated id=${id}`);
  });
});

setTimeout(()=>{ db.close(); console.log('Done.'); }, 800);
