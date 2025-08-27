const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'larguer-les-amar-secret-key';

// Middleware
app.use(cors());
app.use(express.json());
// Servir les fichiers statiques (images uploadées)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// Servir les fichiers statiques du dossier public (images placeholder)
app.use('/images', express.static(path.join(__dirname, '..', 'public', 'images')));

// Configuration de multer pour l'upload d'images
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, 'uploads', 'images');
    // Créer le dossier s'il n'existe pas
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Générer un nom de fichier unique
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Filtrer les types de fichiers acceptés
const fileFilter = (req, file, cb) => {
  // Accepter seulement les images
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Seuls les fichiers image sont autorisés!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // Limite à 5MB
  }
});

// Initialiser la base de données SQLite
const db = new sqlite3.Database('./database.sqlite', (err) => {
  if (err) {
    console.error('Erreur lors de l\'ouverture de la base de données:', err);
  } else {
    console.log('✅ Connecté à la base de données SQLite');
  }
});

// Créer les tables
db.serialize(() => {
  // Table des utilisateurs
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      firstName TEXT NOT NULL,
      lastName TEXT NOT NULL,
      company TEXT NOT NULL,
      phone TEXT,
      siret TEXT,
      neq TEXT,
      province TEXT,
      address TEXT,
      city TEXT,
      postalCode TEXT,
      role TEXT DEFAULT 'customer',
      isValidated BOOLEAN DEFAULT FALSE,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Table des produits
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      wholesalePrice REAL NOT NULL,
      category TEXT NOT NULL,
      customCategoryId TEXT,
      subcategory TEXT,
      fishSize TEXT,
      imageUrl TEXT,
  images TEXT,
  lowStockThreshold INTEGER DEFAULT 10,
  status TEXT DEFAULT 'active',
  sku TEXT,
  supplier TEXT,
  supplierPrice REAL,
  margin REAL,
  featured INTEGER DEFAULT 0,
  tags TEXT,
  slug TEXT,
      stock INTEGER DEFAULT 0,
      minOrder INTEGER DEFAULT 1,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Ajouter les nouvelles colonnes si elles n'existent pas déjà
  db.run(`ALTER TABLE products ADD COLUMN customCategoryId TEXT`, () => {});
  db.run(`ALTER TABLE products ADD COLUMN subcategory TEXT`, () => {});
  db.run(`ALTER TABLE products ADD COLUMN fishSize TEXT`, () => {});
  db.run(`ALTER TABLE products ADD COLUMN images TEXT`, () => {});
  db.run(`ALTER TABLE products ADD COLUMN lowStockThreshold INTEGER`, () => {});
  db.run(`ALTER TABLE products ADD COLUMN status TEXT`, () => {});
  db.run(`ALTER TABLE products ADD COLUMN sku TEXT`, () => {});
  db.run(`ALTER TABLE products ADD COLUMN supplier TEXT`, () => {});
  db.run(`ALTER TABLE products ADD COLUMN supplierPrice REAL`, () => {});
  db.run(`ALTER TABLE products ADD COLUMN margin REAL`, () => {});
  db.run(`ALTER TABLE products ADD COLUMN featured INTEGER`, () => {});
  db.run(`ALTER TABLE products ADD COLUMN tags TEXT`, () => {});
  db.run(`ALTER TABLE products ADD COLUMN slug TEXT`, () => {});
  db.run(`ALTER TABLE products ADD COLUMN priceTiers TEXT`, () => {}); // Stockage JSON des paliers de prix

  // Table des commandes
  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      status TEXT DEFAULT 'pending',
      total REAL NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users (id)
    )
  `);

  // Table des items de commande
  db.run(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      orderId INTEGER NOT NULL,
      productId INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY (orderId) REFERENCES orders (id),
      FOREIGN KEY (productId) REFERENCES products (id)
    )
  `);

  // Insérer un utilisateur admin par défaut
  const adminEmail = 'admin@larguerlesamar.com';
  const adminPassword = 'admin123';
  
  db.get('SELECT * FROM users WHERE email = ?', [adminEmail], (err, row) => {
    if (!row) {
      bcrypt.hash(adminPassword, 10, (err, hash) => {
        if (!err) {
          db.run(`
            INSERT INTO users (email, password, firstName, lastName, company, role, isValidated)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `, [adminEmail, hash, 'Admin', 'LARGUER LES AMAR', 'LARGUER LES AMAR', 'admin', true]);
          console.log('✅ Utilisateur admin créé:', adminEmail, '/', adminPassword);
        }
      });
    }
  });

  // Insérer quelques produits de démonstration
  const sampleProducts = [
    {
      name: 'Poisson Rouge Premium',
      description: 'Poisson rouge de qualité supérieure, élevé en pisciculture française',
      price: 15.99,
      wholesalePrice: 8.99,
      category: 'Poissons d\'eau douce',
      imageUrl: '/images/poisson-rouge.jpg',
      stock: 50,
      minOrder: 5
    },
    {
      name: 'Néon Bleu',
      description: 'Paracheirodon innesi, parfait pour aquarium communautaire',
      price: 4.99,
      wholesalePrice: 2.99,
      category: 'Poissons d\'eau douce',
      imageUrl: '/images/neon-bleu.jpg',
      stock: 100,
      minOrder: 10
    },
    {
      name: 'Guppy Multicolore',
      description: 'Poecilia reticulata, variété multicolore',
      price: 8.99,
      wholesalePrice: 4.99,
      category: 'Poissons d\'eau douce',
      imageUrl: '/images/guppy.jpg',
      stock: 75,
      minOrder: 6
    },
    {
      name: 'Filtre Externe 1000L/h',
      description: 'Filtre externe haute performance pour aquarium jusqu\'à 300L',
      price: 89.99,
      wholesalePrice: 54.99,
      category: 'Filtration',
      imageUrl: '/images/filtre.jpg',
      stock: 20,
      minOrder: 1
    },
    {
      name: 'Éclairage LED Aquarium',
      description: 'Rampe LED full spectrum 60cm, parfaite pour plantes aquatiques',
      price: 129.99,
      wholesalePrice: 79.99,
      category: 'Éclairage',
      imageUrl: '/images/led.jpg',
      stock: 15,
      minOrder: 1
    }
  ];

  db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
    if (!err && row.count === 0) {
      sampleProducts.forEach(product => {
        db.run(`
          INSERT INTO products (name, description, price, wholesalePrice, category, imageUrl, stock, minOrder)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [product.name, product.description, product.price, product.wholesalePrice, 
            product.category, product.imageUrl, product.stock, product.minOrder]);
      });
      console.log('✅ Produits de démonstration ajoutés');
    }
  });
});

// Middleware d'authentification
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token d\'accès requis' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token invalide' });
    }
    req.user = user;
    next();
  });
};

// Routes d'authentification
app.post('/api/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName, company, phone, neq, province, address, city, postalCode } = req.body;
    
    // Vérifier si l'utilisateur existe déjà
    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur serveur' });
      }
      
      if (row) {
        return res.status(400).json({ error: 'Un compte avec cet email existe déjà' });
      }

      // Hasher le mot de passe
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insérer le nouvel utilisateur
      db.run(`
        INSERT INTO users (email, password, firstName, lastName, company, phone, neq, province, address, city, postalCode)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [email, hashedPassword, firstName, lastName, company, phone, neq, province, address, city, postalCode], 
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Erreur lors de la création du compte' });
        }

        res.status(201).json({ 
          message: 'Compte créé avec succès. En attente de validation.',
          userId: this.lastID 
        });
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.post('/api/login', (req, res) => {
  try {
    const { email, password } = req.body;

    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur serveur' });
      }

      if (!user) {
        return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
      }

      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName || null,
          lastName: user.lastName || null,
          company: user.company || null,
          phone: user.phone || null,
          address: user.address || null,
          city: user.city || null,
          province: user.province || null,
          postalCode: user.postalCode || null,
          neq: user.neq || null,
          siret: user.siret || null,
          role: user.role,
          isValidated: user.isValidated
        }
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Route pour récupérer le profil utilisateur complet
app.get('/api/profile', authenticateToken, (req, res) => {
  try {
    const userId = req.user.userId;
    
    db.get('SELECT * FROM users WHERE id = ?', [userId], (err, user) => {
      if (err) {
        console.error('Erreur base de données:', err);
        return res.status(500).json({ error: 'Erreur serveur' });
      }

      if (!user) {
        return res.status(404).json({ error: 'Utilisateur non trouvé' });
      }

      // Retourner le profil complet (sans le mot de passe)
      const { password, ...userProfile } = user;
      res.json(userProfile);
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du profil:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Route pour mettre à jour le profil utilisateur
app.put('/api/profile', authenticateToken, (req, res) => {
  try {
    const userId = req.user.userId;
    const { firstName, lastName, email, phone, company, address, city, province, postalCode, neq } = req.body;

    const updateQuery = `
      UPDATE users 
      SET firstName = ?, lastName = ?, email = ?, phone = ?, company = ?, 
          address = ?, city = ?, province = ?, postalCode = ?, neq = ?
      WHERE id = ?
    `;

    db.run(updateQuery, [
      firstName, lastName, email, phone, company, 
      address, city, province, postalCode, neq, 
      userId
    ], function(err) {
      if (err) {
        console.error('Erreur lors de la mise à jour:', err);
        return res.status(500).json({ error: 'Erreur lors de la mise à jour du profil' });
      }

      // Récupérer le profil mis à jour
      db.get('SELECT * FROM users WHERE id = ?', [userId], (err, user) => {
        if (err) {
          return res.status(500).json({ error: 'Erreur serveur' });
        }

        const { password, ...userProfile } = user;
        res.json({ 
          message: 'Profil mis à jour avec succès',
          user: userProfile 
        });
      });
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du profil:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Routes des produits
app.get('/api/products', authenticateToken, (req, res) => {
  db.all('SELECT * FROM products ORDER BY category, name', (err, products) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur lors de la récupération des produits' });
    }
    // Parser le champ images JSON si présent
    const parsed = products.map(p => {
      const clone = { ...p };
      clone.images = p.images ? (() => { try { return JSON.parse(p.images); } catch { return []; } })() : [];
      clone.tags = p.tags ? (() => { try { return JSON.parse(p.tags); } catch { return []; } })() : [];
      clone.priceTiers = p.priceTiers ? (() => { try { return JSON.parse(p.priceTiers); } catch { return []; } })() : [];
      clone.featured = !!p.featured;
      
      return clone;
    });
    res.json(parsed);
  });
});

app.get('/api/products/:id', authenticateToken, (req, res) => {
  db.get('SELECT * FROM products WHERE id = ?', [req.params.id], (err, product) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }
    if (product.images) {
      try { product.images = JSON.parse(product.images); } catch { product.images = []; }
    } else {
      product.images = [];
    }
    if (product.tags) {
      try { product.tags = JSON.parse(product.tags); } catch { product.tags = []; }
    } else { product.tags = []; }
    if (product.priceTiers) {
      try { product.priceTiers = JSON.parse(product.priceTiers); } catch { product.priceTiers = []; }
    } else { product.priceTiers = []; }
    product.featured = !!product.featured;
    res.json(product);
  });
});

// Créer un nouveau produit (admin seulement)
app.post('/api/products', authenticateToken, (req, res) => {
  // Vérifier si l'utilisateur est admin
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const { 
    name, 
    description, 
    price, 
    stock, 
  lowStockThreshold: bodyLowStockThreshold,
    category, 
    customCategoryId,
    subcategory,
    fishSize,
    imageUrl,
    images,
    lowStockThreshold,
    status,
    sku,
    supplier,
    supplierPrice,
    featured,
    tags,
    slug
  } = req.body;

  const DEFAULT_LOGO = '/images/larguer-les-amar-logo.png';

  // Validation simple
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({ error: 'Nom requis' });
  }
  if (price === undefined || price === null || isNaN(price)) {
    return res.status(400).json({ error: 'Prix requis' });
  }
  const safeSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  
  db.run(`
    INSERT INTO products (name, description, price, wholesalePrice, category, customCategoryId, subcategory, fishSize, imageUrl, images, lowStockThreshold, status, sku, supplier, supplierPrice, margin, featured, tags, slug, stock, minOrder)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    name, 
    description, 
    price, 
    price * 0.6, 
    category, 
    customCategoryId || null,
    subcategory || null,
    fishSize || null,
  imageUrl && imageUrl.trim() !== '' ? imageUrl : DEFAULT_LOGO, 
  Array.isArray(images) ? JSON.stringify(images.length ? images : [ (imageUrl && imageUrl.trim() !== '' ? imageUrl : DEFAULT_LOGO) ]) : JSON.stringify(imageUrl ? [imageUrl] : [DEFAULT_LOGO]),
  bodyLowStockThreshold || 10,
    status || 'active',
    sku || null,
    supplier || null,
    supplierPrice || null,
    (price && supplierPrice) ? ((price - supplierPrice)/price) : null,
    featured ? 1 : 0,
    Array.isArray(tags) ? JSON.stringify(tags) : JSON.stringify([]),
    safeSlug,
  stock, 
  bodyLowStockThreshold || 1
  ], function(err) {
    if (err) {
      console.error('Erreur lors de la création du produit:', err);
      return res.status(500).json({ error: 'Erreur lors de la création du produit' });
    }
    
    // Retourner le produit créé
    db.get('SELECT * FROM products WHERE id = ?', [this.lastID], (err, product) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur serveur' });
      }
      if (product.images) {
        try { product.images = JSON.parse(product.images); } catch { product.images = []; }
      } else { product.images = []; }
      if (product.tags) { try { product.tags = JSON.parse(product.tags); } catch { product.tags = []; } } else { product.tags = []; }
      product.featured = !!product.featured;
      res.status(201).json(product);
    });
  });
});

// Modifier un produit (admin seulement)
app.put('/api/products/:id', authenticateToken, (req, res) => {
  // Vérifier si l'utilisateur est admin
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const productId = req.params.id;
  const updates = req.body;
  
  // Debug: vérifier les paliers reçus
  console.log('🔍 PUT /api/products/:id - priceTiers reçus:', updates.priceTiers);
  
  // Construire la requête dynamiquement
  const fields = [];
  const values = [];
  
  if (updates.name !== undefined) {
    fields.push('name = ?');
    values.push(updates.name);
  }
  if (updates.description !== undefined) {
    fields.push('description = ?');
    values.push(updates.description);
  }
  if (updates.price !== undefined) {
    fields.push('price = ?');
    values.push(updates.price);
  }
  if (updates.stock !== undefined) {
    fields.push('stock = ?');
    values.push(updates.stock);
  }
  if (updates.category !== undefined) {
    fields.push('category = ?');
    values.push(updates.category);
  }
  if (updates.customCategoryId !== undefined) {
    fields.push('customCategoryId = ?');
    values.push(updates.customCategoryId);
  }
  if (updates.subcategory !== undefined) {
    fields.push('subcategory = ?');
    values.push(updates.subcategory);
  }
  if (updates.fishSize !== undefined) {
    fields.push('fishSize = ?');
    values.push(updates.fishSize);
  }
  const DEFAULT_LOGO = '/images/larguer-les-amar-logo.png';
  if (updates.imageUrl !== undefined) {
    const finalUrl = updates.imageUrl && updates.imageUrl.trim() !== '' ? updates.imageUrl : DEFAULT_LOGO;
    fields.push('imageUrl = ?');
    values.push(finalUrl);
    // If images not explicitly sent, also set images to include at least the logo if empty
    if (updates.images === undefined) {
      fields.push('images = ?');
      values.push(JSON.stringify([finalUrl]));
    }
  }
  if (updates.images !== undefined) {
    let imgs = Array.isArray(updates.images) ? updates.images : [];
    if (!imgs.length) {
      // Ensure at least logo
      imgs = [ (updates.imageUrl && updates.imageUrl.trim() !== '' ? updates.imageUrl : DEFAULT_LOGO) ];
    }
    fields.push('images = ?');
    values.push(JSON.stringify(imgs));
  }
  if (updates.lowStockThreshold !== undefined) { fields.push('lowStockThreshold = ?'); values.push(updates.lowStockThreshold); }
  if (updates.minOrder !== undefined) { fields.push('minOrder = ?'); values.push(updates.minOrder); }
  if (updates.status !== undefined) { fields.push('status = ?'); values.push(updates.status); }
  if (updates.sku !== undefined) { fields.push('sku = ?'); values.push(updates.sku); }
  if (updates.supplier !== undefined) { fields.push('supplier = ?'); values.push(updates.supplier); }
  if (updates.supplierPrice !== undefined) { fields.push('supplierPrice = ?'); values.push(updates.supplierPrice); }
  if (updates.margin !== undefined) { fields.push('margin = ?'); values.push(updates.margin); }
  if (updates.featured !== undefined) { fields.push('featured = ?'); values.push(updates.featured ? 1 : 0); }
  if (updates.tags !== undefined) { fields.push('tags = ?'); values.push(Array.isArray(updates.tags) ? JSON.stringify(updates.tags) : JSON.stringify([])); }
  if (updates.slug !== undefined) { fields.push('slug = ?'); values.push(updates.slug); }
  if (updates.priceTiers !== undefined) { 
    fields.push('priceTiers = ?'); 
    const priceTiersJson = Array.isArray(updates.priceTiers) ? JSON.stringify(updates.priceTiers) : JSON.stringify([]);
    console.log('💾 Sauvegarde priceTiers en base:', priceTiersJson);
    values.push(priceTiersJson); 
  }
  
  if (fields.length === 0) {
    return res.status(400).json({ error: 'Aucune donnée à modifier' });
  }
  
  values.push(productId);
  
  db.run(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`, values, function(err) {
    if (err) {
      return res.status(500).json({ error: 'Erreur lors de la modification du produit' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }
    
    // Retourner le produit modifié
    db.get('SELECT * FROM products WHERE id = ?', [productId], (err, product) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur serveur' });
      }
      if (product.images) {
        try { product.images = JSON.parse(product.images); } catch { product.images = []; }
      } else { product.images = []; }
      if (!product.imageUrl || product.imageUrl.trim() === '') {
        product.imageUrl = DEFAULT_LOGO;
      }
      if (!product.images.length) {
        product.images = [product.imageUrl];
      }
      if (product.tags) { try { product.tags = JSON.parse(product.tags); } catch { product.tags = []; } } else { product.tags = []; }
      product.featured = !!product.featured;
      res.json(product);
    });
  });
});

// Supprimer un produit (admin seulement)
app.delete('/api/products/:id', authenticateToken, (req, res) => {
  // Vérifier si l'utilisateur est admin
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const productId = req.params.id;
  
  db.run('DELETE FROM products WHERE id = ?', [productId], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Erreur lors de la suppression du produit' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }
    
    res.json({ message: 'Produit supprimé avec succès' });
  });
});

  // Supprimer tous les produits (admin seulement)
  app.delete('/api/products', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Accès refusé' });
    }
    db.run('DELETE FROM products', function(err) {
      if (err) {
        return res.status(500).json({ error: 'Erreur lors de la suppression des produits' });
      }
      // Réinitialiser l'autoincrément (facultatif)
      db.run("DELETE FROM sqlite_sequence WHERE name='products'", () => {
        res.json({ message: 'Tous les produits ont été supprimés', deleted: this.changes });
      });
    });
  });

// Routes des commandes
app.post('/api/orders', authenticateToken, (req, res) => {
  try {
    const { items, total } = req.body;
    const userId = req.user.userId;

    // Vérifier que l'utilisateur est validé
    db.get('SELECT isValidated FROM users WHERE id = ?', [userId], (err, user) => {
      if (err || !user || !user.isValidated) {
        return res.status(403).json({ error: 'Compte non validé pour passer commande' });
      }

      // Créer la commande
      db.run('INSERT INTO orders (userId, total) VALUES (?, ?)', [userId, total], function(err) {
        if (err) {
          return res.status(500).json({ error: 'Erreur lors de la création de la commande' });
        }

        const orderId = this.lastID;

        // Ajouter les items de la commande
        const stmt = db.prepare('INSERT INTO order_items (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)');
        
        items.forEach(item => {
          stmt.run([orderId, item.productId, item.quantity, item.price]);
        });
        
        stmt.finalize();

        res.status(201).json({ 
          message: 'Commande créée avec succès',
          orderId: orderId 
        });
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.get('/api/orders', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  
  db.all(`
    SELECT o.*, oi.productId, oi.quantity, oi.price as itemPrice, p.name as productName
    FROM orders o
    LEFT JOIN order_items oi ON o.id = oi.orderId
    LEFT JOIN products p ON oi.productId = p.id
    WHERE o.userId = ?
    ORDER BY o.createdAt DESC
  `, [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur lors de la récupération des commandes' });
    }

    // Grouper les items par commande
    const ordersMap = {};
    rows.forEach(row => {
      if (!ordersMap[row.id]) {
        ordersMap[row.id] = {
          id: row.id,
          status: row.status,
          total: row.total,
          createdAt: row.createdAt,
          items: []
        };
      }
      
      if (row.productId) {
        ordersMap[row.id].items.push({
          productId: row.productId,
          productName: row.productName,
          quantity: row.quantity,
          price: row.itemPrice
        });
      }
    });

    res.json(Object.values(ordersMap));
  });
});

// Routes admin
app.get('/api/admin/users', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès interdit' });
  }

  db.all('SELECT id, email, firstName, lastName, company, role, isValidated, createdAt, phone, siret, neq, province, address, city, postalCode FROM users ORDER BY createdAt DESC', (err, users) => {
    if (err) {
      console.error('Erreur SQL:', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    res.json(users);
  });
});

app.put('/api/admin/users/:id/validate', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès interdit' });
  }

  db.run('UPDATE users SET isValidated = TRUE, role = "wholesale_customer" WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    res.json({ message: 'Utilisateur validé avec succès' });
  });
});

// Changer le mot de passe d'un utilisateur (admin seulement)
app.put('/api/admin/users/:id/password', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès interdit' });
  }

  const { password } = req.body;
  
  if (!password || password.length < 6) {
    return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères' });
  }

  const bcrypt = require('bcryptjs');
  const hashedPassword = bcrypt.hashSync(password, 10);

  db.run('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    res.json({ message: 'Mot de passe modifié avec succès' });
  });
});

// Récupérer les demandes d'ouverture de compte en attente
app.get('/api/admin/account-requests', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès interdit' });
  }

  db.all(`
    SELECT id, email, firstName, lastName, company, phone, neq, province, 
           address, city, postalCode, createdAt 
    FROM users 
    WHERE isValidated = FALSE AND role = 'customer'
    ORDER BY createdAt DESC
  `, (err, requests) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    res.json(requests);
  });
});

// Rejeter une demande d'ouverture de compte
app.delete('/api/admin/account-requests/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès interdit' });
  }

  db.run('DELETE FROM users WHERE id = ? AND isValidated = FALSE', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Demande non trouvée' });
    }

    res.json({ message: 'Demande rejetée avec succès' });
  });
});

app.get('/api/admin/orders', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès interdit' });
  }

  db.all(`
    SELECT o.*, u.firstName, u.lastName, u.company,
           oi.productId, oi.quantity, oi.price as itemPrice, p.name as productName
    FROM orders o
    JOIN users u ON o.userId = u.id
    LEFT JOIN order_items oi ON o.id = oi.orderId
    LEFT JOIN products p ON oi.productId = p.id
    ORDER BY o.createdAt DESC
  `, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }

    // Grouper les items par commande
    const ordersMap = {};
    rows.forEach(row => {
      if (!ordersMap[row.id]) {
        ordersMap[row.id] = {
          id: row.id,
          status: row.status,
          total: row.total,
          createdAt: row.createdAt,
          customer: {
            firstName: row.firstName,
            lastName: row.lastName,
            company: row.company
          },
          items: []
        };
      }
      
      if (row.productId) {
        ordersMap[row.id].items.push({
          productId: row.productId,
          productName: row.productName,
          quantity: row.quantity,
          price: row.itemPrice
        });
      }
    });

    res.json(Object.values(ordersMap));
  });
});

// Route pour upload d'images
app.post('/api/upload-image', authenticateToken, upload.single('image'), (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Aucun fichier uploadé' });
    }

    // Construire l'URL de l'image
    const imageUrl = `http://localhost:3001/uploads/images/${req.file.filename}`;
    
    res.json({ 
      success: true, 
      imageUrl: imageUrl,
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size
    });
  } catch (error) {
    console.error('Erreur lors de l\'upload:', error);
    res.status(500).json({ error: 'Erreur lors de l\'upload de l\'image' });
  }
});

// Route de test
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'API LARGUER LES AMAR fonctionnelle' });
});

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur backend démarré sur http://localhost:${PORT}`);
  console.log(`📊 Base de données SQLite initialisée`);
});

// Fermer la base de données à l'arrêt du serveur
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('Base de données fermée.');
    process.exit(0);
  });
});
