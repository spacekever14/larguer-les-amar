require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware de base
app.use(cors());
app.use(express.json());

// Route de test simple
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Serveur fonctionne',
    timestamp: new Date().toISOString()
  });
});

// Route de test email simple
app.post('/api/test-email', (req, res) => {
  const { to, subject, message } = req.body;

  console.log('📧 Test email demandé:', { to, subject, message });

  // Simulation d'envoi d'email
  setTimeout(() => {
    console.log('✅ Email simulé envoyé à:', to);
    res.json({
      success: true,
      message: 'Email envoyé avec succès (simulation)',
      to,
      subject
    });
  }, 1000);
});

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur de test démarré sur http://localhost:${PORT}`);
  console.log('✅ Routes disponibles:');
  console.log('  - GET  /api/health');
  console.log('  - POST /api/test-email');
});

console.log('✅ Serveur de test initialisé');
