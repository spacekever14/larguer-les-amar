# 🐠 Guide des Placeholders - Larguer les Amar

## 📋 Vue d'ensemble

Ce dossier contient une collection complète de placeholders personnalisés pour votre boutique aquariophile. Chaque image a été conçue avec votre identité visuelle et organisée par catégorie de produits.

## 🎨 Types de placeholders disponibles

### 🔥 Formats SVG (Vectoriels)
- **Avantages** : Qualité parfaite à toutes les tailles, fichiers légers
- **Utilisation** : Idéal pour le web, redimensionnement automatique
- **Emplacement** : `./public/images/placeholders/`

### 🖼️ Formats PNG (Haute qualité)
- **Avantages** : Compatibilité universelle, rendu photographique
- **Utilisation** : Print, réseaux sociaux, présentations
- **Tailles disponibles** : 300x300, 400x400, 500x500, 600x600

## 📚 Catégories de produits

| Catégorie | Icône | Couleur | Description |
|-----------|-------|---------|-------------|
| **Poisson Tropical** | 🐠 | Rouge (#e74c3c) | Poissons d'eau chaude et tropicaux |
| **Poisson d'Eau Froide** | 🐟 | Bleu (#3498db) | Poissons résistants au froid |
| **Crevettes** | 🦐 | Orange (#e67e22) | Crevettes d'aquarium |
| **Plantes Aquatiques** | 🌱 | Vert (#27ae60) | Végétation aquatique |
| **Aquarium** | 🏠 | Violet (#9b59b6) | Bacs et aquariums |
| **Accessoires** | ⚙️ | Gris (#34495e) | Équipements divers |
| **Nourriture** | 🍽️ | Jaune (#f39c12) | Alimentation pour poissons |
| **Produits de Soin** | 💊 | Turquoise (#1abc9c) | Traitements et soins |
| **Éclairage** | 💡 | Jaune clair (#f1c40f) | Systèmes d'éclairage |
| **Filtration** | 🌊 | Gris bleu (#95a5a6) | Systèmes de filtration |

## 🛠️ Comment utiliser

### 1. **Pour votre site web**
```html
<!-- Exemple d'utilisation SVG -->
<img src="./public/images/placeholders/placeholder-poisson-tropical.svg" 
     alt="Poisson tropical" 
     class="product-placeholder">

<!-- Exemple d'utilisation PNG -->
<img src="./placeholders/placeholder-poisson-tropical-400x400.png" 
     alt="Poisson tropical" 
     width="400" height="400">
```

### 2. **Pour vos composants React**
```jsx
import placeholderTropical from './public/images/placeholders/placeholder-poisson-tropical.svg';

const ProductCard = ({ product }) => (
  <div className="product-card">
    <img 
      src={product.image || placeholderTropical} 
      alt={product.name}
      className="product-image"
    />
  </div>
);
```

### 3. **CSS recommandé**
```css
.product-placeholder {
  width: 100%;
  height: auto;
  border-radius: 10px;
  transition: transform 0.3s ease;
}

.product-placeholder:hover {
  transform: scale(1.05);
}
```

## 📁 Structure des fichiers

```
📦 Placeholders Larguer les Amar
├── 📄 placeholders-preview.html          # Prévisualisation complète
├── 📄 create-placeholders-png.html       # Générateur PNG interactif  
├── 📄 generate-placeholders.js          # Script de génération automatique
├── 📁 public/images/placeholders/       # Fichiers SVG
│   ├── 🐠 placeholder-poisson-tropical.svg
│   ├── 🐟 placeholder-poisson-deau-froide.svg
│   ├── 🦐 placeholder-crevettes.svg
│   ├── 🌱 placeholder-plantes-aquatiques.svg
│   ├── 🏠 placeholder-aquarium.svg
│   ├── ⚙️ placeholder-accessoires.svg
│   ├── 🍽️ placeholder-nourriture.svg
│   ├── 💊 placeholder-produits-de-soin.svg
│   ├── 💡 placeholder-éclairage.svg
│   └── 🌊 placeholder-filtration.svg
└── 📄 README-placeholders.md            # Ce fichier
```

## 🎯 Bonnes pratiques

### ✅ À faire :
- **Cohérence** : Utilisez la même taille pour tous les produits d'une même section
- **Remplacement progressif** : Remplacez les placeholders par de vraies photos au fur et à mesure
- **Optimisation** : Préférez SVG pour le web, PNG pour l'impression
- **Accessibility** : Ajoutez toujours un attribut `alt` descriptif

### ❌ À éviter :
- Ne pas mélanger différentes tailles dans la même grille
- Ne pas oublier de compresser les PNG si nécessaire
- Ne pas utiliser comme images finales (ce sont des placeholders !)

## 🔧 Personnalisation

### Modifier les couleurs
Les couleurs sont définies dans le script `generate-placeholders.js` :
```javascript
const categories = [
  { name: 'Poisson Tropical', color: '#e74c3c', icon: '🐠' },
  // Modifiez la valeur 'color' pour changer la couleur
];
```

### Ajouter une catégorie
```javascript
// Ajoutez un nouvel objet dans le tableau categories
{ name: 'Nouvelle Catégorie', color: '#3498db', icon: '🆕' }
```

### Changer la taille par défaut
```javascript
// Dans la fonction createPlaceholder()
function createPlaceholder(category, width = 500, height = 500) {
  // Modifiez les valeurs par défaut
}
```

## 🚀 Génération automatique

Pour régénérer tous les placeholders :
```bash
node generate-placeholders.js
```

Pour des PNG personnalisés, ouvrez `create-placeholders-png.html` dans votre navigateur.

## 📞 Support

Si vous avez besoin de modifications ou de nouveaux placeholders :
1. Modifiez le script `generate-placeholders.js`
2. Exécutez le script pour régénérer
3. Consultez la prévisualisation dans `placeholders-preview.html`

## 🌟 Exemples d'intégration

### Dans votre catalogue React
```jsx
const productCategories = {
  'tropical': './placeholders/placeholder-poisson-tropical.svg',
  'coldwater': './placeholders/placeholder-poisson-deau-froide.svg',
  'shrimp': './placeholders/placeholder-crevettes.svg',
  // etc...
};

const getPlaceholder = (category) => {
  return productCategories[category] || './placeholders/placeholder-accessoires.svg';
};
```

### Fallback automatique
```jsx
const ProductImage = ({ src, category, alt }) => {
  const [imageSrc, setImageSrc] = useState(src);
  
  const handleError = () => {
    setImageSrc(getPlaceholder(category));
  };
  
  return (
    <img 
      src={imageSrc} 
      alt={alt}
      onError={handleError}
      className="product-image"
    />
  );
};
```

---

**🐠 Créé avec ❤️ pour Larguer les Amar**  
*Des placeholders professionnels pour une boutique aquariophile d'exception*
