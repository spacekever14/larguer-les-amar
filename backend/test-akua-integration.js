const http = require('http');
const https = require('https');

console.log('🔍 VÉRIFICATION COMPLÈTE DES PRODUITS AKUA DESIGN\n');

// Tester l'API des produits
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

            console.log(`✅ ${akuaProducts.length} produits Akua Design trouvés dans l'API\n`);

            // Vérifier chaque produit
            let validProducts = 0;
            let imageErrors = 0;

            akuaProducts.forEach((product, index) => {
                console.log(`${index + 1}. ${product.name}`);
                console.log(`   Prix: ${product.price} CAD`);
                console.log(`   Prix de gros: ${product.wholesalePrice} CAD`);
                console.log(`   Image: ${product.image}`);

                // Vérifier les champs requis
                const hasRequiredFields = product.name && product.price && product.image;
                if (hasRequiredFields) {
                    validProducts++;
                    console.log(`   ✅ Champs requis OK`);
                } else {
                    console.log(`   ❌ Champs manquants`);
                }

                // Tester l'accessibilité de l'image
                if (product.image && product.image.startsWith('http')) {
                    const imageReq = https.request(product.image, (imageRes) => {
                        if (imageRes.statusCode === 200) {
                            console.log(`   ✅ Image accessible`);
                        } else {
                            console.log(`   ❌ Image non accessible (${imageRes.statusCode})`);
                            imageErrors++;
                        }
                    });
                    imageReq.on('error', () => {
                        console.log(`   ❌ Erreur d'accès à l'image`);
                        imageErrors++;
                    });
                    imageReq.end();
                } else {
                    console.log(`   ⚠️ Image locale ou URL invalide`);
                }

                console.log('');
            });

            // Résumé final
            setTimeout(() => {
                console.log('📊 RÉSUMÉ DE LA VÉRIFICATION:');
                console.log(`   • Total produits: ${akuaProducts.length}`);
                console.log(`   • Produits valides: ${validProducts}`);
                console.log(`   • Erreurs d'images: ${imageErrors}`);
                console.log(`   • Taux de succès: ${Math.round((validProducts / akuaProducts.length) * 100)}%`);

                if (validProducts === akuaProducts.length && imageErrors === 0) {
                    console.log('\n🎉 TOUS LES PRODUITS SONT PARFAITEMENT INTÉGRÉS !');
                } else {
                    console.log('\n⚠️ Quelques problèmes détectés, vérifiez les détails ci-dessus.');
                }
            }, 2000);

        } catch (e) {
            console.error('❌ Erreur de parsing JSON:', e.message);
        }
    });
});

req.on('error', (e) => {
    console.error('❌ Erreur de connexion à l\'API:', e.message);
});

req.end();
