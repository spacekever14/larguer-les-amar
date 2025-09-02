const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('🔁 Synchronisation imageUrl <- images[0] pour Akua Design');

db.all("SELECT id, name, images, imageUrl FROM products WHERE category = 'Akua Design' AND subcategory = 'accessoires'", (err, rows) => {
  if (err) {
    console.error('Erreur lecture DB:', err.message);
    db.close();
    return;
  }

  let processed = 0;
  const total = rows.length;
  if (total === 0) {
    console.log('Aucun produit Akua Design trouvé.');
    db.close();
    return;
  }

  rows.forEach(r => {
    let imgs = [];
    try {
      imgs = r.images ? (typeof r.images === 'string' ? JSON.parse(r.images) : r.images) : [];
    } catch (e) {
      imgs = [];
    }

    const first = imgs && imgs.length ? imgs[0] : null;
    // If imageUrl is already the same, skip update
    if (first && r.imageUrl === first) {
      console.log(`⤴️  [SKIP] ${r.name} (id=${r.id}) imageUrl déjà correct`);
      processed++;
      if (processed === total) { db.close(); console.log('\n✅ Synchronisation terminée'); }
      return;
    }

    // Update imageUrl (allow null)
    db.run('UPDATE products SET imageUrl = ? WHERE id = ?', [first, r.id], function(uerr) {
      if (uerr) console.error(`❌ Erreur update ${r.name}:`, uerr.message);
      else console.log(`✅ ${r.name} (id=${r.id}) -> imageUrl = ${first}`);

      processed++;
      if (processed === total) { db.close(); console.log('\n✅ Synchronisation terminée'); }
    });
  });
});
