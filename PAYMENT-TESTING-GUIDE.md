# 🧪 Guide de Test du Paiement par Carte

## 🎯 **Test de la Simulation Actuelle**

### Prérequis
1. ✅ Serveurs démarrés (frontend + backend)
2. ✅ Compte utilisateur validé ou admin
3. ✅ Produits ajoutés au panier

### 🔄 **Scénarios de Test**

#### Scénario 1: Paiement Réussi (90% de probabilité)
```
👤 Utilisateur: admin@example.com / password123
🛒 Panier: 2-3 produits (total ~$50-100)
💳 Carte de test: 4242 4242 4242 4242
📅 Expiration: 12/25
🔒 CVV: 123

✅ Résultat attendu: "Paiement par carte réussi ! Commande confirmée"
```

#### Scénario 2: Paiement Échoué (10% de probabilité)
```
💳 Même données, mais simulation d'échec aléatoire
❌ Résultat attendu: "Carte refusée - Fonds insuffisants"
```

#### Scénario 3: Validation des Champs
```
💳 Carte invalide: 1234 (trop court)
📅 Date invalide: 13/22 (mois inexistant)
🔒 CVV invalide: 12 (trop court)

❌ Résultat: Messages d'erreur de validation
```

### 📋 **Checklist de Test**

- [ ] **Étape 1 - Adresses**
  - [ ] Validation des champs obligatoires
  - [ ] Format du code postal canadien
  - [ ] Sélection des provinces
  - [ ] Checkbox "adresse de livraison différente"

- [ ] **Étape 2 - Paiement**
  - [ ] Sélection du mode de paiement
  - [ ] Affichage conditionnel du formulaire carte
  - [ ] Formatage automatique du numéro de carte
  - [ ] Validation en temps réel

- [ ] **Étape 3 - Confirmation**
  - [ ] Récapitulatif correct des informations
  - [ ] Calcul des taxes (TPS/TVQ)
  - [ ] Total final exact
  - [ ] Bouton de finalisation actif

### 🖥️ **Console de Débogage**

Ouvrez les DevTools (F12) pour voir les logs :
```
🔄 Simulation du paiement Stripe...
💳 Carte: 4242 4242 4242 4242
📅 Expiration: 12/25
🔒 CVV: 123
💰 Montant: 89.99 CAD
✅ Paiement simulé réussi
```

### ⚡ **Test Rapide (2 minutes)**

1. **Connectez-vous:** http://localhost:5176
2. **Admin:** admin@example.com / password123
3. **Catalogue:** Ajoutez quelques poissons au panier
4. **Panier → Commander**
5. **Adresse:** Remplissez rapidement
6. **Paiement:** Carte `4242 4242 4242 4242`, `12/25`, `123`
7. **Confirmer:** Attendez 3 secondes
8. **Résultat:** Succès ou échec simulé

### 🎨 **Tests d'Interface**

#### Design Responsive
- [ ] Mobile (320px+)
- [ ] Tablette (768px+)  
- [ ] Desktop (1024px+)

#### Accessibilité
- [ ] Navigation au clavier (Tab)
- [ ] Contrastes des couleurs
- [ ] Labels des formulaires
- [ ] Messages d'erreur clairs

#### UX/UI
- [ ] Indicateur de progression (étapes 1→2→3)
- [ ] Animations de chargement
- [ ] États disabled des boutons
- [ ] Feedback visuel des erreurs

### 🚨 **Tests d'Erreur**

#### Validation Frontend
```javascript
// Numéros de carte invalides à tester
❌ "1234" (trop court)
❌ "abcd efgh ijkl mnop" (caractères non-numériques)
❌ "" (vide)

// Dates d'expiration invalides
❌ "13/25" (mois > 12)
❌ "12/20" (année passée)
❌ "1/5" (format incorrect)

// CVV invalides
❌ "12" (trop court)
❌ "abc" (non-numérique)
❌ "12345" (trop long)
```

#### Tests de Réseau
- [ ] Déconnexion Internet pendant le paiement
- [ ] Serveur backend arrêté
- [ ] Timeout de requête (>30s)

### 📊 **Métriques de Performance**

```
⏱️ Temps de chargement page: <2s
⏱️ Temps de traitement paiement: ~3s (simulation)
⏱️ Temps total checkout: <60s
🎯 Taux de conversion simulé: 90%
```

### 🔍 **Outils de Debug**

#### Chrome DevTools
```javascript
// Vérifier l'état du panier
console.log(localStorage.getItem('cart'));

// Forcer un paiement réussi (dans la console)
// Modifiez temporairement Math.random() > 0.1 en true
```

#### Logs Backend
```bash
# Terminal backend - regardez les logs de commandes
✅ Facture INV-001 générée pour la commande 123
```

### 🎭 **Personas de Test**

#### Admin Pressé
- Remplit rapidement les champs
- Utilise l'adresse par défaut
- S'attend à un paiement immédiat

#### Client Prudent  
- Vérifie chaque champ
- Lit les informations de sécurité
- Teste différents modes de paiement

#### Utilisateur Mobile
- Utilise un smartphone
- Navigation tactile
- Formulaires adaptés aux petits écrans

## ✅ **Validation Finale**

Le paiement par carte est **FONCTIONNEL** pour :
- ✅ Démonstrations client
- ✅ Tests d'interface
- ✅ Validation UX/UI
- ✅ Formation utilisateurs
- ✅ Environnement de développement

Pour des **vrais paiements**, suivez `STRIPE-SETUP-GUIDE.md`.
