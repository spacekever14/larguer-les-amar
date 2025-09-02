const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

// Basic English to French translation dictionary for common aquarium terms
const translationDict = {
  'System': 'Système',
  'Reef': 'Récif',
  'Rock': 'Roche',
  'Power': 'Puissance',
  'Rack': 'Support',
  'Full': 'Complet',
  'Genesis': 'Genèse',
  'Booster': 'Booster',
  'Refuel': 'Recharger',
  'Colors': 'Couleurs',
  'Medic': 'Médecin',
  'Primer': 'Apprêt',
  'Shot': 'Dose',
  'Single': 'Simple',
  'Pro': 'Pro',
  'Nano': 'Nano',
  'Glue': 'Colle',
  'Grenade': 'Grenade',
  'Acids': 'Acides',
  'Plus': 'Plus',
  'Scope': 'Portée',
  'Polyp': 'Polype',
  'Carbon': 'Carbone',
  'One': 'Un',
  'V2': 'V2',
  'Upgrade': 'Mise à niveau',
  'Lens': 'Lentille',
  'Roids': 'Roides'
};

function translateToFrench(text) {
  if (!text) return '';
  let translated = text;
  Object.keys(translationDict).forEach(english => {
    const french = translationDict[english];
    const regex = new RegExp(`\\b${english}\\b`, 'gi');
    translated = translated.replace(regex, french);
  });
  return translated;
}

const URL = 'https://www.polyplab.com/collections/all-products';

async function scrapePolyplab() {
  try {
    console.log('Fetching Polyplab products...');
    const response = await axios.get(URL);
    const $ = cheerio.load(response.data);

    const products = [];

    // Parse product links - look for product cards or links
    $('.product-item, .product-card, .grid-item').each((i, el) => {
      const $el = $(el);
      const link = $el.find('a').attr('href') || $el.attr('href');
      const name = $el.find('.product-title, .title, h3, h4').text().trim() ||
                   $el.find('img').attr('alt') || '';
      const price = $el.find('.price, .product-price').text().trim() ||
                    $el.text().match(/\$[\d.]+/)?.[0] || '';

      if (name && link && link.includes('/products/')) {
        if (!products.find(p => p.name === name)) {
          products.push({
            name,
            price,
            image: '',
            link: link.startsWith('http') ? link : 'https://www.polyplab.com' + link,
            description: '',
            variations: []
          });
        }
      }
    });

    // Fallback: parse all product links if no products found
    if (products.length === 0) {
      $('a[href*="/products/"]').each((i, el) => {
        const $el = $(el);
        const link = $el.attr('href');
        const text = $el.text().trim();
        if (text && link && link.includes('/products/')) {
          // Clean up the text
          const cleanText = text.replace(/<[^>]*>/g, '').trim();
          const priceMatch = cleanText.match(/\$[\d.]+/);
          const price = priceMatch ? priceMatch[0] : '';
          const name = cleanText.replace(/\$[\d.]+\s*/, '').replace(/\s*\|\s*\/$/, '').trim();
          if (name && !products.find(p => p.name === name)) {
            products.push({
              name,
              price,
              image: '',
              link: 'https://www.polyplab.com' + link,
              description: '',
              variations: []
            });
          }
        }
      });
    }

    console.log(`Found ${products.length} products`);

    // Fetch details for each product
    for (let product of products) {
      try {
        console.log(`Fetching details for ${product.name}...`);
        const res = await axios.get(product.link);
        const $$ = cheerio.load(res.data);

        // Try different selectors for description
        product.description = $$('.product-description, .description, .product-details, .product-content').text().trim() ||
                             $$('meta[name="description"]').attr('content') || '';

        // Try to find image
        const imgSrc = $$('.product-image img, .product-gallery img, .main-image img').attr('src');
        if (imgSrc) {
          product.image = imgSrc.startsWith('http') ? imgSrc : 'https://www.polyplab.com' + imgSrc;
        }

        // Variations - try different selectors
        $$('.variant-option, .option-selector, .product-variants select option, .size-selector').each((j, opt) => {
          const variant = $$(opt).text().trim();
          if (variant && variant !== 'Select' && variant !== 'Choose') {
            product.variations.push(variant);
          }
        });

        console.log(`Fetched details for ${product.name}: desc length ${product.description.length}, variations: ${product.variations.length}`);
      } catch (e) {
        console.error(`Error fetching ${product.link}:`, e.message);
      }
    }

    // Clean up names and prices after fetching
    products.forEach(product => {
      // Clean name
      product.name = product.name.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();

      // Extract price from name if not found
      if (!product.price) {
        const priceMatch = product.name.match(/\$[\s\d.]+/);
        if (priceMatch) {
          product.price = priceMatch[0].replace(/\s+/g, '');
          product.name = product.name.replace(/\$[\s\d.]+\s*$/, '').trim();
        }
      }

      // Translate description to French only
      product.description_fr = translateToFrench(product.description);

      // Clean description
      product.description = product.description.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
      product.description = product.description.replace(/window\.addEventListener.*$/, '').trim();
      product.description_fr = product.description_fr.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
      product.description_fr = product.description_fr.replace(/window\.addEventListener.*$/, '').trim();
    });

    // Save to file
    fs.writeFileSync(path.join(__dirname, 'polyplab-products.json'), JSON.stringify(products, null, 2));
    console.log('Saved to polyplab-products.json');

  } catch (error) {
    console.error('Error scraping:', error.message);
  }
}

scrapePolyplab();
