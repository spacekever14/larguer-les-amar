const axios = require('axios');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// Mapping des noms de produits vers des termes de recherche précis
const fishNameMapping = {
  // Oscars
  'tiger oscar': 'tiger oscar cichlid fish aquarium',
  'albino oscar': 'albino oscar white cichlid fish',
  'lemon oscar': 'lemon oscar yellow cichlid fish',
  'red chili oscar': 'red oscar cichlid fish',
  
  // Tétras
  'neon tetra': 'neon tetra blue red stripe fish',
  'cardinal tetra': 'cardinal tetra red blue fish',
  'black emperor tetra': 'black emperor tetra dark fish',
  'ember tetra': 'ember tetra orange small fish',
  'congo tetra': 'congo tetra silver blue fish',
  'flame tetra': 'flame tetra orange red fish',
  'bleeding heart tetra': 'bleeding heart tetra red spot fish',
  'rummynose tetra': 'rummynose tetra red nose fish',
  'penguin tetra': 'penguin tetra black white stripe fish',
  'phantom tetra': 'black phantom tetra aquarium fish',
  'serpae tetra': 'serpae tetra red fish',
  'glass tetra': 'glass catfish transparent fish',
  
  // Guppys
  'albino guppy': 'albino guppy white fish',
  'platinum guppy': 'platinum guppy metallic fish',
  'koi guppy': 'koi guppy orange pattern fish',
  'endler guppy': 'endler guppy small colorful fish',
  'snow guppy': 'snow white guppy fish',
  
  // Corydoras
  'corydoras panda': 'panda corydoras black white catfish',
  'corydoras albino': 'albino corydoras white catfish',
  'corydoras aeneus': 'bronze corydoras catfish',
  'corydoras sterbai': 'sterbai corydoras spotted catfish',
  'ancistrus': 'bristlenose pleco catfish',
  
  // Plecos
  'pleco l236': 'L236 super white pleco catfish',
  'vampire pleco': 'L240 vampire pleco large catfish',
  'butterfly pleco': 'L168 butterfly pleco striped catfish',
  'flash pleco': 'L204 flash pleco aquarium catfish',
  
  // Cichlidés africains
  'demasoni': 'demasoni cichlid blue black stripe malawi',
  'yellow lab': 'yellow lab cichlid electric yellow malawi',
  'auratus': 'melanochromis auratus yellow blue cichlid',
  'red kadango': 'red kadango cichlid malawi africa',
  
  // Anguilles et poissons longs
  'fire eel': 'fire eel mastacembelus erythrotaenia',
  'bichir': 'polypterus bichir prehistoric fish',
  'hujeta gar': 'hujeta gar pike silver fish',
  
  // Apistogrammas
  'apistogramma ramirezi': 'german blue ram cichlid',
  'apistogramma cacatuoides': 'cockatoo cichlid apistogramma',
  'apistogramma agassizii': 'agassiz dwarf cichlid',
  
  // Loches
  'kuhli loach': 'kuhli loach eel striped fish',
  'yoyo loach': 'yoyo loach pakhtoon loach',
  'clown loach': 'clown loach orange black stripe',
  'hillstream loach': 'hillstream loach flat sucker fish',
  
  // Barbus et Danios
  'cherry barb': 'cherry barb red fish',
  'tiger barb': 'tiger barb orange black stripe',
  'zebra danio': 'zebra danio striped fish',
  'leopard danio': 'leopard danio spotted fish',
  
  // Gouramis
  'pearl gourami': 'pearl gourami spotted labyrinth fish',
  'paradise fish': 'paradise fish macropodus colorful',
  'platinum gourami': 'platinum gourami white fish',
  
  // Axolotls
  'axolotl': 'axolotl salamander aquatic pet',
  'leucistic axolotl': 'leucistic axolotl white pink gills',
  'axolotl noir': 'melanoid axolotl black dark',
  
  // Poissons rouges
  'goldfish': 'goldfish carassius auratus orange',
  'black moor': 'black moor goldfish telescope eyes',
  'oranda': 'oranda goldfish cap head',
  'comet': 'comet goldfish long tail',
  
  // Poissons spéciaux
  'puffer': 'dwarf puffer fish carinotetraodon',
  'bala shark': 'bala shark tricolor shark',
  'algae eater': 'chinese algae eater gyrinocheilus',
  'glass catfish': 'glass catfish transparent kryptopterus'
};

// Fonction pour nettoyer et mapper le nom du produit
function getSearchTerm(productName) {
  const name = productName.toLowerCase();
  
  // Recherche directe dans le mapping
  for (const [key, searchTerm] of Object.entries(fishNameMapping)) {
    if (name.includes(key.toLowerCase())) {
      return searchTerm;
    }
  }
  
  // Recherche par mots-clés
  if (name.includes('tetra')) return 'tetra fish aquarium colorful schooling';
  if (name.includes('guppy')) return 'guppy fish colorful livebearer';
  if (name.includes('oscar')) return 'oscar cichlid large fish';
  if (name.includes('corydoras') || name.includes('cory')) return 'corydoras catfish bottom dweller';
  if (name.includes('pleco') || name.includes('ancistrus')) return 'pleco catfish algae eater';
  if (name.includes('cichlid')) return 'cichlid fish tropical aquarium';
  if (name.includes('barb')) return 'barb fish schooling aquarium';
  if (name.includes('danio')) return 'danio fish striped schooling';
  if (name.includes('loach')) return 'loach fish bottom dweller';
  if (name.includes('gourami')) return 'gourami labyrinth fish';
  if (name.includes('ram')) return 'ram cichlid dwarf colorful';
  if (name.includes('apistogramma')) return 'apistogramma dwarf cichlid';
  if (name.includes('axolotl')) return 'axolotl salamander aquatic';
  
  // Fallback générique
  return `${name.replace(/[^a-z\s]/g, '').trim()} fish aquarium tropical`;
}

// Fonction pour télécharger des images spécifiques depuis Unsplash
async function downloadSpecificFishImage(productName, productId) {
  try {
    const searchTerm = getSearchTerm(productName);
    console.log(`🔍 Recherche: "${searchTerm}"`);
    
    // Utiliser l'API Unsplash avec des termes de recherche
    const unsplashUrl = `https://source.unsplash.com/400x300/?${encodeURIComponent(searchTerm)}`;
    
    const response = await axios({
      method: 'GET',
      url: unsplashUrl,
      responseType: 'stream',
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    const filename = `specific-${productId}-${Date.now()}.jpg`;
    const imagePath = path.join(__dirname, 'uploads', 'images', filename);
    
    const writer = fs.createWriteStream(imagePath);
    response.data.pipe(writer);
    
    return new Promise((resolve, reject) => {
      writer.on('finish', () => {
        console.log(`✅ Image spécifique téléchargée: ${filename}`);
        resolve(filename);
      });
      writer.on('error', reject);
      setTimeout(() => reject(new Error('Timeout')), 10000);
    });
    
  } catch (error) {
    console.error(`❌ Erreur téléchargement spécifique: ${error.message}`);
    return null;
  }
}

// Fonction principale pour mettre à jour avec des images spécifiques
async function updateWithSpecificImages() {
  const db = new sqlite3.Database('./database.sqlite');
  
  console.log('🎣 Téléchargement d\'images spécifiques aux poissons...\n');
  
  return new Promise((resolve, reject) => {
    db.all(`
      SELECT id, name, imageUrl, price
      FROM products 
      ORDER BY price DESC
      LIMIT 20
    `, async (err, products) => {
      if (err) {
        reject(err);
        return;
      }
      
      console.log(`🎯 ${products.length} produits premium sélectionnés\n`);
      
      let successCount = 0;
      
      for (let i = 0; i < products.length; i++) {
        const product = products[i];
        console.log(`\n${i + 1}/${products.length} - ${product.name} (${product.price} CAD)`);
        
        const specificImage = await downloadSpecificFishImage(product.name, product.id);
        
        if (specificImage) {
          const newImageUrl = `/uploads/images/${specificImage}`;
          
          // Mettre à jour la base de données
          const stmt = db.prepare("UPDATE products SET imageUrl = ? WHERE id = ?");
          stmt.run(newImageUrl, product.id, (updateErr) => {
            if (!updateErr) {
              successCount++;
              console.log(`✅ BDD mise à jour: ${product.name}`);
            }
          });
          stmt.finalize();
        }
        
        // Pause pour éviter la surcharge
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
      
      setTimeout(() => {
        db.close();
        console.log(`\n🎉 Images spécifiques mises à jour!`);
        console.log(`📊 ${successCount}/${products.length} produits premium avec images spécifiques`);
        
        resolve({ success: successCount, total: products.length });
      }, 2000);
    });
  });
}

// Lancer le processus
console.log('🚀 Démarrage du téléchargement d\'images spécifiques...\n');

updateWithSpecificImages()
  .then(result => {
    console.log('\n✨ Processus terminé!');
    console.log('💡 Les produits premium ont maintenant des images spécifiques');
  })
  .catch(error => {
    console.error('💥 Erreur:', error);
  });
