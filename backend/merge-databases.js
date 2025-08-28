const sqlite3 = require('sqlite3').verbose();

// Base avec les produits (actuelle)
const dbProduits = new sqlite3.Database('./database.sqlite');

// Base avec les clients et commandes (racine)
const dbClients = new sqlite3.Database('../database.sqlite');

console.log('🔄 Fusion des bases de données en cours...');

// D'abord, vérifions ce qu'il y a dans chaque base
console.log('\n📊 Analyse de la base actuelle (backend):');
dbProduits.get("SELECT COUNT(*) as count FROM products", (err, row) => {
    if (err) {
        console.error('Erreur produits:', err);
        return;
    }
    console.log(`  - Produits: ${row.count}`);
});

dbProduits.get("SELECT COUNT(*) as count FROM users", (err, row) => {
    if (err) {
        console.error('Erreur users:', err);
        return;
    }
    console.log(`  - Utilisateurs: ${row.count}`);
});

dbProduits.get("SELECT COUNT(*) as count FROM orders", (err, row) => {
    if (err) {
        console.error('Erreur orders:', err);
        return;
    }
    console.log(`  - Commandes: ${row.count}`);
});

console.log('\n📊 Analyse de la base racine:');
dbClients.get("SELECT COUNT(*) as count FROM products", (err, row) => {
    if (err) {
        console.error('Erreur produits racine:', err);
        return;
    }
    console.log(`  - Produits: ${row.count}`);
});

dbClients.get("SELECT COUNT(*) as count FROM users", (err, row) => {
    if (err) {
        console.error('Erreur users racine:', err);
        return;
    }
    console.log(`  - Utilisateurs: ${row.count}`);
});

dbClients.get("SELECT COUNT(*) as count FROM orders", (err, row) => {
    if (err) {
        console.error('Erreur orders racine:', err);
        return;
    }
    console.log(`  - Commandes: ${row.count}`);
    
    // Fermer les connexions après les vérifications
    setTimeout(() => {
        dbProduits.close();
        dbClients.close();
        console.log('\n✅ Analyse terminée.');
    }, 1000);
});
