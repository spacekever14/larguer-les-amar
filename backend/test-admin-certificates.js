// Script pour tester la création de certificats en tant qu'admin
const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3001';

// Pour créer un token admin valide, nous devons nous connecter d'abord
async function loginAdmin() {
  try {
    const response = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@larguerlesamar.com',
        password: 'admin123' // Essayons le mot de passe par défaut
      })
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Connexion admin réussie');
      console.log('Token:', data.token);
      return data.token;
    } else {
      console.log('❌ Échec de la connexion admin:', data.message);
      return null;
    }
  } catch (error) {
    console.log('❌ Erreur lors de la connexion:', error.message);
    return null;
  }
}

async function testCertificateCreation(token) {
  try {
    console.log('\n🧪 Test: Création d\'un certificat');
    
    const testCertificate = {
      name: 'Certificat de Test',
      type: 'certificate',
      description: 'Certificat créé pour les tests',
      issueDate: '2025-01-01',
      expiryDate: '2026-01-01',
      issuer: 'Organisme de Test',
      certificateNumber: 'TEST-001'
    };

    const response = await fetch(`${BASE_URL}/api/certificates`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testCertificate)
    });

    const data = await response.json();
    
    console.log(`📋 Status: ${response.status}`);
    console.log(`📝 Response:`, data);
    
    if (response.status === 201) {
      console.log('✅ Certificat créé avec succès !');
      return data;
    } else {
      console.log('❌ Échec de la création du certificat');
    }
    
  } catch (error) {
    console.log(`❌ Erreur: ${error.message}`);
  }
}

async function testCertificateList(token) {
  try {
    console.log('\n🧪 Test: Liste des certificats');
    
    const response = await fetch(`${BASE_URL}/api/certificates`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();
    
    console.log(`📋 Status: ${response.status}`);
    console.log(`📝 Response:`, data);
    
    if (response.status === 200) {
      console.log('✅ Liste des certificats récupérée !');
      console.log(`📊 Nombre de certificats: ${data.length}`);
    } else {
      console.log('❌ Échec de la récupération de la liste');
    }
    
  } catch (error) {
    console.log(`❌ Erreur: ${error.message}`);
  }
}

async function runTests() {
  console.log('🔐 Test de création de certificats avec compte admin');
  console.log('='.repeat(60));
  
  // Étape 1: Se connecter en tant qu'admin
  const adminToken = await loginAdmin();
  
  if (!adminToken) {
    console.log('❌ Impossible de se connecter en tant qu\'admin. Tests arrêtés.');
    return;
  }
  
  // Étape 2: Tester la liste des certificats
  await testCertificateList(adminToken);
  
  // Étape 3: Tester la création d'un certificat
  await testCertificateCreation(adminToken);
  
  // Étape 4: Retester la liste pour voir le nouveau certificat
  await testCertificateList(adminToken);
  
  console.log('\n🏁 Tests terminés');
}

// Attendre que le serveur soit prêt
setTimeout(runTests, 2000);
