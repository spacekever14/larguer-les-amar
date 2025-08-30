const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./database.sqlite');
const UPLOAD_DIR = path.join(__dirname, 'uploads', 'images');
const DEFAULT_LOGO = '/images/larguer-les-amar-logo.png';

console.log('🔁 sync-akua-local-or-default: ensure Akua accessoires use local images or default');

// Helper: find a local file matching akua-<id>-* or any file containing akua-<id>
function findLocalForId(id) {
  if (!fs.existsSync(UPLOAD_DIR)) return null;
  const files = fs.readdirSync(UPLOAD_DIR);
  const match = files.find(f => f.includes(`akua-${id}-`) || f.includes(`akua-${id}.`));
  return match ? path.join('uploads', 'images', match) : null;
}

db.all("SELECT id, name, images, imageUrl FROM products WHERE category = 'Akua Design' AND subcategory = 'accessoires'", (err, rows) => {
  if (err) {
    console.error('DB read error', err);
    process.exit(1);
  }
  let updated = 0;

  rows.forEach(row => {
    let imagesArr = [];
    try { imagesArr = row.images ? JSON.parse(row.images) : []; } catch { imagesArr = []; }

    let primary = imagesArr.length > 0 ? imagesArr[0] : (row.imageUrl || null);

    // If primary points to a local upload and file exists, leave it
    if (primary && primary.startsWith('uploads/images/')) {
      const filePath = path.join(__dirname, primary);
      if (fs.existsSync(filePath)) {
        console.log(`OK id=${row.id} local file exists -> ${primary}`);
        return;
      }
    }

    // If primary is a remote URL, try to use a previously downloaded local file
    const localCandidate = findLocalForId(row.id);
    if (localCandidate) {
      const newImages = JSON.stringify([localCandidate]);
      db.run('UPDATE products SET imageUrl = ?, images = ? WHERE id = ?', [localCandidate, newImages, row.id], function(uerr) {
        if (uerr) console.error('Failed update id=', row.id, uerr);
        else {
          console.log(`UPDATED id=${row.id} -> ${localCandidate}`);
          updated++;
        }
      });
      return;
    }

    // Otherwise set to default logo
    const newImages = JSON.stringify([DEFAULT_LOGO]);
    db.run('UPDATE products SET imageUrl = ?, images = ? WHERE id = ?', [DEFAULT_LOGO, newImages, row.id], function(uerr) {
      if (uerr) console.error('Failed update id=', row.id, uerr);
      else {
        console.log(`SET TO DEFAULT id=${row.id} (${row.name})`);
        updated++;
      }
    });
  });

  setTimeout(() => {
    console.log(`🔚 Done. ${updated} product(s) changed.`);
    process.exit(0);
  }, 1200);
});
