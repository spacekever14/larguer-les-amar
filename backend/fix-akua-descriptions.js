const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('database.sqlite');

// Descriptions correctes pour chaque produit spécifique
const correctDescriptions = {
    11: { // Savon À Main Pour Aquarium
        name: 'Savon À Main Pour Aquarium',
        description: 'Savon spécialisé AkuaDesign pour le nettoyage des mains après manipulation d\'aquarium. Formule sans résidus nocifs, sûre pour l\'environnement aquatique. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    },
    12: { // Algae - Delete
        name: 'Algae - Delete',
        description: 'Solution professionnelle AkuaDesign pour le traitement et l\'élimination des algues dans les aquariums d\'eau douce. Formule concentrée efficace pour maintenir un environnement aquatique sain et cristallin. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    },
    13: { // Plant Dip - Delete
        name: 'Plant Dip - Delete',
        description: 'Traitement AkuaDesign spécialement conçu pour désinfecter et préparer les plantes aquatiques avant leur introduction dans l\'aquarium. Élimine les parasites et bactéries nuisibles. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    },
    14: { // GARLIC - Food
        name: 'GARLIC - Food',
        description: 'Supplément nutritionnel AkuaDesign à base d\'ail pour aquarium d\'eau douce. Renforce naturellement le système immunitaire des poissons et améliore leur appétit. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    },
    15: { // Delete Tools - Delete
        name: 'Delete Tools - Delete',
        description: 'Nettoyant AkuaDesign pour outils et équipements d\'aquarium. Désinfecte efficacement tout le matériel aquariophile sans laisser de résidus toxiques. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    },
    16: { // Chlor - Delete
        name: 'Chlor - Delete',
        description: 'Neutralisant de chlore AkuaDesign pour aquarium d\'eau douce. Élimine instantanément le chlore et les chloramines de l\'eau du robinet, rendant l\'eau sûre pour vos poissons. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    },
    17: { // Green Sea Weed - Food
        name: 'Green Sea Weed - Food',
        description: 'Complément alimentaire AkuaDesign aux algues vertes pour poissons d\'eau douce. Source naturelle de vitamines et minéraux essentiels pour une nutrition optimale. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    },
    18: { // Plant Dip 16oz - Delete
        name: 'Plant Dip 16oz - Delete',
        description: 'Traitement AkuaDesign spécialement conçu pour désinfecter et préparer les plantes aquatiques avant leur introduction dans l\'aquarium. Format économique 16oz. Élimine les parasites et bactéries nuisibles. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    },
    19: { // FISH DIP #1 - Health
        name: 'FISH DIP #1 - Health',
        description: 'Bain thérapeutique AkuaDesign pour le traitement préventif et curatif des poissons d\'eau douce. Aide à combattre les infections et renforce le système immunitaire des poissons. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    },
    20: { // SPOT ALGAE - DELETE
        name: 'SPOT ALGAE - DELETE',
        description: 'Traitement ciblé AkuaDesign contre les algues ponctuelles sur les vitres et décors d\'aquarium. Application précise pour un nettoyage efficace des taches d\'algues tenaces. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    },
    21: { // HAZE - Delete
        name: 'HAZE - Delete',
        description: 'Clarificateur d\'eau AkuaDesign pour éliminer la turbidité et les particules en suspension dans l\'aquarium d\'eau douce. Rend l\'eau cristalline rapidement et efficacement. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    },
    22: { // Iron - Additive
        name: 'Iron - Additive',
        description: 'Additif AkuaDesign riche en fer et nutriments essentiels pour aquarium d\'eau douce. Favorise la croissance des plantes aquatiques et maintient l\'équilibre biologique. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    },
    23: { // PLANT GLUUV & STYLET UV
        name: 'PLANT GLUUV & STYLET UV',
        description: 'Système de traitement UV AkuaDesign pour aquarium d\'eau douce. Élimine les bactéries, virus et algues unicellulaires pour un environnement sain. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    },
    24: { // POND PLANT BOOSTER - ADDITIVE
        name: 'POND PLANT BOOSTER - ADDITIVE',
        description: 'Stimulant de croissance AkuaDesign pour plantes aquatiques en bassin et aquarium. Formule concentrée en nutriments pour une végétation luxuriante et une croissance accélérée. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    },
    25: { // FISH DIP #2 - Health
        name: 'FISH DIP #2 - Health',
        description: 'Bain thérapeutique AkuaDesign #2 pour le traitement spécialisé et curatif des poissons d\'eau douce. Formule avancée pour combattre les infections persistantes et renforcer le système immunitaire. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    },
    26: { // PH Moins - Additive
        name: 'PH Moins - Additive',
        description: 'Conditionneur d\'eau AkuaDesign conçu pour diminuer et stabiliser le pH des aquariums d\'eau douce. Assure un environnement optimal pour vos poissons et plantes. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    },
    27: { // PH Plus - Additive
        name: 'PH Plus - Additive',
        description: 'Conditionneur d\'eau AkuaDesign conçu pour augmenter et stabiliser le pH des aquariums d\'eau douce. Assure un environnement optimal pour vos poissons et plantes. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    },
    28: { // Meth Blue - Health
        name: 'Meth Blue - Health',
        description: 'Traitement médical AkuaDesign au bleu de méthylène pour aquarium d\'eau douce. Antiseptique et antifongique pour le soin des poissons malades. Fabrication canadienne de haute qualité, respectueuse de l\'environnement aquatique. Compatible avec tous types de poissons d\'eau douce.'
    }
};

// Fonction pour mettre à jour une description
function updateProductDescription(productId, newDescription) {
    return new Promise((resolve, reject) => {
        const sql = `UPDATE products SET description = ? WHERE id = ?`;
        
        db.run(sql, [newDescription, productId], function(err) {
            if (err) {
                console.error(`❌ Erreur lors de la mise à jour du produit ${productId}:`, err.message);
                reject(err);
            } else {
                console.log(`✅ Description corrigée pour le produit ID ${productId}`);
                resolve();
            }
        });
    });
}

// Fonction principale pour corriger toutes les descriptions
async function correctAllDescriptions() {
    console.log('🔧 CORRECTION DES DESCRIPTIONS AKUADESIGN...\n');
    
    let successCount = 0;
    let errorCount = 0;
    
    for (const [productId, productData] of Object.entries(correctDescriptions)) {
        try {
            console.log(`📝 Correction du produit ID ${productId}: ${productData.name}`);
            await updateProductDescription(parseInt(productId), productData.description);
            successCount++;
            
            // Petite pause
            await new Promise(resolve => setTimeout(resolve, 100));
            
        } catch (error) {
            console.error(`❌ Erreur pour le produit ${productId}:`, error.message);
            errorCount++;
        }
    }
    
    console.log('\n🎉 CORRECTION TERMINÉE !');
    console.log(`✅ Descriptions corrigées: ${successCount}`);
    console.log(`❌ Erreurs: ${errorCount}`);
    
    db.close((err) => {
        if (err) {
            console.error('❌ Erreur lors de la fermeture de la base:', err.message);
        } else {
            console.log('✅ Base de données fermée correctement');
        }
    });
}

// Démarrer la correction
correctAllDescriptions().catch(error => {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
});
