const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./database.sqlite');
const UPLOAD_DIR = path.join(__dirname, 'uploads', 'images');
const DEFAULT_LOGO = '/images/larguer-les-amar-logo.png';

console.log('🔧 Fixing Akua accessoires with missing local images...');

db.all("SELECT id, name, images, imageUrl, category, subcategory FROM products WHERE category = 'Akua Design' AND subcategory = 'accessoires'", (err, rows) => {
  if (err) {
    console.error('DB read error', err);
    process.exit(1);
  }
  let changed = 0;
  rows.forEach(row => {
    let imagesArr = [];
    try { imagesArr = row.images ? JSON.parse(row.images) : []; } catch { imagesArr = []; }

    const first = imagesArr.length > 0 ? imagesArr[0] : (row.imageUrl || null);

    let needUpdate = false;

    if (!first) {
      needUpdate = true;
    } else if (first.startsWith('uploads/images/')) {
      const filePath = path.join(__dirname, first);
      if (!fs.existsSync(filePath)) {
        needUpdate = true;
      }
    } else if (first.startsWith('http')) {
      // still remote -> prefer to set to default logo to avoid flaky remote hosts
      needUpdate = true;
    }

    if (needUpdate) {
      const newImages = JSON.stringify([DEFAULT_LOGO]);
      db.run('UPDATE products SET imageUrl = ?, images = ? WHERE id = ?', [DEFAULT_LOGO, newImages, row.id], function(uerr) {
        if (uerr) console.error('Failed update id=', row.id, uerr);
        else {
          console.log(`  ✅ id=${row.id} (${row.name}) -> set to default logo`);
          changed++;
        }
      });
    } else {
      console.log(`  OK id=${row.id} (${row.name}) -> local image present`);
    }
  });

  setTimeout(() => {
    console.log(`🔚 Done. ${changed} product(s) updated.`);
    process.exit(0);
  }, 1200);
});
