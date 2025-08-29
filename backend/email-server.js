require('dotenv').config();

const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Configuration email simple
const emailConfig = {
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, // STARTTLS
  auth: {
    user: process.env.SMTP_USER || 'info@larguerlesamar.com',
    pass: process.env.SMTP_PASS || 'Larguerlestous1$'
  }
};

console.log('📧 Configuration email:', {
  host: emailConfig.host,
  port: emailConfig.port,
  secure: emailConfig.secure,
  user: emailConfig.auth.user
});

// Créer le transporteur
let transporter;
try {
  transporter = nodemailer.createTransport(emailConfig);
  console.log('✅ Transporteur email créé');
} catch (error) {
  console.error('❌ Erreur création transporteur:', error.message);
}

// Route de santé
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Serveur email prêt',
    emailConfigured: !!transporter
  });
});

// Route de test email
app.post('/api/email/test', async (req, res) => {
  try {
    const { to, subject, message } = req.body;

    if (!to || !subject || !message) {
      return res.status(400).json({
        error: 'Paramètres manquants',
        required: ['to', 'subject', 'message']
      });
    }

    console.log('📧 Envoi email test:', { to, subject });

    const mailOptions = {
      from: `"Larguer les Amar" <${emailConfig.auth.user}>`,
      to,
      subject,
      html: `<div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Test Email</h2>
        <p>${message}</p>
        <hr>
        <p style="color: #666; font-size: 12px;">Envoyé depuis le système LARGUER LES AMAR</p>
      </div>`
    };

    const result = await transporter.sendMail(mailOptions);

    console.log('✅ Email envoyé:', result.messageId);

    res.json({
      success: true,
      message: 'Email envoyé avec succès',
      messageId: result.messageId,
      to,
      subject
    });

  } catch (error) {
    console.error('❌ Erreur envoi email:', error);
    res.status(500).json({
      error: 'Erreur envoi email',
      details: error.message
    });
  }
});

// Route pour vérifier la configuration
app.get('/api/email/config', (req, res) => {
  res.json({
    host: emailConfig.host,
    port: emailConfig.port,
    secure: emailConfig.secure,
    user: emailConfig.auth.user,
    transporterReady: !!transporter
  });
});

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur email démarré sur http://localhost:${PORT}`);
  console.log('📧 Routes disponibles:');
  console.log('  - GET  /api/health');
  console.log('  - GET  /api/email/config');
  console.log('  - POST /api/email/test');
});

console.log('✅ Serveur email initialisé');
