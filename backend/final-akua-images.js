const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

class FinalAkuaImageDownloader {
    constructor() {
        this.baseUrl = 'https://akuadesign.com';
        this.uploadPath = path.join(__dirname, 'uploads', 'images');
        this.db = new sqlite3.Database('database.sqlite');
        
        // Créer le dossier uploads/images s'il n'existe pas
        if (!fs.existsSync(this.uploadPath)) {
            fs.mkdirSync(this.uploadPath, { recursive: true });
        }
        
        // Correspondances exactes trouvées
        this.exactMatches = {
            'Plant Dip - Delete': '/products/plant-cleaner',
            'GARLIC - Food': '/products/garlic',
            'Delete Tools - Delete': '/products/devices-cleaner',
            'Chlor - Delete': '/products/chlor',
            'Green Sea Weed - Food': '/products/seed-weed',
            'Plant Dip 16oz - Delete': '/products/plant-cleaner-16oz',
            'FISH DIP #1 - Health': '/products/fish-injured-health-1',
            'SPOT ALGAE - DELETE': '/products/spot-algae',
            'HAZE - Delete': '/products/haze',
            'Iron - Additive': '/products/fer',
            'POND PLANT BOOSTER - ADDITIVE': '/products/pond-booster',
            'FISH DIP #2 - Health': '/products/fish-dip-2-health-copie',
            'PH Moins - Additive': '/products/ph-moins',
            'PH Plus - Additive': '/products/ph-plus'
        };
    }

    async downloadImage(imageUrl, filename) {
        try {
            console.log(`📥 Téléchargement: ${filename}`);
            
            // Nettoyer l'URL
            if (imageUrl.startsWith('//')) {
                imageUrl = 'https:' + imageUrl;
            } else if (imageUrl.startsWith('/')) {
                imageUrl = this.baseUrl + imageUrl;
            }
            
            // Obtenir la version haute qualité (enlever _medium, ajouter _2048x)
            imageUrl = imageUrl.replace('_medium.', '_2048x.')
                              .replace('_small.', '_2048x.')
                              .replace('_compact.', '_2048x.');
            
            const response = await axios({
                method: 'GET',
                url: imageUrl,
                responseType: 'stream',
                timeout: 30000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
            });

            const filePath = path.join(this.uploadPath, filename);
            const writer = fs.createWriteStream(filePath);
            
            response.data.pipe(writer);
            
            return new Promise((resolve, reject) => {
                writer.on('finish', () => {
                    console.log(`✅ Image sauvegardée: ${filename}`);
                    resolve(filePath);
                });
                writer.on('error', reject);
            });
        } catch (error) {
            console.error(`❌ Erreur téléchargement ${filename}:`, error.message);
            return null;
        }
    }

    async getProductImage(productName, productUrl) {
        try {
            console.log(`🔍 Récupération image pour: ${productName}`);
            console.log(`   URL: ${this.baseUrl}${productUrl}`);
            
            const response = await axios.get(this.baseUrl + productUrl, {
                timeout: 15000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
            });
            
            const $ = cheerio.load(response.data);
            
            // Chercher l'image principale avec plusieurs sélecteurs
            const imageSelectors = [
                '.product__media img',
                '.product-media img',
                '.product-image img',
                '.product-photos img',
                '.product-gallery img',
                '[data-product-media] img',
                '.product__featured-media img',
                '.main-product-image img',
                '.product-media-gallery img',
                '.product__media-item img'
            ];
            
            let imageUrl = null;
            
            for (const selector of imageSelectors) {
                const imgs = $(selector);
                if (imgs.length > 0) {
                    const img = imgs.first();
                    imageUrl = img.attr('src') || img.attr('data-src') || img.attr('data-lazy');
                    if (imageUrl) {
                        console.log(`   ✅ Image trouvée avec: ${selector}`);
                        break;
                    }
                }
            }
            
            // Si pas trouvé, chercher dans toutes les images
            if (!imageUrl) {
                $('img').each((i, img) => {
                    const $img = $(img);
                    const src = $img.attr('src') || $img.attr('data-src');
                    
                    if (src && !src.includes('logo') && !src.includes('icon') && 
                        (src.includes('files') || src.includes('products') || src.includes('cdn'))) {
                        imageUrl = src;
                        console.log(`   ✅ Image trouvée par recherche générale`);
                        return false; // Break
                    }
                });
            }
            
            return imageUrl;
            
        } catch (error) {
            console.error(`   ❌ Erreur accès page: ${error.message}`);
            return null;
        }
    }

    async updateRemainingProducts() {
        return new Promise((resolve, reject) => {
            // Récupérer seulement les produits sans images
            this.db.all(`
                SELECT id, name 
                FROM products 
                WHERE category = "Akua Design" 
                AND (imageUrl IS NULL OR imageUrl = '' OR imageUrl = 'placeholder.jpg')
            `, async (err, products) => {
                if (err) {
                    reject(err);
                    return;
                }

                console.log(`\n🎯 ${products.length} produits AkuaDesign sans images\n`);
                
                let updated = 0;
                let notFound = 0;
                
                for (const product of products) {
                    try {
                        const productUrl = this.exactMatches[product.name];
                        
                        if (productUrl) {
                            const imageUrl = await this.getProductImage(product.name, productUrl);
                            
                            if (imageUrl) {
                                // Créer un nom de fichier propre
                                const filename = product.name
                                    .toLowerCase()
                                    .replace(/[^a-z0-9\s-]/g, '')
                                    .replace(/\s+/g, '-')
                                    .replace(/-+/g, '-')
                                    .substring(0, 50) + '.jpg';
                                
                                // Télécharger l'image
                                const localPath = await this.downloadImage(imageUrl, filename);
                                
                                if (localPath) {
                                    // Mettre à jour la base de données
                                    const relativeImagePath = `uploads/images/${filename}`;
                                    
                                    await new Promise((resolveUpdate) => {
                                        this.db.run(
                                            'UPDATE products SET imageUrl = ?, images = ? WHERE id = ?',
                                            [relativeImagePath, JSON.stringify([relativeImagePath]), product.id],
                                            (updateErr) => {
                                                if (updateErr) {
                                                    console.error(`❌ Erreur update DB pour ${product.name}:`, updateErr);
                                                } else {
                                                    console.log(`✅ Base mise à jour pour: ${product.name}`);
                                                    updated++;
                                                }
                                                resolveUpdate();
                                            }
                                        );
                                    });
                                }
                            } else {
                                console.log(`❌ Aucune image trouvée pour: ${product.name}`);
                                notFound++;
                            }
                        } else {
                            console.log(`❌ Pas d'URL connue pour: ${product.name}`);
                            notFound++;
                        }
                        
                        // Pause entre requêtes
                        await new Promise(resolve => setTimeout(resolve, 1500));
                        
                    } catch (error) {
                        console.error(`❌ Erreur traitement ${product.name}:`, error.message);
                        notFound++;
                    }
                }
                
                console.log(`\n📊 RÉSUMÉ FINAL:`);
                console.log(`   ✅ Nouvelles images téléchargées: ${updated}`);
                console.log(`   ❌ Images non trouvées: ${notFound}`);
                console.log(`   📁 Dossier: ${this.uploadPath}`);
                
                // Vérifier le statut final
                this.db.all(`
                    SELECT name, imageUrl 
                    FROM products 
                    WHERE category = "Akua Design"
                `, (err, allProducts) => {
                    if (!err) {
                        const withImages = allProducts.filter(p => p.imageUrl && p.imageUrl !== 'placeholder.jpg').length;
                        const withoutImages = allProducts.length - withImages;
                        
                        console.log(`\n🎉 STATUT FINAL:`);
                        console.log(`   Total produits AkuaDesign: ${allProducts.length}`);
                        console.log(`   Avec images: ${withImages}`);
                        console.log(`   Sans images: ${withoutImages}`);
                        console.log(`   Taux de réussite: ${Math.round((withImages/allProducts.length)*100)}%`);
                    }
                    
                    this.db.close();
                    resolve({ updated, notFound });
                });
            });
        });
    }
}

// Exécution
async function main() {
    console.log('🚀 TÉLÉCHARGEMENT FINAL DES IMAGES AKUA DESIGN\n');
    console.log('=' .repeat(55));
    
    const downloader = new FinalAkuaImageDownloader();
    
    try {
        await downloader.updateRemainingProducts();
        console.log('\n🎉 Mission accomplie !');
    } catch (error) {
        console.error('❌ Erreur générale:', error);
    }
}

if (require.main === module) {
    main();
}
