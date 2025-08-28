const fetch = require('node-fetch');

async function testCertificatesAPI() {
    const baseURL = 'http://localhost:3001';
    
    console.log('🔍 Test des routes certificats...\n');
    
    // D'abord, tester sans authentification
    try {
        console.log('1. Test GET /api/certificates sans token...');
        const response = await fetch(`${baseURL}/api/certificates`);
        console.log(`Status: ${response.status}`);
        const data = await response.text();
        console.log(`Response: ${data}\n`);
    } catch (error) {
        console.log(`Erreur: ${error.message}\n`);
    }
    
    // Test de login pour obtenir un token
    try {
        console.log('2. Test de login pour obtenir un token...');
        const loginResponse = await fetch(`${baseURL}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: 'admin@test.com',
                password: 'admin123'
            })
        });
        
        console.log(`Login Status: ${loginResponse.status}`);
        
        if (loginResponse.ok) {
            const loginData = await loginResponse.json();
            console.log('✅ Login réussi!');
            console.log(`Token reçu: ${loginData.token ? 'OUI' : 'NON'}`);
            
            if (loginData.token) {
                // Test avec le token
                console.log('\n3. Test GET /api/certificates avec token...');
                const certResponse = await fetch(`${baseURL}/api/certificates`, {
                    headers: {
                        'Authorization': `Bearer ${loginData.token}`
                    }
                });
                
                console.log(`Status: ${certResponse.status}`);
                const certData = await certResponse.text();
                console.log(`Response: ${certData}`);
            }
        } else {
            const loginError = await loginResponse.text();
            console.log(`❌ Login échoué: ${loginError}`);
        }
    } catch (error) {
        console.log(`Erreur login: ${error.message}`);
    }
}

testCertificatesAPI();
