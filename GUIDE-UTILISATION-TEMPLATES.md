# 🎨 Guide d'utilisation - Templates d'emails professionnels Larguer les Amar

## 📋 Vue d'ensemble

Votre système de templates d'emails professionnels est maintenant complètement configuré avec :

- **8 templates professionnels** avec design moderne et couleurs de marque
- **Interface de gestion** dans EmailManager.tsx
- **Variables dynamiques** pour personnalisation
- **Design responsive** pour tous les appareils
- **Compatibilité email** optimale

## 📧 Templates disponibles

### Templates principaux (professionalEmailTemplates.ts)
1. **Bienvenue chez Larguer les Amar** - Premier contact avec nouveaux clients
2. **Confirmation de commande** - Validation immédiate après achat
3. **Mise à jour statut commande** - Suivi de livraison
4. **Facture** - Document officiel de paiement
5. **Panier abandonné** - Récupération de ventes perdues

### Templates supplémentaires (additionalEmailTemplates.ts)
6. **Newsletter mensuelle** - Communication marketing
7. **Anniversaire client** - Offres spéciales personnalisées
8. **Notification de restock** - Alertes produits indisponibles

## 🎨 Palette de couleurs Larguer les Amar

- **Bleu océan principal** : `#1e40af` (headers, boutons principaux)
- **Bleu océan clair** : `#3b82f6` (accents, liens)
- **Vert aquamarine** : `#059669` (succès, validation)
- **Vert aquamarine clair** : `#10b981` (éléments secondaires)
- **Corail** : `#ec4899` (alertes, promotions)

## 🔧 Variables dynamiques

Utilisez ces variables dans vos templates pour personnalisation :

### Variables client
- `{{customer_name}}` - Nom du client
- `{{customer_email}}` - Email du client
- `{{customer_firstname}}` - Prénom du client

### Variables commande
- `{{order_id}}` - Numéro de commande
- `{{order_date}}` - Date de commande
- `{{order_total}}` - Montant total
- `{{order_status}}` - Statut de la commande

### Variables produit
- `{{product_name}}` - Nom du produit
- `{{product_price}}` - Prix du produit
- `{{product_image}}` - Image du produit

### Variables spéciales
- `{{discount_percentage}}` - Pourcentage de réduction
- `{{birthday_code}}` - Code promo anniversaire
- `{{time_remaining}}` - Temps restant (panier abandonné)

## 🚀 Comment utiliser

### 1. Chargement automatique
Les templates se chargent automatiquement dans EmailManager.tsx via le bouton "Charger Templates Professionnels".

### 2. Édition des templates
- Cliquez sur un template dans la liste
- Modifiez le contenu HTML dans l'éditeur
- Utilisez les variables dynamiques pour personnalisation
- Prévisualisez avant envoi

### 3. Test des templates
Utilisez le script de test `src/utils/testTemplates.js` :
```javascript
// Dans la console du navigateur
testTemplates() // Liste tous les templates
testVariables   // Variables de test disponibles
```

### 4. Envoi d'emails
- Sélectionnez un template
- Remplissez les variables
- Choisissez les destinataires
- Envoyez via votre serveur email

## 📱 Responsive Design

Tous les templates sont optimisés pour :
- **Desktop** : Largeur maximale 600px
- **Mobile** : Adaptation automatique
- **Tablette** : Design intermédiaire
- **Email clients** : Outlook, Gmail, Apple Mail, etc.

## 🎯 Bonnes pratiques

### Contenu
- **Personnalisation** : Utilisez toujours le nom du client
- **Clarté** : Messages concis et directs
- **Call-to-action** : Boutons clairs et visibles
- **Marque** : Intégrez logo et couleurs Larguer les Amar

### Technique
- **Test** : Testez sur différents clients email
- **Images** : Utilisez des URLs absolues pour les images
- **Liens** : Vérifiez tous les liens avant envoi
- **Spam** : Évitez les mots déclencheurs de spam

## 🔄 Prochaines étapes

1. **Intégration logo** : Remplacer les emojis par votre vrai logo
2. **Test envoi** : Tester l'envoi réel d'emails
3. **API backend** : Connecter à votre serveur email
4. **Analytics** : Suivre l'ouverture et les clics
5. **A/B Testing** : Tester différentes versions

## 📞 Support

Si vous avez des questions sur l'utilisation des templates :
- Vérifiez d'abord la documentation complète dans `TEMPLATES-EMAIL-PROFESSIONNELS.md`
- Testez avec le script `testTemplates.js`
- Consultez les exemples de variables dans les fichiers de données

---

**🎉 Votre système d'emails professionnels est prêt à être utilisé !**
