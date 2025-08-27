import fs from 'fs';
import path from 'path';

// Script pour générer des placeholders avec du CSS pur et SVG
const categories = [
    { name: 'Poisson Tropical', color: '#e74c3c', icon: '🐠', gradient: 'linear-gradient(135deg, #ff6b6b, #ee5a24)' },
    { name: 'Poisson d\'Eau Froide', color: '#3498db', icon: '🐟', gradient: 'linear-gradient(135deg, #74b9ff, #0984e3)' },
    { name: 'Crevettes', color: '#e67e22', icon: '🦐', gradient: 'linear-gradient(135deg, #fd79a8, #e84393)' },
    { name: 'Plantes Aquatiques', color: '#27ae60', icon: '🌱', gradient: 'linear-gradient(135deg, #00b894, #00a085)' },
    { name: 'Aquarium', color: '#9b59b6', icon: '🏠', gradient: 'linear-gradient(135deg, #a29bfe, #6c5ce7)' },
    { name: 'Accessoires', color: '#34495e', icon: '⚙️', gradient: 'linear-gradient(135deg, #636e72, #2d3436)' },
    { name: 'Nourriture', color: '#f39c12', icon: '🍽️', gradient: 'linear-gradient(135deg, #fdcb6e, #f39c12)' },
    { name: 'Produits de Soin', color: '#1abc9c', icon: '💊', gradient: 'linear-gradient(135deg, #81ecec, #00cec9)' },
    { name: 'Éclairage', color: '#f1c40f', icon: '💡', gradient: 'linear-gradient(135deg, #ffeaa7, #fdcb6e)' },
    { name: 'Filtration', color: '#95a5a6', icon: '🌊', gradient: 'linear-gradient(135deg, #b2bec3, #636e72)' }
];

function generateSVGPlaceholder(category, width = 400, height = 400) {
    const logoPath = './public/images/larguer-les-amar-logo.png';
    
    return `
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad-${category.name.replace(/\s+/g, '')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${category.color}20;stop-opacity:1" />
      <stop offset="100%" style="stop-color:${category.color}40;stop-opacity:1" />
    </linearGradient>
    <pattern id="dots" patternUnits="userSpaceOnUse" width="20" height="20">
      <circle cx="10" cy="10" r="1" fill="${category.color}10"/>
    </pattern>
  </defs>
  
  <!-- Fond avec dégradé -->
  <rect width="${width}" height="${height}" fill="url(#grad-${category.name.replace(/\s+/g, '')})" rx="10"/>
  
  <!-- Pattern de points -->
  <rect width="${width}" height="${height}" fill="url(#dots)" opacity="0.3"/>
  
  <!-- Bordure -->
  <rect x="2" y="2" width="${width-4}" height="${height-4}" fill="none" stroke="${category.color}" stroke-width="3" rx="8"/>
  
  <!-- Zone pour le logo (placeholder) -->
  <rect x="${width*0.3}" y="${height*0.15}" width="${width*0.4}" height="${height*0.25}" fill="${category.color}30" rx="10" stroke="${category.color}" stroke-width="2" stroke-dasharray="5,5"/>
  <text x="${width/2}" y="${height*0.3}" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="${category.color}80">LOGO</text>
  
  <!-- Icône de catégorie -->
  <text x="${width/2}" y="${height*0.6}" text-anchor="middle" font-family="Arial, sans-serif" font-size="60">${category.icon}</text>
  
  <!-- Nom de catégorie -->
  <text x="${width/2}" y="${height*0.75}" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="#2c3e50">${category.name}</text>
  
  <!-- Sous-titre -->
  <text x="${width/2}" y="${height*0.85}" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#7f8c8d">Image à venir</text>
  
  <!-- Watermark -->
  <text x="${width/2}" y="${height*0.95}" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#bdc3c7">Larguer les Amar</text>
</svg>`;
}

function generateHTMLPlaceholder(category, width = 400, height = 400) {
    return `
<div style="
    width: ${width}px;
    height: ${height}px;
    background: ${category.gradient};
    border: 3px solid ${category.color};
    border-radius: 15px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    position: relative;
    overflow: hidden;
    font-family: 'Arial', sans-serif;
    box-shadow: 0 10px 25px rgba(0,0,0,0.1);
">
    <!-- Pattern de fond -->
    <div style="
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-image: radial-gradient(circle at 25% 25%, ${category.color}20 2px, transparent 2px);
        background-size: 20px 20px;
        opacity: 0.3;
    "></div>
    
    <!-- Zone logo -->
    <div style="
        width: 120px;
        height: 80px;
        border: 2px dashed ${category.color};
        border-radius: 10px;
        background: rgba(255,255,255,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 20px;
        font-size: 12px;
        color: ${category.color};
        font-weight: bold;
    ">LOGO</div>
    
    <!-- Icône -->
    <div style="font-size: 60px; margin: 10px 0;">${category.icon}</div>
    
    <!-- Titre -->
    <div style="
        font-size: 20px;
        font-weight: bold;
        color: #2c3e50;
        margin: 10px 0;
        text-shadow: 0 2px 4px rgba(255,255,255,0.8);
    ">${category.name}</div>
    
    <!-- Sous-titre -->
    <div style="
        font-size: 14px;
        color: #7f8c8d;
        margin: 5px 0;
    ">Image à venir</div>
    
    <!-- Watermark -->
    <div style="
        position: absolute;
        bottom: 10px;
        right: 10px;
        font-size: 10px;
        color: #bdc3c7;
        opacity: 0.7;
    ">Larguer les Amar</div>
</div>`;
}

// Créer le dossier de sortie
const outputDir = './public/images/placeholders';
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

// Générer les fichiers SVG
categories.forEach(category => {
    const svgContent = generateSVGPlaceholder(category);
    const filename = `placeholder-${category.name.toLowerCase().replace(/\s+/g, '-').replace(/'/g, '')}.svg`;
    fs.writeFileSync(path.join(outputDir, filename), svgContent);
    console.log(`✅ Généré: ${filename}`);
});

// Générer un fichier HTML de prévisualisation
const previewHTML = `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Placeholders - Larguer les Amar</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        .container {
            max-width: 1400px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.15);
        }
        h1 {
            text-align: center;
            color: #2c3e50;
            margin-bottom: 40px;
            font-size: 3em;
        }
        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
            gap: 30px;
            margin: 40px 0;
        }
        .placeholder-item {
            text-align: center;
            padding: 20px;
            border-radius: 15px;
            background: #f8f9fa;
            transition: all 0.3s ease;
        }
        .placeholder-item:hover {
            transform: translateY(-10px);
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
        }
        .placeholder-preview {
            margin: 20px 0;
        }
        .download-links {
            margin-top: 15px;
        }
        .download-links a {
            display: inline-block;
            margin: 5px;
            padding: 8px 16px;
            background: linear-gradient(45deg, #3498db, #2980b9);
            color: white;
            text-decoration: none;
            border-radius: 20px;
            font-size: 14px;
            transition: all 0.3s ease;
        }
        .download-links a:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🐠 Placeholders Larguer les Amar</h1>
        <p style="text-align: center; font-size: 18px; color: #7f8c8d; margin-bottom: 40px;">
            Collection complète de placeholders pour vos produits aquariophiles
        </p>
        
        <div class="grid">
            ${categories.map(category => `
                <div class="placeholder-item">
                    <h3 style="color: ${category.color}; margin: 0 0 20px 0;">${category.icon} ${category.name}</h3>
                    <div class="placeholder-preview">
                        ${generateHTMLPlaceholder(category, 300, 300)}
                    </div>
                    <div class="download-links">
                        <a href="./public/images/placeholders/placeholder-${category.name.toLowerCase().replace(/\s+/g, '-').replace(/'/g, '')}.svg" download>
                            📥 Télécharger SVG
                        </a>
                    </div>
                </div>
            `).join('')}
        </div>
        
        <div style="text-align: center; margin-top: 40px; padding: 20px; background: #ecf0f1; border-radius: 10px;">
            <h3>💡 Comment utiliser :</h3>
            <p>1. Téléchargez les fichiers SVG pour une qualité parfaite à toutes les tailles</p>
            <p>2. Remplacez les placeholders par vos vraies photos de produits</p>
            <p>3. Conservez la même taille (400x400px) pour une cohérence visuelle</p>
        </div>
    </div>
</body>
</html>`;

fs.writeFileSync('./placeholders-preview.html', previewHTML);
console.log('✅ Généré: placeholders-preview.html');

console.log(`\n🎉 ${categories.length} placeholders générés avec succès !`);
console.log('📁 Fichiers SVG dans: ./public/images/placeholders/');
console.log('🌐 Prévisualisation: ./placeholders-preview.html');
