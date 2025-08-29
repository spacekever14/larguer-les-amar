# Système de Statistiques de Visite - Similaire à Jetpack Stats

## Vue d'ensemble

Ce système fournit des statistiques complètes de visite pour votre site, similaires à celles offertes par Jetpack Stats de WordPress. Il inclut toutes les métriques essentielles pour analyser le trafic et le comportement des visiteurs.

## Fonctionnalités

### 📊 Statistiques Principales
- **Vues totales** : Nombre total de pages vues
- **Visiteurs uniques** : Nombre de visiteurs distincts
- **J'aime** : Total des interactions positives
- **Commentaires** : Nombre total de commentaires
- **Tendances** : Comparaison avec la période précédente

### 🌍 Analyse Géographique
- **Répartition par pays** : Visualisation des visiteurs par pays avec drapeaux
- **Pourcentages** : Part de trafic par région
- **Graphiques en barres** : Représentation visuelle des données

### 🔗 Sources de Trafic
- **Moteurs de recherche** : Google, Bing, DuckDuckGo, etc.
- **Réseaux sociaux** : Facebook, Twitter, LinkedIn, etc.
- **Trafic direct** : Visiteurs tapant directement l'URL
- **Sites référents** : Autres sites web dirigeant du trafic

### 📱 Analyse d'Appareils
- **Desktop** : Ordinateurs de bureau et portables
- **Mobile** : Smartphones et appareils mobiles
- **Tablet** : Tablettes et appareils hybrides
- **Navigateurs** : Chrome, Firefox, Safari, Edge, etc.

### 📈 Contenu Populaire
- **Articles les plus vus** : Top des pages visitées
- **Termes de recherche** : Mots-clés utilisés pour trouver le site
- **Tendances de contenu** : Évolution de la popularité

### ⏰ Analyse Temporelle
- **Activité en temps réel** : Visiteurs actuellement connectés
- **Statistiques horaires** : Répartition du trafic par heure
- **Tendances hebdomadaires/mensuelles** : Évolution dans le temps

## Interface Utilisateur

### Sélecteur de Période
```
- 7 derniers jours
- 30 derniers jours
- 90 derniers jours
- 365 derniers jours
```

### Cartes de Statistiques
Chaque métrique principale est affichée dans une carte avec :
- Valeur actuelle
- Icône représentative
- Tendance (hausse/baisse) en pourcentage
- Couleur codée par type de métrique

### Graphiques Interactifs
- **Graphique temporel** : Évolution des vues et visiteurs
- **Barres de progression** : Pourcentages par catégorie
- **Sections extensibles** : Affichage détaillé sur demande

### Fonctionnalités Avancées
- **Actualisation automatique** : Données en temps réel
- **Export de données** : CSV et JSON
- **Filtres personnalisés** : Par période, source, etc.

## Utilisation

### Dans le Tableau de Bord
1. Accédez à l'onglet **"Statistiques"** dans le tableau de bord administrateur
2. Sélectionnez la période désirée (7j, 30j, 90j, 365j)
3. Explorez les différentes sections en cliquant sur les boutons d'expansion

### Métriques en Temps Réel
- **Visiteurs actuels** : Nombre de personnes sur le site maintenant
- **Vues par minute** : Rythme de consultation des pages
- **Taux de rebond** : Pourcentage de visiteurs quittant après une page
- **Temps de session moyen** : Durée moyenne de visite

## API et Intégration

### Service de Statistiques
Le système utilise `visitStatsService` qui gère :
- Récupération des données depuis l'API
- Gestion des erreurs avec données de fallback
- Cache et optimisation des performances

### Endpoints Disponibles
```
GET /api/visit-stats/overview?period=30d
GET /api/visit-stats/countries?period=30d
GET /api/visit-stats/referrers?period=30d
GET /api/visit-stats/posts?period=30d
GET /api/visit-stats/search-terms?period=30d
GET /api/visit-stats/devices?period=30d
GET /api/visit-stats/browsers?period=30d
GET /api/visit-stats/realtime
GET /api/visit-stats/time?period=7d
GET /api/visit-stats/export?period=30d&format=csv
```

## Configuration Backend

### Base de Données
Tables requises pour stocker les statistiques :
```sql
-- Vues de pages
CREATE TABLE page_views (
  id SERIAL PRIMARY KEY,
  url VARCHAR(500),
  title VARCHAR(200),
  visitor_id VARCHAR(100),
  session_id VARCHAR(100),
  ip_address INET,
  user_agent TEXT,
  referrer VARCHAR(500),
  country_code VARCHAR(2),
  device_type VARCHAR(20),
  browser VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Sessions de visiteurs
CREATE TABLE visitor_sessions (
  id SERIAL PRIMARY KEY,
  session_id VARCHAR(100) UNIQUE,
  visitor_id VARCHAR(100),
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  page_views_count INTEGER DEFAULT 0,
  bounce BOOLEAN DEFAULT false
);

-- Interactions
CREATE TABLE page_interactions (
  id SERIAL PRIMARY KEY,
  page_url VARCHAR(500),
  visitor_id VARCHAR(100),
  interaction_type VARCHAR(20), -- 'like', 'comment', 'share'
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Collecte de Données
Le système collecte automatiquement :
- **Navigation** : Pages visitées, durée, séquence
- **Géolocalisation** : Pays basé sur l'IP
- **Appareil** : Type d'appareil et navigateur
- **Sources** : Comment les visiteurs arrivent sur le site

## Performance et Optimisation

### Cache
- Mise en cache des statistiques calculées
- Actualisation incrémentale pour les gros volumes
- Pré-calcul des tendances populaires

### Anonymisation
- Respect du RGPD et de la vie privée
- Hachage des IPs pour l'anonymisation
- Option de désactivation du tracking

## Personnalisation

### Widgets Disponibles
- Graphique de tendance
- Top des pays
- Sources de trafic
- Articles populaires
- Termes de recherche
- Répartition d'appareils
- Activité en temps réel

### Configuration
Possibilité de personnaliser :
- Périodes d'affichage par défaut
- Métriques à afficher/masquer
- Couleurs et thèmes
- Fréquence de mise à jour

## Comparaison avec Jetpack Stats

| Fonctionnalité | Notre Système | Jetpack Stats |
|---|---|---|
| Vues et visiteurs | ✅ | ✅ |
| Analyse géographique | ✅ | ✅ |
| Sources de trafic | ✅ | ✅ |
| Articles populaires | ✅ | ✅ |
| Termes de recherche | ✅ | ✅ |
| Appareils et navigateurs | ✅ | ✅ |
| Temps réel | ✅ | ✅ |
| Export de données | ✅ | ✅ |
| Historique long terme | ✅ | ✅ |
| Intégration WordPress | ❌ | ✅ |
| Auto-hébergé | ✅ | ❌ |

## Support et Maintenance

### Monitoring
- Surveillance de la performance du système
- Alertes en cas de problème de collecte
- Rapports de santé du système

### Mises à Jour
- Nouvelles métriques basées sur les besoins
- Améliorations de l'interface utilisateur
- Optimisations de performance

Ce système offre une alternative complète et auto-hébergée à Jetpack Stats, avec toute la flexibilité et le contrôle nécessaires pour une analyse approfondie du trafic web.
