const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('database.sqlite');

console.log('📋 STRUCTURE DE LA TABLE PRODUCTS:\n');

db.all('PRAGMA table_info(products)', (err, rows) => {
    if (err) {
        console.error('Erreur:', err);
    } else {
        rows.forEach(col => {
            console.log(`   ${col.name} (${col.type})`);
        });
        
        console.log('\n🔍 VÉRIFICATION DES PRODUITS AKUA DESIGN:\n');
        
        db.all('SELECT * FROM products WHERE category = "Akua Design" LIMIT 3', (err, products) => {
            if (err) {
                console.error('Erreur:', err);
            } else {
                products.forEach((product, i) => {
                    console.log(`${i+1}. ${product.name}`);
                    console.log(`   ID: ${product.id}`);
                    console.log(`   Prix: ${product.price}€`);
                    console.log(`   Description: ${product.description ? product.description.substring(0, 100) + '...' : 'Aucune'}`);
                    console.log(`   Catégorie: ${product.category}`);
                    console.log(`   Sous-catégorie: ${product.subcategory}`);
                    console.log('');
                });
            }
            db.close();
        });
    }
});
