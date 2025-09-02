const https = require('https');
const cheerio = require('cheerio');

console.log('🔍 RECHERCHE DES VRAIES URLS D\'IMAGES AKUA DESIGN\n');

// Liste des produits avec leurs URLs de page produit
const productPages = [
  {
    name: "Akua-Stands",
    url: "https://akuadesign.com/products/akua-stands"
  },
  {
    name: "Ciseaux De Coupe Droits",
    url: "https://akuadesign.com/products/straight-cutting-scissors"
  },
  {
    name: "Ciseaux/Pince De Coupe A Grande Poignée",
    url: "https://akuadesign.com/products/large-handle-cutting-shears"
  },
  {
    name: "Coupeur De Corail",
    url: "https://akuadesign.com/products/coral-cutters"
  },
  {
    name: "Coupeurs Régulier",
    url: "https://akuadesign.com/products/regular-cutters"
  }
];

function fetchPage(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          resolve(data);
        } else {
          reject(new Error(`HTTP ${res.statusCode}`));
        }
      });
    }).on('error', reject);
  });
}

async function findImageUrl(product) {
  try {
    console.log(`🔍 Recherche d'image pour: ${product.name}`);
    const html = await fetchPage(product.url);
    const $ = cheerio.load(html);

    // Chercher les images dans la page produit
    const images = [];
    $('img').each((i, elem) => {
      const src = $(elem).attr('src');
      if (src && src.includes('cdn/shop') && !src.includes('icon') && !src.includes('logo')) {
        // Convertir en URL absolue si nécessaire
        const fullUrl = src.startsWith('http') ? src : `https://akuadesign.com${src}`;
        images.push(fullUrl);
      }
    });

    if (images.length > 0) {
      console.log(`   ✅ Trouvé: ${images[0]}`);
      return images[0];
    } else {
      console.log(`   ❌ Aucune image trouvée`);
      return null;
    }
  } catch (error) {
    console.log(`   ❌ Erreur: ${error.message}`);
    return null;
  }
}

async function main() {
  const results = [];

  for (const product of productPages) {
    const imageUrl = await findImageUrl(product);
    results.push({
      name: product.name,
      image: imageUrl
    });
    // Attendre un peu entre les requêtes pour ne pas être bloqué
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log('\n📊 RÉSULTATS:');
  results.forEach(result => {
    console.log(`${result.name}: ${result.image || 'NON TROUVÉ'}`);
  });

  // Générer le script de correction
  const validResults = results.filter(r => r.image);
  if (validResults.length > 0) {
    console.log('\n🔧 SCRIPT DE CORRECTION À CRÉER:');
    console.log('const corrections = [');
    validResults.forEach(result => {
      console.log(`  { name: "${result.name}", image: "${result.image}" },`);
    });
    console.log('];');
  }
}

main().catch(console.error);
