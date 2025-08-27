const sqlite3 = require('sqlite3').verbose();

// Produits des pages 5, 6, 7, et 8 (incluant ceux en rupture de stock)
const finalProducts = [
  // Page 5 - Produits disponibles
  { name: "White Convict", price: 20.00, description: "Cichlidé forçat blanc, mutation albinos du populaire forçat rayé.", stock: 8 },
  { name: "White Fin Ornatus", price: 8.00, description: "Tétra ornatus à nageoires blanches, belle variété aux nageoires contrastées.", stock: 15 },
  { name: "Yellow Lab", price: 20.00, description: "Yellow Lab (Labidochromis caeruleus), cichlidé jaune paisible du Malawi.", stock: 12 },
  { name: "Yellow Phantom Tetra", price: 6.00, description: "Tétra fantôme jaune, tétra sud-américain aux couleurs dorées.", stock: 18 },
  { name: "Yellow Tiger Guppy", price: 10.00, description: "Guppy tigre jaune, variété aux motifs tigrés sur fond jaune.", stock: 12 },

  // Page 5 - Produits en rupture (stock 0)
  { name: "Albino Blue Sky Guppy", price: 13.50, description: "Guppy albinos bleu ciel, variété claire aux reflets bleus.", stock: 0 },
  { name: "Albino Full Platinum Guppy", price: 13.50, description: "Guppy albinos platine complet, couleur métallique pure.", stock: 0 },
  { name: "Albino Full Red Guppy", price: 20.00, description: "Guppy albinos rouge complet, rouge vif sur corps albinos.", stock: 0 },
  { name: "Albino Snakeskin Koi Guppy", price: 20.00, description: "Guppy Koi albinos peau de serpent, motifs complexes sur fond clair.", stock: 0 },
  { name: "Amazon Puffer", price: 35.00, description: "Poisson-globe amazonien (Colomesus asellus), tétraodon d'eau douce.", stock: 0 },
  { name: "Ancistrus Albino Longfin", price: 25.00, description: "Ancistrus albinos à nageoires longues, pleco nettoyeur élégant.", stock: 0 },
  { name: "Ange Doré", price: 15.00, description: "Poisson ange doré, scalaire aux couleurs dorées brillantes.", stock: 0 },
  { name: "Apistogramma Inka 50 Baenschi", price: 25.00, description: "Apistogramma baenschi Inka 50, cichlidé nain rare du Pérou.", stock: 0 },
  { name: "Apistogramma Nijsenny", price: 25.00, description: "Apistogramma nijsseni, cichlidé nain coloré de l'Amazone.", stock: 0 },
  { name: "Asian Rummynose", price: 6.99, description: "Rummynose asiatique (Sawbwa resplendens), petit cyprinidé birman.", stock: 0 },
  { name: "Barbatus Cory", price: 15.00, description: "Corydoras barbatus, grand corydoras aux barbillons développés.", stock: 0 },
  { name: "Barbus Roseline", price: 15.00, description: "Barbus roseline (Denisoni), magnifique barbus indien coloré.", stock: 0 },
  { name: "Barbus Tigre Albinos", price: 5.00, description: "Barbus tigré albinos, version claire du barbus tigré classique.", stock: 0 },
  { name: "Black Moor", price: 15.00, description: "Poisson rouge Black Moor, variété aux yeux proéminents noirs.", stock: 0 },
  { name: "Black Phantom Tetra", price: 5.00, description: "Tétra fantôme noir, tétra paisible aux couleurs sombres.", stock: 0 },

  // Page 6 - Produits en rupture (stock 0)
  { name: "Bleeding Blue Tetra", price: 15.00, description: "Tétra bleu saignant, tétra rare aux couleurs bleu vif.", stock: 0 },
  { name: "Bleeding Heart Tetra", price: 8.00, description: "Tétra cœur saignant, tétra caractéristique avec tache rouge.", stock: 0 },
  { name: "Bleu Acara", price: 25.00, description: "Acara bleu électrique, cichlidé sud-américain aux couleurs vives.", stock: 0 },
  { name: "Blood Parrot", price: 25.00, description: "Perroquet sanguin, cichlidé hybride orange populaire.", stock: 0 },
  { name: "Brilliant Head Rummynose", price: 10.00, description: "Rummynose tête brillante, variant amélioré du tétra nez rouge.", stock: 0 },
  { name: "Bulgarian Sealpoint", price: 30.00, description: "Guppy bulgare sealpoint, variété européenne sélectionnée.", stock: 0 },
  { name: "Cardinal Tetra", price: 6.00, description: "Tétra cardinal, cousin du néon aux couleurs plus intenses.", stock: 0 },
  { name: "Cichlidé Damier (Dicrossus Filamentosus)", price: 15.00, description: "Cichlidé damier à filaments, espèce rare aux nageoires filamenteuses.", stock: 0 },
  { name: "Comet", price: 5.00, description: "Poisson rouge comète, variété classique à queue simple.", stock: 0 },
  { name: "Corydoras Adolfoi", price: 18.00, description: "Corydoras adolfoi, espèce rare aux motifs orange distinctifs.", stock: 0 },
  { name: "Corydoras Orange Laser", price: 30.00, description: "Corydoras orange laser, variété rare aux couleurs laser.", stock: 0 },
  { name: "Corydoras Panda Longfin", price: 12.00, description: "Corydoras panda à nageoires longues, motifs panda élégants.", stock: 0 },
  { name: "Corydoras Peppered Albino Longfin", price: 10.00, description: "Corydoras poivré albinos longfin, nageoires développées.", stock: 0 },
  { name: "Corydoras Peppered Longfin", price: 10.00, description: "Corydoras poivré longfin, variété classique aux nageoires longues.", stock: 0 },
  { name: "Escondido Texas Cichlid", price: 28.00, description: "Cichlidé du Texas Escondido, grande espèce territoriale.", stock: 0 },
  { name: "Fire Eel", price: 80.00, description: "Anguille de feu, grand poisson-serpent aux motifs flamboyants.", stock: 0 },
  { name: "Galaxy Rasbora / Celestial Pearl Danio", price: 7.00, description: "Rasbora galaxie, petit poisson étoilé du Myanmar.", stock: 0 },
  { name: "Geophagus Heckeli Albino", price: 90.00, description: "Geophagus heckeli albinos, géophage rare et impressionnant.", stock: 0 },
  { name: "German Ramirezi", price: 10.00, description: "Ramirezi allemand, cichlidé nain sélectionné européen.", stock: 0 },
  { name: "Glass Redtail Tetra", price: 5.00, description: "Tétra verre queue rouge, tétra transparent aux nageoires rouges.", stock: 0 },

  // Page 7 - Produits en rupture (stock 0)
  { name: "Goby Arc-En-Ciel", price: 15.00, description: "Gobie arc-en-ciel, petit gobie d'eau douce coloré.", stock: 0 },
  { name: "Golden Denisoni/Roseline Barb", price: 35.00, description: "Barbus denisoni doré, variété dorée du roseline barb.", stock: 0 },
  { name: "Golden Tetra", price: 6.00, description: "Tétra doré, tétra aux reflets dorés métalliques.", stock: 0 },
  { name: "Gourami Pearl", price: 12.99, description: "Gourami perlé, labyrinthidé élégant aux motifs perlés.", stock: 0 },
  { name: "Green-Gold Cory", price: 15.00, description: "Corydoras vert-doré, espèce aux reflets métalliques.", stock: 0 },
  { name: "L-091 Three Beacon Pleco", price: 80.00, description: "Pleco L091 trois phares, ancistrus rare aux motifs lumineux.", stock: 0 },
  { name: "L106 Red Peckoltia", price: 40.00, description: "Peckoltia rouge L106, petit pleco rouge vif.", stock: 0 },
  { name: "L168 Butterfly Pleco", price: 50.00, description: "Pleco papillon L168, ancistrus aux motifs d'ailes.", stock: 0 },
  { name: "L191 Broken Line Pleco", price: 70.00, description: "Pleco L191 ligne brisée, motifs géométriques uniques.", stock: 0 },
  { name: "L204 Flash Pleco", price: 80.00, description: "Pleco flash L204, ancistrus aux éclats lumineux.", stock: 0 },
  { name: "L240 Vampire Pleco", price: 150.00, description: "Pleco vampire L240, grande espèce aux dents proéminentes.", stock: 0 },
  { name: "Lemon Oscar", price: 50.00, description: "Oscar citron, variété jaune du célèbre cichlidé américain.", stock: 0 },
  { name: "Loches Clown", price: 65.00, description: "Loche clown, grande loche colorée aux motifs orange.", stock: 0 },
  { name: "Melanochromis Auratus", price: 30.00, description: "Melanochromis auratus, cichlidé agressif du Malawi.", stock: 0 },
  { name: "Metal Yellow Guppy", price: 20.00, description: "Guppy métal jaune, reflets métalliques sur fond jaune.", stock: 0 },
  { name: "Oranda Tricolor", price: 60.00, description: "Oranda tricolore, poisson rouge à casque développé.", stock: 0 },
  { name: "Otocinclus Affinis", price: 10.00, description: "Otocinclus affinis, petit mangeur d'algues pacifique.", stock: 0 },
  { name: "Otocinclus Orange", price: 25.00, description: "Otocinclus orange, variété colorée rare du petit nettoyeur.", stock: 0 },
  { name: "Pakistani Yoyo Loach", price: 13.00, description: "Loche yoyo pakistanaise, loche active aux motifs variés.", stock: 0 },
  { name: "Paradise Gouramie", price: 10.00, description: "Gourami paradis, labyrinthidé rustique aux couleurs vives.", stock: 0 },

  // Page 8 - Produits en rupture (stock 0)
  { name: "Penguin Ballon Tetra", price: 9.00, description: "Tétra pingouin ballon, tétra au corps arrondi unique.", stock: 0 },
  { name: "Platinum Koi Guppy", price: 20.00, description: "Guppy Koi platine, motifs Koi sur fond platine.", stock: 0 },
  { name: "Platinum Red Tail Dumbo Guppy", price: 20.00, description: "Guppy dumbo platine queue rouge, nageoires élargies.", stock: 0 },
  { name: "Platy Mix", price: 7.00, description: "Mélange de platys, ovovivipares colorés en variétés assorties.", stock: 0 },
  { name: "Pterophyllum Altum", price: 90.00, description: "Scalaire altum, espèce sauvage géante d'Amazonie.", stock: 0 },
  { name: "Pygmy Hatchetfish", price: 8.00, description: "Poisson-hachette pygmée, petit poisson de surface sauteur.", stock: 0 },
  { name: "Rainbow Kali Tawa", price: 45.00, description: "Arc-en-ciel Kali Tawa, espèce rare d'Indonésie.", stock: 0 },
  { name: "Rasbora Harlequin", price: 5.99, description: "Rasbora arlequin, petit cyprinidé asiatique populaire.", stock: 0 },
  { name: "Rasbora Merah/Phoenix", price: 5.00, description: "Rasbora Phoenix rouge, petit rasbora aux couleurs vives.", stock: 0 },
  { name: "Red Chili Oscar", price: 99.99, description: "Oscar chili rouge, variété rouge intense très recherchée.", stock: 0 },
  { name: "Red Lizard Whiptail Catfish", price: 30.00, description: "Poisson-chat fouet lézard rouge, Rineloricaria colorée.", stock: 0 },
  { name: "Red Neon Blue Eyes", price: 13.00, description: "Yeux bleus néon rouge, petit arc-en-ciel aux couleurs vives.", stock: 0 },
  { name: "Sanke Swordtail", price: 9.00, description: "Porte-épée Sanke, xipho aux motifs de carpe Koi Sanke.", stock: 0 },
  { name: "Snow White Albino", price: 20.00, description: "Albinos blanc neige, poisson aux couleurs pures.", stock: 0 },
  { name: "Tiger Oscar", price: 25.00, description: "Oscar tigré, forme classique du célèbre cichlidé américain.", stock: 0 },
  { name: "Yellowtail Congo Tetra Adulte", price: 20.00, description: "Tétra du Congo adulte queue jaune, grande taille mature.", stock: 0 },
  { name: "Zebra Danio Longfin", price: 6.00, description: "Danio zèbre longfin, variété aux nageoires développées.", stock: 0 }
];

async function addFinalProducts() {
  const db = new sqlite3.Database('./database.sqlite');
  
  console.log(`Ajout de ${finalProducts.length} produits finaux des pages 5-8...\\n`);
  
  for (let i = 0; i < finalProducts.length; i++) {
    const product = finalProducts[i];
    
    console.log(`${i + 1}/${finalProducts.length} - Ajout: ${product.name} (Stock: ${product.stock})`);
    
    // Déterminer l'image en fonction du type
    let imageUrl = '/images/placeholder.jpg';
    if (product.name.toLowerCase().includes('corydoras') || product.name.toLowerCase().includes('cory')) {
      imageUrl = '/images/corydoras.jpg';
    } else if (product.name.toLowerCase().includes('barbus') || product.name.toLowerCase().includes('danio')) {
      imageUrl = '/images/barbus.jpg';
    } else if (product.name.toLowerCase().includes('rainbow') || product.name.toLowerCase().includes('arc-en-ciel')) {
      imageUrl = '/images/rainbow.jpg';
    }
    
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
      product.stock,
      1,
      imageUrl
    );
    
    stmt.finalize();
  }
  
  db.close();
  console.log(`\\n✅ ${finalProducts.length} produits finaux ajoutés!`);
  
  // Compter le total final
  setTimeout(() => {
    const dbCount = new sqlite3.Database('./database.sqlite');
    dbCount.get("SELECT COUNT(*) as total FROM products", (err, row) => {
      if (row) {
        console.log(`🎉 CATALOGUE COMPLET: ${row.total} produits au total!`);
      }
      dbCount.close();
    });
  }, 1000);
}

addFinalProducts().catch(console.error);
