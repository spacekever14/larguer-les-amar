const axios = require('axios');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// Configuration des APIs d'images libres de droit
const UNSPLASH_ACCESS_KEY = 'YOUR_UNSPLASH_KEY'; // Remplacer par votre clé si disponible
const PIXABAY_API_KEY = 'YOUR_PIXABAY_KEY'; // Remplacer par votre clé si disponible

// Mapping des noms de poissons vers des termes de recherche en anglais
const searchTermsMapping = {
  // Tétras
  'tetra': 'neon tetra fish aquarium',
  'neon': 'neon tetra tropical fish',
  'cardinal': 'cardinal tetra red blue fish',
  'emperor': 'emperor tetra black fish',
  'congo': 'congo tetra silver fish',
  'flame': 'flame tetra orange fish',
  'ember': 'ember tetra orange small fish',
  'phantom': 'phantom tetra aquarium fish',
  'glowlight': 'glowlight tetra orange stripe fish',
  'serpae': 'serpae tetra red fish',
  'bleeding': 'bleeding heart tetra aquarium',
  'brilliant': 'black neon tetra',
  'rummynose': 'rummynose tetra red nose fish',
  'silver': 'silver tip tetra aquarium fish',
  'glass': 'glass catfish transparent fish',
  'penguin': 'penguin tetra black white fish',
  'yellowtail': 'congo tetra yellow tail',
  
  // Corydoras
  'corydoras': 'corydoras catfish bottom dweller',
  'cory': 'cory catfish aquarium bottom fish',
  'aeneus': 'bronze corydoras catfish',
  'albinos': 'albino corydoras white catfish',
  'panda': 'panda corydoras black white catfish',
  'sterbai': 'sterbai corydoras spotted catfish',
  'pigmé': 'pygmy corydoras small catfish',
  'similis': 'corydoras similis catfish',
  'adolfoi': 'adolfoi corydoras orange catfish',
  'barbatus': 'barbatus corydoras large catfish',
  'peppered': 'peppered corydoras spotted catfish',
  
  // Guppys
  'guppy': 'guppy colorful tropical fish',
  'endler': 'endler guppy small colorful fish',
  'diamond': 'diamond guppy metallic fish',
  'tiger': 'tiger guppy striped fish',
  'platinum': 'platinum guppy white fish',
  'snow': 'snow white guppy fish',
  'metal': 'metallic guppy shiny fish',
  'koi': 'koi guppy orange pattern fish',
  
  // Oscars
  'oscar': 'oscar cichlid large tropical fish',
  'tiger oscar': 'tiger oscar cichlid orange black',
  'albino oscar': 'albino oscar white cichlid',
  'lemon oscar': 'lemon oscar yellow cichlid',
  'red oscar': 'red oscar cichlid',
  
  // Cichlidés
  'cichlid': 'cichlid tropical fish',
  'ramirezi': 'ram cichlid blue dwarf cichlid',
  'apistogramma': 'apistogramma dwarf cichlid colorful',
  'convict': 'convict cichlid black stripe fish',
  'parrot': 'blood parrot cichlid orange fish',
  'jack dempsey': 'jack dempsey cichlid blue fish',
  'demasoni': 'demasoni cichlid blue black stripe',
  'auratus': 'melanochromis auratus yellow blue',
  'kadango': 'red kadango cichlid malawi',
  'venustus': 'venustus cichlid large african',
  'yellow lab': 'yellow lab cichlid electric yellow',
  
  // Plecos et Ancistrus
  'pleco': 'pleco catfish algae eater aquarium',
  'ancistrus': 'bristlenose pleco catfish',
  'peckoltia': 'peckoltia pleco small catfish',
  'vampire': 'vampire pleco large catfish',
  'butterfly': 'butterfly pleco striped catfish',
  'flash': 'flash pleco spotted catfish',
  
  // Barbus et Danios
  'barbus': 'cherry barb colorful schooling fish',
  'danio': 'zebra danio striped aquarium fish',
  'cerise': 'cherry barb red fish',
  'tigre': 'tiger barb striped orange fish',
  'léopard': 'leopard danio spotted fish',
  'malabar': 'giant danio large fish',
  'roseline': 'roseline shark red line fish',
  
  // Arc-en-ciel
  'rainbow': 'rainbowfish colorful australian fish',
  'boesemani': 'boesemani rainbowfish blue orange',
  'maccullochi': 'macculloch rainbowfish',
  
  // Poissons rouges et Koi
  'goldfish': 'goldfish orange aquarium fish',
  'comet': 'comet goldfish long tail',
  'oranda': 'oranda goldfish cap head',
  'moor': 'black moor goldfish telescope eyes',
  'sanke': 'sanke koi carp japanese',
  'kabuto': 'butterfly koi long fins',
  
  // Anguilles et poissons serpents
  'eel': 'fire eel aquarium snake fish',
  'bichir': 'bichir prehistoric fish dragon',
  'gar': 'gar pike elongated fish',
  'hujeta': 'hujeta gar silver pike',
  
  // Gouramis
  'gourami': 'gourami labyrinth fish',
  'pearl': 'pearl gourami spotted fish',
  'paradise': 'paradise fish colorful gourami',
  
  // Loches
  'loach': 'kuhli loach eel like fish',
  'kuhli': 'kuhli loach striped bottom fish',
  'yoyo': 'yoyo loach striped active fish',
  'hillstream': 'hillstream loach flat sucker fish',
  'clown': 'clown loach orange black stripe',
  
  // Poissons spéciaux
  'puffer': 'puffer fish inflatable aquarium',
  'shark': 'rainbow shark red fin aquarium',
  'algae eater': 'chinese algae eater sucker fish',
  'molly': 'molly fish livebearer aquarium',
  'platy': 'platy fish colorful livebearer',
  'swordtail': 'swordtail fish orange aquarium',
  'grenouille': 'african dwarf frog aquatic'
};

// Fonction pour nettoyer le nom du produit et créer un terme de recherche
function createSearchTerm(productName) {
  const name = productName.toLowerCase();
  
  // Rechercher des correspondances dans le mapping
  for (const [key, searchTerm] of Object.entries(searchTermsMapping)) {
    if (name.includes(key)) {
      return searchTerm;
    }
  }
  
  // Termes génériques basés sur des mots-clés
  if (name.includes('fish') || name.includes('poisson')) {
    return 'tropical aquarium fish colorful';
  }
  
  // Fallback: utiliser le nom nettoyé
  return name.replace(/[^a-z\s]/g, '').trim() + ' fish aquarium';
}

// Fonction pour télécharger une image depuis une URL
async function downloadImage(imageUrl, filename) {
  try {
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
    const writer = fs.createWriteStream(imagePath);
    
    response.data.pipe(writer);
    
    return new Promise((resolve, reject) => {
      writer.on('finish', () => resolve(filename));
      writer.on('error', reject);
    });
  } catch (error) {
    console.error(`Erreur téléchargement ${filename}:`, error.message);
    return null;
  }
}

// Fonction pour rechercher des images libres via API alternative (Lorem Picsum avec des poissons génériques)
async function getGenericFishImage(productName) {
  // Utilisation de Lorem Picsum avec des seeds basés sur le nom pour avoir des images cohérentes
  const seed = productName.toLowerCase().replace(/[^a-z]/g, '');
  const imageUrl = `https://picsum.photos/seed/${seed}/400/300`;
  
  return imageUrl;
}

// Fonction pour rechercher des images de poissons via une API simple
async function searchFishImage(productName) {
  try {
    // API simple et gratuite pour des images de poissons
    const fishImageApis = [
      'https://source.unsplash.com/400x300/?fish,aquarium',
      'https://source.unsplash.com/400x300/?tropical,fish',
      'https://source.unsplash.com/400x300/?aquarium,colorful',
      'https://picsum.photos/400/300'
    ];
    
    // Sélectionner une API basée sur le hash du nom
    const hash = productName.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    const apiIndex = Math.abs(hash) % fishImageApis.length;
    return fishImageApis[apiIndex];
    
  } catch (error) {
    console.error('Erreur recherche image:', error);
    return null;
  }
}

// Fonction principale pour mettre à jour les images des produits
async function updateProductImages() {
  const db = new sqlite3.Database('./database.sqlite');
  
  console.log('🔍 Recherche des produits sans images ou avec placeholder...\n');
  
  return new Promise((resolve, reject) => {
    db.all(`
      SELECT id, name, imageUrl 
      FROM products 
      WHERE imageUrl = '/images/placeholder.jpg' 
      OR imageUrl IS NULL 
      ORDER BY price DESC
      LIMIT 20
    `, async (err, products) => {
      if (err) {
        reject(err);
        return;
      }
      
      console.log(`📸 ${products.length} produits trouvés pour mise à jour d'images\n`);
      
      let successCount = 0;
      
      for (let i = 0; i < products.length; i++) {
        const product = products[i];
        console.log(`${i + 1}/${products.length} - Processing: ${product.name}`);
        
        try {
          const imageUrl = await searchFishImage(product.name);
          
          if (imageUrl) {
            const filename = `${product.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}.jpg`;
            const downloadedImage = await downloadImage(imageUrl, filename);
            
            if (downloadedImage) {
              const newImageUrl = `/uploads/images/${downloadedImage}`;
              
              // Mettre à jour en base
              const stmt = db.prepare("UPDATE products SET imageUrl = ? WHERE id = ?");
              stmt.run(newImageUrl, product.id);
              stmt.finalize();
              
              successCount++;
              console.log(`  ✅ Image téléchargée: ${filename}`);
            } else {
              console.log(`  ❌ Échec téléchargement pour: ${product.name}`);
            }
          } else {
            console.log(`  ⚠️  Aucune image trouvée pour: ${product.name}`);
          }
          
          // Pause pour éviter la surcharge des APIs
          await new Promise(resolve => setTimeout(resolve, 1000));
          
        } catch (error) {
          console.error(`  ❌ Erreur pour ${product.name}:`, error.message);
        }
      }
      
      db.close();
      console.log(`\n🎉 Terminé! ${successCount}/${products.length} images téléchargées avec succès`);
      resolve({ success: successCount, total: products.length });
    });
  });
}

// Fonction pour créer des images de test avec des couleurs représentatives
function createColoredPlaceholders() {
  console.log('🎨 Création d\'images colorées pour les catégories...\n');
  
  const colorMappings = {
    '/images/tetra.jpg': 'Image Tétra - Petits poissons colorés de banc',
    '/images/guppy.jpg': 'Image Guppy - Poissons ovovivipares multicolores',
    '/images/oscar.jpg': 'Image Oscar - Grands cichlidés intelligents',
    '/images/cichlid-african.jpg': 'Image Cichlidé Africain - Poissons territoriaux colorés',
    '/images/cichlid-american.jpg': 'Image Cichlidé Américain - Cichlidés sud/centre américains',
    '/images/pleco.jpg': 'Image Pleco - Poissons nettoyeurs mangeurs d\'algues',
    '/images/goldfish.jpg': 'Image Poisson Rouge - Carpes ornementales dorées',
    '/images/eel.jpg': 'Image Anguille - Poissons serpentiformes élégants'
  };
  
  const publicDir = path.join(__dirname, '..', 'public', 'images');
  
  Object.entries(colorMappings).forEach(([imagePath, description]) => {
    const filename = path.basename(imagePath);
    const fullPath = path.join(publicDir, filename);
    
    if (!fs.existsSync(fullPath)) {
      fs.writeFileSync(fullPath, description);
      console.log(`✅ Créé: ${filename}`);
    }
  });
}

// Fonction principale
async function main() {
  try {
    console.log('🚀 Démarrage du système de récupération d\'images libres de droit\n');
    
    // Créer les placeholders colorés d'abord
    createColoredPlaceholders();
    
    // Puis télécharger de vraies images pour les produits premium
    const result = await updateProductImages();
    
    console.log('\n📊 Résumé:');
    console.log(`- Images téléchargées: ${result.success}`);
    console.log(`- Échecs: ${result.total - result.success}`);
    console.log(`- Taux de réussite: ${((result.success / result.total) * 100).toFixed(1)}%`);
    
  } catch (error) {
    console.error('❌ Erreur:', error);
  }
}

main();
