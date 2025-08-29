// Script de test pour vérifier les données de statistiques
// À exécuter dans la console du navigateur

async function testStatsAPI() {
  try {
    // Récupérer le token depuis localStorage
    const token = localStorage.getItem('token');
    
    if (!token) {
      console.log('❌ Pas de token trouvé. Connectez-vous d\'abord.');
      return;
    }

    console.log('✅ Token trouvé:', token.substring(0, 20) + '...');

    // Tester l'API des statistiques
    const response = await fetch('/api/visit-stats/overview?period=30d', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('📊 Statut réponse:', response.status);

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Données reçues:', data);
      
      // Vérifier si ce sont des vraies données ou des mock
      if (data.views === 2534 && data.visitors === 1567) {
        console.log('⚠️ Ce sont des données MOCK');
      } else {
        console.log('🎉 Ce sont des données RÉELLES !');
      }
    } else {
      console.log('❌ Erreur API:', response.statusText);
    }

  } catch (error) {
    console.error('❌ Erreur:', error);
  }
}

// Tester les pays
async function testCountriesAPI() {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch('/api/visit-stats/countries?period=30d', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      const data = await response.json();
      console.log('🌍 Données pays:', data);
    }
  } catch (error) {
    console.error('❌ Erreur pays:', error);
  }
}

// Exécuter les tests
console.log('🧪 Test des API de statistiques...');
testStatsAPI();
setTimeout(() => testCountriesAPI(), 1000);
