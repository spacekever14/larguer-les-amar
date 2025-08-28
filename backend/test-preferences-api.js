// Script de test pour vérifier l'API des préférences
const fetch = require('node-fetch');

async function testPreferencesAPI() {
  try {
    console.log('🔄 Test de l\'API des préférences...');
    
    // D'abord, se connecter en tant qu'admin
    const loginResponse = await fetch('http://localhost:3001/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@larguerlesamar.com',
        password: 'admin123'
      })
    });

    if (!loginResponse.ok) {
      throw new Error('Erreur de connexion admin');
    }

    const loginData = await loginResponse.json();
    const token = loginData.token;
    console.log('✅ Connexion admin réussie');

    // Récupérer la liste des utilisateurs
    const usersResponse = await fetch('http://localhost:3001/api/admin/users', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!usersResponse.ok) {
      throw new Error('Erreur récupération utilisateurs');
    }

    const users = await usersResponse.json();
    console.log(`✅ ${users.length} utilisateurs trouvés`);

    // Tester les préférences pour chaque utilisateur
    for (const user of users.slice(0, 3)) { // Limiter aux 3 premiers
      console.log(`\n👤 Test préférences pour: ${user.email}`);
      
      const prefsResponse = await fetch(`http://localhost:3001/api/admin/users/${user.id}/preferences`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (prefsResponse.ok) {
        const preferences = await prefsResponse.json();
        console.log('✅ Préférences récupérées:', JSON.stringify(preferences, null, 2));
      } else {
        console.log('❌ Erreur récupération préférences:', prefsResponse.status);
      }
    }

  } catch (error) {
    console.error('❌ Erreur test API:', error.message);
  }
}

// Installer node-fetch si nécessaire
try {
  require('node-fetch');
  testPreferencesAPI();
} catch (e) {
  console.log('⚠️  node-fetch non installé. Installation...');
  const { spawn } = require('child_process');
  const install = spawn('npm', ['install', 'node-fetch@2'], { stdio: 'inherit' });
  install.on('close', (code) => {
    if (code === 0) {
      console.log('✅ node-fetch installé, relancement du test...');
      delete require.cache[require.resolve('node-fetch')];
      testPreferencesAPI();
    } else {
      console.log('❌ Erreur installation node-fetch');
    }
  });
}
