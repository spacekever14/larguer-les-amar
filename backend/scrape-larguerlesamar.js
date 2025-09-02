const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

async function scrapeLarguerLesAmarProducts() {
  const baseUrl = 'https://larguerlesamar.com';
  const categoryUrl = 'https://larguerlesamar.com/product-category/poissons';

  console.log('🚀 Starting to scrape LarguerLesAmar IN STOCK products with pagination...');

  try {
    // First, get the main category page to detect pagination
    const response = await axios.get(categoryUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    const $ = cheerio.load(response.data);

    // Detect pagination
    const paginationLinks = [];
    $('.pagination a, .page-numbers a, nav a').each((index, element) => {
      const href = $(element).attr('href');
      const text = $(element).text().trim();
      if (href && (text.match(/^\d+$/) || href.includes('/page/'))) {
        const pageUrl = href.startsWith('http') ? href : baseUrl + href;
        if (!paginationLinks.find(p => p.url === pageUrl)) {
          paginationLinks.push({
            url: pageUrl,
            number: parseInt(text) || 1
          });
        }
      }
    });

    // If no pagination found, try to find the last page number
    let totalPages = 1;
    if (paginationLinks.length > 0) {
      totalPages = Math.max(...paginationLinks.map(p => p.number));
    } else {
      // Try to find pagination info in other formats
      const pageInfo = $('.woocommerce-pagination, .pagination').text();
      const pageMatch = pageInfo.match(/Page \d+ of (\d+)/i) || pageInfo.match(/(\d+) pages?/i);
      if (pageMatch) {
        totalPages = parseInt(pageMatch[1]);
      }
    }

    console.log(`� Found ${totalPages} pages to scrape`);

    const allProducts = [];
    const processedUrls = new Set();

    // Scrape each page
    for (let page = 1; page <= totalPages; page++) {
      console.log(`� Scraping page ${page}/${totalPages}...`);

      let pageUrl;
      if (page === 1) {
        pageUrl = categoryUrl;
      } else {
        // Try different pagination URL formats
        const formats = [
          `${categoryUrl}/page/${page}/`,
          `${categoryUrl}?paged=${page}`,
          `${categoryUrl}/page/${page}`,
          `${baseUrl}/product-category/poissons/page/${page}/`
        ];

        for (const format of formats) {
          try {
            await axios.head(format, {
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
              },
              timeout: 5000
            });
            pageUrl = format;
            break;
          } catch (error) {
            continue;
          }
        }

        if (!pageUrl) {
          console.log(`⚠️  Could not find valid URL for page ${page}, skipping...`);
          continue;
        }
      }

      try {
        const pageResponse = await axios.get(pageUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          },
          timeout: 15000
        });

        const $page = cheerio.load(pageResponse.data);

        // Debug: Save page content for analysis
        if (page === 1) {
          fs.writeFileSync(path.join(__dirname, 'debug-page-1.html'), pageResponse.data);
          console.log('📄 Page 1 content saved to debug-page-1.html for analysis');
        }

        console.log(`📄 Page ${page} loaded, content length: ${pageResponse.data.length}`);

        const pageProducts = [];

        // Direct extraction using working selectors
        $page('h1.woocommerce-loop-product__title').each((index, element) => {
          const $titleElement = $page(element);
          const title = $titleElement.text().trim();

          // Find the closest product link
          const $productLink = $titleElement.closest('a');
          let href = $productLink.attr('href');

          // Check if product is out of stock from category page
          const $productContainer = $titleElement.closest('li.product');
          const isOutOfStockOnCategory = $productContainer.hasClass('out-of-stock') ||
                                       $productContainer.hasClass('stock-out') ||
                                       $productContainer.find('.out-of-stock').length > 0 ||
                                       $productContainer.find('.stock-out').length > 0;

          if (isOutOfStockOnCategory) {
            console.log(`⏭️  Skipped (Out of Stock on Category Page): ${title}`);
            return; // Skip this product
          }

          console.log(`  🔍 Processing: "${title}"`);

          // If no direct link, try to find it in the parent product container
          if (!href) {
            const $productContainer = $titleElement.closest('li.product');
            const $link = $productContainer.find('a.woocommerce-LoopProduct-link');
            href = $link.attr('href');
            console.log(`  🔗 Found link in container: ${href}`);
          } else {
            console.log(`  🔗 Found direct link: ${href}`);
          }

          if (href && title && (href.includes('/product/') || href.includes('/produit/')) && !href.includes('#') && title.length > 3) {
            const productUrl = href.startsWith('http') ? href : baseUrl + href;

            if (!processedUrls.has(productUrl)) {
              processedUrls.add(productUrl);
              pageProducts.push({
                url: productUrl,
                name: title
              });
              console.log(`  ✅ Found product: ${title}`);
            }
          }
        });

        // If no products found with direct method, try alternative selectors
        if (pageProducts.length === 0) {
          console.log(`⚠️  No products found with direct method, trying alternative selectors...`);

          // Find all product links on the page using correct selectors
          const selectors = [
            'li.product a.woocommerce-LoopProduct-link',
            'a.woocommerce-LoopProduct-link',
            '.woocommerce-loop-product__title',
            'h1.woocommerce-loop-product__title'
          ];

        console.log(`🔍 Searching for products on page ${page}...`);

        for (const selector of selectors) {
          $page(selector).each((index, element) => {
            const $element = $page(element);
            let href = $element.attr('href');
            let title = '';

            if (selector.includes('woocommerce-loop-product__title') || selector.includes('h1')) {
              title = $element.text().trim();
              // Find the parent product link
              href = $element.closest('a').attr('href') || $element.closest('li.product').find('a').first().attr('href');
            } else {
              title = $element.find('h1.woocommerce-loop-product__title').text().trim() ||
                     $element.attr('title') ||
                     $element.text().trim();
            }

            if (href && title && (href.includes('/product/') || href.includes('/produit/')) && !href.includes('#') && title.length > 3) {
              const productUrl = href.startsWith('http') ? href : baseUrl + href;

              if (!processedUrls.has(productUrl)) {
                processedUrls.add(productUrl);
                pageProducts.push({
                  url: productUrl,
                  name: title
                });
                console.log(`  ✅ Found: ${title}`);
              }
            }
          });
        }
        }

        console.log(`🔍 Found ${pageProducts.length} products on page ${page}`);
        allProducts.push(...pageProducts);

        // Add delay between pages to be respectful
        if (page < totalPages) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }

      } catch (error) {
        console.error(`❌ Error scraping page ${page}:`, error.message);
      }
    }

    console.log(`📦 Total unique products found across all pages: ${allProducts.length}`);

    // Remove duplicates based on URL
    const uniqueProducts = allProducts.filter((product, index, self) =>
      index === self.findIndex(p => p.url === product.url)
    );

    console.log(`🎯 Final unique products: ${uniqueProducts.length}`);

    const products = uniqueProducts;

    // Scrape individual product details
    const detailedProducts = [];

    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      console.log(`🔎 Scraping product ${i + 1}/${products.length}: ${product.name}`);

      try {
        const productResponse = await axios.get(product.url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          },
          timeout: 10000
        });

        const $product = cheerio.load(productResponse.data);

        // Extract product information
        const name = $product('.product-title, h1.entry-title, .woocommerce-product-details__short-description').first().text().trim() ||
                    $product('h1').first().text().trim() ||
                    product.name;

        // Get description
        let description = '';
        const descriptionSelectors = [
          '.woocommerce-product-details__short-description',
          '.product-short-description',
          '.entry-content p',
          '.woocommerce-Tabs-panel--description p',
          '.product-description p',
          '.tab-content p'
        ];

        for (const selector of descriptionSelectors) {
          const descElement = $product(selector).first();
          if (descElement.length > 0) {
            description = descElement.text().trim();
            if (description.length > 10) break; // If we have a substantial description, use it
          }
        }

        // Fallback to any paragraph content
        if (!description || description.length < 10) {
          description = $product('p').first().text().trim();
        }

        // Get price
        let price = 0;
        const priceText = $product('.price .woocommerce-Price-amount, .woocommerce-Price-amount, .price').first().text().trim();
        if (priceText) {
          const priceMatch = priceText.match(/[\d.,]+/);
          if (priceMatch) {
            price = parseFloat(priceMatch[0].replace(',', '.')) || 0;
          }
        }

        // Get image
        let imageUrl = '';
        const imageSelectors = [
          '.woocommerce-product-gallery__image img',
          '.product-images img',
          '.wp-post-image',
          'img[src*="product"]',
          '.gallery img'
        ];

        for (const selector of imageSelectors) {
          const img = $product(selector).first();
          if (img.length > 0) {
            imageUrl = img.attr('src') || img.attr('data-src') || '';
            if (imageUrl && !imageUrl.includes('placeholder') && !imageUrl.includes('no-image')) {
              if (!imageUrl.startsWith('http')) {
                imageUrl = imageUrl.startsWith('//') ? 'https:' + imageUrl : baseUrl + imageUrl;
              }
              break;
            }
          }
        }

        // Get stock status - improved detection
        let stock = 10; // Default stock
        let isOutOfStock = false;

        // Check for out of stock indicators in text
        const stockText = $product('.stock, .availability, .product-stock, .stock-status').text().trim().toLowerCase();
        if (stockText.includes('rupture') ||
            stockText.includes('out of stock') ||
            stockText.includes('indisponible') ||
            stockText.includes('épuisé') ||
            stockText.includes('non disponible') ||
            stockText.includes('sold out')) {
          stock = 0;
          isOutOfStock = true;
        }

        // Check for CSS classes indicating out of stock
        const outOfStockClasses = $product('.out-of-stock, .stock-out, .unavailable, .product-unavailable');
        if (outOfStockClasses.length > 0) {
          stock = 0;
          isOutOfStock = true;
        }

        // Check for "Add to Cart" button availability
        const addToCartBtn = $product('.add_to_cart_button, .single_add_to_cart_button');
        if (addToCartBtn.length > 0) {
          const btnText = addToCartBtn.text().trim().toLowerCase();
          if (btnText.includes('indisponible') ||
              btnText.includes('rupture') ||
              btnText.includes('épuisé') ||
              addToCartBtn.hasClass('disabled') ||
              addToCartBtn.is(':disabled')) {
            stock = 0;
            isOutOfStock = true;
          }
        }

        // If stock text contains numbers, try to parse them
        if (!isOutOfStock && stockText.includes('stock')) {
          const stockMatch = stockText.match(/(\d+)/);
          if (stockMatch) {
            stock = parseInt(stockMatch[1]) || 10;
          }
        }

        // Get category
        let category = 'Poissons';
        const categoryElements = $product('.posted_in a, .product-category a');
        if (categoryElements.length > 0) {
          category = categoryElements.first().text().trim() || 'Poissons';
        }

        const productData = {
          name: name,
          description: description,
          price: price,
          imageUrl: imageUrl,
          stock: stock,
          category: category,
          url: product.url,
          scrapedAt: new Date().toISOString()
        };

        // Only add products that are in stock
        if (stock > 0 && !isOutOfStock) {
          detailedProducts.push(productData);
          console.log(`✅ Added (In Stock): ${name} - $${price} - Stock: ${stock}`);
        } else {
          console.log(`⏭️  Skipped (Out of Stock): ${name} - Stock: ${stock} - OutOfStock: ${isOutOfStock}`);
        }

        // Add a small delay to be respectful to the server
        await new Promise(resolve => setTimeout(resolve, 1000));

      } catch (error) {
        console.error(`❌ Error scraping ${product.name}:`, error.message);
        // Still add the basic product info
        detailedProducts.push({
          name: product.name,
          description: 'Description non disponible',
          price: 0,
          imageUrl: '',
          stock: 0,
          category: 'Poissons',
          url: product.url,
          scrapedAt: new Date().toISOString()
        });
      }
    }

    // Save to JSON file
    const outputPath = path.join(__dirname, 'larguerlesamar-products.json');
    fs.writeFileSync(outputPath, JSON.stringify(detailedProducts, null, 2), 'utf8');

    console.log(`\n🎉 Scraping completed!`);
    console.log(`📊 Total products scraped: ${detailedProducts.length}`);
    console.log(`💾 Data saved to: ${outputPath}`);

    return detailedProducts;

  } catch (error) {
    console.error('❌ Error during scraping:', error.message);
    throw error;
  }
}

// Run the scraper
scrapeLarguerLesAmarProducts().catch(console.error);
