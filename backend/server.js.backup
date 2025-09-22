require('dotenv').config();

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Importer les routes de statistiques
const visitStatsRoutes = require('./visit-stats-routes');
const reportsRoutes = require('./reports-routes');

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

// Configuration multer pour les certificats PDF
const pdfStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, 'uploads', 'certificates');
    // Créer le dossier s'il n'existe pas
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Générer un nom de fichier unique pour le certificat
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'certificate-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Filtrer pour accepter seulement les PDF
const pdfFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Seuls les fichiers PDF sont autorisés!'), false);
  }
};

const uploadPDF = multer({ 
  storage: pdfStorage,
  fileFilter: pdfFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // Limite à 10MB pour les PDF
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
  db.run(`ALTER TABLE products ADD COLUMN hasVariants INTEGER DEFAULT 0`, () => {}); // Indicateur si le produit a des variantes
  db.run(`ALTER TABLE products ADD COLUMN variants TEXT`, () => {}); // Stockage JSON des variantes (optionnel, pour compatibilité)  // Table des commandes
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

  // Table des factures
  db.run(`
    CREATE TABLE IF NOT EXISTS invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoiceNumber TEXT UNIQUE NOT NULL,
      orderId INTEGER NOT NULL,
      userId INTEGER NOT NULL,
      customerName TEXT NOT NULL,
      customerEmail TEXT NOT NULL,
      customerCompany TEXT NOT NULL,
      customerAddress TEXT NOT NULL,
      subtotal REAL NOT NULL,
      taxRate REAL NOT NULL DEFAULT 0.14975,
      taxAmount REAL NOT NULL,
      total REAL NOT NULL,
      status TEXT DEFAULT 'draft',
      issueDate DATETIME DEFAULT CURRENT_TIMESTAMP,
      dueDate DATETIME NOT NULL,
      paymentDate DATETIME,
      notes TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (orderId) REFERENCES orders (id),
      FOREIGN KEY (userId) REFERENCES users (id)
    )
  `);

  // Table des items de facture
  db.run(`
    CREATE TABLE IF NOT EXISTS invoice_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoiceId INTEGER NOT NULL,
      productId INTEGER NOT NULL,
      name TEXT NOT NULL,
      sku TEXT,
      quantity INTEGER NOT NULL,
      unitPrice REAL NOT NULL,
      total REAL NOT NULL,
      FOREIGN KEY (invoiceId) REFERENCES invoices (id),
      FOREIGN KEY (productId) REFERENCES products (id)
    )
  `);

  // Table des préférences utilisateur
  db.run(`
    CREATE TABLE IF NOT EXISTS user_preferences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      notifications TEXT DEFAULT '{}',
      delivery TEXT DEFAULT '{}',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users (id)
    )
  `);

  // Table des certificats et licences
  db.run(`
    CREATE TABLE IF NOT EXISTS certificates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL, -- 'certificate' ou 'license'
      description TEXT,
      issueDate DATE,
      expiryDate DATE,
      issuer TEXT,
      certificateNumber TEXT,
      status TEXT DEFAULT 'active', -- 'active', 'expired', 'suspended'
      documentPath TEXT, -- chemin vers le fichier PDF
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users (id)
    )
  `);

  // Table des paramètres d'email
  db.run(`
    CREATE TABLE IF NOT EXISTS email_settings (
      id INTEGER PRIMARY KEY,
      smtp_host TEXT,
      smtp_port INTEGER DEFAULT 587,
      smtp_secure BOOLEAN DEFAULT 0,
      smtp_user TEXT,
      smtp_password TEXT,
      from_email TEXT,
      from_name TEXT DEFAULT 'Larguer les Amar',
      provider TEXT DEFAULT 'custom',
      connection_mode TEXT DEFAULT 'standard',
      auto_send_order_confirmation BOOLEAN DEFAULT 1,
      auto_send_status_updates BOOLEAN DEFAULT 1,
      auto_send_invoices BOOLEAN DEFAULT 1,
      auto_send_welcome BOOLEAN DEFAULT 1,
      low_stock_alert_email TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Table des logs d'emails
  db.run(`
    CREATE TABLE IF NOT EXISTS email_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipient_email TEXT NOT NULL,
      recipient_name TEXT,
      subject TEXT NOT NULL,
      email_type TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      error_message TEXT,
      sent_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      order_id INTEGER,
      user_id INTEGER,
      template_id INTEGER,
      FOREIGN KEY (order_id) REFERENCES orders (id),
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `);

  // Table des templates d'emails
  db.run(`
    CREATE TABLE IF NOT EXISTS email_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      subject TEXT NOT NULL,
      content TEXT NOT NULL,
      active BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Table des variantes de produits
  db.run(`
    CREATE TABLE IF NOT EXISTS product_variants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      productId INTEGER NOT NULL,
      name TEXT NOT NULL,
      sku TEXT,
      price REAL,
      stock INTEGER NOT NULL DEFAULT 0,
      attributes TEXT NOT NULL, -- JSON string des attributs (couleur, taille, etc.)
      imageUrl TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (productId) REFERENCES products (id) ON DELETE CASCADE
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
// GET /api/products is public for catalog loading
app.get('/api/products', (req, res) => {
  const { category } = req.query;

  // Construire la requête SQL avec filtrage optionnel par catégorie
  let sql = 'SELECT * FROM products';
  let params = [];

  if (category) {
    sql += ' WHERE category = ?';
    params.push(category);
  }

  sql += ' ORDER BY category, name';

  db.all(sql, params, (err, products) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur lors de la récupération des produits' });
    }

    // Parser les champs JSON et gérer les variantes
    const parsed = products.map(p => {
      const clone = { ...p };
      clone.images = p.images ? (() => { try { return JSON.parse(p.images); } catch { return []; } })() : [];
      clone.image = clone.images.length > 0 ? clone.images[0] : null; // Première image pour compatibilité
      clone.tags = p.tags ? (() => { try { return JSON.parse(p.tags); } catch { return []; } })() : [];
      clone.priceTiers = p.priceTiers ? (() => { try { return JSON.parse(p.priceTiers); } catch { return []; } })() : [];
      clone.featured = !!p.featured;
      clone.hasVariants = !!p.hasVariants;
      clone.variants = []; // Sera rempli si le produit a des variantes

      return clone;
    });

    // Pour les produits qui ont des variantes, récupérer leurs variantes
    const productsWithVariants = parsed.filter(p => p.hasVariants);
    if (productsWithVariants.length > 0) {
      let processed = 0;
      const total = productsWithVariants.length;

      productsWithVariants.forEach(product => {
        db.all('SELECT * FROM product_variants WHERE productId = ?', [product.id], (variantErr, variants) => {
          if (!variantErr && variants) {
            // Parser les attributs JSON des variantes
            product.variants = variants.map(variant => ({
              ...variant,
              attributes: variant.attributes ? JSON.parse(variant.attributes) : {}
            }));
          }

          processed++;
          if (processed === total) {
            // Toutes les variantes récupérées, retourner la réponse
            res.json(parsed);
          }
        });
      });
    } else {
      // Aucun produit avec variantes, retourner directement
      res.json(parsed);
    }
  });
});

app.get('/api/products/:id', authenticateToken, (req, res) => {
  returnProductWithVariants(res, req.params.id);
});

// Fonction utilitaire pour retourner un produit avec ses variantes
function returnProductWithVariants(res, productId) {
  // Récupérer le produit
  db.get('SELECT * FROM products WHERE id = ?', [productId], (err, product) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    
    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }
    
    // Parser les champs JSON
    if (product.images) {
      try { product.images = JSON.parse(product.images); } catch { product.images = []; }
    } else { product.images = []; }
    if (product.tags) { 
      try { product.tags = JSON.parse(product.tags); } catch { product.tags = []; } 
    } else { product.tags = []; }
    if (product.priceTiers) {
      try { product.priceTiers = JSON.parse(product.priceTiers); } catch { product.priceTiers = []; }
    } else { product.priceTiers = []; }
    
    product.featured = !!product.featured;
    product.hasVariants = !!product.hasVariants;
    
    // Récupérer les variantes si le produit en a
    if (product.hasVariants) {
      db.all('SELECT * FROM product_variants WHERE productId = ?', [productId], (variantErr, variants) => {
        if (variantErr) {
          console.error('Erreur lors de la récupération des variantes:', variantErr);
          product.variants = [];
        } else {
          // Parser les attributs JSON des variantes
          product.variants = variants.map(variant => ({
            ...variant,
            attributes: variant.attributes ? JSON.parse(variant.attributes) : {}
          }));
        }
        res.status(201).json(product);
      });
    } else {
      product.variants = [];
      res.status(201).json(product);
    }
  });
}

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
    slug,
    hasVariants,
    variants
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
    INSERT INTO products (name, description, price, wholesalePrice, category, customCategoryId, subcategory, fishSize, imageUrl, images, lowStockThreshold, status, sku, supplier, supplierPrice, margin, featured, tags, slug, stock, minOrder, hasVariants)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
  bodyLowStockThreshold || 1,
  hasVariants ? 1 : 0
  ], function(err) {
    if (err) {
      console.error('Erreur lors de la création du produit:', err);
      return res.status(500).json({ error: 'Erreur lors de la création du produit' });
    }
    
    const newProductId = this.lastID;
    
    // Si le produit a des variantes, les créer
    if (hasVariants && Array.isArray(variants) && variants.length > 0) {
      let variantsCreated = 0;
      const totalVariants = variants.length;
      
      variants.forEach((variant, index) => {
        db.run(`
          INSERT INTO product_variants (productId, name, sku, price, stock, attributes, imageUrl)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [
          newProductId,
          variant.name,
          variant.sku || null,
          variant.price || null,
          variant.stock || 0,
          JSON.stringify(variant.attributes || {}),
          variant.imageUrl || null
        ], function(variantErr) {
          if (variantErr) {
            console.error('Erreur lors de la création de la variante:', variantErr);
          }
          
          variantsCreated++;
          if (variantsCreated === totalVariants) {
            // Toutes les variantes créées, retourner le produit
            returnProductWithVariants(res, newProductId);
          }
        });
      });
    } else {
      // Pas de variantes, retourner le produit directement
      returnProductWithVariants(res, newProductId);
    }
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
  if (updates.hasVariants !== undefined) { 
    fields.push('hasVariants = ?'); 
    values.push(updates.hasVariants ? 1 : 0); 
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
    
    // Gérer les variantes si nécessaire
    if (updates.hasVariants && Array.isArray(updates.variants)) {
      // Supprimer les anciennes variantes
      db.run('DELETE FROM product_variants WHERE productId = ?', [productId], function(deleteErr) {
        if (deleteErr) {
          console.error('Erreur lors de la suppression des anciennes variantes:', deleteErr);
        }
        
        // Créer les nouvelles variantes
        if (updates.variants.length > 0) {
          let variantsCreated = 0;
          const totalVariants = updates.variants.length;
          
          updates.variants.forEach((variant) => {
            db.run(`
              INSERT INTO product_variants (productId, name, sku, price, stock, attributes, imageUrl)
              VALUES (?, ?, ?, ?, ?, ?, ?)
            `, [
              productId,
              variant.name,
              variant.sku || null,
              variant.price || null,
              variant.stock || 0,
              JSON.stringify(variant.attributes || {}),
              variant.imageUrl || null
            ], function(variantErr) {
              if (variantErr) {
                console.error('Erreur lors de la création de la variante:', variantErr);
              }
              
              variantsCreated++;
              if (variantsCreated === totalVariants) {
                // Toutes les variantes mises à jour, retourner le produit
                returnProductWithVariants(res, productId);
              }
            });
          });
        } else {
          // Pas de nouvelles variantes
          returnProductWithVariants(res, productId);
        }
      });
    } else {
      // Pas de changement de variantes, retourner le produit directement
      returnProductWithVariants(res, productId);
    }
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
    const { items, total, paymentMethod = 'credit_card' } = req.body;
    const userId = req.user.userId;

    // Vérifier que l'utilisateur est validé ou admin
    db.get('SELECT isValidated, role FROM users WHERE id = ?', [userId], (err, user) => {
      if (err || !user || (!user.isValidated && user.role !== 'admin')) {
        return res.status(403).json({ error: 'Compte non validé pour passer commande' });
      }

      // Créer la commande
      db.run('INSERT INTO orders (userId, total, paymentMethod) VALUES (?, ?, ?)', [userId, total, paymentMethod], function(err) {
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

        // Générer automatiquement la facture pour la commande
        generateInvoiceForOrder(orderId, (invoiceErr, invoiceResult) => {
          if (invoiceErr) {
            console.error('Erreur lors de la génération de la facture:', invoiceErr);
            // Ne pas faire échouer la commande si la facture échoue
          } else {
            console.log(`✅ Facture ${invoiceResult.invoiceNumber} générée pour la commande ${orderId}`);
          }
        });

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
          paymentMethod: row.paymentMethod,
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

// Fonctions utilitaires pour les factures
function generateInvoiceNumber() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const timestamp = Date.now().toString().slice(-6);
  return `INV-${year}${month}-${timestamp}`;
}

function calculateDueDate(issueDate, daysToAdd = 30) {
  const due = new Date(issueDate);
  due.setDate(due.getDate() + daysToAdd);
  return due.toISOString();
}

// Générer automatiquement une facture lors de la confirmation d'une commande
function generateInvoiceForOrder(orderId, callback) {
  // Récupérer les détails de la commande
  db.get(`
    SELECT o.*, u.firstName, u.lastName, u.email, u.company, u.address, u.city, u.province, u.postalCode
    FROM orders o
    JOIN users u ON o.userId = u.id
    WHERE o.id = ?
  `, [orderId], (err, order) => {
    if (err || !order) {
      return callback(err || new Error('Commande non trouvée'));
    }

    // Récupérer les items de la commande
    db.all(`
      SELECT oi.*, p.name, p.sku
      FROM order_items oi
      JOIN products p ON oi.productId = p.id
      WHERE oi.orderId = ?
    `, [orderId], (err, orderItems) => {
      if (err) {
        return callback(err);
      }

      // Calculer les montants
      const subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const taxRate = 0.14975; // TVQ Québec
      const taxAmount = subtotal * taxRate;
      const total = subtotal + taxAmount;

      const invoiceNumber = generateInvoiceNumber();
      const issueDate = new Date().toISOString();
      const dueDate = calculateDueDate(issueDate);

      // Créer la facture
      db.run(`
        INSERT INTO invoices (
          invoiceNumber, orderId, userId, customerName, customerEmail, customerCompany,
          customerAddress, subtotal, taxRate, taxAmount, total, status, issueDate, dueDate
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        invoiceNumber, orderId, order.userId,
        `${order.firstName} ${order.lastName}`,
        order.email,
        order.company,
        JSON.stringify({
          address: order.address || '',
          city: order.city || '',
          province: order.province || '',
          postalCode: order.postalCode || ''
        }),
        subtotal, taxRate, taxAmount, total, 'sent', issueDate, dueDate
      ], function(err) {
        if (err) {
          return callback(err);
        }

        const invoiceId = this.lastID;

        // Ajouter les items de la facture
        const itemInserts = orderItems.map(item => {
          return new Promise((resolve, reject) => {
            db.run(`
              INSERT INTO invoice_items (invoiceId, productId, name, sku, quantity, unitPrice, total)
              VALUES (?, ?, ?, ?, ?, ?, ?)
            `, [
              invoiceId, item.productId, item.name, item.sku || '',
              item.quantity, item.price, item.price * item.quantity
            ], (err) => {
              if (err) reject(err);
              else resolve();
            });
          });
        });

        Promise.all(itemInserts)
          .then(() => {
            callback(null, { invoiceId, invoiceNumber });
          })
          .catch(callback);
      });
    });
  });
}

// Routes pour les factures
app.get('/api/invoices', authenticateToken, (req, res) => {
  const userId = req.user.role === 'admin' ? null : req.user.id;
  
  let query = `
    SELECT i.*, 
           json_extract(i.customerAddress, '$.address') as address,
           json_extract(i.customerAddress, '$.city') as city,
           json_extract(i.customerAddress, '$.province') as province,
           json_extract(i.customerAddress, '$.postalCode') as postalCode
    FROM invoices i
  `;
  
  let params = [];
  
  if (userId) {
    query += ' WHERE i.userId = ?';
    params.push(userId);
  }
  
  query += ' ORDER BY i.createdAt DESC';

  db.all(query, params, (err, invoices) => {
    if (err) {
      console.error('Erreur lors de la récupération des factures:', err);
      return res.status(500).json({ error: 'Erreur lors de la récupération des factures' });
    }

    // Pour chaque facture, récupérer ses items
    const invoicePromises = invoices.map(invoice => {
      return new Promise((resolve, reject) => {
        db.all(`
          SELECT * FROM invoice_items WHERE invoiceId = ?
        `, [invoice.id], (err, items) => {
          if (err) {
            reject(err);
          } else {
            resolve({
              ...invoice,
              customerAddress: {
                address: invoice.address || '',
                city: invoice.city || '',
                province: invoice.province || '',
                postalCode: invoice.postalCode || ''
              },
              items: items
            });
          }
        });
      });
    });

    Promise.all(invoicePromises)
      .then(invoicesWithItems => {
        res.json(invoicesWithItems);
      })
      .catch(err => {
        console.error('Erreur lors de la récupération des items de facture:', err);
        res.status(500).json({ error: 'Erreur lors de la récupération des détails des factures' });
      });
  });
});

// Route pour récupérer la facture d'une commande spécifique
app.get('/api/orders/:id/invoice', authenticateToken, (req, res) => {
  const orderId = parseInt(req.params.id);
  const userId = req.user.role === 'admin' ? null : req.user.id;
  
  // Construire la requête avec ou sans filtre utilisateur
  let query = `
    SELECT i.*, 
           json_extract(i.customerAddress, '$.address') as address,
           json_extract(i.customerAddress, '$.city') as city,
           json_extract(i.customerAddress, '$.province') as province,
           json_extract(i.customerAddress, '$.postalCode') as postalCode
    FROM invoices i
    WHERE i.orderId = ?
  `;
  
  let params = [orderId];
  
  if (userId) {
    query += ' AND i.userId = ?';
    params.push(userId);
  }
  
  db.get(query, params, (err, invoice) => {
    if (err) {
      console.error('Erreur lors de la récupération de la facture:', err);
      return res.status(500).json({ error: 'Erreur lors de la récupération de la facture' });
    }
    
    if (!invoice) {
      return res.status(404).json({ error: 'Aucune facture trouvée pour cette commande' });
    }
    
    // Récupérer les items de la facture
    db.all('SELECT * FROM invoice_items WHERE invoiceId = ?', [invoice.id], (err, items) => {
      if (err) {
        console.error('Erreur lors de la récupération des items de facture:', err);
        return res.status(500).json({ error: 'Erreur lors de la récupération des détails de la facture' });
      }
      
      // Construire la réponse avec l'adresse client formatée
      const responseInvoice = {
        ...invoice,
        customerAddress: {
          address: invoice.address || '',
          city: invoice.city || '',
          province: invoice.province || '',
          postalCode: invoice.postalCode || ''
        },
        items: items
      };
      
      res.json(responseInvoice);
    });
  });
});

// Route pour générer une facture manuellement
app.post('/api/invoices/generate/:orderId', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const orderId = parseInt(req.params.orderId);
  
  // Vérifier si une facture existe déjà pour cette commande
  db.get('SELECT * FROM invoices WHERE orderId = ?', [orderId], (err, existingInvoice) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur lors de la vérification de la facture existante' });
    }
    
    if (existingInvoice) {
      return res.status(400).json({ error: 'Une facture existe déjà pour cette commande' });
    }

    generateInvoiceForOrder(orderId, (err, result) => {
      if (err) {
        console.error('Erreur lors de la génération de la facture:', err);
        return res.status(500).json({ error: 'Erreur lors de la génération de la facture' });
      }
      
      res.json({
        message: 'Facture générée avec succès',
        invoiceNumber: result.invoiceNumber,
        invoiceId: result.invoiceId
      });
    });
  });
});

// Route pour mettre à jour le statut d'une facture
app.patch('/api/invoices/:id/status', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const invoiceId = parseInt(req.params.id);
  const { status, paymentDate } = req.body;

  let query = 'UPDATE invoices SET status = ?, updatedAt = CURRENT_TIMESTAMP';
  let params = [status];

  if (status === 'paid' && paymentDate) {
    query += ', paymentDate = ?';
    params.push(paymentDate);
  }

  query += ' WHERE id = ?';
  params.push(invoiceId);

  db.run(query, params, function(err) {
    if (err) {
      console.error('Erreur lors de la mise à jour du statut:', err);
      return res.status(500).json({ error: 'Erreur lors de la mise à jour du statut' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Facture non trouvée' });
    }

    res.json({ message: 'Statut de la facture mis à jour avec succès' });
  });
});

// ========================
// ROUTES CERTIFICATS ET LICENCES
// ========================

// Route pour récupérer les certificats et licences d'un utilisateur
app.get('/api/certificates', authenticateToken, (req, res) => {
  // Vérifier que l'utilisateur est administrateur
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès non autorisé. Seuls les administrateurs peuvent accéder aux certificats.' });
  }

  const userId = req.user.userId;
  
  db.all(`
    SELECT * FROM certificates 
    WHERE userId = ? 
    ORDER BY createdAt DESC
  `, [userId], (err, certificates) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur lors de la récupération des certificats' });
    }
    res.json(certificates);
  });
});

// Route pour ajouter un nouveau certificat/licence
app.post('/api/certificates', authenticateToken, (req, res) => {
  // Vérifier que l'utilisateur est administrateur
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès non autorisé. Seuls les administrateurs peuvent ajouter des certificats.' });
  }

  const userId = req.user.userId;
  const { name, type, description, issueDate, expiryDate, issuer, certificateNumber } = req.body;
  
  if (!name || !type) {
    return res.status(400).json({ error: 'Le nom et le type sont requis' });
  }
  
  db.run(`
    INSERT INTO certificates (userId, name, type, description, issueDate, expiryDate, issuer, certificateNumber)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `, [userId, name, type, description, issueDate, expiryDate, issuer, certificateNumber], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Erreur lors de la création du certificat' });
    }
    
    // Récupérer le certificat créé
    db.get('SELECT * FROM certificates WHERE id = ?', [this.lastID], (err, certificate) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur lors de la récupération du certificat créé' });
      }
      res.status(201).json(certificate);
    });
  });
});

// Route pour mettre à jour un certificat/licence
app.put('/api/certificates/:id', authenticateToken, (req, res) => {
  // Vérifier que l'utilisateur est administrateur
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès non autorisé. Seuls les administrateurs peuvent modifier des certificats.' });
  }

  const userId = req.user.userId;
  const certificateId = req.params.id;
  const { name, type, description, issueDate, expiryDate, issuer, certificateNumber, status } = req.body;
  
  db.run(`
    UPDATE certificates 
    SET name = ?, type = ?, description = ?, issueDate = ?, expiryDate = ?, 
        issuer = ?, certificateNumber = ?, status = ?, updatedAt = CURRENT_TIMESTAMP
    WHERE id = ? AND userId = ?
  `, [name, type, description, issueDate, expiryDate, issuer, certificateNumber, status, certificateId, userId], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Erreur lors de la mise à jour du certificat' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Certificat non trouvé' });
    }
    
    // Récupérer le certificat mis à jour
    db.get('SELECT * FROM certificates WHERE id = ?', [certificateId], (err, certificate) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur lors de la récupération du certificat mis à jour' });
      }
      res.json(certificate);
    });
  });
});

// Route pour supprimer un certificat/licence
app.delete('/api/certificates/:id', authenticateToken, (req, res) => {
  // Vérifier que l'utilisateur est administrateur
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès non autorisé. Seuls les administrateurs peuvent supprimer des certificats.' });
  }

  const userId = req.user.userId;
  const certificateId = req.params.id;
  
  // D'abord récupérer les informations du certificat pour supprimer le fichier si nécessaire
  db.get('SELECT documentPath FROM certificates WHERE id = ? AND userId = ?', [certificateId, userId], (err, certificate) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur lors de la récupération du certificat' });
    }
    
    if (!certificate) {
      return res.status(404).json({ error: 'Certificat non trouvé' });
    }
    
    // Supprimer le certificat de la base de données
    db.run('DELETE FROM certificates WHERE id = ? AND userId = ?', [certificateId, userId], function(err) {
      if (err) {
        return res.status(500).json({ error: 'Erreur lors de la suppression du certificat' });
      }
      
      // Optionnel : supprimer le fichier physique
      if (certificate.documentPath) {
        const fs = require('fs');
        const path = require('path');
        const filePath = path.join(__dirname, certificate.documentPath);
        
        fs.unlink(filePath, (err) => {
          if (err) {
            console.warn('Erreur lors de la suppression du fichier:', err);
          }
        });
      }
      
      res.json({ message: 'Certificat supprimé avec succès' });
    });
  });
});

// Route pour upload de PDF de certificat
app.post('/api/certificates/:id/upload', authenticateToken, uploadPDF.single('certificate'), (req, res) => {
  try {
    // Vérifier que l'utilisateur est administrateur
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Accès non autorisé. Seuls les administrateurs peuvent uploader des certificats.' });
    }

    const userId = req.user.userId;
    const certificateId = req.params.id;
    
    if (!req.file) {
      return res.status(400).json({ error: 'Aucun fichier PDF uploadé' });
    }

    // Mettre à jour le chemin du document dans la base de données
    const documentPath = `/uploads/certificates/${req.file.filename}`;
    
    db.run(
      'UPDATE certificates SET documentPath = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ? AND userId = ?',
      [documentPath, certificateId, userId],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Erreur lors de la mise à jour du certificat' });
        }
        
        if (this.changes === 0) {
          return res.status(404).json({ error: 'Certificat non trouvé' });
        }
        
        res.json({ 
          message: 'Fichier PDF uploadé avec succès',
          documentPath: documentPath,
          filename: req.file.filename
        });
      }
    );
  } catch (error) {
    console.error('Erreur lors de l\'upload du certificat:', error);
    res.status(500).json({ error: 'Erreur serveur lors de l\'upload' });
  }
});

// Route pour télécharger un certificat PDF
app.get('/api/certificates/:id/download', authenticateToken, (req, res) => {
  // Vérifier que l'utilisateur est administrateur
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès non autorisé. Seuls les administrateurs peuvent télécharger des certificats.' });
  }

  const userId = req.user.userId;
  const certificateId = req.params.id;
  
  db.get(
    'SELECT name, documentPath FROM certificates WHERE id = ? AND userId = ?',
    [certificateId, userId],
    (err, certificate) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur lors de la récupération du certificat' });
      }
      
      if (!certificate) {
        return res.status(404).json({ error: 'Certificat non trouvé' });
      }
      
      if (!certificate.documentPath) {
        return res.status(404).json({ error: 'Aucun document associé à ce certificat' });
      }
      
      const filePath = path.join(__dirname, certificate.documentPath);
      
      // Vérifier que le fichier existe
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: 'Fichier non trouvé sur le serveur' });
      }
      
      // Définir les en-têtes pour le téléchargement
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${certificate.name}.pdf"`);
      
      // Envoyer le fichier
      res.sendFile(filePath);
    }
  );
});

// Route de test
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'API LARGUER LES AMAR fonctionnelle' });
});

// Route de test pour les certificats (sans auth)
app.get('/api/certificates-test', (req, res) => {
  res.json({ status: 'OK', message: 'Route certificats accessible' });
});

// Routes pour les statistiques de visite
// Make visit-stats public so frontend tracking can POST /api/visit-stats/track without authentication.
// This is intentional for local/dev use. Re-enable `authenticateToken` in production if needed.
app.use('/api/visit-stats', visitStatsRoutes);

// Routes pour les rapports et analyses
app.use('/api/reports', authenticateToken, reportsRoutes);

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur backend démarré sur http://localhost:${PORT}`);
  console.log(`📊 Base de données SQLite initialisée`);
  console.log(`📈 API Statistiques de visite disponible sur /api/visit-stats`);
  console.log(`📋 API Rapports et analyses disponible sur /api/reports`);
});

// ========================
// ROUTES STRIPE
// ========================

// Route pour traiter un paiement complet (plus sécurisé)
app.post('/api/process-payment', authenticateToken, async (req, res) => {
  try {
    const { amount, currency = 'cad', payment_method_data, items } = req.body;
    const userId = req.user.userId;

    // Vérifier que l'utilisateur est validé
    db.get('SELECT isValidated, role, email FROM users WHERE id = ?', [userId], async (err, user) => {
      if (err || !user || (!user.isValidated && user.role !== 'admin')) {
        return res.status(403).json({ error: 'Compte non validé pour passer commande' });
      }

      try {
        console.log('🔄 Traitement paiement Stripe pour:', user.email);
        
        // Créer et confirmer le paiement en une seule fois côté backend
        const paymentIntent = await stripe.paymentIntents.create({
          amount: Math.round(amount),
          currency: currency,
          payment_method_data: {
            type: 'card',
            card: {
              number: payment_method_data.card.number,
              exp_month: payment_method_data.card.exp_month,
              exp_year: payment_method_data.card.exp_year,
              cvc: payment_method_data.card.cvc,
            },
            billing_details: payment_method_data.billing_details
          },
          confirm: true,
          metadata: {
            userId: userId,
            userEmail: user.email
          }
        });

        console.log('✅ Paiement Stripe traité:', paymentIntent.id);

        if (paymentIntent.status === 'succeeded') {
          // Créer la commande en base de données
          db.run('INSERT INTO orders (userId, total, paymentIntentId, paymentStatus, paymentMethod) VALUES (?, ?, ?, ?, ?)', 
            [userId, amount / 100, paymentIntent.id, 'paid', 'credit_card'], function(err) {
            
            if (err) {
              console.error('Erreur création commande:', err);
              return res.status(500).json({ error: 'Erreur lors de la création de la commande' });
            }

            const orderId = this.lastID;
            console.log('✅ Commande créée:', orderId);

            // Ajouter les items de la commande
            const stmt = db.prepare('INSERT INTO order_items (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)');
            
            items.forEach(item => {
              stmt.run([orderId, item.productId, item.quantity, item.price]);
            });
            
            stmt.finalize();

            // Générer automatiquement la facture pour la commande
            generateInvoiceForOrder(orderId, (invoiceErr, invoiceResult) => {
              if (invoiceErr) {
                console.error('Erreur lors de la génération de la facture:', invoiceErr);
              } else {
                console.log(`✅ Facture ${invoiceResult.invoiceNumber} générée pour la commande ${orderId}`);
              }
            });

            res.json({ 
              message: 'Paiement traité avec succès',
              orderId: orderId,
              paymentIntentId: paymentIntent.id,
              status: 'succeeded',
              amount: amount / 100
            });
          });

        } else {
          throw new Error(`Paiement non confirmé: ${paymentIntent.status}`);
        }

      } catch (stripeError) {
        console.error('Erreur Stripe:', stripeError);
        let errorMessage = 'Erreur lors du traitement du paiement';
        
        if (stripeError.type === 'StripeCardError') {
          // Erreur de carte (carte refusée, fonds insuffisants, etc.)
          errorMessage = stripeError.message;
        }
        
        res.status(400).json({ error: errorMessage });
      }
    });

  } catch (error) {
    console.error('Erreur serveur:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Route pour créer un Payment Intent
app.post('/api/create-payment-intent', authenticateToken, async (req, res) => {
  try {
    const { amount, currency = 'cad' } = req.body;
    const userId = req.user.userId;

    // Vérifier que l'utilisateur est validé
    db.get('SELECT isValidated, role, email FROM users WHERE id = ?', [userId], async (err, user) => {
      if (err || !user || (!user.isValidated && user.role !== 'admin')) {
        return res.status(403).json({ error: 'Compte non validé pour passer commande' });
      }

      try {
        // Créer un Payment Intent avec Stripe
        const paymentIntent = await stripe.paymentIntents.create({
          amount: Math.round(amount), // Montant en centimes
          currency: currency,
          automatic_payment_methods: {
            enabled: true,
          },
          metadata: {
            userId: userId,
            userEmail: user.email
          }
        });

        res.json({
          clientSecret: paymentIntent.client_secret,
          paymentIntentId: paymentIntent.id
        });

      } catch (stripeError) {
        console.error('Erreur Stripe:', stripeError);
        res.status(500).json({ error: 'Erreur lors de la création du paiement' });
      }
    });

  } catch (error) {
    console.error('Erreur serveur:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Route pour confirmer le paiement et créer la commande
app.post('/api/confirm-payment', authenticateToken, async (req, res) => {
  try {
    const { paymentIntentId, items, total } = req.body;
    const userId = req.user.userId;

    // Vérifier le paiement avec Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    
    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ error: 'Paiement non confirmé' });
    }

    // Créer la commande en base de données
    db.run('INSERT INTO orders (userId, total, paymentIntentId, paymentStatus, paymentMethod) VALUES (?, ?, ?, ?, ?)', 
      [userId, total, paymentIntentId, 'paid', 'credit_card'], function(err) {
      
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

      // Générer automatiquement la facture pour la commande
      generateInvoiceForOrder(orderId, (invoiceErr, invoiceResult) => {
        if (invoiceErr) {
          console.error('Erreur lors de la génération de la facture:', invoiceErr);
        } else {
          console.log(`✅ Facture ${invoiceResult.invoiceNumber} générée pour la commande ${orderId}`);
        }
      });

      res.json({ 
        message: 'Commande créée avec succès',
        orderId: orderId,
        paymentStatus: 'paid'
      });
    });

  } catch (error) {
    console.error('Erreur confirmation paiement:', error);
    res.status(500).json({ error: 'Erreur lors de la confirmation du paiement' });
  }
});

// Webhook Stripe pour les événements de paiement
app.post('/api/stripe-webhook', express.raw({type: 'application/json'}), (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.log(`Webhook signature verification failed.`, err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Traiter l'événement
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      console.log('✅ Paiement réussi:', paymentIntent.id);
      
      // Mettre à jour le statut en base de données
      db.run('UPDATE orders SET paymentStatus = ? WHERE paymentIntentId = ?', 
        ['paid', paymentIntent.id]);
      break;

    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      console.log('❌ Paiement échoué:', failedPayment.id);
      
      // Mettre à jour le statut en base de données
      db.run('UPDATE orders SET paymentStatus = ? WHERE paymentIntentId = ?', 
        ['failed', failedPayment.id]);
      break;

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({received: true});
});

// Route pour récupérer les préférences d'un client (admin seulement)
app.get('/api/admin/users/:id/preferences', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const userId = req.params.id;
  
  // Vérifier que l'utilisateur existe
  db.get('SELECT id, email, firstName, lastName FROM users WHERE id = ?', [userId], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    // Récupérer les préférences de l'utilisateur
    db.get('SELECT * FROM user_preferences WHERE userId = ?', [userId], (err, preferences) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur serveur' });
      }

      let userPreferences;
      
      if (preferences) {
        // Parser les préférences JSON stockées
        try {
          userPreferences = {
            notifications: JSON.parse(preferences.notifications || '{}'),
            delivery: JSON.parse(preferences.delivery || '{}')
          };
        } catch (parseError) {
          console.error('Erreur parsing préférences:', parseError);
          userPreferences = getDefaultPreferences();
        }
      } else {
        // Utiliser les préférences par défaut si aucune n'est trouvée
        userPreferences = getDefaultPreferences();
      }

      res.json(userPreferences);
    });
  });
});

// Route pour mettre à jour les préférences d'un client (admin seulement)
app.put('/api/admin/users/:id/preferences', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const userId = req.params.id;
  const { notifications, delivery } = req.body;
  
  // Vérifier que l'utilisateur existe
  db.get('SELECT id FROM users WHERE id = ?', [userId], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }
    
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    const notificationsJson = JSON.stringify(notifications || {});
    const deliveryJson = JSON.stringify(delivery || {});
    
    // Vérifier si des préférences existent déjà
    db.get('SELECT id FROM user_preferences WHERE userId = ?', [userId], (err, existing) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur serveur' });
      }

      if (existing) {
        // Mettre à jour les préférences existantes
        db.run(`
          UPDATE user_preferences 
          SET notifications = ?, delivery = ?, updatedAt = CURRENT_TIMESTAMP 
          WHERE userId = ?
        `, [notificationsJson, deliveryJson, userId], function(err) {
          if (err) {
            return res.status(500).json({ error: 'Erreur lors de la mise à jour des préférences' });
          }
          res.json({ message: 'Préférences mises à jour avec succès' });
        });
      } else {
        // Créer de nouvelles préférences
        db.run(`
          INSERT INTO user_preferences (userId, notifications, delivery) 
          VALUES (?, ?, ?)
        `, [userId, notificationsJson, deliveryJson], function(err) {
          if (err) {
            return res.status(500).json({ error: 'Erreur lors de la création des préférences' });
          }
          res.json({ message: 'Préférences créées avec succès' });
        });
      }
    });
  });
});

// ========================
// ROUTES EMAIL
// ========================

// Route pour obtenir les paramètres email
app.get('/api/email/settings', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  db.get('SELECT * FROM email_settings WHERE id = 1', (err, settings) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur lors de la récupération des paramètres' });
    }
    
    if (!settings) {
      // Retourner des paramètres par défaut
      return res.json({
        smtp_host: '',
        smtp_port: 587,
        smtp_secure: false,
        smtp_user: '',
        from_email: '',
        from_name: 'Larguer les Amar',
        provider: 'custom',
        connection_mode: 'standard',
        auto_send_order_confirmation: true,
        auto_send_status_updates: true,
        auto_send_invoices: true,
        auto_send_welcome: true,
        low_stock_alert_email: ''
      });
    }
    
    // Ne pas retourner le mot de passe
    const { smtp_password, ...settingsWithoutPassword } = settings;
    res.json(settingsWithoutPassword);
  });
});

// Route pour sauvegarder les paramètres email
app.post('/api/email/settings', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const {
    smtp_host, smtp_port, smtp_secure, smtp_user, smtp_password,
    from_email, from_name, provider, connection_mode,
    auto_send_order_confirmation, auto_send_status_updates,
    auto_send_invoices, auto_send_welcome, low_stock_alert_email
  } = req.body;

  db.get('SELECT id FROM email_settings WHERE id = 1', (err, existing) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }

    const query = existing ? 
      `UPDATE email_settings SET 
        smtp_host = ?, smtp_port = ?, smtp_secure = ?, smtp_user = ?, 
        smtp_password = ?, from_email = ?, from_name = ?, provider = ?, 
        connection_mode = ?, auto_send_order_confirmation = ?, 
        auto_send_status_updates = ?, auto_send_invoices = ?, 
        auto_send_welcome = ?, low_stock_alert_email = ?,
        updated_at = CURRENT_TIMESTAMP
        WHERE id = 1` :
      `INSERT INTO email_settings (
        smtp_host, smtp_port, smtp_secure, smtp_user, smtp_password,
        from_email, from_name, provider, connection_mode,
        auto_send_order_confirmation, auto_send_status_updates,
        auto_send_invoices, auto_send_welcome, low_stock_alert_email
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    const params = [
      smtp_host, smtp_port, smtp_secure ? 1 : 0, smtp_user, smtp_password,
      from_email, from_name, provider, connection_mode,
      auto_send_order_confirmation ? 1 : 0, auto_send_status_updates ? 1 : 0,
      auto_send_invoices ? 1 : 0, auto_send_welcome ? 1 : 0, low_stock_alert_email
    ];

    db.run(query, params, function(err) {
      if (err) {
        console.error('Erreur sauvegarde paramètres email:', err);
        return res.status(500).json({ error: 'Erreur lors de la sauvegarde' });
      }
      res.json({ message: 'Paramètres email sauvegardés avec succès' });
    });
  });
});

// Route pour tester l'envoi d'email
app.post('/api/email/test', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const { to, subject, message } = req.body;

  if (!to || !subject || !message) {
    return res.status(400).json({ error: 'Paramètres manquants' });
  }

  try {
    // Récupérer les paramètres email
    db.get('SELECT * FROM email_settings WHERE id = 1', async (err, settings) => {
      if (err || !settings) {
        return res.status(500).json({ error: 'Configuration email non trouvée' });
      }

      const nodemailer = require('nodemailer');
      
      const transporter = nodemailer.createTransport({
        host: settings.smtp_host,
        port: settings.smtp_port,
        secure: settings.smtp_secure === 1,
        auth: {
          user: settings.smtp_user,
          pass: settings.smtp_password
        }
      });

      const mailOptions = {
        from: `"${settings.from_name}" <${settings.from_email}>`,
        to,
        subject,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>${subject}</h2>
            <p>${message}</p>
            <hr>
            <p style="color: #666; font-size: 12px;">Test envoyé depuis l'administration Larguer les Amar</p>
          </div>
        `
      };

      try {
        const result = await transporter.sendMail(mailOptions);
        
        // Log de l'email
        db.run(`
          INSERT INTO email_logs (recipient_email, subject, email_type, status, sent_at)
          VALUES (?, ?, 'test', 'sent', CURRENT_TIMESTAMP)
        `, [to, subject]);

        res.json({ 
          success: true, 
          message: 'Email de test envoyé avec succès',
          messageId: result.messageId
        });
      } catch (error) {
        console.error('Erreur envoi email:', error);
        
        // Log de l'erreur
        db.run(`
          INSERT INTO email_logs (recipient_email, subject, email_type, status, error_message)
          VALUES (?, ?, 'test', 'failed', ?)
        `, [to, subject, error.message]);

        res.status(500).json({ error: 'Erreur lors de l\'envoi: ' + error.message });
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Route pour obtenir les logs d'emails
app.get('/api/email/logs', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const limit = parseInt(req.query.limit) || 50;
  const offset = parseInt(req.query.offset) || 0;

  db.all(`
    SELECT el.*, u.firstName, u.lastName 
    FROM email_logs el
    LEFT JOIN users u ON el.user_id = u.id
    ORDER BY el.created_at DESC
    LIMIT ? OFFSET ?
  `, [limit, offset], (err, logs) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur lors de la récupération des logs' });
    }
    res.json({ logs, total: logs.length });
  });
});

// Route pour obtenir les statistiques d'emails
app.get('/api/email/stats', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  // Statistiques générales
  db.get(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'sent' THEN 1 ELSE 0 END) as sent,
      SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending
    FROM email_logs
  `, (err, stats) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur lors de la récupération des statistiques' });
    }

    // Statistiques par type
    db.all(`
      SELECT email_type, COUNT(*) as count
      FROM email_logs 
      GROUP BY email_type
    `, (err, byType) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur lors de la récupération des statistiques par type' });
      }

      // Statistiques des 30 derniers jours
      db.all(`
        SELECT DATE(created_at) as date, COUNT(*) as count
        FROM email_logs 
        WHERE created_at >= datetime('now', '-30 days')
        GROUP BY DATE(created_at)
        ORDER BY date
      `, (err, last30Days) => {
        if (err) {
          return res.status(500).json({ error: 'Erreur lors de la récupération des statistiques des 30 derniers jours' });
        }

        res.json({
          ...stats,
          byType,
          last30Days
        });
      });
    });
  });
});

// Route pour renvoyer un email échoué
app.post('/api/email/resend/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const logId = parseInt(req.params.id);

  db.get('SELECT * FROM email_logs WHERE id = ? AND status = "failed"', [logId], (err, log) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur serveur' });
    }

    if (!log) {
      return res.status(404).json({ error: 'Email non trouvé ou déjà envoyé' });
    }

    // Marquer comme en cours de renvoi
    db.run('UPDATE email_logs SET status = "pending" WHERE id = ?', [logId], (err) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur lors de la mise à jour' });
      }
      
      // TODO: Implémenter la logique de renvoi réel
      // Pour l'instant, on simule un succès
      setTimeout(() => {
        db.run('UPDATE email_logs SET status = "sent", sent_at = CURRENT_TIMESTAMP WHERE id = ?', [logId]);
      }, 1000);
      
      res.json({ message: 'Email en cours de renvoi' });
    });
  });
});

// ===== EMAIL TEMPLATES ENDPOINTS =====

// GET /api/admin/email-templates - Récupérer tous les templates
app.get('/api/admin/email-templates', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  // Créer la table si elle n'existe pas
  db.run(`
    CREATE TABLE IF NOT EXISTS email_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      subject TEXT NOT NULL,
      content TEXT NOT NULL,
      active BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur création table templates' });
    }

    // Récupérer tous les templates
    db.all('SELECT * FROM email_templates ORDER BY id', (err, templates) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur récupération templates' });
      }
      res.json(templates || []);
    });
  });
});

// POST /api/admin/email-templates - Créer un nouveau template
app.post('/api/admin/email-templates', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const { name, type, subject, content, active = true } = req.body;

  if (!name || !type || !subject || !content) {
    return res.status(400).json({ error: 'Champs requis manquants' });
  }

  // Créer la table si elle n'existe pas
  db.run(`
    CREATE TABLE IF NOT EXISTS email_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      subject TEXT NOT NULL,
      content TEXT NOT NULL,
      active BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur création table templates' });
    }

    // Insérer le nouveau template
    db.run(
      'INSERT INTO email_templates (name, type, subject, content, active) VALUES (?, ?, ?, ?, ?)',
      [name, type, subject, content, active],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Erreur création template' });
        }

        // Récupérer le template créé
        db.get('SELECT * FROM email_templates WHERE id = ?', [this.lastID], (err, template) => {
          if (err) {
            return res.status(500).json({ error: 'Erreur récupération template créé' });
          }
          res.status(201).json(template);
        });
      }
    );
  });
});

// PUT /api/admin/email-templates/:id - Mettre à jour un template
app.put('/api/admin/email-templates/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const templateId = parseInt(req.params.id);
  const { name, type, subject, content, active } = req.body;

  if (!name || !type || !subject || !content) {
    return res.status(400).json({ error: 'Champs requis manquants' });
  }

  // Créer la table si elle n'existe pas
  db.run(`
    CREATE TABLE IF NOT EXISTS email_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      subject TEXT NOT NULL,
      content TEXT NOT NULL,
      active BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur création table templates' });
    }

    // Mettre à jour le template
    db.run(
      'UPDATE email_templates SET name = ?, type = ?, subject = ?, content = ?, active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [name, type, subject, content, active, templateId],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Erreur mise à jour template' });
        }

        if (this.changes === 0) {
          return res.status(404).json({ error: 'Template non trouvé' });
        }

        // Récupérer le template mis à jour
        db.get('SELECT * FROM email_templates WHERE id = ?', [templateId], (err, template) => {
          if (err) {
            return res.status(500).json({ error: 'Erreur récupération template mis à jour' });
          }
          res.json(template);
        });
      }
    );
  });
});

// DELETE /api/admin/email-templates/:id - Supprimer un template
app.delete('/api/admin/email-templates/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const templateId = parseInt(req.params.id);

  // Créer la table si elle n'existe pas
  db.run(`
    CREATE TABLE IF NOT EXISTS email_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      subject TEXT NOT NULL,
      content TEXT NOT NULL,
      active BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur création table templates' });
    }

    // Supprimer le template
    db.run('DELETE FROM email_templates WHERE id = ?', [templateId], function(err) {
      if (err) {
        return res.status(500).json({ error: 'Erreur suppression template' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Template non trouvé' });
      }

      res.json({ message: 'Template supprimé avec succès' });
    });
  });
});

// ===== EMAIL SCHEDULES ENDPOINTS =====

// GET /api/email/schedules - Récupérer toutes les planifications
app.get('/api/email/schedules', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  // Créer la table si elle n'existe pas
  db.run(`
    CREATE TABLE IF NOT EXISTS email_schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      template_id INTEGER NOT NULL,
      recipient_type TEXT NOT NULL,
      recipients TEXT,
      schedule_type TEXT NOT NULL,
      schedule_time TEXT,
      active BOOLEAN DEFAULT 1,
      last_sent DATETIME,
      next_send DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur création table schedules' });
    }

    // Récupérer toutes les planifications
    db.all('SELECT * FROM email_schedules ORDER BY id', (err, schedules) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur récupération schedules' });
      }

      // Parser les recipients JSON
      const parsedSchedules = (schedules || []).map(schedule => ({
        ...schedule,
        recipients: schedule.recipients ? JSON.parse(schedule.recipients) : []
      }));

      res.json(parsedSchedules);
    });
  });
});

// POST /api/email/schedules - Créer une nouvelle planification
app.post('/api/email/schedules', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const { name, template_id, recipient_type, recipients = [], schedule_type, schedule_time, active = true } = req.body;

  if (!name || !template_id || !recipient_type || !schedule_type) {
    return res.status(400).json({ error: 'Champs requis manquants' });
  }

  // Créer la table si elle n'existe pas
  db.run(`
    CREATE TABLE IF NOT EXISTS email_schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      template_id INTEGER NOT NULL,
      recipient_type TEXT NOT NULL,
      recipients TEXT,
      schedule_type TEXT NOT NULL,
      schedule_time TEXT,
      active BOOLEAN DEFAULT 1,
      last_sent DATETIME,
      next_send DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur création table schedules' });
    }

    // Insérer la nouvelle planification
    db.run(
      'INSERT INTO email_schedules (name, template_id, recipient_type, recipients, schedule_type, schedule_time, active) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, template_id, recipient_type, JSON.stringify(recipients), schedule_type, schedule_time, active],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Erreur création schedule' });
        }

        // Récupérer la planification créée
        db.get('SELECT * FROM email_schedules WHERE id = ?', [this.lastID], (err, schedule) => {
          if (err) {
            return res.status(500).json({ error: 'Erreur récupération schedule créé' });
          }

          // Parser les recipients
          const parsedSchedule = {
            ...schedule,
            recipients: schedule.recipients ? JSON.parse(schedule.recipients) : []
          };

          res.status(201).json(parsedSchedule);
        });
      }
    );
  });
});

// PUT /api/email/schedules/:id - Mettre à jour une planification
app.put('/api/email/schedules/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const scheduleId = parseInt(req.params.id);
  const { name, template_id, recipient_type, recipients, schedule_type, schedule_time, active, last_sent, next_send } = req.body;

  if (!name || !template_id || !recipient_type || !schedule_type) {
    return res.status(400).json({ error: 'Champs requis manquants' });
  }

  // Créer la table si elle n'existe pas
  db.run(`
    CREATE TABLE IF NOT EXISTS email_schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      template_id INTEGER NOT NULL,
      recipient_type TEXT NOT NULL,
      recipients TEXT,
      schedule_type TEXT NOT NULL,
      schedule_time TEXT,
      active BOOLEAN DEFAULT 1,
      last_sent DATETIME,
      next_send DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur création table schedules' });
    }

    // Mettre à jour la planification
    db.run(
      'UPDATE email_schedules SET name = ?, template_id = ?, recipient_type = ?, recipients = ?, schedule_type = ?, schedule_time = ?, active = ?, last_sent = ?, next_send = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [name, template_id, recipient_type, JSON.stringify(recipients || []), schedule_type, schedule_time, active, last_sent, next_send, scheduleId],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Erreur mise à jour schedule' });
        }

        if (this.changes === 0) {
          return res.status(404).json({ error: 'Schedule non trouvé' });
        }

        // Récupérer la planification mise à jour
        db.get('SELECT * FROM email_schedules WHERE id = ?', [scheduleId], (err, schedule) => {
          if (err) {
            return res.status(500).json({ error: 'Erreur récupération schedule mis à jour' });
          }

          // Parser les recipients
          const parsedSchedule = {
            ...schedule,
            recipients: schedule.recipients ? JSON.parse(schedule.recipients) : []
          };

          res.json(parsedSchedule);
        });
      }
    );
  });
});

// DELETE /api/email/schedules/:id - Supprimer une planification
app.delete('/api/email/schedules/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const scheduleId = parseInt(req.params.id);

  // Créer la table si elle n'existe pas
  db.run(`
    CREATE TABLE IF NOT EXISTS email_schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      template_id INTEGER NOT NULL,
      recipient_type TEXT NOT NULL,
      recipients TEXT,
      schedule_type TEXT NOT NULL,
      schedule_time TEXT,
      active BOOLEAN DEFAULT 1,
      last_sent DATETIME,
      next_send DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur création table schedules' });
    }

    // Supprimer la planification
    db.run('DELETE FROM email_schedules WHERE id = ?', [scheduleId], function(err) {
      if (err) {
        return res.status(500).json({ error: 'Erreur suppression schedule' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Schedule non trouvé' });
      }

      res.json({ message: 'Schedule supprimé avec succès' });
    });
  });
});

// Fonction pour obtenir les préférences par défaut
function getDefaultPreferences() {
  return {
    notifications: {
      orderUpdates: true,
      stockAlerts: true,
      promotions: false,
      newsletter: false,
      sms: false
    },
    delivery: {
      requireSignature: true,
      specialInstructions: ""
    }
  };
}

// Fermer la base de données à l'arrêt du serveur
let dbClosed = false;
process.on('SIGINT', () => {
  if (dbClosed) return;
  dbClosed = true;
  console.log('SIGINT reçu, fermeture de la base...');
  db.close((err) => {
    if (err) {
      console.error('Erreur fermeture DB:', err.message);
    }
    console.log('Base de données fermée.');
    process.exit(0);
  });
});

// Garder le process vivant (diagnostic) si quelque chose ferme toutes les connexions
setInterval(() => {
  // heartbeat log minimal toutes les 30s
}, 30000).unref();

console.log('✅ Fin du chargement de server.js atteinte');
