const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// Fonction pour convertir SVG en une image compatible avec les navigateurs
function createCompatibleImage(productName, productId) {
  const fishData = identifyFishSpecies(productName);
  const { colors, bodyLength, bodyHeight, specialFeatures } = fishData;
  
  const centerX = 200;
  const centerY = 150;

  // Créer une image avec des balises compatibles navigateur
  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { margin: 0; padding: 0; width: 400px; height: 300px; }
    .fish-container { 
      width: 400px; 
      height: 300px; 
      background: linear-gradient(to bottom, #87CEEB, #4682B4);
      position: relative;
      overflow: hidden;
    }
    .fish-body {
      position: absolute;
      left: ${centerX - bodyLength/2}px;
      top: ${centerY - bodyHeight/2}px;
      width: ${bodyLength}px;
      height: ${bodyHeight}px;
      background: linear-gradient(45deg, ${colors.primary}, ${colors.secondary});
      border-radius: 50%;
      border: 2px solid ${colors.secondary};
    }
    .fish-head {
      position: absolute;
      left: ${centerX - bodyLength/3 - bodyHeight*0.8}px;
      top: ${centerY - bodyHeight*0.9/2}px;
      width: ${bodyHeight*1.6}px;
      height: ${bodyHeight*0.9}px;
      background: linear-gradient(45deg, ${colors.primary}, ${colors.secondary});
      border-radius: 50%;
      border: 2px solid ${colors.secondary};
    }
    .fish-eye {
      position: absolute;
      left: ${centerX - bodyLength/3 - 8}px;
      top: ${centerY - bodyHeight/6 - 8}px;
      width: 16px;
      height: 16px;
      background: white;
      border-radius: 50%;
      border: 1px solid ${colors.secondary};
    }
    .fish-eye::after {
      content: '';
      position: absolute;
      left: 3px;
      top: 3px;
      width: 6px;
      height: 6px;
      background: black;
      border-radius: 50%;
    }
    .fin-dorsal {
      position: absolute;
      left: ${centerX - bodyLength/6}px;
      top: ${centerY - bodyHeight/2 - 25}px;
      width: 0;
      height: 0;
      border-left: ${bodyLength/3}px solid transparent;
      border-right: ${bodyLength/6}px solid transparent;
      border-bottom: 25px solid ${colors.accent};
    }
    .fin-caudal {
      position: absolute;
      left: ${centerX + bodyLength/2}px;
      top: ${centerY - bodyHeight/3}px;
      width: 0;
      height: 0;
      border-left: 30px solid ${colors.accent};
      border-top: ${bodyHeight/6}px solid transparent;
      border-bottom: ${bodyHeight/6}px solid transparent;
    }
    .title-box {
      position: absolute;
      top: 10px;
      left: 10px;
      right: 10px;
      height: 50px;
      background: rgba(255,255,255,0.95);
      border-radius: 8px;
      border: 1px solid #2C3E50;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
    }
    .product-name {
      font-family: Georgia, serif;
      font-size: 16px;
      font-weight: bold;
      color: #2C3E50;
      margin: 0;
    }
    .store-name {
      font-family: Arial, sans-serif;
      font-size: 12px;
      color: #7F8C8D;
      margin: 0;
    }
  </style>
</head>
<body>
  <div class="fish-container">
    <div class="fish-body"></div>
    <div class="fish-head"></div>
    <div class="fish-eye"></div>
    <div class="fin-dorsal"></div>
    <div class="fin-caudal"></div>
    <div class="title-box">
      <p class="product-name">${productName}</p>
      <p class="store-name">LARGUER LES AMAR - Spécialiste Aquariophilie</p>
    </div>
  </div>
</body>
</html>`;
  
  const filename = `fish-${productId}-${productName.toLowerCase().replace(/[^a-z0-9]/g, '-')}.html`;
  const imagePath = path.join(__dirname, 'uploads', 'images', filename);
  
  fs.writeFileSync(imagePath, htmlContent);
  console.log(`🎨 Image HTML compatible créée: ${filename}`);
  
  return filename;
}

// Utilisons une approche plus simple : créer des images JPG réelles
function createSimpleProductImage(productName, productId) {
  const fishData = identifyFishSpecies(productName);
  
  // Créer un fichier de données pour générer l'image côté frontend
  const imageData = {
    productId: productId,
    productName: productName,
    colors: fishData.colors,
    bodyLength: fishData.bodyLength,
    bodyHeight: fishData.bodyHeight,
    specialFeatures: fishData.specialFeatures
  };
  
  const filename = `fish-data-${productId}.json`;
  const imagePath = path.join(__dirname, 'uploads', 'images', filename);
  
  fs.writeFileSync(imagePath, JSON.stringify(imageData, null, 2));
  console.log(`📊 Données poisson créées: ${filename}`);
  
  return filename;
}

// Base de données simplifiée pour l'identification
function identifyFishSpecies(productName) {
  const name = productName.toLowerCase();
  
  // TÉTRAS
  if (name.includes('neon') && name.includes('tetra')) {
    return { colors: { primary: '#4A90E2', secondary: '#FF3B30', accent: '#34C759' }, bodyLength: 60, bodyHeight: 20, specialFeatures: 'neon_stripe' };
  }
  if (name.includes('cardinal') && name.includes('tetra')) {
    return { colors: { primary: '#FF3B30', secondary: '#007AFF', accent: '#FFFFFF' }, bodyLength: 65, bodyHeight: 22, specialFeatures: 'red_lower_body' };
  }
  if (name.includes('tetra')) {
    return { colors: { primary: '#4A90E2', secondary: '#2E86AB', accent: '#A23B72' }, bodyLength: 60, bodyHeight: 20, specialFeatures: 'generic_tetra' };
  }
  
  // OSCARS
  if (name.includes('tiger') && name.includes('oscar')) {
    return { colors: { primary: '#FF8C00', secondary: '#000000', accent: '#FFD700' }, bodyLength: 120, bodyHeight: 80, specialFeatures: 'black_stripes' };
  }
  if (name.includes('albino') && name.includes('oscar')) {
    return { colors: { primary: '#FFFAF0', secondary: '#FFE4E1', accent: '#FF69B4' }, bodyLength: 120, bodyHeight: 80, specialFeatures: 'pink_eyes' };
  }
  if (name.includes('oscar')) {
    return { colors: { primary: '#D2691E', secondary: '#8B4513', accent: '#FF4500' }, bodyLength: 120, bodyHeight: 80, specialFeatures: 'tiger_stripes' };
  }
  
  // AXOLOTLS
  if (name.includes('leucistic') && name.includes('axolotl')) {
    return { colors: { primary: '#FFFAF0', secondary: '#FFB6C1', accent: '#FF69B4' }, bodyLength: 110, bodyHeight: 30, specialFeatures: 'pink_gills' };
  }
  if (name.includes('axolotl')) {
    return { colors: { primary: '#FFB6C1', secondary: '#FF69B4', accent: '#FFFFFF' }, bodyLength: 110, bodyHeight: 30, specialFeatures: 'external_gills' };
  }
  
  // PLECOS
  if (name.includes('pleco') || name.includes('ancistrus')) {
    return { colors: { primary: '#8B4513', secondary: '#654321', accent: '#DEB887' }, bodyLength: 100, bodyHeight: 30, specialFeatures: 'sucker_mouth' };
  }
  
  // CORYDORAS
  if (name.includes('panda') && name.includes('corydoras')) {
    return { colors: { primary: '#FFFAF0', secondary: '#000000', accent: '#D3D3D3' }, bodyLength: 65, bodyHeight: 25, specialFeatures: 'panda_markings' };
  }
  if (name.includes('corydoras') || name.includes('cory')) {
    return { colors: { primary: '#A0A0A0', secondary: '#696969', accent: '#FFFFFF' }, bodyLength: 65, bodyHeight: 25, specialFeatures: 'barbels' };
  }
  
  // GUPPYS
  if (name.includes('guppy')) {
    return { colors: { primary: '#FFD700', secondary: '#FF6347', accent: '#4169E1' }, bodyLength: 40, bodyHeight: 15, specialFeatures: 'colorful_tail' };
  }
  
  // Fallback générique
  return { colors: { primary: '#4A90E2', secondary: '#2E86AB', accent: '#A23B72' }, bodyLength: 70, bodyHeight: 30, specialFeatures: 'generic_fish' };
}

// SOLUTION RAPIDE : Remplacer les SVG par des URL d'images réelles
function fixImageUrls() {
  const db = new sqlite3.Database('./database.sqlite');
  
  console.log('🔧 Correction des URLs d\'images pour la compatibilité navigateur...\n');
  
  // Images de poissons réelles en ligne (fallback)
  const fishImageUrls = [
    'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop&crop=center',
    'https://images.unsplash.com/photo-1535591273668-578e31182c4f?w=400&h=300&fit=crop&crop=center',
    'https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=400&h=300&fit=crop&crop=center',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop&crop=center',
    'https://images.unsplash.com/photo-1520637836862-4d197d17c90a?w=400&h=300&fit=crop&crop=center',
    'https://images.unsplash.com/photo-1563788034-dea5fea8deb3?w=400&h=300&fit=crop&crop=center',
    'https://images.unsplash.com/photo-1534043464124-3be32fe000c9?w=400&h=300&fit=crop&crop=center',
    'https://images.unsplash.com/photo-1591117207107-0192bead2da5?w=400&h=300&fit=crop&crop=center'
  ];
  
  db.all(`
    SELECT id, name, imageUrl 
    FROM products 
    WHERE imageUrl LIKE '%realistic%' 
    ORDER BY id
  `, (err, products) => {
    if (err) {
      console.error('Erreur DB:', err);
      return;
    }
    
    console.log(`🎯 ${products.length} produits avec images SVG trouvés\n`);
    
    let processedCount = 0;
    
    products.forEach((product, index) => {
      console.log(`${index + 1}/${products.length} - Correction: ${product.name}`);
      
      // Utiliser une image différente pour chaque produit
      const imageUrl = fishImageUrls[index % fishImageUrls.length];
      
      const stmt = db.prepare("UPDATE products SET imageUrl = ? WHERE id = ?");
      stmt.run(imageUrl, product.id, (updateErr) => {
        if (!updateErr) {
          processedCount++;
          console.log(`✅ URL d'image corrigée: ${product.name}`);
        }
        
        if (processedCount === products.length) {
          console.log(`\n🎉 ${processedCount} images corrigées!`);
          console.log(`📱 Les images sont maintenant compatibles avec tous les navigateurs`);
          db.close();
        }
      });
      stmt.finalize();
    });
  });
}

// Lancer la correction
console.log('🚀 Correction des images pour compatibilité navigateur...\n');
fixImageUrls();
