const axios = require('axios');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// Images spécifiques trouvées sur le site
const productImages = [
  {
    name: "Axolotl Leucistic XL",
    imageUrl: "https://i0.wp.com/larguerlesamar.com/wp-content/uploads/2024/11/axolotl-leucistic.jpg",
    filename: "axolotl-leucistic-xl.jpg"
  }
];

// Fonction pour télécharger une image
async function downloadImage(url, filename) {
  try {
    console.log(`Téléchargement: ${filename}`);
    
    const response = await axios({
      method: 'GET',
      url: url,
      responseType: 'stream',
      timeout: 10000
    });
    
    const imagePath = path.join(__dirname, 'uploads', 'images', filename);
    const writer = fs.createWriteStream(imagePath);
    
    response.data.pipe(writer);
    
    return new Promise((resolve, reject) => {
      writer.on('finish', () => {
        console.log(`✅ Téléchargé: ${filename}`);
        resolve(filename);
      });
      writer.on('error', (error) => {
        console.error(`❌ Erreur: ${filename}`, error.message);
        reject(error);
      });
    });
  } catch (error) {
    console.error(`❌ Erreur téléchargement ${filename}:`, error.message);
    return null;
  }
}

// Fonction pour mettre à jour les images en base
async function updateProductImages() {
  const db = new sqlite3.Database('./database.sqlite');
  
  console.log('Début de la mise à jour des images...\n');
  
  for (const productImage of productImages) {
    const downloadedImage = await downloadImage(productImage.imageUrl, productImage.filename);
    
    if (downloadedImage) {
      const imageUrl = `/uploads/images/${downloadedImage}`;
      
      // Mettre à jour l'URL de l'image en base
      const stmt = db.prepare("UPDATE products SET imageUrl = ? WHERE name = ?");
      stmt.run(imageUrl, productImage.name);
      stmt.finalize();
      
      console.log(`✅ Mis à jour en base: ${productImage.name} -> ${imageUrl}`);
    }
  }
  
  db.close();
  console.log('\n✅ Mise à jour des images terminée!');
}

// Exécuter la mise à jour
updateProductImages().catch(console.error);
