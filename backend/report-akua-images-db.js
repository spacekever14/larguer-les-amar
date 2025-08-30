const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./database.sqlite');
const UPLOAD_DIR = path.join(__dirname, 'uploads', 'images');

console.log('📋 Rapport images Akua Design (category=Akua Design, subcategory=accessoires)\n');

db.all("SELECT id, name, imageUrl, images FROM products WHERE category = 'Akua Design' AND subcategory = 'accessoires' ORDER BY id", (err, rows) => {
  if (err) {
    console.error('Erreur lecture DB', err);
    process.exit(1);
  }

  if (!rows || rows.length === 0) {
    console.log('Aucun produit Akua trouvé');
    process.exit(0);
  }

  rows.forEach(r => {
    let imagesArr = [];
    try { imagesArr = r.images ? JSON.parse(r.images) : []; } catch { imagesArr = []; }
    const primary = imagesArr.length > 0 ? imagesArr[0] : (r.imageUrl || '');
    const isLocal = primary && primary.startsWith('uploads/images/');
    const localExists = isLocal ? fs.existsSync(path.join(__dirname, primary)) : false;

    console.log(`- id=${r.id} | ${r.name}`);
    console.log(`  imageUrl: ${r.imageUrl}`);
    console.log(`  images[0]: ${imagesArr[0] || ''}`);
    console.log(`  resolved primary: ${primary}`);
    console.log(`  local reference: ${isLocal ? 'yes' : 'no'}${isLocal ? ` (exists: ${localExists})` : ''}`);
    console.log('');
  });

  console.log(`✅ Total produits: ${rows.length}`);
  db.close();
});
