const sqlite3 = require('sqlite3').verbose();

// Ouvrir la base de données
const db = new sqlite3.Database('./database.sqlite', (err) => {
  if (err) {
    console.error('Erreur lors de l\'ouverture de la base de données:', err);
    return;
  }
  console.log('✅ Connecté à la base de données SQLite');
});

// Vérifier la structure de la table products
db.all("PRAGMA table_info(products)", (err, columns) => {
  if (err) {
    console.error('Erreur lors de la vérification de la table:', err);
    return;
  }
  
  console.log('\n📋 Structure actuelle de la table products:');
  columns.forEach(col => {
    console.log(`  - ${col.name}: ${col.type} ${col.notnull ? 'NOT NULL' : ''} ${col.dflt_value ? `DEFAULT ${col.dflt_value}` : ''}`);
  });
  
  // Vérifier si la colonne priceTiers existe
  const hasPriceTiers = columns.some(col => col.name === 'priceTiers');
  
  if (!hasPriceTiers) {
    console.log('\n❌ Colonne priceTiers manquante ! Ajout en cours...');
    
    db.run('ALTER TABLE products ADD COLUMN priceTiers TEXT', (err) => {
      if (err) {
        console.error('❌ Erreur lors de l\'ajout de la colonne priceTiers:', err);
      } else {
        console.log('✅ Colonne priceTiers ajoutée avec succès !');
        
        // Vérifier à nouveau
        db.all("PRAGMA table_info(products)", (err, newColumns) => {
          if (err) {
            console.error('Erreur lors de la re-vérification:', err);
            return;
          }
          
          console.log('\n📋 Structure mise à jour:');
          newColumns.forEach(col => {
            if (col.name === 'priceTiers') {
              console.log(`  ✅ ${col.name}: ${col.type}`);
            }
          });
        });
      }
      
      db.close((err) => {
        if (err) {
          console.error('Erreur lors de la fermeture:', err);
        } else {
          console.log('\n💾 Base de données fermée.');
          console.log('🚀 Redémarrez le serveur pour que les changements prennent effet.');
        }
      });
    });
  } else {
    console.log('\n✅ Colonne priceTiers existe déjà !');
    
    // Vérifier les données existantes
    db.all('SELECT id, name, priceTiers FROM products WHERE priceTiers IS NOT NULL AND priceTiers != ""', (err, rows) => {
      if (err) {
        console.error('Erreur lors de la vérification des données:', err);
      } else {
        console.log(`\n📊 Produits avec paliers de prix: ${rows.length}`);
        rows.forEach(row => {
          console.log(`  - ${row.name}: ${row.priceTiers}`);
        });
      }
      
      db.close((err) => {
        if (err) {
          console.error('Erreur lors de la fermeture:', err);
        } else {
          console.log('\n💾 Base de données fermée.');
        }
      });
    });
  }
});
