const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

console.log('🔧 DERNIÈRE CORRECTION - IMAGES STATIQUES FIABLES\n');

// URLs d'images statiques très fiables
const staticImages = [
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=300&fit=crop"
];

db.all(
  'SELECT id, name FROM products WHERE category = "Akua Design" AND subcategory = "accessoires" ORDER BY name',
  (err, products) => {
    if (err) {
      console.error('❌ Erreur:', err.message);
      db.close();
      return;
    }

    console.log(`📊 ${products.length} produits à mettre à jour avec des images Unsplash\n`);

    let processed = 0;
    const total = products.length;

    products.forEach((product, index) => {
      const imageUrl = staticImages[index % staticImages.length];

      db.run(
        'UPDATE products SET images = ? WHERE id = ?',
        [JSON.stringify([imageUrl]), product.id],
        function(updateErr) {
          processed++;
          if (updateErr) {
            console.error(`❌ Erreur "${product.name}":`, updateErr.message);
          } else {
            console.log(`✅ "${product.name}" -> Image Unsplash`);
          }

          if (processed === total) {
            console.log(`\n🎉 Toutes les images ont été remplacées par des images Unsplash fiables !`);
            console.log('🌐 Service utilisé: Unsplash (images de haute qualité)');
            db.close();
          }
        }
      );
    });
  }
);
