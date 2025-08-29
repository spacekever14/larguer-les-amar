const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Middleware simple
app.use(cors());
app.use(express.json());

// Route de test basique
app.get('/api/health', (req, res) => {
  console.log('📊 Requête health reçue');
  res.json({
    status: 'OK',
    message: 'Serveur basique fonctionne',
    timestamp: new Date().toISOString()
  });
});

// Route de test POST
app.post('/api/test', (req, res) => {
  console.log('📨 Requête POST reçue:', req.body);
  res.json({
    success: true,
    received: req.body,
    timestamp: new Date().toISOString()
  });
});

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur basique démarré sur http://localhost:${PORT}`);
  console.log('✅ Routes:');
  console.log('  - GET  /api/health');
  console.log('  - POST /api/test');
});

console.log('✅ Serveur basique initialisé');
