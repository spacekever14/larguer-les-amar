const sqlite3 = require('sqlite3').verbose();
const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Produits extraits de la page web
const products = [
  {
    name: "Aeneus Corydoras Longfin",
    price: 13.00,
    description: "Corydoras Aeneus aux nageoires longues, poisson de fond paisible parfait pour aquarium communautaire.",
    category: "Poissons",
    stock: 15,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/Aeneus-corydoras-longfin.jpg"
  },
  {
    name: "Albino Senegal Shortbody",
    price: 100.00,
    description: "Poisson Bichir Albino du Sénégal au corps court, espèce rare et impressionnante.",
    category: "Poissons",
    stock: 3,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/Texte-indicatif.jpg"
  },
  {
    name: "Albinos Tiger Oscar XL",
    price: 99.99,
    description: "Oscar albinos tigré de grande taille, poisson cichlidé impressionnant pour grand aquarium.",
    category: "Poissons",
    stock: 5,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/Albinos-tiger-oscar-xl.jpg"
  },
  {
    name: "Ancistrus",
    price: 15.00,
    description: "Poisson nettoyeur Ancistrus, excellent pour maintenir l'aquarium propre.",
    category: "Poissons",
    stock: 20,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/Ancistrus.jpg"
  },
  {
    name: "Ange Marbré",
    price: 15.00,
    description: "Poisson ange aux motifs marbrés, élégant cichlidé pour aquarium moyen à grand.",
    category: "Poissons",
    stock: 12,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/Ange-Marbre.jpg"
  },
  {
    name: "Apistogramma Agassizii Fire Red (Pair)",
    price: 45.00,
    description: "Paire d'Apistogramma Agassizii Fire Red, magnifiques cichlidés nains aux couleurs vives.",
    category: "Poissons",
    stock: 8,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/Apistogramma-agassizii-Fire-Red-pair.jpg"
  },
  {
    name: "Apistogramma Cacatuides",
    price: 20.00,
    description: "Apistogramma Cacatuides, cichlidé nain coloré idéal pour aquarium planté.",
    category: "Poissons",
    stock: 15,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/apistogramma-cacatuides.jpg"
  },
  {
    name: "Apistogramma Nannacara",
    price: 25.00,
    description: "Apistogramma Nannacara, petit cichlidé aux belles couleurs et comportement intéressant.",
    category: "Poissons",
    stock: 10,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/Apistogramma-nannacara.jpg"
  },
  {
    name: "Axolotl Leucistic XL",
    price: 80.00,
    description: "Axolotl leucistic de grande taille, amphibien aquatique fascinant aux couleurs claires.",
    category: "Poissons",
    stock: 4,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/Axolotl-leucistic-XL.jpg"
  },
  {
    name: "Axolotl Noir XL",
    price: 80.00,
    description: "Axolotl noir de grande taille, amphibien aquatique unique et impressionnant.",
    category: "Poissons",
    stock: 4,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/Axolotl-noir-XL.jpg"
  },
  {
    name: "Bala Shark",
    price: 10.00,
    description: "Bala Shark, poisson argenté actif nécessitant un grand aquarium.",
    category: "Poissons",
    stock: 18,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/Bala-shark.jpg"
  },
  {
    name: "Barbus Cerise",
    price: 5.00,
    description: "Barbus cerise, petit poisson coloré grégaire idéal pour aquarium communautaire.",
    category: "Poissons",
    stock: 25,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/Barbus-cerise.jpg"
  },
  {
    name: "Barbus Tigre",
    price: 5.00,
    description: "Barbus tigré, poisson actif aux rayures distinctives pour aquarium communautaire.",
    category: "Poissons",
    stock: 25,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/Barbus-tigre.jpg"
  },
  {
    name: "Black Emperor Tetra",
    price: 7.00,
    description: "Tétra Emperor noir, beau poisson de banc aux couleurs sombres élégantes.",
    category: "Poissons",
    stock: 20,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/Black-emperor-tetra.jpg"
  },
  {
    name: "Black Widow Tetra",
    price: 10.00,
    description: "Tétra veuve noire, poisson de banc robuste aux couleurs contrastées.",
    category: "Poissons",
    stock: 22,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/black-widow-tetra.jpg"
  },
  {
    name: "Boesemani Rainbow",
    price: 15.00,
    description: "Arc-en-ciel de Boeseman, magnifique poisson aux couleurs vives et chatoyantes.",
    category: "Poissons",
    stock: 14,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/Boesemani-rainbow.jpg"
  },
  {
    name: "Bolivian Ram",
    price: 13.00,
    description: "Ramirezi bolivien, cichlidé nain paisible aux couleurs subtiles.",
    category: "Poissons",
    stock: 12,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/Bolivian-ram.jpg"
  },
  {
    name: "Borneo Hillstream Loach",
    price: 18.99,
    description: "Loche de torrent de Bornéo, poisson fascinant adapté aux courants forts.",
    category: "Poissons",
    stock: 8,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/Borneo-Hillstream-loach.jpg"
  },
  {
    name: "Brilliant Black Neon",
    price: 7.00,
    description: "Néon noir brillant, tétra élégant avec une ligne noire distinctive.",
    category: "Poissons",
    stock: 30,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/brilliant-black-neon.jpg"
  },
  {
    name: "Cichla Intermedia",
    price: 80.00,
    description: "Cichla Intermedia, grand cichlidé prédateur impressionnant pour très grand aquarium.",
    category: "Poissons",
    stock: 2,
    imageUrl: "https://larguerlesamar.com/wp-content/uploads/2023/10/Cichla-intermedia.jpg"
  }
];

// Fonction pour télécharger une image
async function downloadImage(url, filename) {
  try {
    const response = await axios({
      method: 'GET',
      url: url,
      responseType: 'stream'
    });
    
    const imagePath = path.join(__dirname, 'uploads', 'images', filename);
    const writer = fs.createWriteStream(imagePath);
    
    response.data.pipe(writer);
    
    return new Promise((resolve, reject) => {
      writer.on('finish', () => resolve(filename));
      writer.on('error', reject);
    });
  } catch (error) {
    console.error(`Erreur téléchargement image ${filename}:`, error.message);
    return null;
  }
}

// Fonction pour insérer les produits
async function insertProducts() {
  const db = new sqlite3.Database('./database.sqlite');
  
  // Créer le dossier uploads/images s'il n'existe pas
  const uploadsDir = path.join(__dirname, 'uploads', 'images');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  
  console.log('Début de l\'importation des produits...');
  
  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    
    console.log(`${i + 1}/${products.length} - Ajout: ${product.name}`);
    
    // Insérer le produit dans la base
    const stmt = db.prepare(`
      INSERT INTO products (name, description, price, wholesalePrice, category, stock, minOrder, imageUrl)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      product.name,
      product.description,
      product.price,
      product.price * 0.8, // Prix grossiste à 80% du prix public
      product.category,
      product.stock,
      1, // Quantité minimale
      '/images/placeholder.jpg' // Utiliser placeholder en attendant
    );
    
    stmt.finalize();
  }
  
  db.close();
  console.log('\\nImportation terminée avec succès!');
  console.log(`${products.length} produits ajoutés à l\'inventaire.`);
}

// Exécuter l'importation
insertProducts().catch(console.error);
