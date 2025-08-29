const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('database.sqlite');

console.log('🔄 AJOUT DE LA SOUS-CATÉGORIE "EAUX DOUCES" AUX PRODUITS AKUADESIGN...\n');

// Fonction pour mettre à jour la sous-catégorie des produits AkuaDesign
function updateProductSubcategory() {
    return new Promise((resolve, reject) => {
        const sql = `UPDATE products SET subcategory = 'Eaux douces' WHERE category = 'Akua Design'`;
        
        db.run(sql, [], function(err) {
            if (err) {
                console.error('❌ Erreur lors de la mise à jour:', err.message);
                reject(err);
            } else {
                console.log(`✅ ${this.changes} produits mis à jour avec la sous-catégorie "Eaux douces"`);
                resolve(this.changes);
            }
        });
    });
}

// Fonction pour vérifier le résultat
function verifySubcategoryUpdate() {
    return new Promise((resolve, reject) => {
        const sql = `SELECT id, name, category, subcategory FROM products WHERE category = 'Akua Design' ORDER BY id`;
        
        db.all(sql, [], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                console.log('\n📊 VÉRIFICATION DES SOUS-CATÉGORIES:');
                console.log('─'.repeat(100));
                rows.forEach(row => {
                    const subcatDisplay = row.subcategory || 'Non définie';
                    console.log(`ID: ${row.id} | ${row.name} | ${row.category} > ${subcatDisplay}`);
                });
                console.log('─'.repeat(100));
                resolve(rows);
            }
        });
    });
}

// Fonction pour compter les produits par catégorie et sous-catégorie
function countProductsByCategoryAndSubcategory() {
    return new Promise((resolve, reject) => {
        const sql = `SELECT category, subcategory, COUNT(*) as count FROM products GROUP BY category, subcategory ORDER BY category, subcategory`;
        
        db.all(sql, [], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                console.log('\n📈 RÉPARTITION COMPLÈTE:');
                console.log('─'.repeat(60));
                rows.forEach(row => {
                    const subcatDisplay = row.subcategory || 'Non définie';
                    console.log(`${row.category} > ${subcatDisplay}: ${row.count} produit(s)`);
                });
                console.log('─'.repeat(60));
                resolve(rows);
            }
        });
    });
}

// Fonction principale
async function addAkuaDesignSubcategory() {
    try {
        console.log('🔍 Avant ajout - Vérification des sous-catégories actuelles:');
        await countProductsByCategoryAndSubcategory();
        
        console.log('\n🚀 Ajout de la sous-catégorie en cours...');
        const updatedCount = await updateProductSubcategory();
        
        console.log('\n🔍 Après ajout - Vérification:');
        await verifySubcategoryUpdate();
        
        console.log('\n📊 Nouvelle répartition complète:');
        await countProductsByCategoryAndSubcategory();
        
        console.log('\n🎉 AJOUT DE SOUS-CATÉGORIE TERMINÉ AVEC SUCCÈS !');
        console.log(`✅ ${updatedCount} produits AkuaDesign ont maintenant la sous-catégorie "Eaux douces"`);
        
    } catch (error) {
        console.error('❌ Erreur durant l\'ajout:', error);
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

// Démarrer l'ajout
addAkuaDesignSubcategory().catch(error => {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
});
