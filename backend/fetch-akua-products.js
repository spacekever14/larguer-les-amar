const http = require('http');
const https = require('https');

// Liste des produits à récupérer depuis les deux collections
const productsToFetch = [
  // Collection Classique
  { name: 'Pince Aquarium Oldies Proscape', url: 'https://akuadesign.com/products/pince-aquarium-classique-oldies-proscape' },
  { name: 'Pince Aquarium Classique Précision Proscape', url: 'https://akuadesign.com/products/pince-aquarium-classique-precision-proscape' },
  { name: 'Lunettes Coral Lens', url: 'https://akuadesign.com/products/lunettes-coral-lens-1' },
  { name: 'Coupeur De Corail', url: 'https://akuadesign.com/products/coupeurs-de-corail' },
  { name: 'ONE Akua Design', url: 'https://akuadesign.com/products/kit-accessoires-black' },
  { name: 'Scalpel', url: 'https://akuadesign.com/products/scalpel' },
  { name: 'Pince Oldies 10cm', url: 'https://akuadesign.com/products/force-oldies-10cm' },
  { name: 'Coupeurs Régulier', url: 'https://akuadesign.com/products/coupeurs-regulier' },
  { name: 'Pince À Pointe D\'aiguille', url: 'https://akuadesign.com/products/pince-a-pointe-daiguille' },
  { name: 'Ciseaux De Coupe Droits', url: 'https://akuadesign.com/products/ciseaux-de-coupe-droits' },
  { name: 'Pro Pic', url: 'https://akuadesign.com/products/pro-pic' },
  { name: 'Support Pour Lame', url: 'https://akuadesign.com/products/support-pour-lame' },
  { name: 'Ciseaux/Pince De Coupe A Grande Poignée', url: 'https://akuadesign.com/products/ciseaux-de-coupe-a-grande-poignee' },
  { name: 'Akua-Stands', url: 'https://akuadesign.com/products/akua-stands' },

  // Collection Accessoires Aquarium Express
  { name: 'Pince Aquarium Color', url: 'https://akuadesign.com/products/pince-aquarium-express-couleur' },
  { name: 'Pointeur De Corail Acrylique', url: 'https://akuadesign.com/products/pointeur-de-corail-acrylique' },
  { name: 'Pointeur De Corail Acrylique XL', url: 'https://akuadesign.com/products/pointeur-de-corail-acrylique-xl' },
  { name: 'REEF LIGHT SPOTER', url: 'https://akuadesign.com/products/reef-light-spoter' }
];

function fetchProductDetails(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;

    const req = client.get(url, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        resolve(data);
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

function extractProductInfo(html, productName, productUrl) {
  const product = {
    name: productName,
    url: productUrl,
    description: '',
    price: 0,
    images: [],
    category: 'Akua Design',
    subcategory: 'accessoires'
  };

  try {
    // Extraire le titre
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (titleMatch) {
      product.name = titleMatch[1].replace(' - Akua Design', '').trim();
    }

    // Extraire la description
    const descriptionMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
    if (descriptionMatch) {
      product.description = descriptionMatch[1];
    }

    // Extraire le prix
    const priceMatch = html.match(/data-price=["']([^"']+)["']/i) ||
                      html.match(/\$([0-9]+(?:\.[0-9]{2})?)/);
    if (priceMatch) {
      const priceStr = priceMatch[1] || priceMatch[0].replace('$', '');
      product.price = parseFloat(priceStr);
    }

    // Extraire les images
    const imageMatches = html.match(/https:\/\/[^"']*\.(?:jpg|jpeg|png|gif|webp)[^"']*/gi);
    if (imageMatches) {
      product.images = imageMatches.filter(img =>
        img.includes('cdn/shop') &&
        !img.includes('logo') &&
        !img.includes('icon') &&
        img.includes(productName.toLowerCase().replace(/\s+/g, '-').substring(0, 20))
      ).slice(0, 5); // Maximum 5 images
    }

    // Si pas d'images trouvées, chercher d'autres patterns
    if (product.images.length === 0) {
      const altImageMatches = html.match(/src=["']([^"']*\.(?:jpg|jpeg|png|gif|webp)[^"']*)["']/gi);
      if (altImageMatches) {
        product.images = altImageMatches
          .map(match => match.match(/src=["']([^"']+)["']/)[1])
          .filter(img => img.includes('cdn/shop') && !img.includes('logo'))
          .slice(0, 5);
      }
    }

  } catch (error) {
    console.error(`Erreur lors de l'extraction pour ${productName}:`, error.message);
  }

  return product;
}

async function main() {
  console.log('🧪 Début de la récupération des produits Akua Design...\n');

  const products = [];

  for (let i = 0; i < productsToFetch.length; i++) {
    const productInfo = productsToFetch[i];

    try {
      console.log(`📦 Récupération de ${productInfo.name} (${i + 1}/${productsToFetch.length})...`);

      const html = await fetchProductDetails(productInfo.url);
      const product = extractProductInfo(html, productInfo.name, productInfo.url);

      products.push(product);

      console.log(`✅ ${product.name}`);
      console.log(`   Prix: ${product.price > 0 ? '$' + product.price : 'N/A'}`);
      console.log(`   Images: ${product.images.length}`);
      console.log(`   Description: ${product.description.substring(0, 100)}...\n`);

      // Pause pour éviter de surcharger le serveur
      await new Promise(resolve => setTimeout(resolve, 1000));

    } catch (error) {
      console.error(`❌ Erreur pour ${productInfo.name}:`, error.message);
    }
  }

  console.log(`\n🎉 Récupération terminée ! ${products.length} produits trouvés.`);

  // Générer le script d'import
  console.log('\n📝 Génération du script d\'import...\n');

  const importScript = `// Script d'import des produits Akua Design
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

const products = ${JSON.stringify(products, null, 2)};

console.log('🚀 Début de l\\'import des produits Akua Design...');

db.serialize(() => {
  products.forEach((product, index) => {
    // Vérifier si le produit existe déjà
    db.get('SELECT id FROM products WHERE name = ?', [product.name], (err, row) => {
      if (err) {
        console.error(\`Erreur lors de la vérification de \${product.name}:\`, err);
        return;
      }

      if (row) {
        console.log(\`⚠️  Produit \${product.name} existe déjà, mise à jour...\`);
        // Mise à jour du produit existant
        db.run(\`UPDATE products SET
          description = ?,
          price = ?,
          images = ?,
          category = ?,
          subcategory = ?,
          updatedAt = datetime('now')
          WHERE id = ?\`,
          [
            product.description,
            product.price,
            JSON.stringify(product.images),
            product.category,
            product.subcategory,
            row.id
          ], function(err) {
            if (err) {
              console.error(\`Erreur mise à jour \${product.name}:\`, err);
            } else {
              console.log(\`✅ \${product.name} mis à jour\`);
            }
          });
      } else {
        // Insertion d'un nouveau produit
        db.run(\`INSERT INTO products (
          name, description, price, images, category, subcategory,
          stock, minOrder, status, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))\`,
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
            console.error(\`Erreur insertion \${product.name}:\`, err);
          } else {
            console.log(\`✅ \${product.name} ajouté\`);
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
    console.log('\\n🎉 Import terminé !');
  }
});`;

  // Écrire le script dans un fichier
  const fs = require('fs');
  fs.writeFileSync('import-akua-accessories.js', importScript);

  console.log('📄 Script d\'import créé: import-akua-accessories.js');
  console.log('▶️  Lancez "node import-akua-accessories.js" pour importer les produits');
}

main().catch(console.error);
