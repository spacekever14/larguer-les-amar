const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const rootDbPath = path.join(__dirname, '..', 'database.sqlite');
const serverDbPath = path.join(__dirname, 'database.sqlite');

const rootDb = new sqlite3.Database(rootDbPath);
const serverDb = new sqlite3.Database(serverDbPath);

console.log('Source DB:', rootDbPath);
console.log('Target DB:', serverDbPath);

rootDb.all("SELECT * FROM products WHERE category = 'Akua Design' ORDER BY id", (err, rows) => {
  if (err) {
    console.error('Erreur lecture source:', err.message);
    process.exit(1);
  }

  console.log(`Found ${rows.length} Akua products in source DB`);

  let added = 0;
  let skipped = 0;

  (async function copyLoop() {
    for (const r of rows) {
      const name = r.name;
      // check if exists in server DB
      const exists = await new Promise((resolve) => {
        serverDb.get('SELECT id FROM products WHERE LOWER(name)=LOWER(?)', [name], (e, row) => {
          if (e) { console.warn('SQL check error:', e.message); return resolve(false); }
          resolve(!!row);
        });
      });

      if (exists) { skipped++; console.log(`Skipping existing: ${name}`); continue; }

      // Prepare insert with many columns present in server schema
      const imagesJson = r.images || r.imageUrl ? JSON.stringify(r.images ? (typeof r.images==='string'? JSON.parse(r.images): r.images) : [r.imageUrl]) : JSON.stringify([]);

      await new Promise((resolve, reject) => {
        const sql = `INSERT INTO products (name, description, price, wholesalePrice, category, customCategoryId, subcategory, fishSize, imageUrl, images, lowStockThreshold, status, sku, supplier, supplierPrice, margin, featured, tags, slug, stock, minOrder)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        const price = r.price || 1.00;
        const wholesalePrice = r.wholesalePrice || (price*0.8);
        const supplierPrice = r.supplierPrice || (price*0.6);
        const values = [
          r.name,
          r.description || '',
          price,
          wholesalePrice,
          r.category || 'Akua Design',
          r.customCategoryId || null,
          r.subcategory || 'Eaux salée',
          r.fishSize || null,
          r.imageUrl || null,
          imagesJson,
          r.lowStockThreshold || 10,
          r.status || 'active',
          r.sku || null,
          r.supplier || 'Akua Design',
          supplierPrice,
          (price && supplierPrice) ? ((price - supplierPrice)/price) : null,
          r.featured ? 1 : 0,
          r.tags ? (typeof r.tags === 'string' ? r.tags : JSON.stringify(r.tags)) : JSON.stringify([]),
          r.slug || null,
          r.stock || 50,
          r.minOrder || 1
        ];

        serverDb.run(sql, values, function(err2) {
          if (err2) { console.error('Insert error:', err2.message); return reject(err2); }
          added++;
          console.log(`Inserted into server DB: ${r.name} (new id ${this.lastID})`);
          resolve();
        });
      }).catch(() => {});

    }

    console.log(`\nCopy complete. Added: ${added}, Skipped: ${skipped}`);
    rootDb.close();
    serverDb.close();
  })();
});
