# Guide d'utilisation des produits variables dans le catalogue

## Vue d'ensemble

Le catalogue a été mis à jour pour supporter l'affichage et la gestion des produits variables. Les produits variables permettent de proposer différentes variantes d'un même produit (par exemple, différentes tailles, couleurs, ou configurations).

## Fonctionnalités ajoutées

### 1. Affichage des variantes

- **Sélection de variantes** : Les produits avec variantes affichent des boutons pour chaque variante disponible
- **Image dynamique** : L'image du produit change automatiquement selon la variante sélectionnée
- **Prix spécifique** : Chaque variante peut avoir son propre prix
- **Stock individuel** : Chaque variante gère son propre stock

### 2. Interface utilisateur

#### Pour les produits sans variantes
L'affichage reste identique à avant - un seul produit avec ses informations standard.

#### Pour les produits avec variantes
- **Boutons de variantes** : Petits boutons colorés montrant les variantes disponibles
- **État des stocks** : Les variantes en rupture de stock sont grisées et marquées "(Rupture)"
- **Sélection active** : La variante sélectionnée est mise en évidence
- **Informations détaillées** : Affichage des attributs de la variante sélectionnée (couleur, taille, etc.)

### 3. Gestion du panier

- **Ajout au panier** : Seule une variante peut être ajoutée au panier à la fois
- **Nom du produit** : Le nom affiché dans le panier inclut le nom de base + la variante sélectionnée
- **Prix correct** : Le prix de la variante sélectionnée est utilisé pour les calculs

## Structure des données

### Produit de base
```typescript
{
  id: number,
  name: string,
  description: string,
  hasVariants: boolean,  // true si le produit a des variantes
  variants: ProductVariant[],  // Liste des variantes
  // ... autres propriétés
}
```

### Variante
```typescript
{
  id: number,
  productId: number,
  name: string,  // Nom de la variante (ex: "Rouge", "M", "Premium")
  sku?: string,
  price?: number,  // Prix spécifique ou null pour utiliser le prix de base
  stock: number,   // Stock spécifique à cette variante
  attributes: { [key: string]: string },  // ex: {color: "red", size: "M"}
  imageUrl?: string  // Image spécifique à la variante
}
```

## Utilisation dans le code

### Création de produits variables

1. **Via l'interface d'administration** :
   - Créer un produit de base
   - Activer l'option "Produit variable"
   - Ajouter les variantes avec leurs attributs

2. **Via l'API** :
   ```javascript
   // Créer le produit de base
   const product = {
     name: "T-shirt Premium",
     hasVariants: true,
     variants: [
       {
         name: "Rouge - S",
         price: 25.99,
         stock: 10,
         attributes: { color: "red", size: "S" },
         imageUrl: "/images/tshirt-red.jpg"
       },
       {
         name: "Bleu - M",
         price: 25.99,
         stock: 15,
         attributes: { color: "blue", size: "M" }
       }
     ]
   };
   ```

### Affichage dans le catalogue

Le catalogue détecte automatiquement les produits variables et affiche l'interface appropriée :

- **Produit simple** : Affichage standard
- **Produit variable** : Boutons de sélection + informations dynamiques

## Avantages

1. **Flexibilité** : Gestion de produits avec multiples variations
2. **UX améliorée** : Interface intuitive pour la sélection de variantes
3. **Gestion des stocks** : Stock individuel par variante
4. **Tarification** : Prix spécifiques par variante possible
5. **Images personnalisées** : Images différentes par variante

## Cas d'usage courants

- **Vêtements** : Tailles (S, M, L, XL) et couleurs
- **Électronique** : Configurations différentes (RAM, stockage)
- **Alimentation** : Formats (petit, moyen, grand) et saveurs
- **Décoration** : Couleurs et matériaux

## Support technique

- **Backend** : API REST avec endpoints pour produits et variantes
- **Base de données** : Tables `products` et `product_variants`
- **Frontend** : Composants React avec gestion d'état des variantes
- **Images** : Support des images par variante via upload local

## Prochaines améliorations possibles

- Filtrage par attributs de variantes
- Tri avancé par variantes
- Interface d'administration améliorée pour les variantes
- Support des variantes imbriquées (taille + couleur)
