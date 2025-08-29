const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

class AkuaDirectImageDownloader {
    constructor() {
        this.baseUrl = 'https://akuadesign.com';
        this.uploadPath = path.join(__dirname, 'uploads', 'images');
        this.db = new sqlite3.Database('database.sqlite');
        
        // Créer le dossier uploads/images s'il n'existe pas
        if (!fs.existsSync(this.uploadPath)) {
            fs.mkdirSync(this.uploadPath, { recursive: true });
        }
        
        // URLs directes des produits Akua Design (basées sur les noms)
        this.productUrls = {
            'Savon À Main Pour Aquarium': '/products/savon-a-main-pour-aquarium',
            'Algae - Delete': '/products/algae-delete',
            'Plant Dip - Delete': '/products/plant-dip-delete',
            'GARLIC - Food': '/products/garlic-food',
            'Delete Tools - Delete': '/products/delete-tools-delete',
            'Chlor - Delete': '/products/chlor-delete',
            'Green Sea Weed - Food': '/products/green-sea-weed-food',
            'Plant Dip 16oz - Delete': '/products/plant-dip-16oz-delete',
            'FISH DIP #1 - Health': '/products/fish-dip-1-health',
            'SPOT ALGAE - DELETE': '/products/spot-algae-delete',
            'HAZE - Delete': '/products/haze-delete',
            'Iron - Additive': '/products/iron-additive',
            'PLANT GLUUV & STYLET UV': '/products/plant-gluuv-stylet-uv',
            'POND PLANT BOOSTER - ADDITIVE': '/products/pond-plant-booster-additive',
            'FISH DIP #2 - Health': '/products/fish-dip-2-health',
            'PH Moins - Additive': '/products/ph-moins-additive',
            'PH Plus - Additive': '/products/ph-plus-additive',
            'Meth Blue - Health': '/products/meth-blue-health'
        };
    }

    // Générer des URLs possibles pour un produit
    generateProductUrls(productName) {
        const urlSafe = productName
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '') // Supprimer caractères spéciaux
            .replace(/\s+/g, '-') // Remplacer espaces par tirets
            .replace(/-+/g, '-') // Supprimer tirets multiples
            .replace(/^-|-$/g, ''); // Supprimer tirets début/fin
        
        return [
            `/products/${urlSafe}`,
            `/products/${urlSafe.replace(/-/g, '')}`, // Sans tirets
            `/collections/produits-pour-l-eau-douce/products/${urlSafe}`,
            `/collections/all/products/${urlSafe}`
        ];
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
            
            // Supprimer les paramètres de redimensionnement pour avoir la haute qualité
            imageUrl = imageUrl.split('?')[0];
            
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

    async getProductPageImage(productName) {
        const possibleUrls = this.generateProductUrls(productName);
        
        // Ajouter l'URL manuelle si elle existe
        if (this.productUrls[productName]) {
            possibleUrls.unshift(this.productUrls[productName]);
        }
        
        console.log(`🔍 Recherche images pour: ${productName}`);
        
        for (const urlPath of possibleUrls) {
            try {
                const fullUrl = this.baseUrl + urlPath;
                console.log(`   Test URL: ${fullUrl}`);
                
                const response = await axios.get(fullUrl, {
                    timeout: 15000,
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                    }
                });
                
                const $ = cheerio.load(response.data);
                
                // Chercher différents sélecteurs pour les images produit
                const imageSelectors = [
                    '.product__media img',
                    '.product-media img',
                    '.product-image img',
                    '.product-photos img',
                    '.product-gallery img',
                    '[data-product-media] img',
                    '.product__featured-media img',
                    '.main-product-image img',
                    'img[alt*="' + productName.split(' ')[0] + '"]'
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
                
                // Si pas d'image trouvée avec les sélecteurs, chercher dans toutes les images
                if (!imageUrl) {
                    $('img').each((i, img) => {
                        const $img = $(img);
                        const src = $img.attr('src') || $img.attr('data-src');
                        const alt = $img.attr('alt') || '';
                        
                        if (src && !src.includes('logo') && !src.includes('icon') && 
                            (alt.toLowerCase().includes(productName.toLowerCase().split(' ')[0]) || 
                             src.includes('product') || src.includes('files'))) {
                            imageUrl = src;
                            console.log(`   ✅ Image trouvée par recherche: ${alt}`);
                            return false; // Break
                        }
                    });
                }
                
                if (imageUrl) {
                    return imageUrl;
                }
                
            } catch (error) {
                console.log(`   ❌ URL non accessible: ${error.response?.status || error.message}`);
                continue;
            }
        }
        
        console.log(`   ❌ Aucune image trouvée pour: ${productName}`);
        return null;
    }

    async updateAllProductImages() {
        return new Promise((resolve, reject) => {
            this.db.all('SELECT id, name FROM products WHERE category = "Akua Design"', async (err, products) => {
                if (err) {
                    reject(err);
                    return;
                }

                console.log(`\n🎯 ${products.length} produits AkuaDesign à traiter\n`);
                
                let updated = 0;
                let notFound = 0;
                
                for (const product of products) {
                    try {
                        const imageUrl = await this.getProductPageImage(product.name);
                        
                        if (imageUrl) {
                            // Créer un nom de fichier propre
                            const filename = product.name
                                .toLowerCase()
                                .replace(/[^a-z0-9\s-]/g, '')
                                .replace(/\s+/g, '-')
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
                            notFound++;
                        }
                        
                        // Pause entre requêtes pour éviter le rate limiting
                        await new Promise(resolve => setTimeout(resolve, 1000));
                        
                    } catch (error) {
                        console.error(`❌ Erreur traitement ${product.name}:`, error.message);
                        notFound++;
                    }
                }
                
                console.log(`\n📊 RÉSUMÉ DU TÉLÉCHARGEMENT:`);
                console.log(`   ✅ Images téléchargées: ${updated}`);
                console.log(`   ❌ Images non trouvées: ${notFound}`);
                console.log(`   📁 Dossier: ${this.uploadPath}`);
                
                this.db.close();
                resolve({ updated, notFound });
            });
        });
    }
}

// Exécution
async function main() {
    console.log('🚀 TÉLÉCHARGEMENT DIRECT DES IMAGES AKUA DESIGN\n');
    console.log('=' .repeat(55));
    
    const downloader = new AkuaDirectImageDownloader();
    
    try {
        await downloader.updateAllProductImages();
        console.log('\n🎉 Téléchargement terminé !');
    } catch (error) {
        console.error('❌ Erreur générale:', error);
    }
}

if (require.main === module) {
    main();
}
