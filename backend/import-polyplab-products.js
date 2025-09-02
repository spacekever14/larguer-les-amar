const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const jsonPath = path.join(__dirname, 'polyplab-products.json');

async function importPolyplabProducts() {
  // Read the scraped products
  const productsData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

  const db = new sqlite3.Database(dbPath);

  console.log('Starting import of Polyplab products...');

  let imported = 0;
  let skipped = 0;

  for (let i = 0; i < productsData.length; i++) {
    const product = productsData[i];

    console.log(`${i + 1}/${productsData.length} - Processing: ${product.name}`);

    // Check if product already exists
    const existing = await new Promise((resolve) => {
      db.get('SELECT id FROM products WHERE name = ?', [product.name], (err, row) => {
        resolve(row);
      });
    });

    if (existing) {
      console.log(`⚠️  Product ${product.name} already exists, skipping...`);
      skipped++;
      continue;
    }

    // Insert new product
    const result = await new Promise((resolve) => {
      db.run(`INSERT INTO products (
        name, description, price, wholesalePrice, category, subcategory,
        stock, minOrder, status, createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
      [
        product.name, // Use original English name
        product.description_fr || product.description, // Use French description if available
        parseFloat(product.price.replace('$', '')) || 0,
        (parseFloat(product.price.replace('$', '')) || 0) * 0.8, // Wholesale price at 80%
        'Polyp Lab', // Category
        'produits', // Subcategory
        10, // Default stock
        1,  // Minimum order
        'active'
      ], function(err) {
        resolve({ success: !err, id: this.lastID, error: err });
      });
    });

    if (result.success) {
      console.log(`✅ ${product.name} imported successfully`);
      imported++;
    } else {
      console.error(`❌ Error importing ${product.name}:`, result.error);
    }
  }

  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err);
    } else {
      console.log(`\n🎉 Import completed!`);
      console.log(`📊 Summary: ${imported} imported, ${skipped} skipped`);
    }
  });
}

importPolyplabProducts().catch(console.error);
