const http = require('http');

console.log('🧪 Test de l\'API des produits variables...');

const req = http.request({
  hostname: 'localhost',
  port: 3001,
  path: '/api/products',
  method: 'GET'
}, (res) => {
  let data = '';

  res.on('data', chunk => {
    data += chunk;
  });

  res.on('end', () => {
    try {
      const products = JSON.parse(data);
      console.log('📦 Produits récupérés:', products.length);

      const productsWithVariants = products.filter(p => p.hasVariants);
      console.log('🔄 Produits avec variantes:', productsWithVariants.length);

      if (productsWithVariants.length > 0) {
        console.log('📋 Exemple de produit variable:');
        const example = productsWithVariants[0];
        console.log(`  - Nom: ${example.name}`);
        console.log(`  - HasVariants: ${example.hasVariants}`);
        console.log(`  - Nombre de variantes: ${example.variants ? example.variants.length : 0}`);

        if (example.variants && example.variants.length > 0) {
          console.log('  - Variantes:');
          example.variants.forEach((variant, index) => {
            console.log(`    ${index + 1}. ${variant.name} (Stock: ${variant.stock})`);
            if (variant.attributes) {
              console.log(`       Attributs: ${JSON.stringify(variant.attributes)}`);
            }
          });
        }
      } else {
        console.log('ℹ️  Aucun produit variable trouvé dans la base de données');
      }

      console.log('✅ Test terminé avec succès');
    } catch (error) {
      console.error('❌ Erreur de parsing JSON:', error.message);
    }
  });
});

req.on('error', (e) => {
  console.error('❌ Erreur de connexion:', e.message);
});

req.end();
