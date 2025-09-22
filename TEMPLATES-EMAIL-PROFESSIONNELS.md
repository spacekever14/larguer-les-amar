# Templates d'Emails Professionnels Larguer les Amar

## Vue d'ensemble

Ce document présente les 8 templates d'emails professionnels créés pour Larguer les Amar, votre spécialiste aquariophilie. Tous les templates utilisent la charte graphique de la marque avec :

- **Couleurs principales** : Bleu océan (#1e40af, #3b82f6), Vert aquamarine (#059669, #10b981)
- **Couleur d'accent** : Corail (#ec4899)
- **Design responsive** : Optimisé pour tous les appareils
- **Variables dynamiques** : Personnalisation automatique du contenu

## Templates Disponibles

### 1. Email de Bienvenue
**Type** : `welcome`  
**Sujet** : `Bienvenue chez Larguer les Amar - Votre passion aquariophile commence ici !`

**Fonctionnalités** :
- Message de bienvenue personnalisé
- Section découverte avec CTA
- Présentation des produits phares
- Liens vers conseils d'experts
- Design moderne avec dégradés

**Variables utilisées** :
- `{{customer_name}}` - Nom du client
- `{{store_url}}` - URL de la boutique

### 2. Confirmation de Commande
**Type** : `order`  
**Sujet** : `Confirmation de votre commande #{{order_id}} - Larguer les Amar`

**Fonctionnalités** :
- Récapitulatif complet de la commande
- Statut de paiement et livraison
- Informations de suivi
- Montant total et détails
- Call-to-action vers le suivi

**Variables utilisées** :
- `{{customer_name}}`, `{{order_id}}`, `{{order_date}}`
- `{{payment_method}}`, `{{delivery_address}}`, `{{order_total}}`
- `{{estimated_delivery}}`, `{{tracking_url}}`

### 3. Mise à Jour Statut Commande
**Type** : `order`  
**Sujet** : `Votre commande #{{order_id}} a été {{order_status}} - Larguer les Amar`

**Fonctionnalités** :
- Statut dynamique selon l'état de la commande
- Informations de livraison et tracking
- Messages adaptés à chaque étape
- Liens de suivi intégrés
- Support client intégré

**Variables utilisées** :
- `{{customer_name}}`, `{{order_id}}`, `{{order_status}}`
- `{{status_message}}`, `{{tracking_number}}`, `{{carrier_name}}`
- `{{estimated_delivery}}`, `{{order_date}}`, `{{order_total}}`

### 4. Facture
**Type** : `order`  
**Sujet** : `Votre facture #{{invoice_id}} - Commande #{{order_id}}`

**Fonctionnalités** :
- Structure professionnelle de facture
- Détails complets client et commande
- Tableau des articles avec TVA
- Informations de paiement
- Lien de téléchargement PDF

**Variables utilisées** :
- `{{customer_name}}`, `{{customer_address}}`, `{{customer_email}}`
- `{{invoice_id}}`, `{{invoice_date}}`, `{{order_id}}`
- `{{subtotal}}`, `{{tax_amount}}`, `{{total_ttc}}`
- `{{payment_method}}`, `{{payment_date}}`

### 5. Panier Abandonné
**Type** : `order`  
**Sujet** : `Votre panier vous attend - Larguer les Amar`

**Fonctionnalités** :
- Rappel des articles dans le panier
- Offre de réduction limitée
- Compte à rebours d'urgence
- Avantages de l'achat (livraison, paiement, retour)
- CTA prioritaire vers checkout

**Variables utilisées** :
- `{{customer_name}}`, `{{cart_total}}`, `{{time_remaining}}`
- `{{discount_percentage}}`, `{{checkout_url}}`
- Liste des `{{cart_items}}` avec détails

### 6. Newsletter Mensuelle
**Type** : `newsletter`  
**Sujet** : `🌊 Nouveautés aquariophiles - {{month}} {{year}}`

**Fonctionnalités** :
- Présentation des nouveautés
- Conseils du mois
- Offres spéciales abonnés
- Produits mis en avant
- Liens vers blog et réseaux sociaux

**Variables utilisées** :
- `{{customer_name}}`, `{{month}}`, `{{year}}`
- `{{store_url}}`, `{{blog_url}}`, `{{product_url}}`

### 7. Anniversaire Client
**Type** : `birthday`  
**Sujet** : `🎉 Joyeux anniversaire {{customer_name}} ! Cadeau spécial Larguer les Amar`

**Fonctionnalités** :
- Message festif personnalisé
- Cadeau d'anniversaire (réduction 25%)
- Code promo exclusif
- Suggestions de produits
- Design festif avec décorations

**Variables utilisées** :
- `{{customer_name}}`, `{{birthday_code}}`
- `{{store_url}}` avec liens vers catégories

### 8. Notification de Restock
**Type** : `restock`  
**Sujet** : `🎉 {{product_name}} de nouveau disponible ! - Larguer les Amar`

**Fonctionnalités** :
- Annonce de disponibilité
- Détails du produit
- Prix et stock disponible
- Urgence d'achat
- Produits similaires suggérés

**Variables utilisées** :
- `{{customer_name}}`, `{{product_name}}`, `{{product_price}}`
- `{{product_description}}`, `{{stock_quantity}}`
- `{{product_url}}`, `{{product_emoji}}`

## Utilisation

### Chargement Automatique
1. Ouvrez l'interface d'administration des emails
2. Allez dans l'onglet "Templates"
3. Cliquez sur "📧 Charger templates pro"
4. Tous les 8 templates seront automatiquement créés

### Personnalisation
Chaque template peut être modifié via l'interface :
- Édition du contenu HTML
- Modification du sujet
- Activation/désactivation
- Aperçu avant envoi

### Variables Dynamiques
Les variables entre `{{}}` sont automatiquement remplacées lors de l'envoi :
- Données client (nom, email, adresse)
- Informations commande (ID, montant, statut)
- Détails produit (nom, prix, description)
- Liens personnalisés (tracking, store, etc.)

## Support Technique

### Compatibilité Email
- Templates optimisés pour tous les clients email
- CSS inline pour compatibilité maximale
- Images avec fallback texte
- Design responsive mobile-first

### Intégration
- Compatible avec les API email existantes
- Support des webhooks pour statuts
- Logs détaillés des envois
- Statistiques de performance

## Maintenance

### Mise à Jour
Les templates peuvent être mis à jour sans interruption :
1. Modification via l'interface
2. Test d'envoi recommandé
3. Sauvegarde automatique des versions

### Sauvegarde
- Templates sauvegardés automatiquement
- Export possible en JSON
- Restauration depuis backup

## Contact

Pour toute question concernant les templates :
- ✉️ contact@larguerlesamar.fr
- 📞 01 23 45 67 89
- 🏠 123 Rue des Aquariums, 75001 Paris</content>
<parameter name="filePath">c:\Users\coolk\OneDrive\Documents\larguerlesamar\larguerlesamar-main\TEMPLATES-EMAIL-PROFESSIONNELS.md
