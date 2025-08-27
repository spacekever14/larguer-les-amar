const sqlite3 = require('sqlite3').verbose();

// Produits des pages 2, 3, et 4
const newProducts = [
  // Page 2
  { name: "Congo Tetra", price: 10.00, description: "Tétra du Congo, magnifique poisson de banc aux reflets argentés et nageoires voilées." },
  { name: "Corydoras Aneus Albinos", price: 10.00, description: "Corydoras Aeneus albinos, poisson de fond paisible aux couleurs claires." },
  { name: "Corydoras Orange Venezuela", price: 12.00, description: "Corydoras orange du Venezuela, variété colorée rare et recherchée." },
  { name: "Corydoras Pigmé", price: 8.00, description: "Corydoras pygmée, petit poisson de fond grégaire idéal pour nano aquarium." },
  { name: "Corydoras Similis", price: 15.00, description: "Corydoras Similis, espèce élégante avec motifs distinctifs sur le corps." },
  { name: "Corydoras Sterbai", price: 12.00, description: "Corydoras Sterbai, magnifique espèce avec points oranges sur les nageoires pectorales." },
  { name: "Danio Glo", price: 13.00, description: "Danio fluorescent génétiquement modifié, couleurs vives et éclatantes." },
  { name: "Danio Léopard", price: 6.00, description: "Danio léopard, poisson actif avec motifs tachetés caractéristiques." },
  { name: "Danio Malabar", price: 8.00, description: "Danio géant de Malabar, espèce active nécessitant un aquarium spacieux." },
  { name: "Demasoni", price: 20.00, description: "Pseudotropheus demasoni, cichlidé du Malawi aux rayures bleues et noires." },
  { name: "Dragonblood", price: 30.00, description: "Dragonblood peacock, cichlidé africain aux couleurs rouge sang spectaculaires." },
  { name: "Electric Blue Jack Dempsey", price: 19.99, description: "Jack Dempsey électrique bleu, mutation bleue du célèbre cichlidé américain." },
  { name: "Ember Tetra", price: 5.00, description: "Tétra braise, petit poisson orange vif parfait pour aquarium planté." },
  { name: "Endlicheri Bichir Platinum", price: 800.00, description: "Bichir Endlicheri Platinum, poisson préhistorique rare et impressionnant, pièce de collection." },
  { name: "Farlowella Royal (Sturisoma Aureum)", price: 40.00, description: "Farlowella royal, poisson-brindille élégant et excellent mangeur d'algues." },
  { name: "Flame Tetra", price: 5.00, description: "Tétra flamme, petit tétra aux couleurs rouge-orange vives." },
  { name: "Geophagus Gold Dust/Alto Sinu", price: 50.00, description: "Geophagus poussiéreux doré, géophage impressionnant du bassin de l'Orénoque." },
  { name: "Golden Algae Eater", price: 8.00, description: "Mangeur d'algues doré, poisson nettoyeur efficace aux couleurs dorées." },
  { name: "Golden White Cloud Mountain Minnow", price: 5.00, description: "Vairon doré des montagnes, poisson résistant aux couleurs dorées." },
  { name: "Green Diamond Guppy", price: 15.00, description: "Guppy diamant vert, variété sélectionnée aux reflets verts métalliques." },

  // Page 3
  { name: "Grenouille Naine Africaine", price: 15.00, description: "Grenouille naine africaine (Hymenochirus boettgeri), amphibien 100% aquatique." },
  { name: "Grenouille Naine Africaine Albino", price: 15.00, description: "Grenouille naine africaine albinos, variété claire de ce petit amphibien aquatique." },
  { name: "Guppy Assortis Mix", price: 6.00, description: "Mélange de guppys assortis, variété de couleurs et formes pour aquarium communautaire." },
  { name: "Hippo Point Salmon", price: 35.00, description: "Cichlidé Hippo Point Salmon, espèce rare aux couleurs saumon distinctives." },
  { name: "Hujeta Gar", price: 25.00, description: "Hujeta Gar, poisson-aiguille sud-américain prédateur de surface." },
  { name: "Koi Kabuto Silver Longfin", price: 75.00, description: "Poisson rouge Koi Kabuto argenté à nageoires longues, variété ornementale." },
  { name: "Koi Platinum Longfin", price: 75.00, description: "Poisson rouge Koi platine à nageoires longues, couleur rare et recherchée." },
  { name: "Koi Sanke +-8\"", price: 50.00, description: "Koi Sanke de 8 pouces, carpe ornementale traditionnelle japonaise tricolore." },
  { name: "Koi Swordtail", price: 9.00, description: "Porte-épée Koi, xipho aux couleurs rappelant les carpes Koi." },
  { name: "Kuhli Loach", price: 5.00, description: "Loche Kuhli, petit poisson-serpent nocturne et paisible." },
  { name: "L116 Playera Pleco", price: 80.00, description: "Pleco L116 Playera, ancistrus rare aux motifs géométriques distinctifs." },
  { name: "Lemon Tetra", price: 5.00, description: "Tétra citron, petit tétra jaune vif pour aquarium communautaire." },
  { name: "Molly Mix", price: 7.00, description: "Mélange de mollys, poissons ovovivipares robustes en diverses couleurs." },
  { name: "Multifasciatus Shell Dweller", price: 24.99, description: "Neolamprologus multifasciatus, plus petit cichlidé du monde, vit dans les coquilles." },
  { name: "Neon Tetra", price: 4.00, description: "Tétra néon, poisson emblématique aux couleurs bleu et rouge éclatantes." },
  { name: "Panda Garra", price: 15.00, description: "Garra panda, poisson nettoyeur aux motifs noir et blanc comme un panda." },
  { name: "Platinum Gourami", price: 12.00, description: "Gourami platine, labyrinthidé paisible aux couleurs argentées." },
  { name: "Platinum Snow Parrot", price: 15.00, description: "Perroquet platine neige, cichlidé hybride aux couleurs claires." },
  { name: "Pleco L236", price: 250.00, description: "Pleco L236, ancistrus de collection très recherché aux motifs complexes." },
  { name: "Pundamilia Nyererei", price: 30.00, description: "Pundamilia nyererei, cichlidé du Victoria aux couleurs rouge-orange." },

  // Page 4
  { name: "Rainbow Blue", price: 15.00, description: "Arc-en-ciel bleu, poisson aux reflets bleus métalliques éclatants." },
  { name: "Rainbow Maccullochi", price: 12.00, description: "Arc-en-ciel de MacCulloch, espèce australienne aux couleurs subtiles." },
  { name: "Rainbow/Redfin Shark", price: 9.00, description: "Requin à nageoires rouges, poisson territorial aux nageoires colorées." },
  { name: "Rainbow/Redfin Shark Albino", price: 9.00, description: "Requin à nageoires rouges albinos, variété claire du requin arc-en-ciel." },
  { name: "Rathbun Bloodfin", price: 7.00, description: "Tétra Rathbun bloodfin, tétra argentin aux nageoires rouge sang." },
  { name: "Red Endler Guppy", price: 10.00, description: "Guppy Endler rouge, petit guppy sauvage aux couleurs vives." },
  { name: "Red Eyes Puffer (0.5-1\")", price: 20.00, description: "Poisson-globe aux yeux rouges, petit tétraodon d'eau douce." },
  { name: "Red Kadango", price: 30.00, description: "Kadango rouge, cichlidé du Malawi aux couleurs rouge vif." },
  { name: "Rummynose Tetra", price: 6.00, description: "Tétra nez rouge, tétra caractéristique à la tête rouge distinctive." },
  { name: "Serpae Veiltail", price: 6.00, description: "Tétra Serpae voile, tétra rouge aux nageoires développées." },
  { name: "Silver Tip Tetra", price: 6.00, description: "Tétra pointe argentée, tétra aux extrémités de nageoires blanches." },
  { name: "Snow Guppy", price: 17.00, description: "Guppy neige, variété blanche pure aux reflets argentés." },
  { name: "Splash Tetra", price: 15.00, description: "Tétra splash, tétra sauteur aux comportements reproducteurs uniques." },
  { name: "Synodontis Petricola", price: 24.99, description: "Synodontis petricola, poisson-chat africain nain aux motifs tachetés." },
  { name: "Tetra Cochu Bleu", price: 7.00, description: "Tétra Cochu bleu, tétra sud-américain aux reflets bleus." },
  { name: "Tetra Empereur Bleu", price: 6.00, description: "Tétra empereur bleu, tétra majestueux aux couleurs royales." },
  { name: "Tetra Glo", price: 15.00, description: "Tétra fluorescent, tétra génétiquement modifié aux couleurs vives." },
  { name: "Tetra Glowlight", price: 5.00, description: "Tétra feu de position, tétra à la ligne orange caractéristique." },
  { name: "Tetra Loreto", price: 8.00, description: "Tétra de Loreto, tétra péruvien aux couleurs subtiles." },
  { name: "Venustus", price: 70.00, description: "Nimbochromis venustus, grand cichlidé du Malawi chasseur et imposant." }
];

async function addRemainingProducts() {
  const db = new sqlite3.Database('./database.sqlite');
  
  console.log(`Ajout de ${newProducts.length} nouveaux produits des pages 2, 3, et 4...\\n`);
  
  for (let i = 0; i < newProducts.length; i++) {
    const product = newProducts[i];
    
    console.log(`${i + 1}/${newProducts.length} - Ajout: ${product.name}`);
    
    // Déterminer l'image en fonction du type
    let imageUrl = '/images/placeholder.jpg';
    if (product.name.toLowerCase().includes('corydoras')) {
      imageUrl = '/images/corydoras.jpg';
    } else if (product.name.toLowerCase().includes('barbus') || product.name.toLowerCase().includes('danio')) {
      imageUrl = '/images/barbus.jpg';
    } else if (product.name.toLowerCase().includes('rainbow') || product.name.toLowerCase().includes('arc-en-ciel')) {
      imageUrl = '/images/rainbow.jpg';
    }
    
    // Déterminer le stock en fonction du prix
    let stock;
    if (product.price >= 100) stock = 2;      // Très chers: 2 en stock
    else if (product.price >= 50) stock = 5;  // Chers: 5 en stock
    else if (product.price >= 20) stock = 10; // Moyens: 10 en stock
    else stock = 20;                          // Pas chers: 20 en stock
    
    const stmt = db.prepare(`
      INSERT INTO products (name, description, price, wholesalePrice, category, stock, minOrder, imageUrl)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      product.name,
      product.description,
      product.price,
      product.price * 0.8, // Prix grossiste à 80%
      'Poissons',
      stock,
      1,
      imageUrl
    );
    
    stmt.finalize();
  }
  
  db.close();
  console.log(`\\n✅ ${newProducts.length} nouveaux produits ajoutés avec succès!`);
  
  // Compter le total
  const dbCount = new sqlite3.Database('./database.sqlite');
  dbCount.get("SELECT COUNT(*) as total FROM products", (err, row) => {
    if (row) {
      console.log(`📦 Total produits en inventaire: ${row.total}`);
    }
    dbCount.close();
  });
}

addRemainingProducts().catch(console.error);
