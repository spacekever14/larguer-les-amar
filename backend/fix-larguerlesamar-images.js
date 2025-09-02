const sqlite3 = require('sqlite3').verbose();
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');

async function fixProductImages() {
  const db = new sqlite3.Database(dbPath);

  console.log('🔧 Starting to fix product images for LarguerLesAmar products...');

  // Get all products in Poissons category with placeholder images
  const products = await new Promise((resolve) => {
    db.all('SELECT id, name, imageUrl FROM products WHERE category = ? AND imageUrl = ?',
      ['Poissons', '/images/placeholder-fish.jpg'], (err, rows) => {
      resolve(rows || []);
    });
  });

  console.log(`📸 Found ${products.length} products with placeholder images to fix`);

  let fixed = 0;
  let failed = 0;

  // Read the original scraped data to get the original image URLs
  const scrapedDataPath = path.join(__dirname, 'larguerlesamar-products.json');
  let scrapedData = [];

  try {
    scrapedData = JSON.parse(fs.readFileSync(scrapedDataPath, 'utf8'));
  } catch (error) {
    console.error('❌ Could not read scraped data file');
    return;
  }

  for (const product of products) {
    // Find the original scraped data for this product
    const originalData = scrapedData.find(p => p.name === product.name);

    if (!originalData || !originalData.imageUrl) {
      console.log(`⚠️  No original image URL found for ${product.name}`);
      failed++;
      continue;
    }

    try {
      console.log(`📸 Downloading image for ${product.name}...`);

      // Clean the URL by removing query parameters that cause issues
      let cleanUrl = originalData.imageUrl;
      if (cleanUrl.includes('?')) {
        cleanUrl = cleanUrl.split('?')[0];
      }

      const response = await axios.get(cleanUrl, {
        responseType: 'arraybuffer',
        timeout: 15000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });

      // Create uploads/images directory if it doesn't exist
      const uploadDir = path.join(__dirname, 'uploads', 'images');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      // Generate unique filename
      const ext = path.extname(cleanUrl) || '.jpg';
      const filename = `larguerlesamar-${Date.now()}-${Math.round(Math.random() * 1E9)}${ext}`;
      const filepath = path.join(uploadDir, filename);

      // Save image
      fs.writeFileSync(filepath, response.data);

      const localImageUrl = `/uploads/images/${filename}`;

      // Update the product in database
      await new Promise((resolve) => {
        db.run('UPDATE products SET imageUrl = ? WHERE id = ?',
          [localImageUrl, product.id], function(err) {
          resolve(!err);
        });
      });

      console.log(`✅ Image fixed for ${product.name}: ${localImageUrl}`);
      fixed++;

      // Add a small delay
      await new Promise(resolve => setTimeout(resolve, 1000));

    } catch (error) {
      console.error(`❌ Error fixing image for ${product.name}:`, error.message);
      failed++;
    }
  }

  db.close((err) => {
    if (err) {
      console.error('❌ Error closing database:', err);
    } else {
      console.log(`\n🎉 Image fixing completed!`);
      console.log(`📊 Summary:`);
      console.log(`   ✅ Fixed: ${fixed}`);
      console.log(`   ❌ Failed: ${failed}`);
      console.log(`   📦 Total processed: ${products.length}`);
    }
  });
}

fixProductImages().catch(console.error);
