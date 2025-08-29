const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('database.sqlite');

console.log('🔍 DIAGNOSTIC COMPLET DE LA BASE DE DONNÉES...\n');

// Fonction pour vérifier la structure de la table products
function checkTableStructure() {
    return new Promise((resolve, reject) => {
        const sql = `PRAGMA table_info(products)`;
        
        db.all(sql, [], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                console.log('📊 STRUCTURE DE LA TABLE PRODUCTS:');
                console.log('─'.repeat(60));
                rows.forEach(row => {
                    console.log(`${row.name} (${row.type}) - ${row.notnull ? 'NOT NULL' : 'NULL'} - ${row.dflt_value || 'No default'}`);
                });
                console.log('─'.repeat(60));
                resolve(rows);
            }
        });
    });
}

// Fonction pour voir tous les produits
function getAllProducts() {
    return new Promise((resolve, reject) => {
        const sql = `SELECT id, name, category, subcategory FROM products ORDER BY id`;
        
        db.all(sql, [], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                console.log('\n📦 TOUS LES PRODUITS DANS LA BASE:');
                console.log('─'.repeat(100));
                rows.forEach(row => {
                    const cat = row.category || 'AUCUNE';
                    const subcat = row.subcategory || 'AUCUNE';
                    console.log(`ID: ${row.id} | ${row.name} | Cat: ${cat} | Sous-cat: ${subcat}`);
                });
                console.log('─'.repeat(100));
                resolve(rows);
            }
        });
    });
}

// Fonction pour compter par catégorie
function countByCategory() {
    return new Promise((resolve, reject) => {
        const sql = `SELECT 
            CASE WHEN category IS NULL OR category = '' THEN 'AUCUNE CATÉGORIE' ELSE category END as cat,
            CASE WHEN subcategory IS NULL OR subcategory = '' THEN 'AUCUNE SOUS-CATÉGORIE' ELSE subcategory END as subcat,
            COUNT(*) as count 
        FROM products 
        GROUP BY category, subcategory 
        ORDER BY category, subcategory`;
        
        db.all(sql, [], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                console.log('\n📈 RÉPARTITION ACTUELLE:');
                console.log('─'.repeat(70));
                rows.forEach(row => {
                    console.log(`${row.cat} > ${row.subcat}: ${row.count} produit(s)`);
                });
                console.log('─'.repeat(70));
                resolve(rows);
            }
        });
    });
}

// Fonction pour vérifier spécifiquement les produits AkuaDesign
function checkAkuaProducts() {
    return new Promise((resolve, reject) => {
        const sql = `SELECT id, name, category, subcategory FROM products WHERE id >= 11 AND id <= 28 ORDER BY id`;
        
        db.all(sql, [], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                console.log('\n🔍 PRODUITS AKUADESIGN (ID 11-28):');
                console.log('─'.repeat(100));
                rows.forEach(row => {
                    const cat = row.category || 'NULL';
                    const subcat = row.subcategory || 'NULL';
                    console.log(`ID: ${row.id} | ${row.name} | Cat: "${cat}" | Sous-cat: "${subcat}"`);
                });
                console.log('─'.repeat(100));
                resolve(rows);
            }
        });
    });
}

// Fonction principale
async function diagnosticComplete() {
    try {
        await checkTableStructure();
        await getAllProducts();
        await countByCategory();
        await checkAkuaProducts();
        
        console.log('\n🎯 DIAGNOSTIC TERMINÉ');
        
    } catch (error) {
        console.error('❌ Erreur durant le diagnostic:', error);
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

// Démarrer le diagnostic
diagnosticComplete().catch(error => {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
});
