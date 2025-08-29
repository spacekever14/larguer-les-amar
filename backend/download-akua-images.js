const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

class AkuaImageDownloader {
    constructor() {
        this.baseUrl = 'https://akuadesign.com';
        this.uploadPath = path.join(__dirname, 'uploads', 'images');
        this.db = new sqlite3.Database('database.sqlite');
        
        // Créer le dossier uploads/images s'il n'existe pas
        if (!fs.existsSync(this.uploadPath)) {
            fs.mkdirSync(this.uploadPath, { recursive: true });
        }
    }

    async downloadImage(imageUrl, filename) {
        try {
            console.log(`📥 Téléchargement: ${filename}`);
            
            const response = await axios({
                method: 'GET',
                url: imageUrl,
                responseType: 'stream',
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

    async scrapProductImages() {
        try {
            console.log('🔍 Récupération de la page produits AkuaDesign...');
            
            const response = await axios.get('https://akuadesign.com/collections/produits-pour-l-eau-douce', {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
            });
            
            const $ = cheerio.load(response.data);
            const productImages = {};
            
            // Extraire les images des produits
            $('.product-item').each((index, element) => {
                const $item = $(element);
                const productName = $item.find('.product-item__title').text().trim();
                const imageElement = $item.find('img').first();
                
                if (imageElement.length > 0) {
                    let imageSrc = imageElement.attr('src') || imageElement.attr('data-src');
                    
                    if (imageSrc) {
                        // Convertir les URLs relatives en absolues
                        if (imageSrc.startsWith('//')) {
                            imageSrc = 'https:' + imageSrc;
                        } else if (imageSrc.startsWith('/')) {
                            imageSrc = this.baseUrl + imageSrc;
                        }
                        
                        // Récupérer l'URL haute qualité (enlever les paramètres de redimensionnement)
                        imageSrc = imageSrc.split('?')[0];
                        
                        productImages[productName] = imageSrc;
                        console.log(`📸 Trouvé: ${productName} -> ${imageSrc}`);
                    }
                }
            });
            
            return productImages;
        } catch (error) {
            console.error('❌ Erreur scraping:', error.message);
            return {};
        }
    }

    async updateProductImages() {
        return new Promise((resolve, reject) => {
            this.db.all('SELECT id, name FROM products WHERE category = "Akua Design"', async (err, products) => {
                if (err) {
                    reject(err);
                    return;
                }

                console.log(`\n🎯 ${products.length} produits AkuaDesign trouvés dans la base\n`);
                
                // Récupérer les images depuis le site
                const productImages = await this.scrapProductImages();
                
                let updated = 0;
                let notFound = 0;
                
                for (const product of products) {
                    // Chercher une correspondance d'image
                    let imageUrl = null;
                    
                    // Recherche exacte
                    if (productImages[product.name]) {
                        imageUrl = productImages[product.name];
                    } else {
                        // Recherche approximative
                        const productNameClean = product.name.toLowerCase().replace(/[^a-z0-9\s]/g, '');
                        
                        for (const [scrapedName, scrapedUrl] of Object.entries(productImages)) {
                            const scrapedNameClean = scrapedName.toLowerCase().replace(/[^a-z0-9\s]/g, '');
                            
                            if (productNameClean.includes(scrapedNameClean) || 
                                scrapedNameClean.includes(productNameClean)) {
                                imageUrl = scrapedUrl;
                                console.log(`🔗 Correspondance trouvée: "${product.name}" <-> "${scrapedName}"`);
                                break;
                            }
                        }
                    }
                    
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
                            
                            this.db.run(
                                'UPDATE products SET imageUrl = ?, images = ? WHERE id = ?',
                                [relativeImagePath, JSON.stringify([relativeImagePath]), product.id],
                                (updateErr) => {
                                    if (updateErr) {
                                        console.error(`❌ Erreur update DB pour ${product.name}:`, updateErr);
                                    } else {
                                        console.log(`✅ Image mise à jour pour: ${product.name}`);
                                        updated++;
                                    }
                                }
                            );
                        }
                    } else {
                        console.log(`❌ Aucune image trouvée pour: ${product.name}`);
                        notFound++;
                    }
                }
                
                // Attendre que toutes les opérations se terminent
                setTimeout(() => {
                    console.log(`\n📊 RÉSUMÉ DU TÉLÉCHARGEMENT:`);
                    console.log(`   ✅ Images téléchargées: ${updated}`);
                    console.log(`   ❌ Images non trouvées: ${notFound}`);
                    console.log(`   📁 Dossier: ${this.uploadPath}`);
                    
                    this.db.close();
                    resolve({ updated, notFound });
                }, 2000);
            });
        });
    }
}

// Exécution
async function main() {
    console.log('🚀 TÉLÉCHARGEMENT DES IMAGES AKUA DESIGN\n');
    console.log('=' .repeat(50));
    
    const downloader = new AkuaImageDownloader();
    
    try {
        await downloader.updateProductImages();
        console.log('\n🎉 Téléchargement terminé !');
    } catch (error) {
        console.error('❌ Erreur générale:', error);
    }
}

if (require.main === module) {
    main();
}
