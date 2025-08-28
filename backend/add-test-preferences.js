const sqlite3 = require('sqlite3').verbose();

// Connecter à la base de données
const db = new sqlite3.Database('./database.sqlite');

// Ajouter quelques préférences de test
db.serialize(() => {
  // Obtenir quelques utilisateurs pour ajouter des préférences
  db.all('SELECT id, email FROM users WHERE role = "customer" OR role = "wholesale_customer" LIMIT 3', (err, users) => {
    if (err) {
      console.error('Erreur lors de la récupération des utilisateurs:', err);
      return;
    }

    console.log(`Trouvé ${users.length} utilisateurs pour ajouter des préférences de test`);

    users.forEach((user, index) => {
      // Créer des préférences variées pour la démonstration
      const preferences = {
        notifications: {
          orderUpdates: true,
          stockAlerts: index % 2 === 0, // Alterne entre true et false
          promotions: index === 1, // Seulement le deuxième utilisateur
          newsletter: index !== 0, // Tous sauf le premier
          sms: index === 2 // Seulement le troisième utilisateur
        },
        delivery: {
          requireSignature: index !== 1, // Tous sauf le deuxième
          specialInstructions: index === 0 ? "Livrer après 18h" : 
                              index === 1 ? "Sonner deux fois" : 
                              "Laisser devant la porte"
        }
      };

      // Insérer ou mettre à jour les préférences
      db.run(`
        INSERT OR REPLACE INTO user_preferences (userId, notifications, delivery) 
        VALUES (?, ?, ?)
      `, [
        user.id, 
        JSON.stringify(preferences.notifications), 
        JSON.stringify(preferences.delivery)
      ], function(err) {
        if (err) {
          console.error(`Erreur lors de l'ajout des préférences pour ${user.email}:`, err);
        } else {
          console.log(`✅ Préférences ajoutées pour ${user.email}`);
        }
      });
    });

    // Fermer la connexion après un délai
    setTimeout(() => {
      db.close((err) => {
        if (err) {
          console.error('Erreur lors de la fermeture:', err);
        } else {
          console.log('✅ Script terminé, base de données fermée');
        }
      });
    }, 1000);
  });
});
