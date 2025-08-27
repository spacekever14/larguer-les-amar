const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

// Mapping intelligent des noms de poissons vers des catégories d'images
const imageMapping = {
  // Tétras
  tetra: '/images/tetra.jpg',
  neon: '/images/tetra.jpg',
  cardinal: '/images/tetra.jpg',
  emperor: '/images/tetra.jpg',
  congo: '/images/tetra.jpg',
  flame: '/images/tetra.jpg',
  ember: '/images/tetra.jpg',
  phantom: '/images/tetra.jpg',
  bleeding: '/images/tetra.jpg',
  glowlight: '/images/tetra.jpg',
  serpae: '/images/tetra.jpg',
  
  // Corydoras
  corydoras: '/images/corydoras.jpg',
  cory: '/images/corydoras.jpg',
  
  // Barbus et Danios
  barbus: '/images/barbus.jpg',
  danio: '/images/barbus.jpg',
  
  // Arc-en-ciel
  rainbow: '/images/rainbow.jpg',
  boesemani: '/images/rainbow.jpg',
  
  // Guppys
  guppy: '/images/guppy.jpg',
  endler: '/images/guppy.jpg',
  
  // Oscars
  oscar: '/images/oscar.jpg',
  
  // Axolotls (on a déjà une vraie image)
  axolotl: '/uploads/images/axolotl-leucistic-xl.jpg',
  
  // Cichlidés africains
  demasoni: '/images/cichlid-african.jpg',
  auratus: '/images/cichlid-african.jpg',
  kadango: '/images/cichlid-african.jpg',
  venustus: '/images/cichlid-african.jpg',
  yellow: '/images/cichlid-african.jpg', // Yellow lab
  
  // Cichlidés américains
  ramirezi: '/images/cichlid-american.jpg',
  apistogramma: '/images/cichlid-american.jpg',
  convict: '/images/cichlid-american.jpg',
  parrot: '/images/cichlid-american.jpg',
  jack: '/images/cichlid-american.jpg',
  
  // Plecos et ancistrus
  pleco: '/images/pleco.jpg',
  ancistrus: '/images/pleco.jpg',
  peckoltia: '/images/pleco.jpg',
  
  // Poissons rouges et Koi
  koi: '/images/goldfish.jpg',
  comet: '/images/goldfish.jpg',
  oranda: '/images/goldfish.jpg',
  moor: '/images/goldfish.jpg',
  
  // Anguilles et poissons-serpents
  eel: '/images/eel.jpg',
  bichir: '/images/eel.jpg',
  gar: '/images/eel.jpg',
  
  // Gouramis
  gourami: '/images/gourami.jpg',
  
  // Loches
  loach: '/images/loach.jpg',
  kuhli: '/images/loach.jpg',
  yoyo: '/images/loach.jpg',
  
  // Poissons spéciaux
  puffer: '/images/puffer.jpg',
  shark: '/images/shark.jpg',
  algae: '/images/algae-eater.jpg',
  molly: '/images/livebearer.jpg',
  platy: '/images/livebearer.jpg',
  swordtail: '/images/livebearer.jpg',
  
  // Grenouilles
  grenouille: '/images/frog.jpg',
  frog: '/images/frog.jpg'
};

// Créer les fichiers d'images placeholder avec des descriptions
const imageDescriptions = {
  '/images/tetra.jpg': '🐠 Tétra - Petit poisson de banc coloré',
  '/images/guppy.jpg': '🌈 Guppy - Poisson ovovivipare aux couleurs vives',
  '/images/oscar.jpg': '👑 Oscar - Grand cichlidé américain intelligent',
  '/images/cichlid-african.jpg': '⚡ Cichlidé Africain - Poisson territorial coloré du Malawi/Tanganyika',
  '/images/cichlid-american.jpg': '🏛️ Cichlidé Américain - Poisson territorial d\'Amérique du Sud/Centrale',
  '/images/pleco.jpg': '🧹 Pleco/Ancistrus - Poisson nettoyeur mangeur d\'algues',
  '/images/goldfish.jpg': '🟡 Poisson Rouge/Koi - Carpe ornementale japonaise',
  '/images/eel.jpg': '🐍 Anguille/Bichir - Poisson serpentiforme préhistorique',
  '/images/gourami.jpg': '💨 Gourami - Labyrinthidé respirant l\'air de surface',
  '/images/loach.jpg': '🐛 Loche - Poisson de fond nocturne fouisseur',
  '/images/puffer.jpg': '🐡 Poisson-Globe - Tétraodon gonflable aux dents puissantes',
  '/images/shark.jpg': '🦈 Requin d\'aquarium - Poisson actif de forme hydrodynamique',
  '/images/algae-eater.jpg': '🌿 Mangeur d\'algues - Poisson utilitaire nettoyeur',
  '/images/livebearer.jpg': '👶 Ovovivipare - Poisson donnant naissance à des alevins vivants',
  '/images/frog.jpg': '🐸 Grenouille aquatique - Amphibien 100% aquatique'
};

function createImageFiles() {
  const publicImagesDir = path.join(__dirname, '..', 'public', 'images');
  
  console.log('Création des fichiers d\'images par catégories...\\n');
  
  Object.entries(imageDescriptions).forEach(([imagePath, description]) => {
    const filename = path.basename(imagePath);
    const fullPath = path.join(publicImagesDir, filename);
    
    if (!fs.existsSync(fullPath)) {
      fs.writeFileSync(fullPath, description);
      console.log(`✅ Créé: ${filename} - ${description}`);
    } else {
      console.log(`ℹ️  Existe: ${filename}`);
    }
  });
}

function getImageForProduct(productName) {
  const name = productName.toLowerCase();
  
  // Recherche par mots-clés dans l'ordre de priorité
  for (const [keyword, imagePath] of Object.entries(imageMapping)) {
    if (name.includes(keyword)) {
      return imagePath;
    }
  }
  
  // Image par défaut
  return '/images/placeholder.jpg';
}

async function updateAllProductImages() {
  const db = new sqlite3.Database('./database.sqlite');
  
  console.log('\\nMise à jour intelligente des images de tous les produits...\\n');
  
  return new Promise((resolve, reject) => {
    db.all("SELECT id, name, imageUrl FROM products", (err, products) => {
      if (err) {
        reject(err);
        return;
      }
      
      let updated = 0;
      let total = products.length;
      
      products.forEach((product, index) => {
        const newImageUrl = getImageForProduct(product.name);
        
        // Ne mettre à jour que si l'image change et n'est pas déjà une vraie image uploadée
        if (newImageUrl !== product.imageUrl && !product.imageUrl.includes('/uploads/')) {
          const stmt = db.prepare("UPDATE products SET imageUrl = ? WHERE id = ?");
          stmt.run(newImageUrl, product.id);
          stmt.finalize();
          
          updated++;
          console.log(`✅ ${product.name} -> ${path.basename(newImageUrl)}`);
        } else if (product.imageUrl.includes('/uploads/')) {
          console.log(`🖼️  ${product.name} -> Garde image réelle`);
        } else {
          console.log(`ℹ️  ${product.name} -> Pas de changement`);
        }
        
        // Fermer la DB quand terminé
        if (index === total - 1) {
          db.close();
          console.log(`\\n🎉 Mise à jour terminée: ${updated}/${total} produits mis à jour`);
          resolve({ updated, total });
        }
      });
    });
  });
}

async function main() {
  try {
    // Créer les fichiers d'images
    createImageFiles();
    
    // Mettre à jour la base de données
    await updateAllProductImages();
    
    console.log('\\n✅ Système d\'images intelligent déployé avec succès!');
  } catch (error) {
    console.error('❌ Erreur:', error);
  }
}

main();
