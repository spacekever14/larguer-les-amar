const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const dbPath = path.join(__dirname, 'database.sqlite');
const jsonPath = path.join(__dirname, 'larguerlesamar-products.json');

async function downloadImage(imageUrl, productName) {
  if (!imageUrl) return null;

  try {
    const response = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
      timeout: 10000,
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
    const ext = path.extname(imageUrl) || '.jpg';
    const filename = `larguerlesamar-${Date.now()}-${Math.round(Math.random() * 1E9)}${ext}`;
    const filepath = path.join(uploadDir, filename);

    // Save image
    fs.writeFileSync(filepath, response.data);

    return `/uploads/images/${filename}`;
  } catch (error) {
    console.error(`❌ Error downloading image for ${productName}:`, error.message);
    return null;
  }
}

async function importLarguerLesAmarProducts() {
  const skipImages = process.argv.includes('--no-images') || process.env.SKIP_IMAGES === '1';
  // Check if scraped data exists
  if (!fs.existsSync(jsonPath)) {
    console.error('❌ Scraped data file not found. Please run scrape-larguerlesamar.js first.');
    return;
  }

  // Read the scraped products
  const productsData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

  const db = new sqlite3.Database(dbPath);

  console.log('🚀 Starting import of LarguerLesAmar products...');

  let imported = 0;
  let skipped = 0;
  let errors = 0;

  for (let i = 0; i < productsData.length; i++) {
    const product = productsData[i];

    console.log(`${i + 1}/${productsData.length} - Processing: ${product.name}`);

    // Skip if no name or if it's a placeholder/empty product
    if (!product.name || product.name.trim() === '' || product.name.toLowerCase().includes('product not found')) {
      console.log(`⚠️  Skipping empty/invalid product: ${product.name}`);
      skipped++;
      continue;
    }

    // Check if product already exists (by name)
    const existing = await new Promise((resolve) => {
      db.get('SELECT id FROM products WHERE name = ? AND category = ?', [product.name, 'Poissons'], (err, row) => {
        resolve(row);
      });
    });

    if (existing) {
      console.log(`⚠️  Product ${product.name} already exists in Poissons category, skipping...`);
      skipped++;
      continue;
    }

    try {
      // Image handling: optionally skip downloads and use placeholder
      let localImageUrl = null;
      if (!skipImages && product.imageUrl && product.imageUrl.trim() !== '') {
        console.log(`📸 Downloading image for ${product.name}...`);
        localImageUrl = await downloadImage(product.imageUrl, product.name);
        if (localImageUrl) {
          console.log(`✅ Image downloaded: ${localImageUrl}`);
        }
      } else {
        // Use placeholder when skipping images or when no remote URL
        localImageUrl = '/images/placeholder-fish.jpg';
      }

      // Prepare product data
      const productData = {
        name: product.name.trim(),
        description: product.description || 'Description non disponible',
        price: parseFloat(product.price) || 0,
        wholesalePrice: (parseFloat(product.price) || 0) * 0.8, // 80% of retail price
        category: 'Poissons',
        subcategory: product.category || 'Poissons',
        stock: parseInt(product.stock) || 10,
        minOrder: 1,
        status: product.stock > 0 ? 'active' : 'inactive',
        imageUrl: localImageUrl || '/images/placeholder-fish.jpg',
        tags: JSON.stringify(['poisson', 'aquarium', 'larguerlesamar']),
        featured: false,
        hasVariants: false,
        customCategoryId: null
      };

      // Insert new product
      const result = await new Promise((resolve) => {
        db.run(`INSERT INTO products (
          name, description, price, wholesalePrice, category, subcategory,
          stock, minOrder, status, imageUrl, tags, featured, hasVariants, customCategoryId, createdAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
        [
          productData.name,
          productData.description,
          productData.price,
          productData.wholesalePrice,
          productData.category,
          productData.subcategory,
          productData.stock,
          productData.minOrder,
          productData.status,
          productData.imageUrl,
          productData.tags,
          productData.featured,
          productData.hasVariants,
          productData.customCategoryId
        ], function(err) {
          resolve({ success: !err, id: this.lastID, error: err });
        });
      });

      if (result.success) {
        console.log(`✅ ${product.name} imported successfully (ID: ${result.id})`);
        imported++;
      } else {
        console.error(`❌ Error importing ${product.name}:`, result.error);
        errors++;
      }

      // Add a small delay between imports
      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Unexpected error importing ${product.name}:`, error);
      errors++;
    }
  }

  db.close((err) => {
    if (err) {
      console.error('❌ Error closing database:', err);
    } else {
      console.log(`\n🎉 Import completed!`);
      console.log(`📊 Summary:`);
      console.log(`   ✅ Imported: ${imported}`);
      console.log(`   ⚠️  Skipped: ${skipped}`);
      console.log(`   ❌ Errors: ${errors}`);
      console.log(`   📦 Total processed: ${productsData.length}`);
    }
  });
}

importLarguerLesAmarProducts().catch(console.error);
