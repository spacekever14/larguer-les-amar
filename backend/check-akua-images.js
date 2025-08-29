const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('database.sqlite');

console.log('📸 VÉRIFICATION DES IMAGES AKUA DESIGN\n');

db.all('SELECT name, image FROM products WHERE category = "Akua Design"', (err, rows) => {
    if (err) {
        console.error('Erreur:', err);
    } else {
        console.log(`Total produits Akua Design: ${rows.length}\n`);
        
        let withImages = 0;
        let withoutImages = 0;
        
        rows.forEach((row, i) => {
            if (row.image && row.image !== 'placeholder.jpg') {
                withImages++;
                console.log(`✅ ${i+1}. ${row.name}`);
                console.log(`   Image: ${row.image}\n`);
            } else {
                withoutImages++;
                console.log(`❌ ${i+1}. ${row.name}`);
                console.log(`   Image: ${row.image || 'AUCUNE IMAGE'}\n`);
            }
        });
        
        console.log(`\n📊 RÉSUMÉ:`);
        console.log(`   Avec images: ${withImages}`);
        console.log(`   Sans images: ${withoutImages}`);
        
        if (withoutImages > 0) {
            console.log(`\n🔧 ACTION REQUISE: Téléchargement des images nécessaire`);
        } else {
            console.log(`\n✅ TOUTES LES IMAGES SONT PRÉSENTES`);
        }
    }
    
    db.close();
});
