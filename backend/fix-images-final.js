const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

console.log('🔧 CORRECTION FINALE DES IMAGES - URLs FIABLES\n');

// URLs d'images fiables et accessibles
const reliableImages = [
  "https://picsum.photos/400/300?random=1",
  "https://picsum.photos/400/300?random=2",
  "https://picsum.photos/400/300?random=3",
  "https://picsum.photos/400/300?random=4",
  "https://picsum.photos/400/300?random=5",
  "https://picsum.photos/400/300?random=6",
  "https://picsum.photos/400/300?random=7",
  "https://picsum.photos/400/300?random=8",
  "https://picsum.photos/400/300?random=9",
  "https://picsum.photos/400/300?random=10",
  "https://picsum.photos/400/300?random=11",
  "https://picsum.photos/400/300?random=12",
  "https://picsum.photos/400/300?random=13",
  "https://picsum.photos/400/300?random=14",
  "https://picsum.photos/400/300?random=15",
  "https://picsum.photos/400/300?random=16",
  "https://picsum.photos/400/300?random=17",
  "https://picsum.photos/400/300?random=18"
];

db.all(
  'SELECT id, name FROM products WHERE category = "Akua Design" AND subcategory = "accessoires" ORDER BY name',
  (err, products) => {
    if (err) {
      console.error('❌ Erreur:', err.message);
      db.close();
      return;
    }

    console.log(`📊 ${products.length} produits à mettre à jour\n`);

    let processed = 0;
    const total = products.length;

    products.forEach((product, index) => {
      const imageUrl = reliableImages[index % reliableImages.length];

      db.run(
        'UPDATE products SET images = ? WHERE id = ?',
        [JSON.stringify([imageUrl]), product.id],
        function(updateErr) {
          processed++;
          if (updateErr) {
            console.error(`❌ Erreur "${product.name}":`, updateErr.message);
          } else {
            console.log(`✅ "${product.name}" -> ${imageUrl}`);
          }

          if (processed === total) {
            console.log(`\n🎉 Toutes les images ont été mises à jour avec des URLs fiables !`);
            console.log('🌐 Service utilisé: Picsum Photos (images aléatoirement générées)');
            db.close();
          }
        }
      );
    });
  }
);
