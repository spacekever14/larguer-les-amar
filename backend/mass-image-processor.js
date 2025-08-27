const axios = require('axios');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// Sources d'images diversifiées et fiables
const imageSources = [
  // Picsum Photos - très fiable
  'https://picsum.photos/400/300',
  'https://picsum.photos/400/300?random=fish',
  'https://picsum.photos/400/300?random=aquarium',
  'https://picsum.photos/400/300?random=water',
  'https://picsum.photos/400/300?random=blue',
  'https://picsum.photos/400/300?random=ocean',
  'https://picsum.photos/400/300?random=marine',
  'https://picsum.photos/400/300?random=nature',
  'https://picsum.photos/400/300?random=tropical',
  'https://picsum.photos/400/300?random=colorful',
  
  // Placeholders alternatifs
  'https://via.placeholder.com/400x300/4CAF50/FFFFFF?text=FISH',
  'https://via.placeholder.com/400x300/2196F3/FFFFFF?text=AQUARIUM',
  'https://via.placeholder.com/400x300/FF9800/FFFFFF?text=TROPICAL',
  'https://via.placeholder.com/400x300/9C27B0/FFFFFF?text=MARINE',
  'https://via.placeholder.com/400x300/F44336/FFFFFF?text=EXOTIC'
];

// Fonction pour télécharger rapidement une image
async function quickDownload(imageUrl, filename) {
  try {
    const response = await axios({
      method: 'GET',
      url: imageUrl,
      responseType: 'stream',
      timeout: 8000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    const imagePath = path.join(__dirname, 'uploads', 'images', filename);
    const writer = fs.createWriteStream(imagePath);
    response.data.pipe(writer);
    
    return new Promise((resolve, reject) => {
      writer.on('finish', () => resolve(filename));
      writer.on('error', reject);
      setTimeout(() => reject(new Error('Timeout')), 8000);
    });
    
  } catch (error) {
    return null;
  }
}

// Fonction pour créer un placeholder coloré
function createColoredPlaceholder(productId, productName) {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
  ];
  
  const color = colors[productId % colors.length];
  const filename = `placeholder-${productId}.svg`;
  
  const svgContent = `
<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="300" fill="${color}"/>
  <rect x="20" y="20" width="360" height="260" fill="rgba(255,255,255,0.9)" rx="15"/>
  <text x="200" y="100" text-anchor="middle" font-family="Arial, sans-serif" font-size="48" fill="${color}">🐠</text>
  <text x="200" y="140" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#333">${productName.substring(0, 25)}</text>
  <text x="200" y="165" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#666">LARGUER LES AMAR</text>
  <text x="200" y="200" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#999">Poissons d'Aquarium</text>
</svg>`;
  
  const imagePath = path.join(__dirname, 'uploads', 'images', filename);
  fs.writeFileSync(imagePath, svgContent);
  return filename;
}

// Fonction principale pour traiter tous les produits restants
async function processAllRemainingProducts() {
  const db = new sqlite3.Database('./database.sqlite');
  
  console.log('🔥 Traitement MASSIF des produits sans images...\n');
  
  return new Promise((resolve, reject) => {
    db.all(`
      SELECT id, name, price, imageUrl 
      FROM products 
      WHERE imageUrl = '/images/placeholder.jpg' 
      OR imageUrl IS NULL 
      ORDER BY price DESC
    `, async (err, products) => {
      if (err) {
        reject(err);
        return;
      }
      
      console.log(`🎯 ${products.length} produits à traiter\n`);
      
      let successCount = 0;
      const batchSize = 10; // Traiter par lots de 10
      
      for (let batch = 0; batch < Math.ceil(products.length / batchSize); batch++) {
        const start = batch * batchSize;
        const end = Math.min(start + batchSize, products.length);
        const batchProducts = products.slice(start, end);
        
        console.log(`\n📦 Lot ${batch + 1}/${Math.ceil(products.length / batchSize)} (${start + 1}-${end})`);
        
        // Traiter le lot en parallèle
        const promises = batchProducts.map(async (product, index) => {
          const globalIndex = start + index + 1;
          console.log(`${globalIndex}/${products.length} - ${product.name}`);
          
          let finalImageName = null;
          const filename = `batch-${product.id}-${Date.now()}-${index}.jpg`;
          
          // Essayer plusieurs sources rapidement
          for (let i = 0; i < Math.min(3, imageSources.length) && !finalImageName; i++) {
            const imageUrl = imageSources[(product.id + i) % imageSources.length];
            finalImageName = await quickDownload(imageUrl, filename);
            if (finalImageName) break;
          }
          
          // Si échec, créer un placeholder coloré
          if (!finalImageName) {
            finalImageName = createColoredPlaceholder(product.id, product.name);
            console.log(`🎨 Placeholder créé: ${product.name}`);
          } else {
            console.log(`✅ Image téléchargée: ${product.name}`);
          }
          
          return { product, finalImageName };
        });
        
        // Attendre que le lot soit terminé
        const results = await Promise.allSettled(promises);
        
        // Mettre à jour la base de données pour ce lot
        const stmt = db.prepare("UPDATE products SET imageUrl = ? WHERE id = ?");
        
        results.forEach((result, index) => {
          if (result.status === 'fulfilled' && result.value.finalImageName) {
            const { product, finalImageName } = result.value;
            const newImageUrl = `/uploads/images/${finalImageName}`;
            
            stmt.run(newImageUrl, product.id, (updateErr) => {
              if (!updateErr) {
                successCount++;
              }
            });
          }
        });
        
        stmt.finalize();
        
        // Pause entre les lots
        if (batch < Math.ceil(products.length / batchSize) - 1) {
          console.log('⏳ Pause 3 secondes...');
          await new Promise(resolve => setTimeout(resolve, 3000));
        }
      }
      
      setTimeout(() => {
        db.close();
        console.log(`\n🎉 MISSION ACCOMPLIE!`);
        console.log(`📊 ${successCount}/${products.length} produits traités`);
        console.log(`📈 Taux de réussite: ${((successCount / products.length) * 100).toFixed(1)}%`);
        
        resolve({ success: successCount, total: products.length });
      }, 3000);
    });
  });
}

// Fonction pour afficher les statistiques finales
function showFinalStats() {
  const db = new sqlite3.Database('./database.sqlite');
  
  db.get(`
    SELECT 
      COUNT(*) as total,
      COUNT(CASE WHEN imageUrl != '/images/placeholder.jpg' AND imageUrl IS NOT NULL THEN 1 END) as with_images,
      COUNT(CASE WHEN imageUrl = '/images/placeholder.jpg' OR imageUrl IS NULL THEN 1 END) as without_images
    FROM products
  `, (err, row) => {
    if (!err) {
      console.log(`\n📊 STATISTIQUES FINALES:`);
      console.log(`- Total produits: ${row.total}`);
      console.log(`- Avec images: ${row.with_images} (${((row.with_images / row.total) * 100).toFixed(1)}%)`);
      console.log(`- Sans images: ${row.without_images} (${((row.without_images / row.total) * 100).toFixed(1)}%)`);
    }
    db.close();
  });
}

// Lancer le processus
console.log('🚀 DÉMARRAGE DU TRAITEMENT MASSIF D\'IMAGES\n');

processAllRemainingProducts()
  .then(() => {
    console.log('\n✨ Processus terminé!');
    setTimeout(showFinalStats, 1000);
  })
  .catch(error => {
    console.error('💥 Erreur:', error);
  });
