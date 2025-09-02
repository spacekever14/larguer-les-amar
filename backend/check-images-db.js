const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

console.log('🔍 VÉRIFICATION DES IMAGES DANS LA BASE DE DONNÉES\n');

db.all('SELECT name, images FROM products WHERE category = "Akua Design" AND subcategory = "accessoires"', (err, rows) => {
  if (err) {
    console.error('❌ Erreur:', err.message);
  } else {
    console.log(`📊 ${rows.length} produits trouvés:\n`);
    rows.forEach((row, index) => {
      console.log(`${index + 1}. ${row.name}`);
      try {
        const images = JSON.parse(row.images);
        console.log(`   Images: ${images.length > 0 ? images[0] : 'AUCUNE IMAGE'}`);
        if (images.length === 0) {
          console.log(`   ❌ PROBLÈME: Aucune image définie`);
        }
      } catch (e) {
        console.log(`   ❌ ERREUR: Impossible de parser les images: ${row.images}`);
      }
      console.log('');
    });
  }
  db.close();
});
