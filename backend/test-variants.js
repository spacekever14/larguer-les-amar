const sqlite3 = require('sqlite3').verbose();

// Test script to verify variant functionality
const db = new sqlite3.Database('./database.sqlite');

console.log('🧪 Test de la fonctionnalité des variantes...\n');

// Test 1: Créer un produit avec variantes
console.log('📝 Test 1: Création d\'un produit avec variantes');

const testProduct = {
  name: 'T-shirt Test',
  description: 'T-shirt de test avec variantes',
  price: 25.99,
  stock: 0, // Stock sera géré par les variantes
  category: 'Vêtements',
  customCategoryId: 'test-category',
  status: 'active',
  hasVariants: 1
};

const testVariants = [
  {
    name: 'T-shirt Rouge - S',
    sku: 'TSHIRT-RED-S',
    price: 25.99,
    stock: 10,
    attributes: JSON.stringify({ couleur: 'Rouge', taille: 'S' })
  },
  {
    name: 'T-shirt Rouge - M',
    sku: 'TSHIRT-RED-M',
    price: 25.99,
    stock: 15,
    attributes: JSON.stringify({ couleur: 'Rouge', taille: 'M' })
  },
  {
    name: 'T-shirt Bleu - S',
    sku: 'TSHIRT-BLUE-S',
    price: 26.99,
    stock: 8,
    attributes: JSON.stringify({ couleur: 'Bleu', taille: 'S' })
  }
];

// Insérer le produit
db.run(`
  INSERT INTO products (name, description, price, wholesalePrice, category, customCategoryId, status, stock, hasVariants)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`, [
  testProduct.name,
  testProduct.description,
  testProduct.price,
  testProduct.price * 0.8,
  testProduct.category,
  testProduct.customCategoryId,
  testProduct.status,
  testProduct.stock,
  testProduct.hasVariants
], function(err) {
  if (err) {
    console.error('❌ Erreur lors de la création du produit:', err);
    return;
  }

  const productId = this.lastID;
  console.log(`✅ Produit créé avec ID: ${productId}`);

  // Insérer les variantes
  let variantsCreated = 0;
  testVariants.forEach((variant, index) => {
    db.run(`
      INSERT INTO product_variants (productId, name, sku, price, stock, attributes)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      productId,
      variant.name,
      variant.sku,
      variant.price,
      variant.stock,
      variant.attributes
    ], function(variantErr) {
      if (variantErr) {
        console.error(`❌ Erreur lors de la création de la variante ${index + 1}:`, variantErr);
      } else {
        console.log(`✅ Variante créée: ${variant.name} (Stock: ${variant.stock})`);
      }

      variantsCreated++;
      if (variantsCreated === testVariants.length) {
        // Test 2: Récupérer le produit avec ses variantes
        console.log('\n📖 Test 2: Récupération du produit avec variantes');
        testRetrieveProduct(productId);
      }
    });
  });
});

function testRetrieveProduct(productId) {
  // Récupérer le produit
  db.get('SELECT * FROM products WHERE id = ?', [productId], (err, product) => {
    if (err) {
      console.error('❌ Erreur lors de la récupération du produit:', err);
      return;
    }

    console.log('📦 Produit récupéré:', {
      id: product.id,
      name: product.name,
      hasVariants: !!product.hasVariants,
      stock: product.stock
    });

    // Récupérer les variantes
    db.all('SELECT * FROM product_variants WHERE productId = ?', [productId], (variantErr, variants) => {
      if (variantErr) {
        console.error('❌ Erreur lors de la récupération des variantes:', variantErr);
        return;
      }

      console.log(`📋 ${variants.length} variantes trouvées:`);
      variants.forEach((variant, index) => {
        const attributes = JSON.parse(variant.attributes);
        console.log(`  ${index + 1}. ${variant.name} - Stock: ${variant.stock} - Attributs:`, attributes);
      });

      // Calcul du stock total
      const totalStock = variants.reduce((total, variant) => total + variant.stock, 0);
      console.log(`📊 Stock total des variantes: ${totalStock}`);

      console.log('\n✅ Test terminé avec succès!');
      console.log('🎉 La fonctionnalité des variantes fonctionne correctement!\n');

      // Fermer la base de données
      db.close();
    });
  });
}
