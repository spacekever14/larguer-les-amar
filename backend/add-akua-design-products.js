const sqlite3 = require('sqlite3').verbose();
const axios = require('axios');
const cheerio = require('cheerio');

// Ouvrir la base de données
const db = new sqlite3.Database('database.sqlite');

// Liste des produits AkuaDesign extraits de la page
const akuaDesignProducts = [
    {
        name: "Savon À Main Pour Aquarium",
        url: "https://akuadesign.com/products/savon-a-main-pour-aquarium",
        category: "Akua Design",
        subcategory: "Eaux douces"
    },
    {
        name: "Algae - Delete",
        url: "https://akuadesign.com/products/algae-delete",
        category: "Akua Design",
        subcategory: "Eaux douces"
    },
    {
        name: "Plant Dip - Delete",
        url: "https://akuadesign.com/products/plant-cleaner",
        category: "Akua Design",
        subcategory: "Eaux douces"
    },
    {
        name: "GARLIC - Food",
        url: "https://akuadesign.com/products/garlic",
        category: "Akua Design",
        subcategory: "Eaux douces"
    },
    {
        name: "Delete Tools - Delete",
        url: "https://akuadesign.com/products/devices-cleaner",
        category: "Akua Design",
        subcategory: "Eaux douces"
    },
    {
        name: "Chlor - Delete",
        url: "https://akuadesign.com/products/chlor",
        category: "Akua Design",
        subcategory: "Eaux douces"
    },
    {
        name: "Green Sea Weed - Food",
        url: "https://akuadesign.com/products/seed-weed",
        category: "Akua Design",
        subcategory: "Eaux douces"
    },
    {
        name: "Plant Dip 16oz - Delete",
        url: "https://akuadesign.com/products/plant-cleaner-16oz",
        category: "Akua Design",
        subcategory: "Eaux douces"
    },
    {
        name: "FISH DIP #1 - Health",
        url: "https://akuadesign.com/products/fish-injured-health-1",
        category: "Akua Design",
        subcategory: "Eaux douces"
    },
    {
        name: "SPOT ALGAE - DELETE",
        url: "https://akuadesign.com/products/spot-algae",
        category: "Akua Design",
        subcategory: "Eaux douces"
    },
    {
        name: "HAZE - Delete",
        url: "https://akuadesign.com/products/haze",
        category: "Akua Design",
        subcategory: "Eaux douces"
    },
    {
        name: "Iron - Additive",
        url: "https://akuadesign.com/products/fer",
        category: "Akua Design",
        subcategory: "Eaux douces"
    },
    {
        name: "PLANT GLUUV & STYLET UV",
        url: "https://akuadesign.com/products/plant-gluuv-stylet-uv",
        category: "Akua Design",
        subcategory: "Eaux douces"
    },
    {
        name: "POND PLANT BOOSTER - ADDITIVE",
        url: "https://akuadesign.com/products/pond-booster",
        category: "Akua Design",
        subcategory: "Eaux douces"
    },
    {
        name: "FISH DIP #2 - Health",
        url: "https://akuadesign.com/products/fish-dip-2-health-copie",
        category: "Akua Design",
        subcategory: "Eaux douces"
    },
    {
        name: "PH Moins - Additive",
        url: "https://akuadesign.com/products/ph-moins",
        category: "Akua Design",
        subcategory: "Eaux douces"
    },
    {
        name: "PH Plus - Additive",
        url: "https://akuadesign.com/products/ph-plus",
        category: "Akua Design",
        subcategory: "Eaux douces"
    },
    {
        name: "Meth Blue - Health",
        url: "https://akuadesign.com/products/meth-blue-health",
        category: "Akua Design",
        subcategory: "Eaux douces"
    }
];

// Fonction pour récupérer la description d'un produit
async function getProductDescription(url) {
    try {
        console.log(`🔍 Récupération des détails pour: ${url}`);
        const response = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            },
            timeout: 10000
        });
        
        const $ = cheerio.load(response.data);
        
        // Essayer plusieurs sélecteurs pour la description
        let description = '';
        
        // Sélecteurs possibles pour la description
        const selectors = [
            '.product-description',
            '.product__description',
            '.product-content',
            '.product-details',
            '.description',
            '.product-single__description',
            '[data-description]',
            '.rte',
            '.product__text'
        ];
        
        for (const selector of selectors) {
            const element = $(selector);
            if (element.length > 0) {
                description = element.text().trim();
                if (description && description.length > 10) {
                    break;
                }
            }
        }
        
        // Si aucune description trouvée, utiliser les méta-descriptions
        if (!description) {
            description = $('meta[name="description"]').attr('content') || 
                         $('meta[property="og:description"]').attr('content') || '';
        }
        
        // Nettoyage de la description
        if (description) {
            description = description
                .replace(/\s+/g, ' ')
                .replace(/\n+/g, ' ')
                .trim()
                .substring(0, 500); // Limiter à 500 caractères
        }
        
        return description || `Produit de qualité AkuaDesign pour aquarium d'eau douce. Solution professionnelle pour l'entretien et le soin de votre aquarium.`;
        
    } catch (error) {
        console.warn(`⚠️  Erreur lors de la récupération de ${url}:`, error.message);
        return `Produit de qualité AkuaDesign pour aquarium d'eau douce. Solution professionnelle pour l'entretien et le soin de votre aquarium.`;
    }
}

// Fonction pour ajouter un produit à la base de données
function addProduct(product, description) {
    return new Promise((resolve, reject) => {
        const sql = `INSERT INTO products (name, category, price, wholesalePrice, stock, description, supplierPrice, lowStockThreshold, status) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        
        const values = [
            product.name,
            product.subcategory, // Utiliser la sous-catégorie comme catégorie
            1.00, // Prix fixé à 1€ comme demandé
            0.80, // Prix de gros (80% du prix de vente)
            50, // Stock par défaut
            description,
            0.60, // Prix fournisseur (60% du prix de vente)
            10, // Seuil de stock faible
            'active' // Statut actif
        ];
        
        db.run(sql, values, function(err) {
            if (err) {
                console.error(`❌ Erreur lors de l'ajout de ${product.name}:`, err.message);
                reject(err);
            } else {
                console.log(`✅ Produit ajouté: ${product.name} (ID: ${this.lastID})`);
                resolve(this.lastID);
            }
        });
    });
}

// Fonction principale
async function importAkuaDesignProducts() {
    console.log('🚀 Début de l\'importation des produits AkuaDesign...');
    console.log(`📊 Nombre de produits à importer: ${akuaDesignProducts.length}`);
    
    let successCount = 0;
    let errorCount = 0;
    
    for (let i = 0; i < akuaDesignProducts.length; i++) {
        const product = akuaDesignProducts[i];
        console.log(`\n📦 [${i + 1}/${akuaDesignProducts.length}] Traitement: ${product.name}`);
        
        try {
            // Récupérer la description
            const description = await getProductDescription(product.url);
            console.log(`📝 Description récupérée: ${description.substring(0, 100)}...`);
            
            // Ajouter le produit à la base de données
            await addProduct(product, description);
            successCount++;
            
            // Pause entre les requêtes pour éviter la surcharge
            await new Promise(resolve => setTimeout(resolve, 1000));
            
        } catch (error) {
            console.error(`❌ Erreur lors du traitement de ${product.name}:`, error.message);
            errorCount++;
        }
    }
    
    console.log('\n🎉 IMPORTATION TERMINÉE !');
    console.log(`✅ Produits importés avec succès: ${successCount}`);
    console.log(`❌ Erreurs: ${errorCount}`);
    console.log(`📊 Total: ${akuaDesignProducts.length}`);
    
    // Fermer la base de données
    db.close((err) => {
        if (err) {
            console.error('❌ Erreur lors de la fermeture de la base:', err.message);
        } else {
            console.log('✅ Base de données fermée correctement');
        }
    });
}

// Démarrer l'importation
importAkuaDesignProducts().catch(error => {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
});
