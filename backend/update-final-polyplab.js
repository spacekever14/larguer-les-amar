const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Dictionnaire de traduction amélioré pour les termes d'aquariophilie
const translationDict = {
  // Termes techniques principaux
  'System': 'Système',
  'Reef': 'Récif',
  'Rock': 'Roche',
  'Power': 'Puissance',
  'Rack': 'Support',
  'Full': 'Complet',
  'Genesis': 'Genèse',
  'Booster': 'Booster',
  'Refuel': 'Recharger',
  'Colors': 'Couleurs',
  'Medic': 'Médecin',
  'Primer': 'Apprêt',
  'Shot': 'Dose',
  'Single': 'Simple',
  'Pro': 'Pro',
  'Nano': 'Nano',
  'Glue': 'Colle',
  'Grenade': 'Grenade',
  'Acids': 'Acides',
  'Plus': 'Plus',
  'Scope': 'Portée',
  'Polyp': 'Polype',
  'Carbon': 'Carbone',
  'One': 'Un',
  'V2': 'V2',
  'Upgrade': 'Mise à niveau',
  'Lens': 'Lentille',
  'Roids': 'Roides',
  'Coral': 'Corail',
  'Aquarium': 'Aquarium',
  'Water': 'Eau',
  'Fish': 'Poisson',
  'Tank': 'Réservoir',
  'Filter': 'Filtre',
  'Media': 'Média',
  'Reactor': 'Réacteur',
  'Activated': 'Activé',
  'Performance': 'Performance',
  'Quality': 'Qualité',
  'Crystal': 'Cristal',
  'Clear': 'Claire',
  'Fresh-water': 'eau douce',
  'Salt-water': 'eau de mer',
  'Freshwater': 'Eau douce',
  'Saltwater': 'Eau de mer',
  'Harmful': 'Nocives',
  'Toxins': 'Toxines',
  'Impurities': 'Impuretés',
  'Organic': 'Organiques',
  'Wastes': 'Déchets',
  'Medications': 'Médicaments',
  'Problems': 'Problèmes',
  'Hair': 'Filamenteuses',
  'Algae': 'Algues',
  'Slow': 'Lente',
  'Growth': 'Croissance',
  'Phosphate': 'Phosphate',
  'Impure': 'Impurs',
  'High': 'Haute',
  'Levels': 'Niveaux',
  'Lowest': 'Plus bas',
  'Industry': 'Industrie',
  'Directions': 'Instructions',
  'Before': 'Avant',
  'Use': 'Utilisation',
  'Rinse': 'Rincer',
  'Fresh': 'Frais',
  'Clean': 'Propre',
  'Remove': 'Retirer',
  'Dust': 'Poussière',
  'Placed': 'Placé',
  'Between': 'Entre',
  'Layers': 'Couches',
  'Fine': 'Fin',
  'Area': 'Zone',
  'Strong': 'Fort',
  'Movement': 'Mouvement',
  'Perfect': 'Parfait',
  'Taking': 'Prendre',
  'Pictures': 'Photos',
  'Beautiful': 'Beaux',
  'Often': 'Souvent',
  'Requires': 'Nécessite',
  'Changing': 'Changer',
  'Light': 'Lumière',
  'Color': 'Couleur',
  'Spectrum': 'Spectre',
  'Mount': 'Monter',
  'Complex': 'Complexe',
  'Setup': 'Configuration',
  'Take': 'Prendre',
  'Quickly': 'Rapidement',
  'Easily': 'Facilement',
  'Perfect': 'Parfaite',
  'Dose': 'Dose',
  'Time': 'Temps',
  'Capture': 'Capturer',
  'Picture': 'Photo',
  'Video': 'Vidéo',
  'Translate': 'Traduire',
  'Way': 'Façon',
  'See': 'Voir',
  'Look': 'Regarder',
  'Collection': 'Collection',
  'Blend': 'Mélange',
  'Added': 'Ajouté',
  'Polarizer': 'Polariseur',
  'Filter': 'Filtre',
  'Designed': 'Conçu',
  'Stream': 'Streaming',
  'Less': 'Moins',
  'Quality': 'Qualité',
  'Dial': 'Molette',
  'Saturate': 'Saturer',
  'Colours': 'Couleurs',
  'Fits': 'S\'adapte',
  'Perfectly': 'Parfaitement',
  'First': 'Premier',
  'Generation': 'Génération',
  'View': 'Vue',
  'Kit': 'Kit',
  'Comes': 'Vient',
  'Own': 'Propre',
  'Protective': 'Protecteur',
  'Casing': 'Boîtier',
  'Years': 'Années',
  'Uses': 'Utilisations',
  'Makes': 'Rend',
  'Different': 'Différente',
  'Initial': 'Initiale',
  'Childproof': 'À l\'épreuve des enfants',
  'Protection': 'Protection',
  'Ring': 'Anneau',
  'Positive': 'Positive',
  'Pressure': 'Pression',
  'Only': 'Seulement',
  'Aluminum': 'Aluminium',
  'Tubes': 'Tubes',
  'Mean': 'Signifie',
  'Get': 'Obtenir',
  'All': 'Tout',
  'Pay': 'Payer',
  'Ability': 'Capacité',
  'Underwater': 'Sous-marin',
  'Without': 'Sans',
  'Back': 'Retour',
  'Syphoning': 'Siphonnage',
  'Compromising': 'Compromettant',
  'Product': 'Produit',
  'Ultra': 'Ultra',
  'Thick': 'Épais',
  'Gel': 'Gel',
  'Literally': 'Littéralement',
  'Make': 'Faire',
  'Ice': 'Glace',
  'Cream': 'Crème',
  'Cones': 'Cônes',
  'Every': 'Chaque',
  'Tube': 'Tube',
  'Comes': 'Vient',
  'Its': 'Son',
  'Stem': 'Embout',
  'Diameter': 'Diamètre',
  'Uniform': 'Uniforme',
  'Application': 'Application',
  'Work': 'Fonctionne',
  'Exposed': 'Exposé',
  'Air': 'Air',
  'Extended': 'Étendu',
  'Frag': 'Frag',
  'Session': 'Session',
  'React': 'Réagir',
  'Bond': 'Coller',
  'Within': 'Dans',
  'Seconds': 'Secondes',
  'Great': 'Excellent',
  'Freshwater': 'Eau douce',
  'Plants': 'Plantes',
  // Corrections supplémentaires pour améliorer la qualité
  'Frais-Eau': 'eau douce',
  'Sel-Eau': 'eau de mer',
  'Travail': 'fonctionne',
  'Nocif': 'nocives',
  'Lent': 'lente',
  'Intefere': 'interférer',
  'Seulement': 'seulement',
  'Industrie': 'industrie',
  'Movelment': 'mouvement',
  'Utilisation': 'utilisation',
  'Rend': 'rend',
  'Différent': 'différente',
  'Propre': 'propre',
  'Retirer': 'retirer',
  'Placé': 'placé',
  'Entre': 'entre',
  'Couches': 'couches',
  'Fin': 'fin',
  'Filtre': 'filtre',
  'Média': 'média',
  'Zone': 'zone',
  'Fort': 'fort',
  'Mouvement': 'mouvement',
  'Parfait': 'parfait',
  'Utilisation': 'utilisation',
  'Média': 'média',
  'Réacteurs': 'réacteurs',
  'Élevé': 'haute',
  'Nocifs': 'nocives',
  'Impurs': 'impurs',
  'Activé': 'activé',
  'Cristal': 'cristalline',
  'Claire': 'claire',
  'Frais': 'fraîche',
  'Propre': 'propre',
  'Retirer': 'retirer',
  'Poussière': 'poussière',
  'Placé': 'placé',
  'Entre': 'entre',
  'Couches': 'couches',
  'Fin': 'fins',
  'Filtre': 'filtre',
  'Média': 'médias',
  'Zone': 'zone',
  'Fort': 'fort',
  'Mouvement': 'mouvement',
  'Parfait': 'parfait',
  'Utilisation': 'utilisation',
  'Média': 'médias',
  'Réacteurs': 'réacteurs'
};

// Phrases communes à traduire
const phraseTranslations = {
  'What makes our': 'Qu\'est-ce qui rend notre',
  'What is': 'Qu\'est-ce que',
  'How does': 'Comment',
  'Work?': 'fonctionne?',
  'Taking pictures of your beautiful corals often requires changing your aquarium light color spectrum or mount complex lighting setup.': 'Prendre des photos de vos beaux coraux nécessite souvent de changer le spectre de couleur de l\'éclairage de votre aquarium ou d\'installer un système d\'éclairage complexe.',
  'With the new Polyplab V2 Lens, take pictures quickly and easily for the perfect dose every time.': 'Avec la nouvelle Lentille V2 Polyplab, prenez des photos rapidement et facilement pour une dose parfaite à chaque fois.',
  'The initial use of childproof protection ring.': 'L\'utilisation initiale d\'un anneau de protection à l\'épreuve des enfants.',
  'Positive pressure only aluminum tubes mean you get all the glue that you pay for.': 'Les tubes d\'aluminium à pression positive signifient que vous obtenez toute la colle pour laquelle vous payez.',
  'The ability to glue underwater without any back syphoning / compromising the product.': 'La capacité à coller sous l\'eau sans aucun siphonnage arrière / compromettant le produit.',
  'It is an ultra thick gel that you can literally "make ice cream cones with".': 'C\'est un gel ultra épais avec lequel vous pouvez littéralement "faire des cônes de crème glacée".',
  'Every tube comes with it\'s own stem.': 'Chaque tube vient avec son propre embout.',
  'Glue diameter is uniform for a perfect application.': 'Le diamètre de la colle est uniforme pour une application parfaite.',
  'Glue has an 8 hr work time when exposed to air for extended frag session.': 'La colle a un temps de travail de 8 heures lorsqu\'elle est exposée à l\'air pour une session de frag étendue.',
  'Glue will react with water and bond within 5-15 seconds.': 'La colle réagira avec l\'eau et collera en 5-15 secondes.',
  'Great for freshwater plants as well.': 'Excellent pour les plantes d\'eau douce également.',
  'High performance activated carbon for crystal clear water in fresh-water and salt-water aquariums.': 'Carbone activé haute performance pour une eau cristalline dans les aquariums d\'eau douce et d\'eau de mer.',
  'PolypLab Pro Carbon is an ultra high performance activated carbon manufactured under the most strict quality controls.': 'Le Carbone Pro PolypLab est un carbone activé ultra haute performance fabriqué sous les contrôles de qualité les plus stricts.',
  'How does Pro Carbon Work?': 'Comment fonctionne le Carbone Pro?',
  'PolypLab Pro Carbon dramatically improves water quality in your aquarium by rapidly absorbing harmful toxins, impurities, organic wastes, medications, and more.': 'Le Carbone Pro PolypLab améliore considérablement la qualité de l\'eau de votre aquarium en absorbant rapidement les toxines nocives, les impuretés, les déchets organiques, les médicaments, et plus encore.',
  'Problems with hair algae or slow coral growth can be by the release of phosphates by impure activated carbons with high POI levels - sometimes as high as 14.0!': 'Les problèmes d\'algues filamenteuses ou de croissance lente des coraux peuvent être dus au relargage de phosphates par des carbones activés impurs avec des niveaux de POI élevés - parfois jusqu\'à 14.0!',
  'Phosphate is known to promote the growth of nuisance algae as well as interfere with the proper growth of stony corals.': 'Le phosphate est connu pour favoriser la croissance d\'algues nuisibles ainsi que pour interférer avec la croissance appropriée des coraux pierreux.',
  'PolypLab Pro Carbon has one of the lowest POI levels in the industry of only 1.3!': 'Le Carbone Pro PolypLab a l\'un des niveaux de POI les plus bas de l\'industrie, seulement 1.3!',
  'Directions: Before use rinse PolypLab Pro Carbon with fresh clean water to remove carbon dust.': 'Instructions: Avant utilisation, rincez le Carbone Pro PolypLab avec de l\'eau fraîche propre pour retirer la poussière de carbone.',
  'PolypLab Pro Carbon should be placed between layers of fine filter media and placed in an area of your sump with strong movement.': 'Le Carbone Pro PolypLab doit être placé entre des couches de médias filtrants fins et placé dans une zone de votre sump avec un mouvement fort.',
  'Pro Carbon is also perfect for use in media reactors.': 'Le Carbone Pro est également parfait pour une utilisation dans les réacteurs de médias.'
};

function translateToFrench(text) {
  if (!text) return '';

  let translated = text;

  // Traduire les phrases communes d'abord
  Object.keys(phraseTranslations).forEach(english => {
    const french = phraseTranslations[english];
    translated = translated.replace(new RegExp(english.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), french);
  });

  // Puis traduire les mots individuels
  Object.keys(translationDict).forEach(english => {
    const french = translationDict[english];
    const regex = new RegExp(`\\b${english}\\b`, 'gi');
    translated = translated.replace(regex, french);
  });

  return translated;
}

async function updateAllPolyplabDescriptionsFinal() {
  console.log('🔄 Mise à jour finale de toutes les descriptions Polyplab avec traduction améliorée...\n');

  // Récupérer tous les produits Polyplab
  const products = await new Promise((resolve) => {
    db.all('SELECT id, name, description FROM products WHERE category = "Polyp Lab"', (err, rows) => {
      resolve(rows || []);
    });
  });

  console.log(`📋 ${products.length} produits Polyplab trouvés\n`);

  let updatedCount = 0;

  for (const product of products) {
    if (product.description) {
      // Traduire la description
      const translatedDescription = translateToFrench(product.description);

      // Vérifier si la traduction a changé
      if (translatedDescription !== product.description) {
        // Mettre à jour la base de données
        await new Promise((resolve) => {
          db.run('UPDATE products SET description = ? WHERE id = ?',
            [translatedDescription, product.id], function(err) {
              if (err) {
                console.error(`❌ Erreur mise à jour ${product.name}:`, err);
              } else {
                console.log(`✅ ${product.name} mis à jour`);
                updatedCount++;
              }
              resolve();
            });
        });
      } else {
        console.log(`⏭️  ${product.name} - déjà à jour`);
      }
    } else {
      console.log(`⚠️  ${product.name} - pas de description`);
    }
  }

  console.log(`\n🎉 Mise à jour finale terminée ! ${updatedCount} produits mis à jour.`);

  db.close((err) => {
    if (err) {
      console.error('Erreur fermeture DB:', err);
    }
  });
}

updateAllPolyplabDescriptionsFinal();
