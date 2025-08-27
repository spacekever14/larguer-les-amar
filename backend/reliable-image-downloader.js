const axios = require('axios');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// URLs d'images de poissons fiables et testées
const reliableFishImages = [
  'https://images.pexels.com/photos/1070946/pexels-photo-1070946.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&crop',
  'https://images.pexels.com/photos/1108546/pexels-photo-1108546.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&crop',
  'https://images.pexels.com/photos/1115849/pexels-photo-1115849.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&crop',
  'https://images.pexels.com/photos/2156311/pexels-photo-2156311.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&crop',
  'https://images.pexels.com/photos/3188/sea-water-ocean-animal.jpg?auto=compress&cs=tinysrgb&w=400&h=300&crop',
  'https://images.pexels.com/photos/574631/pexels-photo-574631.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&crop',
  'https://images.pexels.com/photos/45853/grey-crowned-crane-bird-crane-animal-45853.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&crop',
  'https://picsum.photos/400/300?random=1',
  'https://picsum.photos/400/300?random=2',
  'https://picsum.photos/400/300?random=3',
  'https://picsum.photos/400/300?random=4',
  'https://picsum.photos/400/300?random=5',
  'https://picsum.photos/400/300?random=6',
  'https://picsum.photos/400/300?random=7',
  'https://picsum.photos/400/300?random=8'
];

// Fonction pour télécharger une image avec retry
async function downloadImageWithRetry(imageUrl, filename, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`Tentative ${attempt}/${maxRetries}: ${filename}`);
      
      const response = await axios({
        method: 'GET',
        url: imageUrl,
        responseType: 'stream',
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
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
          console.log(`✅ Succès: ${filename}`);
          resolve(filename);
        });
        writer.on('error', (error) => {
          console.error(`❌ Erreur écriture: ${error.message}`);
          reject(error);
        });
      });
      
    } catch (error) {
      console.error(`❌ Tentative ${attempt} échouée: ${error.message}`);
      if (attempt === maxRetries) {
        return null;
      }
      // Attendre avant de retenter
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  return null;
}

// Fonction pour créer une image simple de remplacement
function createPlaceholderImage(filename, productName) {
  try {
    const imagePath = path.join(__dirname, 'uploads', 'images', filename);
    
    // Créer un fichier SVG simple avec le nom du produit
    const svgContent = `
<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="300" fill="#e3f2fd"/>
  <rect x="20" y="20" width="360" height="260" fill="#ffffff" stroke="#2196f3" stroke-width="2" rx="10"/>
  <text x="200" y="120" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#1976d2">🐠</text>
  <text x="200" y="150" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#424242">${productName}</text>
  <text x="200" y="180" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#757575">LARGUER LES AMAR</text>
</svg>`;
    
    fs.writeFileSync(imagePath.replace('.jpg', '.svg'), svgContent);
    console.log(`📋 Placeholder SVG créé: ${filename.replace('.jpg', '.svg')}`);
    return filename.replace('.jpg', '.svg');
    
  } catch (error) {
    console.error(`❌ Erreur création placeholder: ${error.message}`);
    return null;
  }
}

// Fonction principale
async function downloadRemainingImages() {
  const db = new sqlite3.Database('./database.sqlite');
  
  console.log('🎣 Téléchargement d\'images pour les produits restants...\n');
  
  return new Promise((resolve, reject) => {
    db.all(`
      SELECT id, name, imageUrl 
      FROM products 
      WHERE imageUrl = '/images/placeholder.jpg' 
      OR imageUrl IS NULL 
      ORDER BY id
      LIMIT 20
    `, async (err, products) => {
      if (err) {
        reject(err);
        return;
      }
      
      console.log(`🎯 ${products.length} produits sans images trouvés\n`);
      
      let successCount = 0;
      
      for (let i = 0; i < products.length; i++) {
        const product = products[i];
        console.log(`\n${i + 1}/${products.length} - ${product.name}`);
        
        const filename = `product-${product.id}-${Date.now()}.jpg`;
        let finalImageName = null;
        
        // Essayer plusieurs URLs
        for (let urlIndex = 0; urlIndex < reliableFishImages.length && !finalImageName; urlIndex++) {
          const imageUrl = reliableFishImages[urlIndex];
          finalImageName = await downloadImageWithRetry(imageUrl, filename, 2);
          
          if (finalImageName) break;
          
          // Pause entre les tentatives
          await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        // Si aucune image n'a pu être téléchargée, créer un placeholder
        if (!finalImageName) {
          console.log(`⚠️  Création d'un placeholder pour: ${product.name}`);
          finalImageName = createPlaceholderImage(filename, product.name);
        }
        
        if (finalImageName) {
          const newImageUrl = `/uploads/images/${finalImageName}`;
          
          // Mettre à jour la base de données
          const stmt = db.prepare("UPDATE products SET imageUrl = ? WHERE id = ?");
          stmt.run(newImageUrl, product.id, (updateErr) => {
            if (updateErr) {
              console.error(`❌ Erreur BDD: ${updateErr.message}`);
            } else {
              console.log(`✅ BDD mise à jour: ${product.name}`);
            }
          });
          stmt.finalize();
          
          successCount++;
        }
        
        // Pause entre les produits
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
      
      setTimeout(() => {
        db.close();
        console.log(`\n🎉 Processus terminé!`);
        console.log(`📊 ${successCount}/${products.length} produits traités`);
        console.log(`📈 Taux de réussite: ${((successCount / products.length) * 100).toFixed(1)}%`);
        
        resolve({ success: successCount, total: products.length });
      }, 2000);
    });
  });
}

// Vérifier les images téléchargées
function checkDownloadedImages() {
  const uploadsDir = path.join(__dirname, 'uploads', 'images');
  
  if (fs.existsSync(uploadsDir)) {
    const files = fs.readdirSync(uploadsDir);
    console.log(`\n📁 Images dans uploads/images: ${files.length}`);
    files.slice(0, 10).forEach((file, index) => {
      const filePath = path.join(uploadsDir, file);
      const stats = fs.statSync(filePath);
      console.log(`${index + 1}. ${file} (${Math.round(stats.size / 1024)}KB)`);
    });
    if (files.length > 10) {
      console.log(`... et ${files.length - 10} autres fichiers`);
    }
  }
}

// Lancer le processus
console.log('🚀 Démarrage du téléchargement d\'images...\n');
checkDownloadedImages();

downloadRemainingImages()
  .then(result => {
    console.log('\n✨ Processus terminé avec succès!');
    checkDownloadedImages();
  })
  .catch(error => {
    console.error('💥 Erreur:', error);
  });
