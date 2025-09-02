# Guide d'utilisation - Upload d'images pour les variantes

## 🎯 Nouvelle fonctionnalité : Upload d'images locales pour les variantes

Vous pouvez maintenant ajouter des images directement depuis votre ordinateur aux variantes de produits, en plus des URLs externes.

## 🚀 Comment utiliser

### 1. **Accéder à la gestion des variantes**
- Allez dans **Gestion des Produits**
- Cliquez sur **"Nouveau produit"** ou **modifiez un produit existant**
- Allez dans l'onglet **"Variantes"**
- Cochez **"Ce produit a des variantes"**

### 2. **Ajouter une variante avec image**
- Cliquez sur **"Ajouter une variante"**
- Remplissez les informations de base (nom, SKU, prix, stock)
- Dans la section **"Image de la variante"**, vous avez deux options :

#### **Option A : Upload depuis votre ordinateur**
- Cliquez sur **"Choisir un fichier"**
- Sélectionnez une image depuis votre ordinateur
- L'image sera automatiquement uploadée et associée à la variante

#### **Option B : URL externe**
- Entrez directement l'URL de l'image dans le champ "URL directe"
- Exemple : `https://exemple.com/image.jpg`

### 3. **Formats et limitations**
- **Formats acceptés** : JPG, PNG, GIF, WebP
- **Taille maximum** : 5 MB par image
- **Stockage** : Les images sont stockées sur le serveur dans `/backend/uploads/images/`

## 📸 Fonctionnalités avancées

### **Aperçu en temps réel**
- L'image sélectionnée s'affiche immédiatement dans l'aperçu
- Vous pouvez supprimer l'image actuelle et en choisir une nouvelle

### **Gestion des variantes existantes**
- Les variantes existantes affichent leur image dans la liste
- Cliquez sur **"Modifier"** pour changer l'image d'une variante
- Cliquez sur **"Supprimer"** pour retirer l'image

## 🔧 Détails techniques

### **Endpoint d'upload**
- **URL** : `POST /api/upload-image`
- **Authentification** : Token requis (admin seulement)
- **Format** : Multipart/form-data
- **Champ** : `image` (fichier)

### **Stockage des images**
- **Dossier** : `/backend/uploads/images/`
- **Nom de fichier** : `variant-{timestamp}-{random}.ext`
- **URL d'accès** : `http://localhost:3001/uploads/images/{filename}`

### **Base de données**
- Le chemin de l'image est stocké dans la colonne `imageUrl` de la table `product_variants`
- Compatible avec les URLs externes et les fichiers uploadés

## 🐛 Dépannage

### **Erreur "Aucun fichier uploadé"**
- Vérifiez que vous avez bien sélectionné un fichier
- Assurez-vous que le fichier n'est pas corrompu

### **Erreur "Fichier trop volumineux"**
- Réduisez la taille de l'image (max 5MB)
- Utilisez un compresseur d'images en ligne

### **Erreur "Type de fichier non autorisé"**
- Utilisez uniquement des formats d'image : JPG, PNG, GIF, WebP
- Renommez l'extension si nécessaire

### **Image ne s'affiche pas**
- Vérifiez que le serveur backend fonctionne
- Vérifiez les permissions du dossier `/uploads/images/`
- Vérifiez que l'URL générée est correcte

## 🎉 Avantages

- ✅ **Upload rapide** directement depuis l'interface
- ✅ **Aperçu immédiat** des images sélectionnées
- ✅ **Gestion centralisée** des images de variantes
- ✅ **Compatible** avec le système existant
- ✅ **Sécurisé** avec authentification requise

---

**Astuce** : Pour des images de meilleure qualité, privilégiez les formats JPG ou WebP qui offrent un bon compromis taille/qualité ! 📸
