# Configuration Stripe

## 1. Créer un compte Stripe
1. Allez sur https://stripe.com
2. Créez un compte business
3. Vérifiez votre identité (requis pour les paiements réels)

## 2. Obtenir les clés API
Dans le dashboard Stripe :
- **Clé publique** : `pk_test_...` (pour le frontend)
- **Clé secrète** : `sk_test_...` (pour le backend)
- **Webhook secret** : `whsec_...` (pour sécuriser les webhooks)

## 3. Configuration des variables d'environnement

Créer un fichier `.env` dans le dossier `backend/` :

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_YOUR_SECRET_KEY_HERE
STRIPE_WEBHOOK_SECRET=whsec_YOUR_WEBHOOK_SECRET_HERE
```

## 4. Configuration Frontend

Dans `src/components/CheckoutPage.tsx`, remplacer :
```typescript
const stripePromise = loadStripe('pk_test_YOUR_STRIPE_PUBLIC_KEY');
```

## 5. Ajouter les colonnes à la base de données

```sql
-- Ajouter les colonnes pour le suivi des paiements
ALTER TABLE orders ADD COLUMN paymentIntentId TEXT;
ALTER TABLE orders ADD COLUMN paymentStatus TEXT DEFAULT 'pending';
ALTER TABLE orders ADD COLUMN paymentMethod TEXT DEFAULT 'credit_card';
```

## 6. Intégration dans le serveur

Ajouter dans `backend/server.js` :
```javascript
// Importer les routes Stripe
require('./stripe-routes');
```

## 7. Configurer les webhooks Stripe

1. Dans le dashboard Stripe, allez dans "Webhooks"
2. Ajoutez l'endpoint : `https://votre-domaine.com/api/stripe-webhook`
3. Sélectionnez les événements :
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`

## 8. Tests de paiement

Numéros de carte de test Stripe :
- **Visa réussie** : `4242 4242 4242 4242`
- **Visa échouée** : `4000 0000 0000 0002`
- **Mastercard** : `5555 5555 5555 4444`

Date d'expiration : N'importe quelle date future
CVV : N'importe quel 3 chiffres

## 9. Tarification Stripe Canada

- **2.9% + 30¢** par transaction réussie
- **Pas de frais mensuels**
- **Remboursements** : 15¢ par remboursement

## 10. Conformité et sécurité

✅ **Avantages Stripe** :
- Certifié PCI DSS Level 1
- Chiffrement SSL/TLS
- Détection de fraude intégrée
- Support 3D Secure
- Gestion des disputes

## 11. Modes de paiement supportés

- 💳 Cartes de crédit/débit
- 🏦 Virements bancaires (ACH)
- 📱 Apple Pay / Google Pay
- 💰 Klarna (paiement différé)

## Alternative : Square (Canadian)

Si vous préférez Square (très populaire au Canada) :
- Plus simple à configurer
- Tarifs similaires à Stripe
- Excellent support client canadien
