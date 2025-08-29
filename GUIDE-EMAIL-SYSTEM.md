# 📧 Système d'Email Instantané - Guide Complet

## 🎯 **Vue d'ensemble**

Le système d'email instantané de Larguer les Amar permet l'envoi automatique d'emails pour toutes les actions importantes du site, avec une interface d'administration complète pour la gestion et la configuration.

## ✨ **Fonctionnalités principales**

### 📬 **Emails automatiques**
- **Confirmation de commande** - Envoyé automatiquement après chaque commande
- **Mise à jour de statut** - Notification des changements de statut de commande
- **Email de bienvenue** - Envoyé après validation du compte par l'admin
- **Facture par email** - Envoi automatique des factures PDF
- **Alerte stock bas** - Notification aux administrateurs

### 🎨 **Templates professionnels**
- Design responsive et moderne
- Couleurs de la marque Larguer les Amar
- Contenu dynamique et personnalisé
- Pièces jointes automatiques (factures PDF)

### ⚙️ **Interface d'administration**
- Configuration SMTP complète
- Test d'envoi en temps réel
- Historique des emails envoyés
- Statistiques détaillées
- Gestion des erreurs et renvoi

## 🚀 **Configuration initiale**

### **1. Configuration SMTP**

Connectez-vous en tant qu'administrateur et allez dans **Administration → Emails → Configuration**.

#### **Pour Gmail** :
```
Serveur SMTP: smtp.gmail.com
Port: 587
Connexion sécurisée: ✓
Utilisateur: votre-email@gmail.com
Mot de passe: mot-de-passe-application
```

⚠️ **Important** : Utilisez un **mot de passe d'application** Gmail, pas votre mot de passe habituel.

#### **Pour Outlook** :
```
Serveur SMTP: smtp-mail.outlook.com
Port: 587
Connexion sécurisée: ✓
Utilisateur: votre-email@outlook.com
Mot de passe: votre-mot-de-passe
```

#### **Pour serveur personnalisé** :
```
Serveur SMTP: smtp.votre-domaine.com
Port: 587 (ou 465 pour SSL)
Connexion sécurisée: selon votre serveur
Utilisateur: noreply@votre-domaine.com
Mot de passe: mot-de-passe-email
```

### **2. Configuration des emails automatiques**

Dans la section **Configuration**, vous pouvez activer/désactiver :

- ✅ **Confirmation de commande** (recommandé)
- ✅ **Mises à jour de statut** (recommandé)
- ✅ **Envoi de factures** (recommandé)
- ✅ **Email de bienvenue** (recommandé)

### **3. Email d'alerte pour stock bas**

Configurez l'email qui recevra les alertes de stock bas :
```
Email alerte stock: admin@larguerlesamar.com
```

## 📋 **Utilisation quotidienne**

### **Emails automatiques déclenchés**

1. **Nouvelle commande** → Email de confirmation automatique au client
2. **Validation de compte** → Email de bienvenue automatique
3. **Génération de facture** → Email avec PDF en pièce jointe
4. **Stock faible détecté** → Alerte automatique aux admins

### **Interface d'administration**

#### **📊 Statistiques**
- Nombre total d'emails envoyés
- Taux de succès/échec
- Répartition par type d'email
- Activité des 30 derniers jours

#### **📋 Historique**
- Liste de tous les emails envoyés
- Statut de chaque email (envoyé/échec/en attente)
- Messages d'erreur détaillés
- Possibilité de renvoyer les emails échoués

#### **✉️ Test d'envoi**
- Interface pour tester la configuration
- Envoi d'email de test à n'importe quelle adresse
- Vérification immédiate de la configuration SMTP

## 🔧 **Personnalisation des templates**

Les templates d'emails peuvent être personnalisés en modifiant le fichier `/backend/email-templates.js`.

### **Variables disponibles**

#### **Pour confirmation de commande** :
```javascript
{
  orderId: "123",
  customerName: "Jean Dupont",
  items: [{ name: "Guppy", quantity: 5, price: 2.50 }],
  totalAmount: "12.50",
  shippingAddress: "123 rue Example",
  paymentMethod: "credit_card",
  status: "pending"
}
```

#### **Pour mise à jour de statut** :
```javascript
{
  orderId: "123",
  customerName: "Jean Dupont",
  newStatus: "shipped",
  trackingNumber: "ABC123" // optionnel
}
```

## 🛠️ **Dépannage**

### **Problèmes courants**

#### **❌ "Impossible d'initialiser le transporteur email"**
- Vérifiez les paramètres SMTP
- Testez avec l'outil de test d'envoi
- Vérifiez les credentials (mot de passe d'application pour Gmail)

#### **❌ "Authentication failed"**
- Gmail : Activez l'authentification à 2 facteurs et créez un mot de passe d'application
- Outlook : Vérifiez que l'authentification SMTP est activée
- Serveur personnalisé : Vérifiez les credentials

#### **❌ "Connection timeout"**
- Vérifiez le port SMTP (587 ou 465)
- Vérifiez le paramètre "Connexion sécurisée"
- Testez la connectivité réseau

### **Logs de débogage**

Les logs d'email sont disponibles dans :
1. **Console du serveur** - Logs en temps réel
2. **Administration → Emails → Historique** - Interface web
3. **Base de données** - Table `email_logs`

## 📈 **Monitoring et maintenance**

### **Surveillance recommandée**

1. **Vérifiez régulièrement** l'onglet Statistiques
2. **Surveillez le taux d'échec** des emails
3. **Testez périodiquement** l'envoi d'emails
4. **Vérifiez les logs** en cas de problème

### **Bonnes pratiques**

- ✅ Utilisez une adresse email dédiée (ex: noreply@larguerlesamar.com)
- ✅ Configurez les alertes de stock bas
- ✅ Testez après chaque modification de configuration
- ✅ Surveillez la réputation de votre domaine email
- ✅ Gardez les credentials SMTP sécurisés

## 🔐 **Sécurité**

- Les mots de passe SMTP sont chiffrés en base de données
- Seuls les administrateurs peuvent accéder à la configuration email
- Les tokens d'authentification sont requis pour toutes les opérations
- Les logs d'emails ne contiennent pas d'informations sensibles

## 📞 **Support**

En cas de problème :

1. **Vérifiez les logs** dans l'interface d'administration
2. **Testez la configuration** avec l'outil de test
3. **Consultez la console serveur** pour les erreurs détaillées
4. **Vérifiez la documentation** de votre fournisseur email

---

## 🎉 **Le système d'email est maintenant opérationnel !**

Vos clients recevront automatiquement :
- ✅ Confirmation de leurs commandes
- ✅ Mises à jour de statut
- ✅ Factures PDF par email
- ✅ Emails de bienvenue

Et vous recevrez :
- ✅ Alertes de stock bas
- ✅ Statistiques d'envoi
- ✅ Historique complet des communications
