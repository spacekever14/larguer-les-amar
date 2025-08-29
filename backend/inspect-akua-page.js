const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');

async function inspectAkuaPage() {
    try {
        console.log('🔍 INSPECTION DE LA PAGE AKUA DESIGN\n');
        
        const response = await axios.get('https://akuadesign.com/collections/produits-pour-l-eau-douce', {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });
        
        const $ = cheerio.load(response.data);
        
        console.log('📄 Structure de la page:');
        console.log(`   Titre: ${$('title').text()}`);
        console.log(`   Nombre d'images: ${$('img').length}`);
        
        // Chercher différents sélecteurs pour les produits
        const possibleSelectors = [
            '.product-item',
            '.product-card',
            '.product',
            '.grid-item',
            '[data-product]',
            '.collection-item'
        ];
        
        console.log('\n🎯 Tests des sélecteurs:');
        for (const selector of possibleSelectors) {
            const count = $(selector).length;
            console.log(`   ${selector}: ${count} éléments`);
        }
        
        // Analyser toutes les images
        console.log('\n📸 Toutes les images trouvées:');
        $('img').each((i, img) => {
            const $img = $(img);
            const src = $img.attr('src') || $img.attr('data-src') || $img.attr('data-lazy');
            const alt = $img.attr('alt') || '';
            
            if (src && i < 20) { // Limiter à 20 pour éviter le spam
                console.log(`   ${i+1}. Alt: "${alt}"`);
                console.log(`      Src: ${src}`);
                console.log('');
            }
        });
        
        // Sauvegarder le HTML pour debug
        fs.writeFileSync('akua-page-debug.html', response.data);
        console.log('📁 Page sauvegardée dans akua-page-debug.html');
        
    } catch (error) {
        console.error('❌ Erreur:', error.message);
    }
}

inspectAkuaPage();
