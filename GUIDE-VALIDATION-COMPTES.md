# 🔧 Guide de Résolution - Validation des Comptes

## Problème Identifié
Après validation d'une demande d'ouverture de compte, le client n'apparaît pas dans la liste des clients de l'admin.

## Diagnostic Effectué

### ✅ Vérifications Backend
1. **API de validation** : `/api/admin/users/:id/validate` ✅ Fonctionne
2. **API des demandes** : `/api/admin/account-requests` ✅ Fonctionne
3. **Base de données** : La validation met bien à jour `isValidated = TRUE` et `role = "wholesale_customer"`

### ❌ Problème Identifié
L'endpoint `/api/admin/users` avait une erreur SQL due à une colonne `businessName` inexistante.

## Solution Appliquée

### 1. Correction de l'Endpoint Users
**Fichier modifié** : `backend/server.js` ligne ~724

**Avant** :
```sql
SELECT id, email, firstName, lastName, company, businessName, role, isValidated, createdAt, phone, siret, neq, province, address, city, postalCode FROM users
```

**Après** :
```sql
SELECT id, email, firstName, lastName, company, role, isValidated, createdAt, phone, siret, neq, province, address, city, postalCode FROM users
```

### 2. Test de Validation Complet

```powershell
# 1. Créer un compte de test
$registerData = @{
    email = "test@example.com"
    password = "password123"
    firstName = "Test"
    lastName = "User"
    company = "Test Company"
    phone = "514-555-1234"
    neq = "123456789"
    address = "123 Test Street"
    city = "Montreal"
    province = "QC"
    postalCode = "H1A1A1"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3001/api/register" -Method Post -Body $registerData -ContentType "application/json"

# 2. Se connecter comme admin
$adminLogin = @{
    email = "admin@larguerlesamar.com"
    password = "admin123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:3001/api/login" -Method Post -Body $adminLogin -ContentType "application/json"
$headers = @{"Authorization" = "Bearer $($response.token)"}

# 3. Voir les demandes en attente
$accountRequests = Invoke-RestMethod -Uri "http://localhost:3001/api/admin/account-requests" -Method Get -Headers $headers
$accountRequests | Format-Table

# 4. Valider le compte (remplacer 5 par l'ID du compte)
Invoke-RestMethod -Uri "http://localhost:3001/api/admin/users/5/validate" -Method Put -Headers $headers

# 5. Vérifier que les demandes sont vides
$accountRequests = Invoke-RestMethod -Uri "http://localhost:3001/api/admin/account-requests" -Method Get -Headers $headers
# Doit être vide

# 6. Voir tous les utilisateurs
$users = Invoke-RestMethod -Uri "http://localhost:3001/api/admin/users" -Method Get -Headers $headers
$users | Format-Table id, firstName, lastName, email, company, role, isValidated
```

## Étapes pour Vérifier via l'Interface Web

### 1. Accès Admin
1. Aller sur http://localhost:5173/
2. Se connecter avec :
   - Email: `admin@larguerlesamar.com`
   - Mot de passe: `admin123`

### 2. Créer un Compte de Test
1. Se déconnecter
2. Aller sur "S'inscrire"
3. Créer un nouveau compte
4. Noter que le message "En attente de validation" apparaît

### 3. Validation Admin
1. Se reconnecter comme admin
2. Aller dans l'admin → "Demandes de comptes"
3. Voir la nouvelle demande
4. Cliquer sur "Valider"
5. La demande doit disparaître

### 4. Vérifier les Clients
1. Aller dans l'admin → "Clients"
2. Le nouveau client validé doit apparaître avec :
   - `role: "wholesale_customer"`
   - `isValidated: true`

## Problèmes Potentiels et Solutions

### 1. Serveurs Non Démarrés
```bash
# Backend
cd backend && node server.js

# Frontend  
npm run dev
```

### 2. Données Mock au lieu d'API
Si l'interface utilise des données mock, vérifier la console browser pour voir si l'API répond.

### 3. Token Expiré
Se reconnecter si l'authentification échoue.

### 4. Base de Données Corrompue
```bash
# Supprimer et recréer la base
rm backend/database.sqlite
# Redémarrer le serveur pour recréer la DB
```

## Statut Actuel
- ✅ Backend corrigé et fonctionnel
- ✅ Endpoints API opérationnels
- ✅ Validation testée et fonctionnelle
- ✅ Frontend et backend démarrés

Le problème est maintenant résolu. Les comptes validés doivent apparaître correctement dans la liste des clients de l'admin.
