const sqlite3 = require('sqlite3').verbose();
const axios = require('axios');
const cheerio = require('cheerio');
const url = require('url');

const COLLECTION_URL = 'https://akuadesign.com/collections/produits-pour-l-eau-salee';
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/111 Safari/537.36';

function absoluteHref(href, base) {
  if (!href) return null;
  try { return new url.URL(href, base).toString(); } catch (e) { return null; }
}

async function fetchHtml(pageUrl) {
  try {
    const resp = await axios.get(pageUrl, { headers: { 'User-Agent': USER_AGENT }, timeout: 15000 });
    return resp.data;
  } catch (err) {
    console.warn(`⚠️  Erreur HTTP pour ${pageUrl}: ${err.message}`);
    return null;
  }
}

async function extractProductUrlsFromCollection(collectionHtml) {
  const $ = cheerio.load(collectionHtml);
  const links = new Set();

  // Chercher tous les liens contenant /products/ (robuste si la structure change)
  $('a[href*="/products/"]').each((i, el) => {
    const href = $(el).attr('href');
    const abs = absoluteHref(href, COLLECTION_URL);
    if (abs && abs.includes('/products/')) {
      // éviter les liens vers variantes ou ancres
      const clean = abs.split('?')[0].split('#')[0];
      links.add(clean);
    }
  });

  return Array.from(links);
}

async function getProductDetails(productUrl) {
  const html = await fetchHtml(productUrl);
  if (!html) return null;
  const $ = cheerio.load(html);

  // Title heuristics
  let name = $('h1.product-single__title').first().text().trim() || $('h1').first().text().trim();
  if (!name) {
    // fallback: meta og:title
    name = $('meta[property="og:title"]').attr('content') || '';
    name = name.trim();
  }

  // Description: reuse selectors from existing script
  const selectors = [
    '.product-description',
    '.product__description',
    '.product-content',
    '.product-details',
    '.description',
    '.product-single__description',
    '[data-description]',
    '.rte',
    '.product__text',
    '.product-single__meta',
  ];

  let description = '';
  for (const sel of selectors) {
    const el = $(sel);
    if (el && el.length) {
      // remove script/style/noscript/iframe/button/form elements before extracting text
      const cleaned = el.clone();
      cleaned.find('script, style, noscript, iframe, button, form, svg').remove();
      description = cleaned.text().trim();
      // if the resulting text seems meaningful, stop
      if (description && description.length > 10) break;
    }
  }

  if (!description) {
    description = $('meta[name="description"]').attr('content') || $('meta[property="og:description"]').attr('content') || '';
  }

  // Clean description
  if (description) {
    description = description.replace(/\s+/g, ' ').replace(/\n+/g, ' ').trim().substring(0, 2000);
  }

  // Image heuristics: try common selectors, otherwise og:image
  let imageUrl = '';
  const imgCandidates = [];

  // Try product gallery images
  $('.product-single__photo img, .product__photo img, .product-media img, img.product-featured-image, .product__thumb img').each((i, el) => {
    const src = $(el).attr('src') || $(el).attr('data-src') || $(el).attr('data-lazy');
    if (src) imgCandidates.push(src);
  });

  // Try main image selectors
  const mainImg = $('img#ProductPhotoImg, img.product-featured-image, img.zoomImg').first();
  if (mainImg && mainImg.length) {
    const src = mainImg.attr('src') || mainImg.attr('data-src');
    if (src) imgCandidates.unshift(src);
  }

  if (!imgCandidates.length) {
    const og = $('meta[property="og:image"]').attr('content') || $('meta[name="twitter:image"]').attr('content');
    if (og) imgCandidates.push(og);
  }

  // normalize to absolute and prefer largest by URL pattern
  const absCandidates = imgCandidates.map(s => absoluteHref(s, productUrl)).filter(Boolean);
  if (absCandidates.length) {
    // prefer images that contain '2048' or 'large' or not contain '_small' or 'thumb'
    absCandidates.sort((a, b) => {
      const score = (u) => (/(2048|1024|large|_2048x|_1024x)/i.test(u) ? 2 : 0) - (/(_small|_thumb|_100x)/i.test(u) ? 1 : 0);
      return score(b) - score(a);
    });
    imageUrl = absCandidates[0];
  }

  if (imageUrl && imageUrl.startsWith('//')) imageUrl = 'https:' + imageUrl;

  return {
    name: name || null,
    description: description || null,
    imageUrl: imageUrl || null,
    url: productUrl
  };
}

async function importAkuaSaltwater() {
  console.log('🚀 Import AkuaDesign - Eaux salée — démarrage');
  const collHtml = await fetchHtml(COLLECTION_URL);
  if (!collHtml) {
    console.error('❌ Impossible de récupérer la page de collection');
    return;
  }

  const productUrls = await extractProductUrlsFromCollection(collHtml);
  console.log(`🔎 ${productUrls.length} produits trouvés sur la page de collection`);

  // Remove duplicates and prepare DB
  const uniqueUrls = Array.from(new Set(productUrls));

  const db = new sqlite3.Database('./database.sqlite');

  let added = 0;
  let skipped = 0;
  for (let i = 0; i < uniqueUrls.length; i++) {
    const pUrl = uniqueUrls[i];
    console.log(`\n📦 [${i + 1}/${uniqueUrls.length}] Traitement: ${pUrl}`);

    try {
      const details = await getProductDetails(pUrl);
      if (!details || !details.name) {
        console.warn(`⚠️  Détails introuvables pour ${pUrl}, saut.`);
        skipped++;
        continue;
      }

      const nameNormalized = details.name.trim();

      // Vérifier duplicata par nom (insensible à la casse)
      const exists = await new Promise((resolve) => {
        db.get('SELECT id, name FROM products WHERE LOWER(name) = LOWER(?)', [nameNormalized], (err, row) => {
          if (err) {
            console.warn('⚠️  Erreur SQL lors de la vérification du duplicata:', err.message);
            return resolve(false);
          }
          resolve(!!row);
        });
      });

      if (exists) {
        console.log(`⏭️  Produit déjà présent (doublon): ${nameNormalized} — non importé.`);
        skipped++;
        continue;
      }

      // Préparer les valeurs
      const price = 1.00;
      const wholesalePrice = 0.80 * price;
      const supplierPrice = 0.60 * price;
      const stock = 50;
      const lowStockThreshold = 10;
      const image = details.imageUrl || '/images/placeholder.jpg';

      // Insérer le produit
      await new Promise((resolve, reject) => {
        const sql = `INSERT INTO products (name, description, price, wholesalePrice, category, subcategory, stock, minOrder, imageUrl, images, lowStockThreshold, status, supplier, supplierPrice)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        const imagesJson = JSON.stringify(image ? [image] : []);

        db.run(sql, [
          nameNormalized,
          details.description || `Produit AkuaDesign - eau salée. Voir ${pUrl}`,
          price,
          wholesalePrice,
          'Akua Design',
          'Eaux salée',
          stock,
          1,
          image,
          imagesJson,
          lowStockThreshold,
          'active',
          'Akua Design',
          supplierPrice
        ], function(err) {
          if (err) {
            console.error('❌ Erreur lors de l\'insertion:', err.message);
            return reject(err);
          }
          console.log(`✅ Produit importé: ${nameNormalized} (ID: ${this.lastID})`);
          added++;
          resolve(this.lastID);
        });
      });

      // courte pause
      await new Promise(r => setTimeout(r, 900));

    } catch (err) {
      console.error('❌ Erreur inattendue:', err && err.message ? err.message : err);
      skipped++;
    }
  }

  console.log('\n🎉 Import terminé');
  console.log(`✅ Ajoutés: ${added}`);
  console.log(`⏭️  Ignorés / erreurs: ${skipped}`);

  db.close();
}

// Exécution
importAkuaSaltwater().catch(err => {
  console.error('Erreur fatale:', err);
  process.exit(1);
});
