const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

class AkuaDesignSync {
  constructor() {
    this.baseUrl = 'https://akuadesign.com';
    this.collectionUrl = '/collections/produits-pour-l-eau-douce';
    this.uploadPath = path.join(__dirname, 'uploads', 'images');
  const dbPath = path.join(__dirname, 'database.sqlite');
  this.db = new sqlite3.Database(dbPath);

    if (!fs.existsSync(this.uploadPath)) {
      fs.mkdirSync(this.uploadPath, { recursive: true });
    }

    this.headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    };
  }

  async fetchHtml(url) {
    try {
      const res = await axios.get(url, { timeout: 20000, headers: this.headers });
      return res.data;
    } catch (err) {
      console.error('HTTP error', url, err.message);
      return null;
    }
  }

  async listProductPaths() {
    console.log('🔎 Récupération de la page collection...');
    const html = await this.fetchHtml(this.baseUrl + this.collectionUrl);
    if (!html) return [];
    const $ = cheerio.load(html);

    const links = new Set();

    // Collect selectors that commonly contain product links
    const selectors = [
      'a[href*="/products/"]',
      '.product-card a',
      '.grid-item a',
      '.product__link',
      '.product-item a'
    ];

    selectors.forEach(sel => {
      $(sel).each((i, el) => {
        const href = $(el).attr('href');
        if (href && href.includes('/products/')) {
          const clean = href.split('?')[0];
          links.add(clean);
        }
      });
    });

    const arr = Array.from(links);
    console.log(`   ${arr.length} liens produits trouvés`);
    return arr;
  }

  async findThumbnailOnProductPage(productPath) {
    const url = this.baseUrl + productPath;
    const html = await this.fetchHtml(url);
    if (!html) return null;
    const $ = cheerio.load(html);

    // Try specific thumbnail selectors (bottom-left / thumbnails under main image)
    const thumbSelectors = [
      '.product__thumbnails img',
      '.product-thumbnails img',
      '.thumbnails img',
      '.product-single__thumbs img',
      '.product__media-list img',
      '.product__media img',
      '.product-single__media img',
      '.js-thumb img',
      '.gallery__thumb img',
      '.product__gallery img'
    ];

    for (const sel of thumbSelectors) {
      const imgs = $(sel);
      if (imgs.length > 0) {
        // Prefer the first thumbnail that is not a logo/icon
        for (let i = 0; i < imgs.length; i++) {
          const img = imgs.eq(i);
          const src = img.attr('data-src') || img.attr('data-lazy') || img.attr('src');
          if (src && !src.includes('logo') && !src.includes('icon')) {
            return src;
          }
        }
      }
    }

    // If not found, try to locate description area and look for nearby images (user requested: bottom-left under description)
    const descCandidates = $('*[class*="description"], *[id*="description"], .product-description, .rte');
    if (descCandidates.length > 0) {
      let found = null;
      descCandidates.each((i, el) => {
        const $el = $(el);
        // look for images inside the description
        const innerImg = $el.find('img').last();
        if (innerImg && innerImg.attr('src')) {
          found = innerImg.attr('src');
          return false;
        }
        // look for images before the description
        const prevImg = $el.prevAll('img').first();
        if (prevImg && prevImg.attr('src')) {
          found = prevImg.attr('src');
          return false;
        }
      });
      if (found) return found;
    }

    // Fallback: search all images and pick the first product-like one
    let fallback = null;
    $('img').each((i, img) => {
      const src = $(img).attr('data-src') || $(img).attr('src') || $(img).attr('data-lazy');
      if (src && !src.includes('logo') && !src.includes('icon') && (src.includes('products') || src.includes('files') || src.includes('cdn') || src.includes('akuadesign'))) {
        fallback = src;
        return false;
      }
    });

    return fallback;
  }

  normalizeImageUrl(src) {
    if (!src) return null;
    if (src.startsWith('//')) src = 'https:' + src;
    else if (src.startsWith('/')) src = this.baseUrl + src;

    // try to favor high-res naming
    src = src.replace('_medium.', '_2048x.').replace('_small.', '_2048x.').replace('_compact.', '_2048x.');
    return src;
  }

  // remove accents and normalize for filenames / matching
  normalizeForCompare(s) {
    if (!s) return '';
    // decompose accents then remove them
    const stripped = s.normalize ? s.normalize('NFD').replace(/\p{Diacritic}/gu, '') : s.replace(/[\u0300-\u036f]/g, '');
    return String(stripped).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  }

  safeFilename(name) {
    const key = this.normalizeForCompare(name);
    return (key.substring(0, 60) || 'image') + '.jpg';
  }

  async downloadImage(imageUrl, filename) {
    try {
      const res = await axios({ url: imageUrl, method: 'GET', responseType: 'stream', timeout: 30000, headers: this.headers });
      const filePath = path.join(this.uploadPath, filename);
      const writer = fs.createWriteStream(filePath);
      res.data.pipe(writer);
      return new Promise((resolve, reject) => {
        writer.on('finish', () => resolve(filePath));
        writer.on('error', reject);
      });
    } catch (err) {
      console.error('Téléchargement échoué', imageUrl, err.message);
      return null;
    }
  }

  async findProductRecord(name, productPath) {
    // Build an in-memory map of Akua product normalized keys -> record
    if (!this._akuaMap) {
      this._akuaMap = {};
      const rows = await new Promise((res, rej) => {
        this.db.all("SELECT id, name, slug FROM products WHERE category LIKE '%Akua%' OR category LIKE '%Akua Design%' OR category LIKE '%AkuaDesign%'", (err, r) => {
          if (err) return rej(err);
          res(r || []);
        });
      });

      rows.forEach(r => {
        const n1 = this.normalizeForCompare(r.name || '');
        if (n1) this._akuaMap[n1] = { id: r.id, name: r.name };
        if (r.slug) {
          const n2 = this.normalizeForCompare(r.slug);
          if (n2) this._akuaMap[n2] = { id: r.id, name: r.name };
        }
      });
    }

    const slug = productPath.split('/').filter(Boolean).pop() || '';
    const keyName = this.normalizeForCompare(name || '');
    const keySlug = this.normalizeForCompare(slug || '');

    // debug logs
    try {
      console.log('   (debug) akuaMap size=', Object.keys(this._akuaMap).length);
      // show a few keys
      console.log('   (debug) sample keys=', Object.keys(this._akuaMap).slice(0,8));
      console.log('   (debug) checking keyName=', keyName, ' keySlug=', keySlug);
    } catch (e) { /* ignore */ }

    if (this._akuaMap[keyName]) return this._akuaMap[keyName];
    if (this._akuaMap[keySlug]) return this._akuaMap[keySlug];

    // Try fuzzy includes match
    for (const k of Object.keys(this._akuaMap)) {
      if (k.includes(keyName) || keyName.includes(k) || k.includes(keySlug) || keySlug.includes(k)) {
        return this._akuaMap[k];
      }
    }

    return null;
  }

  updateProductImageInDb(productId, relativePath) {
    return new Promise((resolve) => {
      this.db.run('UPDATE products SET imageUrl = ?, images = ? WHERE id = ?', [relativePath, JSON.stringify([relativePath]), productId], (err) => {
        if (err) console.error('DB update error', err.message);
        resolve(!err);
      });
    });
  }

  async run() {
    const productPaths = await this.listProductPaths();
    let updated = 0, failed = 0;

    for (const ppath of productPaths) {
      try {
        console.log('\n➡️ Traitement:', ppath);
        const thumb = await this.findThumbnailOnProductPage(ppath);
        if (!thumb) {
          console.log('   ❌ Aucune miniature trouvée');
          failed++;
          continue;
        }

        const imageUrl = this.normalizeImageUrl(thumb);
        if (!imageUrl) { failed++; continue; }

        // derive name from product page title
        const html = await this.fetchHtml(this.baseUrl + ppath);
        const $ = cheerio.load(html || '');
        const title = $('h1').first().text().trim() || $('title').text().trim() || ppath.split('/').pop();

        const filename = this.safeFilename(title);
        const local = await this.downloadImage(imageUrl, filename);
        if (!local) { failed++; continue; }

        const relative = `uploads/images/${filename}`;

        const record = await this.findProductRecord(title, ppath);
        if (!record) {
          console.log('   ⚠️ Produit introuvable en DB pour:', title);
          failed++;
          continue;
        }

        const ok = await this.updateProductImageInDb(record.id, relative);
        if (ok) {
          console.log('   ✅ Image appliquée pour', record.name);
          updated++;
        } else {
          failed++;
        }

        await new Promise(r => setTimeout(r, 1200));
      } catch (err) {
        console.error('Erreur boucle produit', err.message);
        failed++;
      }
    }

    console.log('\n📊 Résultat: mise à jour:', updated, 'échecs:', failed);
    this.db.close();
  }
}

if (require.main === module) {
  (new AkuaDesignSync()).run();
}
