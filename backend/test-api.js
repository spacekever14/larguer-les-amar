const fetch = require('node-fetch');

async function testAPI() {
  try {
    console.log('🧪 Test de l\'API /api/products...');
    
    // Simuler une requête comme le frontend
    const response = await fetch('http://localhost:3001/api/products', {
      headers: {
        'Authorization': 'Bearer test-token-pour-debug',
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      console.log('❌ Erreur HTTP:', response.status, response.statusText);
      return;
    }
    
    const products = await response.json();
    console.log(`📦 ${products.length} produits récupérés`);
    
    // Chercher le produit corydoras
    const corydoras = products.find(p => p.name === 'corydoras');
    
    if (corydoras) {
      console.log('\n🐠 Produit corydoras trouvé:');
      console.log('  - ID:', corydoras.id);
      console.log('  - Nom:', corydoras.name);
      console.log('  - Prix:', corydoras.price);
      console.log('  - PriceTiers:', corydoras.priceTiers);
      console.log('  - Type priceTiers:', typeof corydoras.priceTiers);
      console.log('  - Longueur priceTiers:', Array.isArray(corydoras.priceTiers) ? corydoras.priceTiers.length : 'N/A');
      
      if (Array.isArray(corydoras.priceTiers) && corydoras.priceTiers.length > 0) {
        console.log('\n✅ Paliers trouvés:');
        corydoras.priceTiers.forEach((tier, i) => {
          console.log(`  ${i+1}. ${tier.minQuantity}+ unités → ${tier.unitPrice} CAD`);
        });
      } else {
        console.log('\n❌ Aucun palier trouvé !');
      }
    } else {
      console.log('❌ Produit corydoras non trouvé');
    }
    
    // Vérifier tous les produits avec paliers
    const productsWithTiers = products.filter(p => Array.isArray(p.priceTiers) && p.priceTiers.length > 0);
    console.log(`\n📊 ${productsWithTiers.length} produit(s) avec paliers de prix`);
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
  }
}

testAPI();
