// Script à copier-coller dans la console du navigateur (F12)
// pour ajouter la catégorie Akua Design

const akuaDesignCategory = {
    id: 'akua-design-1756442806923',
    name: 'Akua Design',
    icon: '🐠',
    color: '#3B82F6',
    parentId: null,
    subcategories: ['Eaux douces']
};

let customCategories = [];
try {
    customCategories = JSON.parse(localStorage.getItem('customCategories') || '[]');
} catch (e) {
    customCategories = [];
}

const existingIndex = customCategories.findIndex(cat => cat.name === 'Akua Design');
if (existingIndex >= 0) {
    customCategories[existingIndex] = akuaDesignCategory;
    console.log('✅ Catégorie Akua Design mise à jour');
} else {
    customCategories.push(akuaDesignCategory);
    console.log('✅ Catégorie Akua Design ajoutée');
}

localStorage.setItem('customCategories', JSON.stringify(customCategories));
console.log('✅ Catégories sauvegardées dans localStorage');
console.log('🔄 Rechargement de la page...');
window.location.reload();
