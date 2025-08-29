const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('database.sqlite');

console.log('=== ÉCHANTILLON DES PRODUITS AKUADESIGN AVEC DESCRIPTIONS AMÉLIORÉES ===\n');

db.all('SELECT id, name, description FROM products WHERE category = "Eaux douces" AND id >= 11 ORDER BY id LIMIT 5', [], (err, rows) => {
    if (err) {
        console.error('❌ Erreur:', err.message);
    } else {
        rows.forEach(row => {
            console.log(`🔹 ID: ${row.id}`);
            console.log(`📦 Nom: ${row.name}`);
            console.log(`📝 Description: ${row.description}`);
            console.log('─'.repeat(80));
        });
        
        console.log(`\n✅ Total de ${rows.length} produits affichés`);
    }
    
    db.close();
});
