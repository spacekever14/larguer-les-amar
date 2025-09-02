const http = require('http');

console.log('🔍 VÉRIFICATION DE L\'API - Images Akua Design\n');

const req = http.request({
    hostname: 'localhost',
    port: 3001,
    path: '/api/products',
    method: 'GET'
}, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        try {
            const products = JSON.parse(data);
            const akuaProducts = products.filter(p =>
                p.category === 'Akua Design' && p.subcategory === 'accessoires'
            );

            console.log(`✅ ${akuaProducts.length} produits Akua trouvés dans l'API\n`);

            akuaProducts.slice(0, 5).forEach((p, i) => {
                console.log(`${i + 1}. ${p.name}`);
                console.log(`   Champ image: ${p.image || 'NON DÉFINI'}`);
                console.log(`   Tableau images: ${p.images ? p.images.length : 0} éléments`);
                if (p.images && p.images.length > 0) {
                    console.log(`   Première image du tableau: ${p.images[0]}`);
                }
                console.log('');
            });

            // Vérifier si les images sont accessibles
            console.log('🔗 TEST D\'ACCESSIBILITÉ DES IMAGES:');
            const https = require('https');

            akuaProducts.slice(0, 3).forEach((product, index) => {
                if (product.image && product.image.startsWith('http')) {
                    const imageReq = https.request(product.image, (imageRes) => {
                        console.log(`${index + 1}. ${product.name}: ${imageRes.statusCode === 200 ? '✅ Accessible' : '❌ Non accessible (' + imageRes.statusCode + ')'}`);
                    });
                    imageReq.on('error', () => {
                        console.log(`${index + 1}. ${product.name}: ❌ Erreur d'accès`);
                    });
                    imageReq.setTimeout(5000, () => {
                        console.log(`${index + 1}. ${product.name}: ⏰ Timeout`);
                        imageReq.destroy();
                    });
                    imageReq.end();
                } else {
                    console.log(`${index + 1}. ${product.name}: ⚠️ URL invalide`);
                }
            });

        } catch (e) {
            console.error('❌ Erreur de parsing JSON:', e.message);
        }
    });
});

req.on('error', (e) => {
    console.error('❌ Erreur de connexion à l\'API:', e.message);
});

req.end();
