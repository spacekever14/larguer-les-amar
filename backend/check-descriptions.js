const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('database.sqlite');

console.log('=== VÉRIFICATION DES DESCRIPTIONS AKUADESIGN ===\n');

db.all('SELECT id, name, description FROM products WHERE category = "Eaux douces" AND id >= 11 ORDER BY id', [], (err, rows) => {
    if (err) {
        console.error('❌ Erreur:', err.message);
    } else {
        rows.forEach(row => {
            console.log(`🔹 ID: ${row.id}`);
            console.log(`📦 Nom: ${row.name}`);
            console.log(`📝 Description: ${row.description}`);
            console.log('─'.repeat(100));
        });
        
        console.log(`\n✅ Total de ${rows.length} produits vérifiés`);
    }
    
    db.close();
});
