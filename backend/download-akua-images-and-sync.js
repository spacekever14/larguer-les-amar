const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');
const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./database.sqlite');

const UPLOAD_DIR = path.join(__dirname, 'uploads', 'images');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    const req = client.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        // Follow redirects
        return resolve(downloadFile(res.headers.location, dest));
      }
      if (res.statusCode !== 200) return reject(new Error('Status ' + res.statusCode));

      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => file.close(() => resolve()));
      file.on('error', (err) => reject(err));
    });
    req.on('error', reject);
    req.setTimeout(15000, () => { req.abort(); reject(new Error('Timeout')); });
  });
}

console.log('🔁 Synchronisation des images Akua -> téléchargement local et mise à jour DB');

db.all("SELECT id, name, images, imageUrl, category, subcategory FROM products WHERE category = 'Akua Design' AND subcategory = 'accessoires'", async (err, rows) => {
  if (err) {
    console.error('Erreur lecture DB', err);
    process.exit(1);
  }

  if (!rows || rows.length === 0) {
    console.log('Aucun produit Akua trouvé');
    process.exit(0);
  }

  for (const row of rows) {
    let images = [];
    try { images = row.images ? JSON.parse(row.images) : []; } catch { images = []; }
    const remote = images.length > 0 ? images[0] : (row.imageUrl || null);
    if (!remote || !remote.startsWith('http')) {
      console.log(`- Skipping id=${row.id} (${row.name}) : pas d'URL distante valide`);
      continue;
    }

    const extMatch = path.extname(new URL(remote).pathname) || '.jpg';
    const safeName = (row.name || 'akua').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g,'');
    const filename = `akua-${row.id}-${safeName}${extMatch}`;
    const dest = path.join(UPLOAD_DIR, filename);
    const publicPath = `uploads/images/${filename}`; // value to store in DB

    try {
      console.log(`- Téléchargement id=${row.id} -> ${filename}`);
      await downloadFile(remote, dest);
      // Update DB: set imageUrl and images to local path
      const newImages = JSON.stringify([publicPath]);
      db.run('UPDATE products SET imageUrl = ?, images = ? WHERE id = ?', [publicPath, newImages, row.id], (uerr) => {
        if (uerr) console.error(`  ❌ Erreur update id=${row.id}`, uerr);
        else console.log(`  ✅ Mis à jour id=${row.id} -> ${publicPath}`);
      });
    } catch (e) {
      console.error(`  ❌ Échec téléchargement id=${row.id} (${row.name}):`, e.message);
    }
  }

  // give sqlite some time to finish updates
  setTimeout(() => {
    console.log('✅ Synchronisation terminée. Pensez à redémarrer le serveur backend si nécessaire.');
    process.exit(0);
  }, 1500);
});
