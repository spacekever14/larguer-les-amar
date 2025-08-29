const axios = require('axios');
const cheerio = require('cheerio');

async function discoverAkuaProducts() {
    try {
        console.log('🔍 DÉCOUVERTE DES VRAIES URLS DES PRODUITS AKUA DESIGN\n');
        
        // Essayer différentes pages pour découvrir les vraies URLs
        const pagesToCheck = [
            'https://akuadesign.com/collections/produits-pour-l-eau-douce',
            'https://akuadesign.com/collections/all',
            'https://akuadesign.com/products',
            'https://akuadesign.com/search?q=health',
            'https://akuadesign.com/search?q=delete',
            'https://akuadesign.com/search?q=additive',
            'https://akuadesign.com/search?q=food'
        ];
        
        const foundProducts = new Map();
        
        for (const pageUrl of pagesToCheck) {
            console.log(`📄 Analyse de: ${pageUrl}`);
            
            try {
                const response = await axios.get(pageUrl, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                    },
                    timeout: 15000
                });
                
                const $ = cheerio.load(response.data);
                
                // Chercher tous les liens vers les produits
                $('a[href*="/products/"]').each((i, link) => {
                    const href = $(link).attr('href');
                    const text = $(link).text().trim();
                    
                    if (href && text && text.length > 2) {
                        const fullUrl = href.startsWith('/') ? 'https://akuadesign.com' + href : href;
                        foundProducts.set(text, fullUrl);
                    }
                });
                
                // Chercher dans les données JSON du produit (souvent dans les scripts)
                $('script[type="application/json"]').each((i, script) => {
                    try {
                        const jsonText = $(script).text();
                        if (jsonText.includes('product') || jsonText.includes('handle')) {
                            const data = JSON.parse(jsonText);
                            // Traiter les données JSON si nécessaire
                        }
                    } catch (e) {
                        // Ignorer les erreurs JSON
                    }
                });
                
                await new Promise(resolve => setTimeout(resolve, 1000)); // Pause
                
            } catch (error) {
                console.log(`   ❌ Erreur: ${error.message}`);
            }
        }
        
        console.log(`\n📦 PRODUITS DÉCOUVERTS (${foundProducts.size}):\n`);
        
        // Nos produits à chercher
        const targetProducts = [
            'Plant Dip - Delete', 'GARLIC - Food', 'Delete Tools - Delete',
            'Chlor - Delete', 'Green Sea Weed - Food', 'Plant Dip 16oz - Delete',
            'FISH DIP #1 - Health', 'SPOT ALGAE - DELETE', 'HAZE - Delete',
            'Iron - Additive', 'POND PLANT BOOSTER - ADDITIVE', 'FISH DIP #2 - Health',
            'PH Moins - Additive', 'PH Plus - Additive'
        ];
        
        const matches = {};
        
        // Chercher des correspondances
        for (const [productName, productUrl] of foundProducts) {
            console.log(`   ${productName} -> ${productUrl}`);
            
            // Vérifier si correspond à nos produits
            for (const target of targetProducts) {
                const targetWords = target.toLowerCase().split(/[\s-#]/);
                const foundWords = productName.toLowerCase().split(/[\s-#]/);
                
                const commonWords = targetWords.filter(word => 
                    word.length > 2 && foundWords.some(fw => fw.includes(word) || word.includes(fw))
                );
                
                if (commonWords.length >= 1) {
                    if (!matches[target]) matches[target] = [];
                    matches[target].push({
                        name: productName,
                        url: productUrl,
                        score: commonWords.length
                    });
                }
            }
        }
        
        console.log(`\n🎯 CORRESPONDANCES TROUVÉES:\n`);
        
        for (const [target, matchList] of Object.entries(matches)) {
            // Trier par score de correspondance
            matchList.sort((a, b) => b.score - a.score);
            
            console.log(`${target}:`);
            matchList.slice(0, 3).forEach(match => {
                console.log(`   -> ${match.name} (score: ${match.score})`);
                console.log(`      ${match.url}`);
            });
            console.log('');
        }
        
        // Essayer de télécharger quelques images avec les meilleures correspondances
        console.log('🚀 TEST DE TÉLÉCHARGEMENT DES MEILLEURES CORRESPONDANCES:\n');
        
        for (const [target, matchList] of Object.entries(matches)) {
            if (matchList.length > 0) {
                const bestMatch = matchList[0];
                console.log(`📥 Test: ${target} -> ${bestMatch.name}`);
                
                try {
                    const response = await axios.get(bestMatch.url, {
                        headers: {
                            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                        },
                        timeout: 10000
                    });
                    
                    const $ = cheerio.load(response.data);
                    
                    // Chercher l'image principale
                    const imageSelectors = [
                        '.product__media img',
                        '.product-media img', 
                        '.main-product-image img',
                        'img[alt*="' + bestMatch.name.split(' ')[0] + '"]'
                    ];
                    
                    let imageFound = false;
                    for (const selector of imageSelectors) {
                        const img = $(selector).first();
                        if (img.length > 0) {
                            const src = img.attr('src') || img.attr('data-src');
                            if (src) {
                                console.log(`   ✅ Image trouvée: ${src}`);
                                imageFound = true;
                                break;
                            }
                        }
                    }
                    
                    if (!imageFound) {
                        console.log(`   ❌ Aucune image trouvée`);
                    }
                    
                } catch (error) {
                    console.log(`   ❌ Erreur accès page: ${error.message}`);
                }
                
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
        
    } catch (error) {
        console.error('❌ Erreur générale:', error);
    }
}

discoverAkuaProducts();
