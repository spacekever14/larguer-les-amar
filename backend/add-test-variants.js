const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Ajouter des variations à un produit existant pour tester
const addTestVariants = () => {
  console.log('Ajout de variations de test...');

  // D'abord, récupérer un produit existant
  db.get('SELECT id, name, price FROM products LIMIT 1', (err, product) => {
    if (err) {
      console.error('Erreur:', err);
      return;
    }

    if (!product) {
      console.log('Aucun produit trouvé dans la base de données');
      return;
    }

    console.log(`Produit trouvé: ${product.name} (ID: ${product.id}, Prix: ${product.price})`);

    // Mettre à jour le produit pour activer les variations
    db.run('UPDATE products SET hasVariants = 1 WHERE id = ?', [product.id], function(err) {
      if (err) {
        console.error('Erreur mise à jour produit:', err);
        return;
      }

      console.log('Produit mis à jour avec hasVariants = true');

      // Créer des variations pour ce produit
      const variants = [
        {
          productId: product.id,
          name: 'Petit format',
          sku: `${product.name.replace(/\s+/g, '-').toUpperCase()}-SMALL`,
          price: Math.round(product.price * 0.9), // 10% de réduction
          stock: 25,
          attributes: { size: 'small', volume: '100ml' },
          imageUrl: null
        },
        {
          productId: product.id,
          name: 'Format standard',
          sku: `${product.name.replace(/\s+/g, '-').toUpperCase()}-STD`,
          price: product.price,
          stock: 50,
          attributes: { size: 'standard', volume: '250ml' },
          imageUrl: null
        },
        {
          productId: product.id,
          name: 'Grand format',
          sku: `${product.name.replace(/\s+/g, '-').toUpperCase()}-LARGE`,
          price: Math.round(product.price * 1.2), // 20% d'augmentation
          stock: 15,
          attributes: { size: 'large', volume: '500ml' },
          imageUrl: null
        }
      ];

      // Insérer les variations
      let inserted = 0;
      variants.forEach((variant, index) => {
        db.run(
          `INSERT INTO product_variants (productId, name, sku, price, stock, attributes, imageUrl)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            variant.productId,
            variant.name,
            variant.sku,
            variant.price,
            variant.stock,
            JSON.stringify(variant.attributes),
            variant.imageUrl
          ],
          function(err) {
            if (err) {
              console.error(`Erreur insertion variante ${index + 1}:`, err);
            } else {
              console.log(`✅ Variante "${variant.name}" ajoutée (ID: ${this.lastID})`);
              inserted++;
            }

            // Quand toutes les insertions sont terminées
            if (inserted === variants.length) {
              console.log('\n🎉 Toutes les variations ont été ajoutées avec succès!');
              console.log('Vous pouvez maintenant tester le modal du catalogue avec les variations.');

              // Afficher un résumé
              console.log('\n📋 Résumé des variations ajoutées:');
              variants.forEach(v => {
                console.log(`- ${v.name}: ${v.stock} en stock, ${v.price} CAD`);
              });

              db.close();
            }
          }
        );
      });
    });
  });
};

addTestVariants();
