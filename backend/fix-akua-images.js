const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Produits à corriger avec des images manquantes
const imageCorrections = [
  {
    name: "Akua-Stands",
    image: "https://akuadesign.com/cdn/shop/files/akuastands_1066x.png"
  },
  {
    name: "Ciseaux De Coupe Droits",
    image: "https://akuadesign.com/cdn/shop/files/straightcuttingscissors_1066x.png"
  },
  {
    name: "Ciseaux/Pince De Coupe A Grande Poignée",
    image: "https://akuadesign.com/cdn/shop/files/largehandlecuttingshears_1066x.png"
  },
  {
    name: "Pro Pic",
    image: "https://akuadesign.com/cdn/shop/files/propic_1066x.png"
  },
  {
    name: "Support Pour Lame",
    image: "https://akuadesign.com/cdn/shop/files/bladeholder_1066x.png"
  }
];

console.log('🔧 CORRECTION DES IMAGES MANQUANTES\n');

db.serialize(() => {
  let processed = 0;
  const total = imageCorrections.length;

  imageCorrections.forEach(correction => {
    // Mettre à jour l'image dans la base de données
    db.run(`UPDATE products SET images = ? WHERE name = ? AND category = 'Akua Design'`,
      [JSON.stringify([correction.image]), correction.name],
      function(err) {
        processed++;
        if (err) {
          console.error(`❌ Erreur correction "${correction.name}":`, err.message);
        } else if (this.changes > 0) {
          console.log(`✅ "${correction.name}" corrigé`);
        } else {
          console.log(`⚠️ "${correction.name}" non trouvé`);
        }

        if (processed === total) {
          console.log(`\n🎉 Correction terminée ! ${processed} produits traités.`);
          db.close();
        }
      });
  });
});
