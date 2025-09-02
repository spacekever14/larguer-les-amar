const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

console.log('🔧 CORRECTION DES URLS D\'IMAGES AKUA DESIGN\n');

// URLs d'images qui fonctionnent réellement (placeholders ou images publiques)
const imageCorrections = [
  {
    name: "Akua-Stands",
    image: "https://via.placeholder.com/400x300/4a90e2/ffffff?text=Akua+Stands"
  },
  {
    name: "Ciseaux De Coupe Droits",
    image: "https://via.placeholder.com/400x300/e74c3c/ffffff?text=Straight+Cutting+Scissors"
  },
  {
    name: "Ciseaux/Pince De Coupe A Grande Poignée",
    image: "https://via.placeholder.com/400x300/27ae60/ffffff?text=Large+Handle+Shears"
  },
  {
    name: "Coupeur De Corail",
    image: "https://via.placeholder.com/400x300/f39c12/ffffff?text=Coral+Cutter"
  },
  {
    name: "Coupeurs Régulier",
    image: "https://via.placeholder.com/400x300/9b59b6/ffffff?text=Regular+Cutter"
  },
  {
    name: "Lunettes Coral Lens",
    image: "https://via.placeholder.com/400x300/1abc9c/ffffff?text=Coral+Lens"
  },
  {
    name: "ONE Akua Design",
    image: "https://via.placeholder.com/400x300/e67e22/ffffff?text=ONE+Akua"
  },
  {
    name: "Pince Aquarium Classique Précision Proscape",
    image: "https://via.placeholder.com/400x300/34495e/ffffff?text=Precision+Pliers"
  },
  {
    name: "Pince Aquarium Color",
    image: "https://via.placeholder.com/400x300/16a085/ffffff?text=Color+Pliers"
  },
  {
    name: "Pince Aquarium Oldies Proscape",
    image: "https://via.placeholder.com/400x300/8e44ad/ffffff?text=Oldies+Pliers"
  },
  {
    name: "Pince Oldies 10cm",
    image: "https://via.placeholder.com/400x300/d35400/ffffff?text=10cm+Pliers"
  },
  {
    name: "Pince À Pointe D'aiguille",
    image: "https://via.placeholder.com/400x300/c0392b/ffffff?text=Needle+Tip+Pliers"
  },
  {
    name: "Pointeur De Corail Acrylique",
    image: "https://via.placeholder.com/400x300/7f8c8d/ffffff?text=Acrylic+Pointer"
  },
  {
    name: "Pointeur De Corail Acrylique XL",
    image: "https://via.placeholder.com/400x300/2c3e50/ffffff?text=XL+Acrylic+Pointer"
  },
  {
    name: "Pro Pic",
    image: "https://via.placeholder.com/400x300/f1c40f/ffffff?text=Pro+Pic"
  },
  {
    name: "REEF LIGHT SPOTER",
    image: "https://via.placeholder.com/400x300/3498db/ffffff?text=Reef+Light+Spoter"
  },
  {
    name: "Scalpel",
    image: "https://via.placeholder.com/400x300/e74c3c/ffffff?text=Scalpel"
  },
  {
    name: "Support Pour Lame",
    image: "https://via.placeholder.com/400x300/95a5a6/ffffff?text=Blade+Holder"
  }
];

db.serialize(() => {
  let processed = 0;
  const total = imageCorrections.length;

  imageCorrections.forEach(correction => {
    db.run(
      `UPDATE products SET images = ? WHERE name = ? AND category = 'Akua Design' AND subcategory = 'accessoires'`,
      [JSON.stringify([correction.image]), correction.name],
      function(err) {
        processed++;
        if (err) {
          console.error(`❌ Erreur "${correction.name}":`, err.message);
        } else if (this.changes > 0) {
          console.log(`✅ "${correction.name}" corrigé`);
        } else {
          console.log(`⚠️ "${correction.name}" non trouvé`);
        }

        if (processed === total) {
          console.log(`\n🎉 Correction terminée ! ${processed} produits traités.`);
          console.log('📝 Les images utilisent maintenant des placeholders accessibles.');
          db.close();
        }
      }
    );
  });
});
