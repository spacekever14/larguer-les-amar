const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'database.sqlite'));

console.log('🔄 Création de données de test pour les rapports...');

// Vérifier si les tables existent
db.serialize(() => {
  // Créer la table order_items si elle n'existe pas
  db.run(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      orderId INTEGER NOT NULL,
      productId INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      price DECIMAL(10,2) NOT NULL,
      FOREIGN KEY (orderId) REFERENCES orders(id),
      FOREIGN KEY (productId) REFERENCES products(id)
    )
  `, (err) => {
    if (err) {
      console.error('❌ Erreur création table order_items:', err);
    } else {
      console.log('✅ Table order_items créée/vérifiée');
    }
  });

  // Vérifier s'il y a déjà des commandes
  db.get('SELECT COUNT(*) as count FROM orders', [], (err, row) => {
    if (err) {
      console.error('❌ Erreur vérification commandes:', err);
      return;
    }

    const orderCount = row.count;
    console.log(`📊 Commandes existantes: ${orderCount}`);

    if (orderCount === 0) {
      console.log('📝 Création de commandes de test...');
      createTestOrders();
    } else {
      console.log('✅ Des commandes existent déjà, vérification des order_items...');
      
      // Vérifier s'il y a des order_items
      db.get('SELECT COUNT(*) as count FROM order_items', [], (err, row) => {
        if (err) {
          console.error('❌ Erreur vérification order_items:', err);
          return;
        }

        if (row.count === 0) {
          console.log('📝 Création d\'articles de commande de test...');
          createTestOrderItems();
        } else {
          console.log('✅ Les données de test existent déjà');
          db.close();
        }
      });
    }
  });
});

function createTestOrders() {
  // Récupérer quelques utilisateurs
  db.all('SELECT id FROM users WHERE role IN ("customer", "wholesale_customer") LIMIT 5', [], (err, users) => {
    if (err) {
      console.error('❌ Erreur récupération utilisateurs:', err);
      return;
    }

    if (users.length === 0) {
      console.log('⚠️ Aucun utilisateur trouvé, création d\'utilisateurs de test...');
      createTestUsers(() => createTestOrders());
      return;
    }

    // Créer des commandes sur les 30 derniers jours
    const orders = [];
    const today = new Date();
    
    for (let i = 0; i < 20; i++) {
      const orderDate = new Date(today.getTime() - (Math.random() * 30 * 24 * 60 * 60 * 1000));
      const userId = users[Math.floor(Math.random() * users.length)].id;
      const total = 50 + Math.random() * 200; // Entre 50 et 250 CAD
      
      orders.push({
        userId,
        total: total.toFixed(2),
        status: Math.random() > 0.1 ? 'completed' : 'pending', // 90% completed
        createdAt: orderDate.toISOString(),
        shippingAddress: JSON.stringify({
          address: '123 rue Test',
          city: 'Montréal',
          province: 'QC',
          postalCode: 'H1A 1A1'
        })
      });
    }

    const stmt = db.prepare(`
      INSERT INTO orders (userId, total, status, createdAt, shippingAddress)
      VALUES (?, ?, ?, ?, ?)
    `);

    let insertedCount = 0;
    orders.forEach(order => {
      stmt.run([order.userId, order.total, order.status, order.createdAt, order.shippingAddress], function(err) {
        if (err) {
          console.error('❌ Erreur insertion commande:', err);
        } else {
          insertedCount++;
          if (insertedCount === orders.length) {
            console.log(`✅ ${insertedCount} commandes créées`);
            stmt.finalize();
            createTestOrderItems();
          }
        }
      });
    });
  });
}

function createTestOrderItems() {
  // Récupérer toutes les commandes et quelques produits
  Promise.all([
    new Promise((resolve, reject) => {
      db.all('SELECT id FROM orders', [], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    }),
    new Promise((resolve, reject) => {
      db.all('SELECT id, price FROM products LIMIT 20', [], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    })
  ]).then(([orders, products]) => {
    if (orders.length === 0 || products.length === 0) {
      console.log('⚠️ Pas assez de données pour créer les order_items');
      db.close();
      return;
    }

    console.log(`📦 Création d'articles pour ${orders.length} commandes avec ${products.length} produits`);

    const orderItems = [];
    
    orders.forEach(order => {
      // Chaque commande a 1-4 articles différents
      const itemCount = 1 + Math.floor(Math.random() * 4);
      const usedProducts = new Set();
      
      for (let i = 0; i < itemCount; i++) {
        let product;
        let attempts = 0;
        
        // Éviter les doublons dans la même commande
        do {
          product = products[Math.floor(Math.random() * products.length)];
          attempts++;
        } while (usedProducts.has(product.id) && attempts < 10);
        
        if (!usedProducts.has(product.id)) {
          usedProducts.add(product.id);
          
          const quantity = 1 + Math.floor(Math.random() * 3); // 1-3 quantité
          const price = product.price * (0.9 + Math.random() * 0.2); // Prix avec variation ±10%
          
          orderItems.push({
            orderId: order.id,
            productId: product.id,
            quantity,
            price: price.toFixed(2)
          });
        }
      }
    });

    const stmt = db.prepare(`
      INSERT INTO order_items (orderId, productId, quantity, price)
      VALUES (?, ?, ?, ?)
    `);

    let insertedCount = 0;
    orderItems.forEach(item => {
      stmt.run([item.orderId, item.productId, item.quantity, item.price], function(err) {
        if (err) {
          console.error('❌ Erreur insertion order_item:', err);
        } else {
          insertedCount++;
          if (insertedCount === orderItems.length) {
            console.log(`✅ ${insertedCount} articles de commande créés`);
            stmt.finalize();
            
            // Statistiques finales
            showFinalStats();
          }
        }
      });
    });
  }).catch(err => {
    console.error('❌ Erreur création order_items:', err);
    db.close();
  });
}

function createTestUsers(callback) {
  const testUsers = [
    {
      email: 'client1@test.com',
      firstName: 'Jean',
      lastName: 'Dupont',
      role: 'customer',
      company: null,
      phone: '514-123-4567',
      address: '123 rue Test',
      city: 'Montréal',
      province: 'QC',
      postalCode: 'H1A 1A1'
    },
    {
      email: 'client2@test.com',
      firstName: 'Marie',
      lastName: 'Tremblay',
      role: 'wholesale_customer',
      company: 'Aquarium Plus',
      phone: '418-123-4567',
      address: '456 ave Commerce',
      city: 'Québec',
      province: 'QC',
      postalCode: 'G1A 1A1'
    }
  ];

  const stmt = db.prepare(`
    INSERT INTO users (email, password, firstName, lastName, role, company, phone, address, city, province, postalCode, isValidated)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  let insertedCount = 0;
  testUsers.forEach(user => {
    const hashedPassword = '$2a$10$dummy.hash.for.test.users'; // Hash fictif
    stmt.run([
      user.email, hashedPassword, user.firstName, user.lastName, user.role,
      user.company, user.phone, user.address, user.city, user.province, user.postalCode
    ], function(err) {
      if (err) {
        console.error('❌ Erreur insertion utilisateur:', err);
      } else {
        insertedCount++;
        if (insertedCount === testUsers.length) {
          console.log(`✅ ${insertedCount} utilisateurs de test créés`);
          stmt.finalize();
          callback();
        }
      }
    });
  });
}

function showFinalStats() {
  Promise.all([
    new Promise((resolve, reject) => {
      db.get('SELECT COUNT(*) as count, SUM(total) as revenue FROM orders WHERE status != "cancelled"', [], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    }),
    new Promise((resolve, reject) => {
      db.get('SELECT COUNT(*) as count FROM order_items', [], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    }),
    new Promise((resolve, reject) => {
      db.get('SELECT COUNT(*) as count FROM products', [], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    }),
    new Promise((resolve, reject) => {
      db.get('SELECT COUNT(*) as count FROM users WHERE role IN ("customer", "wholesale_customer")', [], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    })
  ]).then(([orders, orderItems, products, customers]) => {
    console.log('\n📊 STATISTIQUES FINALES:');
    console.log(`💰 Commandes: ${orders.count} (${orders.revenue} CAD de CA)`);
    console.log(`📦 Articles vendus: ${orderItems.count}`);
    console.log(`🐟 Produits disponibles: ${products.count}`);
    console.log(`👥 Clients: ${customers.count}`);
    console.log('\n🎉 Base de données prête pour les rapports!');
    
    db.close();
  }).catch(err => {
    console.error('❌ Erreur statistiques finales:', err);
    db.close();
  });
}
