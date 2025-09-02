// Script d'import des produits Akua Design - Accessoires
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Produits Akua Design - Collection Classique et Accessoires Aquarium Express
const akuaProducts = [
  // Collection Classique
  {
    name: "Pince Aquarium Oldies Proscape",
    description: "Pince aquarium classique de précision pour le travail détaillé sur les coraux. Design ergonomique et prise en main confortable pour les aquariophiles professionnels.",
    price: 45.99,
    images: ["https://akuadesign.com/cdn/shop/files/image_71f2da9e-935b-4b25-9878-6639d539b317_1066x.png"],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 15,
    minOrder: 1
  },
  {
    name: "Pince Aquarium Classique Précision Proscape",
    description: "Pince de précision professionnelle pour l'aquariophilie. Idéale pour la manipulation délicate des coraux fragiles et des invertébrés.",
    price: 52.99,
    images: ["https://akuadesign.com/cdn/shop/products/image-858e5da7-5869-4f13-b2fa-16c0da75f4f7-_2_1066x.png"],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 12,
    minOrder: 1
  },
  {
    name: "Lunettes Coral Lens",
    description: "Lunettes d'observation spécialisées pour l'aquariophilie. Verres grossissants pour un examen détaillé des coraux et des petits organismes.",
    price: 89.99,
    images: ["https://akuadesign.com/cdn/shop/products/image-858e5da7-5869-4f13-b2fa-16c0da75f4f7-_2_1066x.png"],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 8,
    minOrder: 1
  },
  {
    name: "Coupeur De Corail",
    description: "Outil professionnel pour la coupe précise des coraux. Lame de qualité supérieure pour des coupes nettes et saines.",
    price: 38.99,
    images: ["https://akuadesign.com/cdn/shop/files/coralcutters_1066x.png"],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 20,
    minOrder: 1
  },
  {
    name: "ONE Akua Design",
    description: "Kit complet d'accessoires essentiels pour l'aquariophilie. Ensemble professionnel comprenant les outils les plus utilisés.",
    price: 125.99,
    images: ["https://akuadesign.com/cdn/shop/files/FullSizeRender_f15362c4-e66a-40ce-8908-2728b9e7453b_1066x.jpg"],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 6,
    minOrder: 1
  },
  {
    name: "Scalpel",
    description: "Scalpel de précision pour les travaux délicats en aquariophilie. Lame fine et maniable pour les interventions chirurgicales sur coraux.",
    price: 24.99,
    images: ["https://akuadesign.com/cdn/shop/files/40mmscalpel_1066x.png"],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 25,
    minOrder: 1
  },
  {
    name: "Pince Oldies 10cm",
    description: "Pince robuste de 10cm pour les travaux en aquarium. Design classique éprouvé pour une utilisation quotidienne.",
    price: 35.99,
    images: ["https://akuadesign.com/cdn/shop/files/10cmforcepoldies_1066x.png"],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 18,
    minOrder: 1
  },
  {
    name: "Coupeurs Régulier",
    description: "Coupeurs réguliers pour la taille des coraux. Outil essentiel pour le maintien de la forme des colonies coralliennes.",
    price: 42.99,
    images: ["https://akuadesign.com/cdn/shop/files/regularcutters_1066x.png"],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 14,
    minOrder: 1
  },
  {
    name: "Pince À Pointe D'aiguille",
    description: "Pince à pointe d'aiguille pour les travaux de précision extrême. Idéale pour la manipulation des plus petits fragments.",
    price: 48.99,
    images: ["https://akuadesign.com/cdn/shop/files/needletipforcep_1066x.png"],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 10,
    minOrder: 1
  },
  {
    name: "Ciseaux De Coupe Droits",
    description: "Ciseaux de coupe droits professionnels pour l'aquariophilie. Lame droite pour des coupes précises et contrôlées.",
    price: 39.99,
    images: [],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 16,
    minOrder: 1
  },
  {
    name: "Pro Pic",
    description: "Outil professionnel polyvalent pour l'aquariophilie. Design ergonomique pour un confort d'utilisation optimal.",
    price: 29.99,
    images: [],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 22,
    minOrder: 1
  },
  {
    name: "Support Pour Lame",
    description: "Support sécurisé pour lames de scalpel. Assure la sécurité et la protection des lames lors du stockage.",
    price: 19.99,
    images: [],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 30,
    minOrder: 1
  },
  {
    name: "Ciseaux/Pince De Coupe A Grande Poignée",
    description: "Ciseaux avec grande poignée ergonomique pour un confort optimal lors des longues sessions de travail.",
    price: 55.99,
    images: [],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 9,
    minOrder: 1
  },
  {
    name: "Akua-Stands",
    description: "Support professionnel pour outils d'aquariophilie. Organisation optimale et accès rapide aux instruments.",
    price: 75.99,
    images: [],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 7,
    minOrder: 1
  },

  // Collection Accessoires Aquarium Express
  {
    name: "Pince Aquarium Color",
    description: "Pince colorée de la gamme Express. Design moderne et ergonomique pour une utilisation confortable.",
    price: 28.99,
    images: ["https://akuadesign.com/cdn/shop/products/image_d013196c-1ddd-434f-a5f6-cf3603b1ffd9_1066x.jpg"],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 20,
    minOrder: 1
  },
  {
    name: "Pointeur De Corail Acrylique",
    description: "Pointeur acrylique pour identifier et pointer les coraux. Matériau transparent et durable pour une visibilité optimale.",
    price: 16.99,
    images: ["https://akuadesign.com/cdn/shop/products/Pointer_720x.jpg"],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 35,
    minOrder: 1
  },
  {
    name: "Pointeur De Corail Acrylique XL",
    description: "Version XL du pointeur acrylique. Taille supérieure pour une meilleure visibilité et manipulation aisée.",
    price: 22.99,
    images: ["https://akuadesign.com/cdn/shop/products/Pointer_9a54a95e-ef60-472b-9a90-098828cb58a5_720x.jpg"],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 25,
    minOrder: 1
  },
  {
    name: "REEF LIGHT SPOTER",
    description: "Spot lumineux spécialisé pour l'éclairage des zones de travail en aquarium. Facilite l'observation et les interventions.",
    price: 65.99,
    images: ["https://akuadesign.com/cdn/shop/files/POINTEUR_1066x.png"],
    category: "Akua Design",
    subcategory: "accessoires",
    stock: 11,
    minOrder: 1
  }
];

console.log('🚀 Début de l\'import des produits Akua Design - Accessoires...');
console.log(`📦 ${akuaProducts.length} produits à importer\n`);

db.serialize(() => {
  let processed = 0;
  const total = akuaProducts.length;

  akuaProducts.forEach((product) => {
    // Vérifier si le produit existe déjà
    db.get('SELECT id FROM products WHERE name = ?', [product.name], (err, row) => {
      if (err) {
        console.error(`❌ Erreur lors de la vérification de ${product.name}:`, err.message);
        return;
      }

      if (row) {
        console.log(`⚠️  Produit "${product.name}" existe déjà, mise à jour...`);
        // Mise à jour du produit existant
        db.run(`UPDATE products SET
          description = ?,
          price = ?,
          images = ?,
          category = ?,
          subcategory = ?,
          stock = ?,
          minOrder = ?,
          updatedAt = datetime('now')
          WHERE id = ?`,
          [
            product.description,
            product.price,
            JSON.stringify(product.images),
            product.category,
            product.subcategory,
            product.stock,
            product.minOrder,
            row.id
          ], function(updateErr) {
            processed++;
            if (updateErr) {
              console.error(`❌ Erreur mise à jour "${product.name}":`, updateErr.message);
            } else {
              console.log(`✅ "${product.name}" mis à jour`);
            }

            if (processed === total) {
              console.log(`\n🎉 Import terminé ! ${processed} produits traités.`);
              db.close();
            }
          });
      } else {
        // Insertion d'un nouveau produit
        db.run(`INSERT INTO products (
          name, description, price, images, category, subcategory,
          stock, minOrder, status, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
        [
          product.name,
          product.description,
          product.price,
          JSON.stringify(product.images),
          product.category,
          product.subcategory,
          product.stock,
          product.minOrder,
          'active'
        ], function(insertErr) {
          processed++;
          if (insertErr) {
            console.error(`❌ Erreur insertion "${product.name}":`, insertErr.message);
          } else {
            console.log(`✅ "${product.name}" ajouté (ID: ${this.lastID})`);
          }

          if (processed === total) {
            console.log(`\n🎉 Import terminé ! ${processed} produits traités.`);
            db.close();
          }
        });
      }
    });
  });
});
  {
    "name": "Attention Required! | Cloudflare",
    "url": "https://akuadesign.com/products/scalpel",
    "description": "",
    "price": 0,
    "images": [],
    "category": "Akua Design",
    "subcategory": "accessoires"
  },
  {
    "name": "Attention Required! | Cloudflare",
    "url": "https://akuadesign.com/products/force-oldies-10cm",
    "description": "",
    "price": 0,
    "images": [],
    "category": "Akua Design",
    "subcategory": "accessoires"
  },
  {
    "name": "Attention Required! | Cloudflare",
    "url": "https://akuadesign.com/products/coupeurs-regulier",
    "description": "",
    "price": 0,
    "images": [],
    "category": "Akua Design",
    "subcategory": "accessoires"
  },
  {
    "name": "Attention Required! | Cloudflare",
    "url": "https://akuadesign.com/products/pince-a-pointe-daiguille",
    "description": "",
    "price": 0,
    "images": [],
    "category": "Akua Design",
    "subcategory": "accessoires"
  },
  {
    "name": "Attention Required! | Cloudflare",
    "url": "https://akuadesign.com/products/ciseaux-de-coupe-droits",
    "description": "",
    "price": 0,
    "images": [],
    "category": "Akua Design",
    "subcategory": "accessoires"
  },
  {
    "name": "Attention Required! | Cloudflare",
    "url": "https://akuadesign.com/products/pro-pic",
    "description": "",
    "price": 0,
    "images": [],
    "category": "Akua Design",
    "subcategory": "accessoires"
  },
  {
    "name": "Attention Required! | Cloudflare",
    "url": "https://akuadesign.com/products/support-pour-lame",
    "description": "",
    "price": 0,
    "images": [],
    "category": "Akua Design",
    "subcategory": "accessoires"
  },
  {
    "name": "Attention Required! | Cloudflare",
    "url": "https://akuadesign.com/products/ciseaux-de-coupe-a-grande-poignee",
    "description": "",
    "price": 0,
    "images": [],
    "category": "Akua Design",
    "subcategory": "accessoires"
  },
  {
    "name": "Attention Required! | Cloudflare",
    "url": "https://akuadesign.com/products/akua-stands",
    "description": "",
    "price": 0,
    "images": [],
    "category": "Akua Design",
    "subcategory": "accessoires"
  },
  {
    "name": "Attention Required! | Cloudflare",
    "url": "https://akuadesign.com/products/pince-aquarium-express-couleur",
    "description": "",
    "price": 0,
    "images": [],
    "category": "Akua Design",
    "subcategory": "accessoires"
  },
  {
    "name": "Attention Required! | Cloudflare",
    "url": "https://akuadesign.com/products/pointeur-de-corail-acrylique",
    "description": "",
    "price": 0,
    "images": [],
    "category": "Akua Design",
    "subcategory": "accessoires"
  },
  {
    "name": "Attention Required! | Cloudflare",
    "url": "https://akuadesign.com/products/pointeur-de-corail-acrylique-xl",
    "description": "",
    "price": 0,
    "images": [],
    "category": "Akua Design",
    "subcategory": "accessoires"
  },
  {
    "name": "Attention Required! | Cloudflare",
    "url": "https://akuadesign.com/products/reef-light-spoter",
    "description": "",
    "price": 0,
    "images": [],
    "category": "Akua Design",
    "subcategory": "accessoires"
  }
];

console.log('🚀 Début de l\'import des produits Akua Design...');

db.serialize(() => {
  products.forEach((product, index) => {
    // Vérifier si le produit existe déjà
    db.get('SELECT id FROM products WHERE name = ?', [product.name], (err, row) => {
      if (err) {
        console.error(`Erreur lors de la vérification de ${product.name}:`, err);
        return;
      }

      if (row) {
        console.log(`⚠️  Produit ${product.name} existe déjà, mise à jour...`);
        // Mise à jour du produit existant
        db.run(`UPDATE products SET
          description = ?,
          price = ?,
          images = ?,
          category = ?,
          subcategory = ?,
          updatedAt = datetime('now')
          WHERE id = ?`,
          [
            product.description,
            product.price,
            JSON.stringify(product.images),
            product.category,
            product.subcategory,
            row.id
          ], function(err) {
            if (err) {
              console.error(`Erreur mise à jour ${product.name}:`, err);
            } else {
              console.log(`✅ ${product.name} mis à jour`);
            }
          });
      } else {
        // Insertion d'un nouveau produit
        db.run(`INSERT INTO products (
          name, description, price, images, category, subcategory,
          stock, minOrder, status, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
        [
          product.name,
          product.description,
          product.price,
          JSON.stringify(product.images),
          product.category,
          product.subcategory,
          10, // Stock par défaut
          1,  // Commande minimum
          'active'
        ], function(err) {
          if (err) {
            console.error(`Erreur insertion ${product.name}:`, err);
          } else {
            console.log(`✅ ${product.name} ajouté`);
          }
        });
      }
    });
  });
});

db.close((err) => {
  if (err) {
    console.error('Erreur fermeture DB:', err);
  } else {
    console.log('\n🎉 Import terminé !');
  }
});