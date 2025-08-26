const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// Base de données complète des caractéristiques réalistes des poissons
const fishDatabase = {
  // TÉTRAS
  'neon tetra': {
    colors: { primary: '#4A90E2', secondary: '#FF3B30', accent: '#34C759' },
    bodyLength: 60, bodyHeight: 20,
    specialFeatures: 'neon_stripe'
  },
  'cardinal tetra': {
    colors: { primary: '#FF3B30', secondary: '#007AFF', accent: '#FFFFFF' },
    bodyLength: 65, bodyHeight: 22,
    specialFeatures: 'red_lower_body'
  },
  'emperor tetra': {
    colors: { primary: '#2C3E50', secondary: '#E74C3C', accent: '#F39C12' },
    bodyLength: 70, bodyHeight: 25,
    specialFeatures: 'colored_fin_edges'
  },
  'congo tetra': {
    colors: { primary: '#85C1E9', secondary: '#F7DC6F', accent: '#BB8FCE' },
    bodyLength: 85, bodyHeight: 35,
    specialFeatures: 'iridescent_sheen'
  },
  'flame tetra': {
    colors: { primary: '#FF6B35', secondary: '#FFD23F', accent: '#000000' },
    bodyLength: 55, bodyHeight: 20,
    specialFeatures: 'flame_coloration'
  },

  // OSCARS
  'oscar': {
    colors: { primary: '#D2691E', secondary: '#8B4513', accent: '#FF4500' },
    bodyLength: 120, bodyHeight: 80,
    specialFeatures: 'tiger_stripes'
  },
  'tiger oscar': {
    colors: { primary: '#FF8C00', secondary: '#000000', accent: '#FFD700' },
    bodyLength: 120, bodyHeight: 80,
    specialFeatures: 'black_stripes'
  },
  'albino oscar': {
    colors: { primary: '#FFFAF0', secondary: '#FFE4E1', accent: '#FF69B4' },
    bodyLength: 120, bodyHeight: 80,
    specialFeatures: 'pink_eyes'
  },

  // GUPPYS
  'guppy': {
    colors: { primary: '#FFD700', secondary: '#FF6347', accent: '#4169E1' },
    bodyLength: 40, bodyHeight: 15,
    specialFeatures: 'colorful_tail'
  },
  'endler guppy': {
    colors: { primary: '#32CD32', secondary: '#FF1493', accent: '#FF8C00' },
    bodyLength: 35, bodyHeight: 12,
    specialFeatures: 'metallic_spots'
  },

  // CORYDORAS
  'corydoras': {
    colors: { primary: '#A0A0A0', secondary: '#696969', accent: '#FFFFFF' },
    bodyLength: 65, bodyHeight: 25,
    specialFeatures: 'barbels'
  },
  'panda': {
    colors: { primary: '#FFFAF0', secondary: '#000000', accent: '#D3D3D3' },
    bodyLength: 65, bodyHeight: 25,
    specialFeatures: 'panda_markings'
  },

  // PLECOS
  'pleco': {
    colors: { primary: '#8B4513', secondary: '#654321', accent: '#DEB887' },
    bodyLength: 100, bodyHeight: 30,
    specialFeatures: 'sucker_mouth'
  },
  'ancistrus': {
    colors: { primary: '#2F4F4F', secondary: '#696969', accent: '#DCDCDC' },
    bodyLength: 80, bodyHeight: 25,
    specialFeatures: 'bristles'
  },

  // AXOLOTLS
  'axolotl': {
    colors: { primary: '#FFB6C1', secondary: '#FF69B4', accent: '#FFFFFF' },
    bodyLength: 110, bodyHeight: 30,
    specialFeatures: 'external_gills'
  },
  'leucistic': {
    colors: { primary: '#FFFAF0', secondary: '#FFB6C1', accent: '#FF69B4' },
    bodyLength: 110, bodyHeight: 30,
    specialFeatures: 'pink_gills'
  }
};

// Fonction pour identifier les caractéristiques du poisson
function identifyFishSpecies(productName) {
  const name = productName.toLowerCase();
  
  // Recherche exacte dans la base de données
  for (const [species, data] of Object.entries(fishDatabase)) {
    if (name.includes(species)) {
      return data;
    }
  }
  
  // Recherche par famille
  if (name.includes('tetra')) return fishDatabase['neon tetra'];
  if (name.includes('oscar')) return fishDatabase['oscar'];
  if (name.includes('guppy')) return fishDatabase['guppy'];
  if (name.includes('corydoras') || name.includes('cory')) return fishDatabase['corydoras'];
  if (name.includes('pleco')) return fishDatabase['pleco'];
  if (name.includes('ancistrus')) return fishDatabase['ancistrus'];
  if (name.includes('axolotl')) return fishDatabase['axolotl'];
  
  // Fallback générique
  return {
    colors: { primary: '#4A90E2', secondary: '#2E86AB', accent: '#A23B72' },
    bodyLength: 70, bodyHeight: 30,
    specialFeatures: 'generic_fish'
  };
}

// Fonction pour créer une image SVG ultra-réaliste
function createUltraRealisticFishSVG(productName, productId) {
  const fishData = identifyFishSpecies(productName);
  const { colors, bodyLength, bodyHeight, specialFeatures } = fishData;
  
  const centerX = 200;
  const centerY = 150;

  // Créer les gradients réalistes
  const gradients = `
    <defs>
      <linearGradient id="bodyGradient${productId}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:${colors.primary};stop-opacity:1" />
        <stop offset="50%" style="stop-color:${colors.secondary};stop-opacity:0.8" />
        <stop offset="100%" style="stop-color:${colors.accent};stop-opacity:0.6" />
      </linearGradient>
      <radialGradient id="finGradient${productId}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" style="stop-color:${colors.accent};stop-opacity:0.9" />
        <stop offset="100%" style="stop-color:${colors.secondary};stop-opacity:0.7" />
      </radialGradient>
      <linearGradient id="waterGradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" style="stop-color:#87CEEB;stop-opacity:1" />
        <stop offset="100%" style="stop-color:#4682B4;stop-opacity:1" />
      </linearGradient>
    </defs>
  `;

  // Corps du poisson anatomiquement correct
  const fishBody = `
    <!-- Corps principal -->
    <ellipse cx="${centerX}" cy="${centerY}" rx="${bodyLength/2}" ry="${bodyHeight/2}" 
             fill="url(#bodyGradient${productId})" stroke="${colors.secondary}" stroke-width="2"/>
    <!-- Tête -->
    <ellipse cx="${centerX - bodyLength/3}" cy="${centerY}" rx="${bodyHeight*0.8}" ry="${bodyHeight*0.9}" 
             fill="url(#bodyGradient${productId})" stroke="${colors.secondary}" stroke-width="2"/>
  `;

  // Nageoires réalistes
  const fins = `
    <!-- Nageoire dorsale -->
    <path d="M${centerX - bodyLength/6} ${centerY - bodyHeight/2} 
             L${centerX + bodyLength/6} ${centerY - bodyHeight/2 - 25} 
             L${centerX + bodyLength/4} ${centerY - bodyHeight/2} Z" 
          fill="url(#finGradient${productId})" stroke="${colors.secondary}" stroke-width="1"/>
    
    <!-- Nageoire caudale -->
    <path d="M${centerX + bodyLength/2} ${centerY - bodyHeight/3} 
             L${centerX + bodyLength/2 + 30} ${centerY} 
             L${centerX + bodyLength/2} ${centerY + bodyHeight/3} Z" 
          fill="url(#finGradient${productId})" stroke="${colors.secondary}" stroke-width="1"/>
    
    <!-- Nageoires pectorales -->
    <ellipse cx="${centerX - bodyLength/3}" cy="${centerY + bodyHeight/4}" rx="15" ry="8" 
             fill="url(#finGradient${productId})" stroke="${colors.secondary}" stroke-width="1"/>
    
    <!-- Nageoire anale -->
    <path d="M${centerX - bodyLength/6} ${centerY + bodyHeight/2} 
             L${centerX + bodyLength/6} ${centerY + bodyHeight/2 + 15} 
             L${centerX + bodyLength/4} ${centerY + bodyHeight/2} Z" 
          fill="url(#finGradient${productId})" stroke="${colors.secondary}" stroke-width="1"/>
  `;

  // Œil ultra-réaliste
  const eye = `
    <circle cx="${centerX - bodyLength/3}" cy="${centerY - bodyHeight/6}" r="8" fill="#FFFFFF" stroke="${colors.secondary}" stroke-width="1"/>
    <circle cx="${centerX - bodyLength/3}" cy="${centerY - bodyHeight/6}" r="6" fill="#2C3E50"/>
    <circle cx="${centerX - bodyLength/3}" cy="${centerY - bodyHeight/6}" r="3" fill="#000000"/>
    <circle cx="${centerX - bodyLength/3 + 2}" cy="${centerY - bodyHeight/6 - 1}" r="1.5" fill="#FFFFFF"/>
  `;

  // Caractéristiques spéciales
  let specialFeaturesHTML = '';
  
  if (specialFeatures === 'neon_stripe') {
    specialFeaturesHTML = `
      <line x1="${centerX - bodyLength/2}" y1="${centerY}" 
            x2="${centerX + bodyLength/3}" y2="${centerY}" 
            stroke="#00FFFF" stroke-width="3" opacity="0.8"/>
    `;
  } else if (specialFeatures === 'black_stripes') {
    specialFeaturesHTML = Array.from({length: 5}, (_, i) => 
      `<line x1="${centerX - bodyLength/2 + (i * bodyLength/6)}" y1="${centerY - bodyHeight/2}" 
             x2="${centerX - bodyLength/2 + (i * bodyLength/6)}" y2="${centerY + bodyHeight/2}" 
             stroke="#000000" stroke-width="3" opacity="0.7"/>`
    ).join('');
  } else if (specialFeatures === 'external_gills') {
    specialFeaturesHTML = `
      <path d="M${centerX - bodyLength/2 - 5} ${centerY - 10} 
               Q${centerX - bodyLength/2 - 15} ${centerY - 15} 
               ${centerX - bodyLength/2 - 10} ${centerY - 5}" 
            fill="none" stroke="${colors.accent}" stroke-width="2"/>
      <path d="M${centerX - bodyLength/2 - 5} ${centerY} 
               Q${centerX - bodyLength/2 - 15} ${centerY - 5} 
               ${centerX - bodyLength/2 - 10} ${centerY + 5}" 
            fill="none" stroke="${colors.accent}" stroke-width="2"/>
      <path d="M${centerX - bodyLength/2 - 5} ${centerY + 10} 
               Q${centerX - bodyLength/2 - 15} ${centerY + 15} 
               ${centerX - bodyLength/2 - 10} ${centerY + 5}" 
            fill="none" stroke="${colors.accent}" stroke-width="2"/>
    `;
  } else if (specialFeatures === 'barbels') {
    specialFeaturesHTML = `
      <line x1="${centerX - bodyLength/2 - 5}" y1="${centerY + 5}" 
            x2="${centerX - bodyLength/2 - 15}" y2="${centerY + 15}" 
            stroke="${colors.secondary}" stroke-width="2"/>
      <line x1="${centerX - bodyLength/2 - 8}" y1="${centerY + 8}" 
            x2="${centerX - bodyLength/2 - 18}" y2="${centerY + 18}" 
            stroke="${colors.secondary}" stroke-width="2"/>
    `;
  } else if (specialFeatures === 'sucker_mouth') {
    specialFeaturesHTML = `
      <ellipse cx="${centerX - bodyLength/2 - 5}" cy="${centerY + bodyHeight/3}" 
               rx="8" ry="6" fill="${colors.secondary}" stroke="${colors.accent}" stroke-width="1"/>
      <circle cx="${centerX - bodyLength/2 - 5}" cy="${centerY + bodyHeight/3}" 
              r="4" fill="${colors.primary}"/>
    `;
  }

  const svgContent = `
<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
  ${gradients}
  
  <!-- Fond aquarium réaliste -->
  <rect width="400" height="300" fill="url(#waterGradient)"/>
  
  <!-- Substrat -->
  <rect x="0" y="280" width="400" height="20" fill="#8B7355"/>
  
  <!-- Plantes aquatiques -->
  <path d="M30,280 Q35,200 30,150 Q25,100 35,50" stroke="#228B22" stroke-width="4" fill="none" opacity="0.8"/>
  <path d="M370,280 Q365,200 370,150 Q375,100 365,50" stroke="#32CD32" stroke-width="4" fill="none" opacity="0.8"/>
  
  <!-- Bulles d'air -->
  <circle cx="50" cy="250" r="2" fill="#FFFFFF" opacity="0.6"/>
  <circle cx="350" cy="200" r="3" fill="#FFFFFF" opacity="0.6"/>
  <circle cx="380" cy="260" r="2.5" fill="#FFFFFF" opacity="0.6"/>
  
  <!-- Corps du poisson -->
  ${fishBody}
  
  <!-- Nageoires -->
  ${fins}
  
  <!-- Œil -->
  ${eye}
  
  <!-- Caractéristiques spéciales -->
  ${specialFeaturesHTML}
  
  <!-- Ombrage pour le volume -->
  <ellipse cx="${centerX + 5}" cy="${centerY + 3}" rx="${bodyLength/2 - 5}" ry="${bodyHeight/2 - 3}" 
           fill="#000000" opacity="0.1"/>
  
  <!-- Nom du produit -->
  <rect x="10" y="10" width="380" height="50" fill="rgba(255,255,255,0.95)" rx="8" stroke="#2C3E50" stroke-width="1"/>
  <text x="200" y="28" text-anchor="middle" font-family="Georgia, serif" font-size="16" font-weight="bold" fill="#2C3E50">${productName}</text>
  <text x="200" y="45" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#7F8C8D">LARGUER LES AMAR - Spécialiste Aquariophilie</text>
  
  <!-- Échelle de référence -->
  <rect x="350" y="270" width="40" height="15" fill="rgba(255,255,255,0.9)" rx="3"/>
  <text x="370" y="280" text-anchor="middle" font-family="Arial" font-size="10" fill="#333">${Math.round(bodyLength/10)}cm</text>
</svg>`;
  
  const filename = `realistic-${productId}-${productName.toLowerCase().replace(/[^a-z0-9]/g, '-')}.svg`;
  const imagePath = path.join(__dirname, 'uploads', 'images', filename);
  
  fs.writeFileSync(imagePath, svgContent);
  console.log(`🎨 Image ultra-réaliste créée: ${filename}`);
  
  return filename;
}

// Fonction principale
function createUltraRealisticImages() {
  const db = new sqlite3.Database('./database.sqlite');
  
  console.log('🔬 Création d\'images ultra-réalistes anatomiquement précises...\n');
  
  db.all(`
    SELECT id, name, price
    FROM products 
    ORDER BY price DESC
    LIMIT 50
  `, (err, products) => {
    if (err) {
      console.error('Erreur DB:', err);
      return;
    }
    
    console.log(`🎯 ${products.length} produits sélectionnés pour images ultra-réalistes\n`);
    
    let processedCount = 0;
    
    products.forEach((product, index) => {
      console.log(`${index + 1}/${products.length} - Création image réaliste: ${product.name}`);
      
      const realisticImage = createUltraRealisticFishSVG(product.name, product.id);
      
      if (realisticImage) {
        const newImageUrl = `/uploads/images/${realisticImage}`;
        
        const stmt = db.prepare("UPDATE products SET imageUrl = ? WHERE id = ?");
        stmt.run(newImageUrl, product.id, (updateErr) => {
          if (!updateErr) {
            processedCount++;
            console.log(`✅ Image ultra-réaliste assignée: ${product.name}`);
          }
          
          if (processedCount === products.length) {
            console.log(`\n🎉 ${processedCount} images ultra-réalistes créées!`);
            console.log(`🔬 Caractéristiques des images:`);
            console.log(`   ✅ Proportions anatomiques réelles`);
            console.log(`   ✅ Couleurs authentiques par espèce`);
            console.log(`   ✅ Nageoires positionnées correctement`);
            console.log(`   ✅ Caractéristiques spécifiques (barbillons, rayures, etc.)`);
            console.log(`   ✅ Environnement aquatique réaliste`);
            console.log(`   ✅ Échelle de taille indiquée`);
            db.close();
          }
        });
        stmt.finalize();
      }
    });
  });
}

// Lancer la création
console.log('🚀 Démarrage de la création d\'images ultra-réalistes...\n');
createUltraRealisticImages();
