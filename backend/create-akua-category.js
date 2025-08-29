const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('database.sqlite');

console.log('🏗️  CRÉATION DE LA CATÉGORIE PERSONNALISÉE AKUA DESIGN...\n');

// Générer un ID unique pour la catégorie
const categoryId = 'akua-design-' + Date.now();

// Créer la catégorie Akua Design
const akuaDesignCategory = {
    id: categoryId,
    name: 'Akua Design',
    icon: '🐠',
    color: '#3B82F6',
    parentId: null,
    subcategories: ['Eaux douces']
};

// Fonction pour créer ou mettre à jour localStorage des catégories personnalisées
function updateCustomCategories() {
    console.log('📝 Création de la catégorie personnalisée Akua Design...');
    console.log('ID:', categoryId);
    console.log('Nom:', akuaDesignCategory.name);
    console.log('Icône:', akuaDesignCategory.icon);
    console.log('Couleur:', akuaDesignCategory.color);
    console.log('Sous-catégories:', akuaDesignCategory.subcategories);
    
    // Note: Les catégories personnalisées sont stockées dans localStorage côté frontend
    // Ici on va juste afficher les informations et mettre à jour la base de données
    return Promise.resolve();
}

// Fonction pour mettre à jour les produits AkuaDesign avec le customCategoryId
function updateAkuaProductsWithCustomCategory() {
    return new Promise((resolve, reject) => {
        const sql = `UPDATE products SET customCategoryId = ? WHERE category = 'Akua Design'`;
        
        db.run(sql, [categoryId], function(err) {
            if (err) {
                console.error('❌ Erreur lors de la mise à jour:', err.message);
                reject(err);
            } else {
                console.log(`✅ ${this.changes} produits mis à jour avec customCategoryId: ${categoryId}`);
                resolve(this.changes);
            }
        });
    });
}

// Fonction pour vérifier le résultat
function verifyUpdate() {
    return new Promise((resolve, reject) => {
        const sql = `SELECT id, name, category, customCategoryId, subcategory FROM products WHERE category = 'Akua Design' ORDER BY id LIMIT 5`;
        
        db.all(sql, [], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                console.log('\n📊 VÉRIFICATION (5 premiers produits):');
                console.log('─'.repeat(120));
                rows.forEach(row => {
                    console.log(`ID: ${row.id} | ${row.name} | Category: ${row.category} | CustomCategoryId: ${row.customCategoryId} | Subcategory: ${row.subcategory}`);
                });
                console.log('─'.repeat(120));
                resolve(rows);
            }
        });
    });
}

// Fonction pour générer le script pour le localStorage
function generateLocalStorageScript() {
    const script = `
// Script à exécuter dans la console du navigateur pour ajouter la catégorie Akua Design

const akuaDesignCategory = {
    id: '${categoryId}',
    name: 'Akua Design',
    icon: '🐠',
    color: '#3B82F6',
    parentId: null,
    subcategories: ['Eaux douces']
};

// Récupérer les catégories existantes
let customCategories = [];
try {
    customCategories = JSON.parse(localStorage.getItem('customCategories') || '[]');
} catch (e) {
    customCategories = [];
}

// Vérifier si la catégorie existe déjà
const existingIndex = customCategories.findIndex(cat => cat.name === 'Akua Design');
if (existingIndex >= 0) {
    // Mettre à jour la catégorie existante
    customCategories[existingIndex] = akuaDesignCategory;
    console.log('✅ Catégorie Akua Design mise à jour');
} else {
    // Ajouter la nouvelle catégorie
    customCategories.push(akuaDesignCategory);
    console.log('✅ Catégorie Akua Design ajoutée');
}

// Sauvegarder dans localStorage
localStorage.setItem('customCategories', JSON.stringify(customCategories));
console.log('✅ Catégories sauvegardées dans localStorage');

// Recharger la page pour voir les changements
window.location.reload();
`;

    console.log('\n📜 SCRIPT POUR LE NAVIGATEUR:');
    console.log('─'.repeat(60));
    console.log(script);
    console.log('─'.repeat(60));
    
    return script;
}

// Fonction principale
async function createAkuaDesignCategory() {
    try {
        await updateCustomCategories();
        
        console.log('\n🚀 Mise à jour des produits en cours...');
        const updatedCount = await updateAkuaProductsWithCustomCategory();
        
        console.log('\n🔍 Vérification:');
        await verifyUpdate();
        
        generateLocalStorageScript();
        
        console.log('\n🎉 CRÉATION TERMINÉE AVEC SUCCÈS !');
        console.log(`✅ ${updatedCount} produits AkuaDesign ont maintenant le customCategoryId: ${categoryId}`);
        console.log('📌 N\'oubliez pas d\'exécuter le script ci-dessus dans la console du navigateur !');
        
    } catch (error) {
        console.error('❌ Erreur durant la création:', error);
    } finally {
        db.close((err) => {
            if (err) {
                console.error('❌ Erreur lors de la fermeture de la base:', err.message);
            } else {
                console.log('✅ Base de données fermée correctement');
            }
        });
    }
}

// Démarrer la création
createAkuaDesignCategory().catch(error => {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
});
