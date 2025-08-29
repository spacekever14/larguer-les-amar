const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('database.sqlite');

console.log('🔍 VÉRIFICATION DU customCategoryId DES PRODUITS AKUADESIGN...\n');

// Fonction pour vérifier le customCategoryId
function checkCustomCategoryId() {
    return new Promise((resolve, reject) => {
        const sql = `SELECT id, name, category, customCategoryId, subcategory FROM products WHERE id >= 11 AND id <= 28 ORDER BY id`;
        
        db.all(sql, [], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                console.log('📊 PRODUITS AKUADESIGN AVEC customCategoryId:');
                console.log('─'.repeat(130));
                rows.forEach(row => {
                    const customCatId = row.customCategoryId || 'AUCUN';
                    console.log(`ID: ${row.id} | ${row.name} | Category: "${row.category}" | CustomCategoryId: "${customCatId}" | Subcategory: "${row.subcategory}"`);
                });
                console.log('─'.repeat(130));
                resolve(rows);
            }
        });
    });
}

// Fonction pour compter les produits avec customCategoryId
function countWithCustomCategoryId() {
    return new Promise((resolve, reject) => {
        const sql = `SELECT 
            COUNT(*) as total,
            COUNT(customCategoryId) as withCustomId,
            COUNT(*) - COUNT(customCategoryId) as withoutCustomId
        FROM products WHERE id >= 11 AND id <= 28`;
        
        db.all(sql, [], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                const stats = rows[0];
                console.log('\n📈 STATISTIQUES:');
                console.log('─'.repeat(50));
                console.log(`Total produits AkuaDesign: ${stats.total}`);
                console.log(`Avec customCategoryId: ${stats.withCustomId}`);
                console.log(`Sans customCategoryId: ${stats.withoutCustomId}`);
                console.log('─'.repeat(50));
                resolve(stats);
            }
        });
    });
}

// Fonction principale
async function verifyCustomCategoryId() {
    try {
        await checkCustomCategoryId();
        await countWithCustomCategoryId();
        
        console.log('\n🎯 VÉRIFICATION TERMINÉE');
        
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
verifyCustomCategoryId().catch(error => {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
});
