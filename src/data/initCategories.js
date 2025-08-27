// Script pour initialiser les catégories de base pour les mockData
// À exécuter dans la console du navigateur pour ajouter les catégories nécessaires

// Catégories de base pour les mockData
const initialCategories = [
  {
    id: 'poissons-001',
    name: 'Poissons',
    subcategories: ['Tropical', 'Eau froide', 'Marine'],
    color: '#3B82F6'
  },
  {
    id: 'plantes-001', 
    name: 'Plantes aquatiques',
    subcategories: ['Faciles', 'Difficiles', 'Gazonnantes'],
    color: '#10B981'
  },
  {
    id: 'nourriture-001',
    name: 'Nourriture',
    subcategories: ['Granulés', 'Flocons', 'Vivante'],
    color: '#F59E0B'
  }
];

// Fonction pour initialiser les catégories
function initializeCategories() {
  try {
    const existingCategories = JSON.parse(localStorage.getItem('customCategories') || '[]');
    
    // Vérifier si les catégories existent déjà
    const needsInit = initialCategories.some(cat => 
      !existingCategories.find(existing => existing.id === cat.id)
    );
    
    if (needsInit) {
      // Fusionner avec les catégories existantes
      const mergedCategories = [...existingCategories];
      
      initialCategories.forEach(newCat => {
        if (!mergedCategories.find(existing => existing.id === newCat.id)) {
          mergedCategories.push(newCat);
        }
      });
      
      localStorage.setItem('customCategories', JSON.stringify(mergedCategories));
      console.log('Catégories de base initialisées:', mergedCategories);
      return true;
    } else {
      console.log('Catégories de base déjà présentes');
      return false;
    }
  } catch (error) {
    console.error('Erreur lors de l\'initialisation des catégories:', error);
    return false;
  }
}

// Export pour utilisation
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { initialCategories, initializeCategories };
} else {
  // Pour utilisation directe en console
  window.initializeCategories = initializeCategories;
  console.log('Fonction initializeCategories() disponible. Exécutez-la pour initialiser les catégories de base.');
}
