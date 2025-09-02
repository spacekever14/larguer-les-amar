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

  $('a[href*="/products/"]').each((i, el) => {
    const href = $(el).attr('href');
    const abs = absoluteHref(href, COLLECTION_URL);
    if (abs && abs.includes('/products/')) {
      const clean = abs.split('?')[0].split('#')[0];
      links.add(clean);
    }
  });

  return Array.from(links);
}

async function extractCleanDescription(productUrl) {
  const html = await fetchHtml(productUrl);
  if (!html) return null;
  const $ = cheerio.load(html);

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
      const cleaned = el.clone();
      cleaned.find('script, style, noscript, iframe, button, form, svg').remove();
      // remove attributes like data-* or aria-*
      cleaned.find('*').each((i, node) => {
        const attribs = node.attribs || {};
        for (const a in attribs) {
          if (a && a.startsWith('data-')) delete node.attribs[a];
        }
      });
      description = cleaned.text().replace(/\s+/g, ' ').trim();
      if (description && description.length > 10) break;
    }
  }

  if (!description) {
    description = $('meta[name="description"]').attr('content') || $('meta[property="og:description"]').attr('content') || '';
  }

  if (description) description = description.substring(0, 4000).trim();
  return description || null;
}

async function extractName(productUrl) {
  const html = await fetchHtml(productUrl);
  if (!html) return null;
  const $ = cheerio.load(html);
  let name = $('h1.product-single__title').first().text().trim() || $('h1').first().text().trim();
  if (!name) {
    name = $('meta[property="og:title"]').attr('content') || '';
    name = name.trim();
  }
  return name || null;
}

async function repair() {
  console.log('🔧 Repair Akua descriptions — démarrage');
  const collHtml = await fetchHtml(COLLECTION_URL);
  if (!collHtml) {
    console.error('❌ Cannot fetch collection page');
    return;
  }

  const urls = await extractProductUrlsFromCollection(collHtml);
  console.log(`Found ${urls.length} product urls in collection`);

  const sourceDb = new sqlite3.Database('../database.sqlite');
  const serverDb = new sqlite3.Database('./database.sqlite');

  let updatedSource = 0;
  let updatedServer = 0;
  for (const p of urls) {
    try {
      const desc = await extractCleanDescription(p);
      const name = await extractName(p);
      if (!desc || !name) {
        console.log('Skipping (no name or description) for', p);
        continue;
      }

      // Update source DB by matching name (case-insensitive)
      await new Promise((resolve) => {
        sourceDb.get('SELECT id, name FROM products WHERE LOWER(name) = LOWER(?)', [name], (err, row) => {
          if (err) return resolve(null);
          resolve(row || null);
        });
      }).then(async (row) => {
        if (row) {
          await new Promise((res, rej) => {
            sourceDb.run('UPDATE products SET description = ? WHERE id = ?', [desc, row.id], function(err) {
              if (err) return rej(err);
              updatedSource++;
              console.log(`Updated source DB id=${row.id} name=${row.name}`);
              res();
            });
          });
        } else {
          console.log(`No match in source DB for name: "${name}"`);
        }
      }).catch(e => { console.warn('source update error', e && e.message ? e.message : e); });

      // Update server DB by matching name
      await new Promise((resolve) => {
        serverDb.get('SELECT id, name FROM products WHERE LOWER(name) = LOWER(?)', [name], (err, row) => {
          if (err) return resolve(null);
          resolve(row || null);
        });
      }).then(async (row) => {
        if (row) {
          await new Promise((res, rej) => {
            serverDb.run('UPDATE products SET description = ? WHERE id = ?', [desc, row.id], function(err) {
              if (err) return rej(err);
              updatedServer++;
              console.log(`Updated server DB id=${row.id} name=${row.name}`);
              res();
            });
          });
        } else {
          console.log(`No match in server DB for name: "${name}"`);
        }
      }).catch(e => { console.warn('server update error', e && e.message ? e.message : e); });

      // small delay
      await new Promise(r => setTimeout(r, 650));
    } catch (err) {
      console.warn('Error extracting for', p, err && err.message ? err.message : err);
    }
  }

  sourceDb.close();
  serverDb.close();
  console.log(`Repair complete. source updated: ${updatedSource}, server updated: ${updatedServer}`);
}

repair().catch(e => {
  console.error('Fatal', e);
});
