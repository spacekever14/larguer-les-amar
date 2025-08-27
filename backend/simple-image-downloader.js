const axios = require('axios');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// Fonction pour télécharger une image depuis une URL
async function downloadImage(imageUrl, filename) {
  try {
    console.log(`Téléchargement: ${filename}...`);
    
    const response = await axios({
      method: 'GET',
      url: imageUrl,
      responseType: 'stream',
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
    
    const imagePath = path.join(__dirname, 'uploads', 'images', filename);
    
    // Créer le dossier s'il n'existe pas
    const uploadDir = path.dirname(imagePath);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    const writer = fs.createWriteStream(imagePath);
    response.data.pipe(writer);
    
    return new Promise((resolve, reject) => {
      writer.on('finish', () => {
        console.log(`✅ Téléchargé: ${filename}`);
        resolve(filename);
      });
      writer.on('error', (error) => {
        console.error(`❌ Erreur écriture ${filename}:`, error.message);
        reject(error);
      });
    });
  } catch (error) {
    console.error(`❌ Erreur téléchargement ${filename}:`, error.message);
    return null;
  }
}

// Fonction pour obtenir une image aléatoire de poisson
function getFishImageUrl(productName, index = 0) {
  // Collection d'URLs d'images de poissons libres de droit
  const fishImageUrls = [
    'https://images.unsplash.com/photo-1524704654690-b56c05c78a00?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1535591273668-578e31182c4f?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1520637836862-4d197d17c90a?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1563788034-dea5fea8deb3?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1534043464124-3be32fe000c9?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1591117207107-0192bead2da5?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1522720833235-7b3b50d0b7c8?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1571752726703-5e7d1f6a986d?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1587829819488-4493d5be734a?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1580214085210-9b23b6439ba6?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1554236172-776bceb18c4d?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1503266980949-bd30d04d0b7a?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&h=300&fit=crop'
  ];
  
  // Utiliser un hash du nom pour avoir une image cohérente pour chaque produit
  let hash = 0;
  for (let i = 0; i < productName.length; i++) {
    const char = productName.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  
  const imageIndex = (Math.abs(hash) + index) % fishImageUrls.length;
  return fishImageUrls[imageIndex];
}

// Fonction principale
async function downloadFishImages() {
  const db = new sqlite3.Database('./database.sqlite');
  
  console.log('🐠 Récupération des images libres de droit pour les poissons...\n');
  
  return new Promise((resolve, reject) => {
    db.all(`
      SELECT id, name, imageUrl 
      FROM products 
      WHERE imageUrl = '/images/placeholder.jpg' 
      OR imageUrl IS NULL 
      ORDER BY price DESC
      LIMIT 15
    `, async (err, products) => {
      if (err) {
        reject(err);
        return;
      }
      
      console.log(`🎯 ${products.length} produits trouvés sans images\n`);
      
      let successCount = 0;
      
      for (let i = 0; i < products.length; i++) {
        const product = products[i];
        console.log(`\n${i + 1}/${products.length} - ${product.name}`);
        
        try {
          const imageUrl = getFishImageUrl(product.name, i);
          const filename = `fish-${product.id}-${Date.now()}.jpg`;
          
          const downloadedImage = await downloadImage(imageUrl, filename);
          
          if (downloadedImage) {
            const newImageUrl = `/uploads/images/${downloadedImage}`;
            
            // Mettre à jour en base
            const stmt = db.prepare("UPDATE products SET imageUrl = ? WHERE id = ?");
            stmt.run(newImageUrl, product.id, (updateErr) => {
              if (updateErr) {
                console.error(`❌ Erreur mise à jour BDD pour ${product.name}:`, updateErr);
              } else {
                console.log(`✅ Base de données mise à jour pour: ${product.name}`);
              }
            });
            stmt.finalize();
            
            successCount++;
          }
          
          // Pause pour éviter la surcharge
          await new Promise(resolve => setTimeout(resolve, 2000));
          
        } catch (error) {
          console.error(`❌ Erreur pour ${product.name}:`, error.message);
        }
      }
      
      // Attendre un peu avant de fermer la DB pour que toutes les écritures soient terminées
      setTimeout(() => {
        db.close((closeErr) => {
          if (closeErr) {
            console.error('Erreur fermeture DB:', closeErr);
          }
          
          console.log(`\n🎉 Terminé! ${successCount}/${products.length} images téléchargées`);
          console.log(`📊 Taux de réussite: ${((successCount / products.length) * 100).toFixed(1)}%`);
          
          resolve({ success: successCount, total: products.length });
        });
      }, 2000);
    });
  });
}

// Lancer le processus
downloadFishImages().catch(error => {
  console.error('💥 Erreur générale:', error);
  process.exit(1);
});
