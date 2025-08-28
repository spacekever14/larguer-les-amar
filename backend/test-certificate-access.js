// Script pour tester les restrictions d'accès aux certificats
const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3001';

// Token d'un utilisateur customer (non-admin) pour tester l'accès refusé
const CUSTOMER_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwLCJlbWFpbCI6InRlc3QzQHRlc3QuY29tIiwicm9sZSI6ImN1c3RvbWVyIiwiaWF0IjoxNzI0ODIzMzcyfQ.Av7qdgFOJvvbP9R1xzGD0JRnqlNgQZNQRjBaEE6dDuY';

// Token d'un utilisateur admin pour tester l'accès autorisé
const ADMIN_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYWRtaW5AZXhhbXBsZS5jb20iLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE2NzQxMjM0NTZ9.B1hVY8fKz9R2wKRnFR4v_8zQs3X7hFvDjJ8rN5mKpLo';

async function testAccess(description, token, endpoint, method = 'GET') {
  try {
    console.log(`\n🧪 Test: ${description}`);
    
    const options = {
      method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };

    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await response.json();
    
    console.log(`📋 Status: ${response.status}`);
    console.log(`📝 Response:`, data);
    
    if (response.status === 403) {
      console.log('✅ Accès correctement refusé (403)');
    } else if (response.status === 200) {
      console.log('✅ Accès autorisé (200)');
    } else {
      console.log(`⚠️  Status inattendu: ${response.status}`);
    }
    
  } catch (error) {
    console.log(`❌ Erreur: ${error.message}`);
  }
}

async function runTests() {
  console.log('🔒 Test des restrictions d\'accès aux certificats');
  console.log('='.repeat(50));
  
  // Test 1: Utilisateur customer essaie d'accéder aux certificats
  await testAccess(
    'Customer tente de lister les certificats', 
    CUSTOMER_TOKEN, 
    '/api/certificates'
  );
  
  // Test 2: Utilisateur admin accède aux certificats
  await testAccess(
    'Admin accède aux certificats', 
    ADMIN_TOKEN, 
    '/api/certificates'
  );
  
  // Test 3: Customer essaie de créer un certificat
  await testAccess(
    'Customer tente de créer un certificat', 
    CUSTOMER_TOKEN, 
    '/api/certificates',
    'POST'
  );
  
  // Test 4: Admin crée un certificat
  await testAccess(
    'Admin crée un certificat', 
    ADMIN_TOKEN, 
    '/api/certificates',
    'POST'
  );
  
  console.log('\n🏁 Tests terminés');
}

// Attendre que le serveur soit prêt avant de lancer les tests
setTimeout(runTests, 2000);
