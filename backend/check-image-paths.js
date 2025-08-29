const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('database.sqlite');

console.log('🖼️ VÉRIFICATION DES CHEMINS D\'IMAGES:\n');

db.all('SELECT name, imageUrl FROM products WHERE category = "Akua Design"', (err, rows) => {
    if (err) {
        console.error('Erreur:', err);
    } else {
        rows.forEach(row => {
            console.log(`${row.name}:`);
            console.log(`   -> ${row.imageUrl || 'AUCUNE IMAGE'}`);
            console.log('');
        });
        
        // Tester quelques URLs
        console.log('🔗 URLs pour tester dans le navigateur:');
        console.log('   http://localhost:3001/uploads/images/savon-main-pour-aquarium.jpg');
        console.log('   http://localhost:3001/uploads/images/algae---delete.jpg');
        console.log('   http://localhost:3001/uploads/images/plant-gluuv-stylet-uv.jpg');
    }
    
    db.close();
});
