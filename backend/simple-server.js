// Script pour démarrer le serveur backend avec les paliers de prix
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;

// Ouvrir la base de données
const db = new sqlite3.Database('./database.sqlite', (err) => {
  if (err) {
    console.error('❌ Erreur lors de l\'ouverture de la base de données:', err);
  } else {
    console.log('✅ Connecté à la base de données SQLite');
  }
});

// Route de test simple
app.get('/api/test', (req, res) => {
  res.json({ message: 'Serveur backend opérationnel', timestamp: new Date().toISOString() });
});

// Route pour récupérer les produits (simplifiée pour debug)
app.get('/api/products', (req, res) => {
  console.log('📡 Requête GET /api/products reçue');
  
  db.all('SELECT * FROM products ORDER BY category, name', (err, products) => {
    if (err) {
      console.error('❌ Erreur lors de la récupération des produits:', err);
      return res.status(500).json({ error: 'Erreur lors de la récupération des produits' });
    }
    
    console.log(`📦 ${products.length} produits récupérés de la base`);
    
    // Parser le champ priceTiers JSON si présent
    const parsed = products.map(p => {
      const clone = { ...p };
      
      // Debug pour chaque produit
      if (p.name === 'corydoras') {
        console.log(`🐠 Produit corydoras en base:`, {
          id: p.id,
          name: p.name,
          price: p.price,
          priceTiers_raw: p.priceTiers
        });
      }
      
      // Parser les champs JSON
      clone.images = p.images ? (() => { try { return JSON.parse(p.images); } catch { return []; } })() : [];
      clone.tags = p.tags ? (() => { try { return JSON.parse(p.tags); } catch { return []; } })() : [];
      clone.priceTiers = p.priceTiers ? (() => { 
        try { 
          const parsed = JSON.parse(p.priceTiers);
          console.log(`📊 ${p.name} - priceTiers parsés:`, parsed);
          return parsed;
        } catch (e) { 
          console.error(`❌ Erreur parsing priceTiers pour ${p.name}:`, e.message);
          return []; 
        } 
      })() : [];
      clone.featured = !!p.featured;
      
      return clone;
    });
    
    console.log('📤 Envoi des produits au frontend');
    res.json(parsed);
  });
});

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur backend démarré sur http://localhost:${PORT}`);
  console.log('📊 Routes disponibles:');
  console.log('  - GET /api/test');
  console.log('  - GET /api/products');
  
  // Vérifier immédiatement les paliers en base
  console.log('\n🔍 Vérification des paliers en base...');
  db.get('SELECT name, priceTiers FROM products WHERE name = ?', ['corydoras'], (err, row) => {
    if (err) {
      console.error('❌ Erreur:', err);
    } else if (row) {
      console.log('✅ Produit corydoras trouvé:', row);
    } else {
      console.log('❌ Produit corydoras non trouvé');
    }
  });
});
