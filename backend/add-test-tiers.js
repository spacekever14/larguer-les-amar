const sqlite3 = require('sqlite3').verbose();

// Ouvrir la base de données
const db = new sqlite3.Database('./database.sqlite', (err) => {
  if (err) {
    console.error('Erreur lors de l\'ouverture de la base de données:', err);
    return;
  }
  console.log('✅ Connecté à la base de données SQLite');
});

// Récupérer les produits existants
db.all('SELECT id, name, price FROM products LIMIT 3', (err, products) => {
  if (err) {
    console.error('Erreur lors de la récupération des produits:', err);
    return;
  }
  
  if (products.length === 0) {
    console.log('❌ Aucun produit trouvé');
    db.close();
    return;
  }
  
  console.log(`\n📦 Produits trouvés: ${products.length}`);
  products.forEach(p => {
    console.log(`  - ${p.name} (ID: ${p.id}, Prix: ${p.price} CAD)`);
  });
  
  // Prendre le premier produit et ajouter des paliers de test
  const product = products[0];
  const testPriceTiers = [
    {
      id: 'tier1',
      minQuantity: 1,
      unitPrice: product.price
    },
    {
      id: 'tier2', 
      minQuantity: 5,
      unitPrice: product.price * 0.9 // -10%
    },
    {
      id: 'tier3',
      minQuantity: 10,
      unitPrice: product.price * 0.8 // -20%
    }
  ];
  
  const priceTiersJson = JSON.stringify(testPriceTiers);
  
  console.log(`\n🎯 Ajout de paliers de test au produit "${product.name}"`);
  console.log('Paliers:', testPriceTiers);
  console.log('JSON:', priceTiersJson);
  
  // Mettre à jour le produit
  db.run(
    'UPDATE products SET priceTiers = ? WHERE id = ?',
    [priceTiersJson, product.id],
    function(err) {
      if (err) {
        console.error('❌ Erreur lors de la mise à jour:', err);
      } else {
        console.log(`✅ Produit mis à jour ! (${this.changes} ligne(s) modifiée(s))`);
        
        // Vérifier que ça a fonctionné
        db.get(
          'SELECT id, name, priceTiers FROM products WHERE id = ?',
          [product.id],
          (err, row) => {
            if (err) {
              console.error('Erreur lors de la vérification:', err);
            } else {
              console.log('\n🔍 Vérification:');
              console.log(`  - Nom: ${row.name}`);
              console.log(`  - PriceTiers en base: ${row.priceTiers}`);
              
              try {
                const parsed = JSON.parse(row.priceTiers);
                console.log(`  - PriceTiers parsés: ${parsed.length} palier(s)`);
                parsed.forEach((tier, i) => {
                  console.log(`    ${i+1}. ${tier.minQuantity}+ unités → ${tier.unitPrice.toFixed(2)} CAD`);
                });
              } catch (e) {
                console.error('  ❌ Erreur parsing JSON:', e.message);
              }
            }
            
            console.log('\n🚀 Rechargez maintenant votre application pour voir les paliers !');
            db.close();
          }
        );
      }
    }
  );
});
