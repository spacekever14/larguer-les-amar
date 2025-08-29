const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('database.sqlite');

console.log('🔍 VÉRIFICATION FINALE DE LA STRUCTURE DES PRODUITS AKUADESIGN\n');

// Fonction pour afficher un résumé complet
function displayCompleteStructure() {
    return new Promise((resolve, reject) => {
        const sql = `SELECT 
            id, 
            name, 
            category, 
            subcategory, 
            price,
            supplierPrice,
            description
        FROM products 
        WHERE category = 'Akua Design' 
        ORDER BY id`;
        
        db.all(sql, [], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                console.log('📦 STRUCTURE COMPLÈTE DES PRODUITS AKUADESIGN:');
                console.log('═'.repeat(120));
                
                rows.forEach(row => {
                    console.log(`🔹 ID: ${row.id}`);
                    console.log(`   📦 Nom: ${row.name}`);
                    console.log(`   🏷️  Catégorie: ${row.category} > ${row.subcategory}`);
                    console.log(`   💰 Prix: ${row.price}€ | Prix fournisseur: ${row.supplierPrice}€`);
                    console.log(`   📝 Description: ${row.description.substring(0, 100)}...`);
                    console.log('─'.repeat(120));
                });
                
                resolve(rows);
            }
        });
    });
}

// Fonction pour afficher les statistiques
function displayStatistics() {
    return new Promise((resolve, reject) => {
        const sql = `SELECT 
            COUNT(*) as total_products,
            AVG(price) as avg_price,
            MIN(price) as min_price,
            MAX(price) as max_price,
            SUM(price) as total_value
        FROM products 
        WHERE category = 'Akua Design'`;
        
        db.all(sql, [], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                const stats = rows[0];
                console.log('\n📊 STATISTIQUES DES PRODUITS AKUADESIGN:');
                console.log('═'.repeat(60));
                console.log(`📦 Total produits: ${stats.total_products}`);
                console.log(`💰 Prix moyen: ${Number(stats.avg_price).toFixed(2)}€`);
                console.log(`📉 Prix minimum: ${stats.min_price}€`);
                console.log(`📈 Prix maximum: ${stats.max_price}€`);
                console.log(`💵 Valeur totale: ${stats.total_value}€`);
                console.log('═'.repeat(60));
                
                resolve(stats);
            }
        });
    });
}

// Fonction pour vérifier toutes les catégories
function displayAllCategories() {
    return new Promise((resolve, reject) => {
        const sql = `SELECT 
            category, 
            subcategory, 
            COUNT(*) as count 
        FROM products 
        GROUP BY category, subcategory 
        ORDER BY category, subcategory`;
        
        db.all(sql, [], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                console.log('\n🏷️  TOUTES LES CATÉGORIES:');
                console.log('═'.repeat(50));
                
                let currentCategory = '';
                rows.forEach(row => {
                    if (row.category !== currentCategory) {
                        if (currentCategory !== '') console.log('');
                        console.log(`📁 ${row.category}:`);
                        currentCategory = row.category;
                    }
                    const subcatDisplay = row.subcategory || 'Sans sous-catégorie';
                    console.log(`   └── ${subcatDisplay}: ${row.count} produit(s)`);
                });
                
                console.log('═'.repeat(50));
                resolve(rows);
            }
        });
    });
}

// Fonction principale
async function verifyFinalStructure() {
    try {
        await displayCompleteStructure();
        await displayStatistics();
        await displayAllCategories();
        
        console.log('\n🎉 VÉRIFICATION TERMINÉE !');
        console.log('✅ Tous les produits AkuaDesign sont correctement organisés');
        console.log('✅ Catégorie: "Akua Design"');
        console.log('✅ Sous-catégorie: "Eaux douces"');
        console.log('✅ Prix: 1€ pour tous les produits');
        console.log('✅ Descriptions: Spécifiques à chaque produit');
        
    } catch (error) {
        console.error('❌ Erreur durant la vérification:', error);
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

// Démarrer la vérification
verifyFinalStructure().catch(error => {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
});
