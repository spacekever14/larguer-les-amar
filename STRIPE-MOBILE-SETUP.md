# 🔧 Configuration Rapide de vos Clés Stripe

## 📋 **Checklist de Configuration**

### ✅ **1. Backend (.env)**
```bash
# Ouvrez: backend/.env
# Remplacez VOTRE_CLE_SECRETE_ICI par votre clé secrète (sk_test_...)

STRIPE_SECRET_KEY=sk_test_VOTRE_CLE_SECRETE_ICI
STRIPE_WEBHOOK_SECRET=whsec_VOTRE_WEBHOOK_SECRET_ICI
```

### ✅ **2. Frontend (stripe.ts)**
```typescript
// Ouvrez: src/config/stripe.ts
// Remplacez VOTRE_CLE_PUBLIQUE_ICI par votre clé publique (pk_test_...)

publicKey: 'pk_test_VOTRE_CLE_PUBLIQUE_ICI',
```

### ✅ **3. Activer le Vrai Paiement**
```typescript
// Dans: src/components/CheckoutPage.tsx
// Ligne ~175: Décommentez le bloc de code Stripe
// Commentez le bloc "SIMULATION"
```

## 🚀 **Étapes Rapides**

### Étape 1: Copiez vos clés Stripe
- **Clé publique**: pk_test_... (pour le frontend)
- **Clé secrète**: sk_test_... (pour le backend)

### Étape 2: Backend
```bash
# Ouvrez backend/.env
# Collez votre clé secrète
STRIPE_SECRET_KEY=sk_test_51A1B2C3...VOTRE_VRAIE_CLE
```

### Étape 3: Frontend  
```bash
# Ouvrez src/config/stripe.ts
# Collez votre clé publique
publicKey: 'pk_test_51A1B2C3...VOTRE_VRAIE_CLE',
```

### Étape 4: Redémarrer les serveurs
```bash
# Terminal 1 - Backend
cd backend
node server.js

# Terminal 2 - Frontend  
npm run dev
```

## 🧪 **Test avec de Vraies Cartes de Test**

```
💳 Visa réussie: 4242 4242 4242 4242
💳 Visa échouée: 4000 0000 0000 0002  
💳 Mastercard: 5555 5555 5555 4444
📅 Date: N'importe quelle date future
🔒 CVV: N'importe quel 3 chiffres
```

## 🔍 **Vérification**

### Backend Logs ✅
```
✅ Serveur backend démarré sur http://localhost:3001
✅ Stripe configuré avec succès
```

### Console Browser ✅  
```
✅ Stripe loaded successfully
✅ Payment Intent created: pi_1A2B3C...
✅ Payment confirmed
```

### Dashboard Stripe ✅
- Allez sur https://dashboard.stripe.com/test/payments
- Vérifiez que les paiements apparaissent

## 🛠️ **Si ça ne marche pas**

### Erreur "Invalid API Key"
- ✅ Vérifiez que la clé commence par `sk_test_` (backend)
- ✅ Vérifiez que la clé commence par `pk_test_` (frontend)
- ✅ Pas d'espaces avant/après les clés

### Erreur CORS
- ✅ Redémarrez le serveur backend après modification .env

### Paiement non traité
- ✅ Vérifiez les logs dans la console du navigateur
- ✅ Vérifiez les logs du serveur backend

## 🎯 **Résultat Attendu**

Une fois configuré, quand vous testez un paiement :

1. **Frontend** : Formulaire de carte → Stripe traite le paiement
2. **Backend** : Reçoit la confirmation → Crée la commande  
3. **Dashboard Stripe** : Affiche le paiement réussi
4. **Utilisateur** : Reçoit la confirmation de commande

C'est tout ! 🎉
