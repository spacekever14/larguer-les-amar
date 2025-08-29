const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('database.sqlite');

console.log('🔄 MIGRATION DES PRODUITS AKUADESIGN VERS LA CATÉGORIE "AKUA DESIGN"...\n');

// Fonction pour mettre à jour la catégorie des produits AkuaDesign
function updateProductCategory() {
    return new Promise((resolve, reject) => {
        const sql = `UPDATE products SET category = 'Akua Design' WHERE id >= 11 AND id <= 28`;
        
        db.run(sql, [], function(err) {
            if (err) {
                console.error('❌ Erreur lors de la mise à jour:', err.message);
                reject(err);
            } else {
                console.log(`✅ ${this.changes} produits mis à jour vers la catégorie "Akua Design"`);
                resolve(this.changes);
            }
        });
    });
}

// Fonction pour vérifier le résultat
function verifyUpdate() {
    return new Promise((resolve, reject) => {
        const sql = `SELECT id, name, category FROM products WHERE id >= 11 AND id <= 28 ORDER BY id`;
        
        db.all(sql, [], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                console.log('\n📊 VÉRIFICATION DES CHANGEMENTS:');
                console.log('─'.repeat(80));
                rows.forEach(row => {
                    console.log(`ID: ${row.id} | ${row.name} | Catégorie: ${row.category}`);
                });
                console.log('─'.repeat(80));
                resolve(rows);
            }
        });
    });
}

// Fonction pour compter les produits par catégorie
function countProductsByCategory() {
    return new Promise((resolve, reject) => {
        const sql = `SELECT category, COUNT(*) as count FROM products GROUP BY category ORDER BY category`;
        
        db.all(sql, [], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                console.log('\n📈 RÉPARTITION PAR CATÉGORIE:');
                console.log('─'.repeat(40));
                rows.forEach(row => {
                    console.log(`${row.category}: ${row.count} produit(s)`);
                });
                console.log('─'.repeat(40));
                resolve(rows);
            }
        });
    });
}

// Fonction principale
async function migrateAkuaDesignProducts() {
    try {
        console.log('🔍 Avant migration - Vérification des catégories actuelles:');
        await countProductsByCategory();
        
        console.log('\n🚀 Migration en cours...');
        const updatedCount = await updateProductCategory();
        
        console.log('\n🔍 Après migration - Vérification:');
        await verifyUpdate();
        
        console.log('\n📊 Nouvelle répartition:');
        await countProductsByCategory();
        
        console.log('\n🎉 MIGRATION TERMINÉE AVEC SUCCÈS !');
        console.log(`✅ ${updatedCount} produits AkuaDesign déplacés vers la catégorie "Akua Design"`);
        
    } catch (error) {
        console.error('❌ Erreur durant la migration:', error);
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

// Démarrer la migration
migrateAkuaDesignProducts().catch(error => {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
});
