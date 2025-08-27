// Script pour tester la tarification dégressive
// À exécuter dans la console du navigateur après s'être connecté en tant qu'admin

// Fonction pour ajouter des paliers de prix de test à un produit
async function addTestPriceTiers() {
  try {
    // Récupérer les produits existants
    const response = await fetch('/api/products', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    
    if (!response.ok) {
      throw new Error('Erreur lors de la récupération des produits');
    }
    
    const products = await response.json();
    
    if (products.length === 0) {
      console.log('Aucun produit trouvé');
      return;
    }
    
    // Prendre le premier produit pour le test
    const product = products[0];
    console.log('Ajout de paliers de prix au produit:', product.name);
    
    // Créer des paliers de prix de test
    const testPriceTiers = [
      {
        id: 'tier1',
        minQuantity: 1,
        unitPrice: product.price || 10.00
      },
      {
        id: 'tier2', 
        minQuantity: 5,
        unitPrice: (product.price || 10.00) * 0.9 // -10%
      },
      {
        id: 'tier3',
        minQuantity: 10,
        unitPrice: (product.price || 10.00) * 0.8 // -20%
      },
      {
        id: 'tier4',
        minQuantity: 20,
        unitPrice: (product.price || 10.00) * 0.7 // -30%
      }
    ];
    
    // Mettre à jour le produit avec les paliers
    const updateResponse = await fetch(`/api/products/${product.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({
        priceTiers: testPriceTiers
      })
    });
    
    if (!updateResponse.ok) {
      throw new Error('Erreur lors de la mise à jour du produit');
    }
    
    console.log('✅ Paliers de prix ajoutés avec succès!');
    console.log('Paliers créés:', testPriceTiers);
    console.log('Rechargez la page pour voir les changements');
    
    // Optionnel: recharger automatiquement
    // location.reload();
    
  } catch (error) {
    console.error('❌ Erreur:', error);
  }
}

// Instructions d'utilisation
console.log('=== TEST TARIFICATION DÉGRESSIVE ===');
console.log('1. Connectez-vous en tant qu\'admin');
console.log('2. Exécutez: addTestPriceTiers()');
console.log('3. Rechargez la page');
console.log('4. Allez dans le catalogue et changez les quantités');
