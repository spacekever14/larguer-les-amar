const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('database.sqlite');

console.log('📊 Ajout de données de test pour l\'évolution des visites...');

// Créer des données pour les 7 derniers jours
const createTestData = () => {
  const today = new Date();
  const testData = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString();

    // Générer des données variables pour chaque jour
    const baseViews = 100 + (i * 20) + Math.floor(Math.random() * 50);
    const baseVisitors = Math.floor(baseViews * 0.6) + Math.floor(Math.random() * 20);
    const viewsPerDay = baseViews + Math.floor(Math.random() * 30);
    
    for (let j = 0; j < viewsPerDay; j++) {
      // Varier les heures de la journée
      const hour = Math.floor(Math.random() * 24);
      const minute = Math.floor(Math.random() * 60);
      const visitDate = new Date(date);
      visitDate.setHours(hour, minute, 0, 0);

      testData.push({
        url: ['/accueil', '/produits', '/contact', '/catalogue', '/panier'][Math.floor(Math.random() * 5)],
        title: ['Accueil', 'Nos Produits', 'Contact', 'Catalogue', 'Panier'][Math.floor(Math.random() * 5)],
        visitor_id: `visitor_${i}_${j}`,
        session_id: `session_${i}_${Math.floor(j / 3)}`, // 3 vues par session en moyenne
        ip_address: `192.168.1.${(i * 10 + j) % 254 + 1}`,
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        referrer: ['https://google.com', 'https://facebook.com', 'direct', 'https://instagram.com'][Math.floor(Math.random() * 4)],
        device_type: ['desktop', 'mobile', 'tablet'][Math.floor(Math.random() * 3)],
        browser: ['Chrome', 'Firefox', 'Safari', 'Edge'][Math.floor(Math.random() * 4)],
        created_at: visitDate.toISOString()
      });
    }
  }

  return testData;
};

const testData = createTestData();

// Insérer les données par lots
const insertData = (data) => {
  return new Promise((resolve, reject) => {
    const stmt = db.prepare(`
      INSERT INTO page_views (url, title, visitor_id, session_id, ip_address, user_agent, referrer, device_type, browser, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    let completed = 0;
    data.forEach((item) => {
      stmt.run([
        item.url, item.title, item.visitor_id, item.session_id,
        item.ip_address, item.user_agent, item.referrer,
        item.device_type, item.browser, item.created_at
      ], (err) => {
        if (err) {
          console.error('Erreur insertion:', err);
        }
        completed++;
        if (completed === data.length) {
          stmt.finalize();
          resolve();
        }
      });
    });
  });
};

// Ajouter quelques interactions (likes/comments)
const addInteractions = () => {
  return new Promise((resolve) => {
    const interactions = [];
    for (let i = 0; i < 50; i++) {
      const today = new Date();
      const date = new Date(today);
      date.setDate(date.getDate() - Math.floor(Math.random() * 7));
      
      interactions.push({
        page_url: ['/accueil', '/produits', '/contact'][Math.floor(Math.random() * 3)],
        visitor_id: `visitor_${Math.floor(Math.random() * 100)}_${i}`,
        session_id: `session_${Math.floor(Math.random() * 50)}_${i}`,
        interaction_type: Math.random() < 0.7 ? 'like' : 'comment',
        content: `Interaction ${i}`,
        created_at: date.toISOString()
      });
    }

    const stmt = db.prepare(`
      INSERT INTO page_interactions (page_url, visitor_id, session_id, interaction_type, content, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    let completed = 0;
    interactions.forEach((item) => {
      stmt.run([
        item.page_url, item.visitor_id, item.session_id,
        item.interaction_type, item.content, item.created_at
      ], (err) => {
        if (err) {
          console.error('Erreur interaction:', err);
        }
        completed++;
        if (completed === interactions.length) {
          stmt.finalize();
          resolve();
        }
      });
    });
  });
};

// Exécuter l'ajout de données
async function main() {
  try {
    console.log(`📝 Insertion de ${testData.length} vues de page...`);
    await insertData(testData);
    console.log('✅ Vues de page ajoutées');

    console.log('📝 Insertion d\'interactions...');
    await addInteractions();
    console.log('✅ Interactions ajoutées');

    console.log('🎯 Données de test créées avec succès pour l\'évolution des visites !');
    console.log('📊 Vous pouvez maintenant voir l\'évolution sur 7 jours dans le dashboard');
    
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    db.close();
  }
}

main();
