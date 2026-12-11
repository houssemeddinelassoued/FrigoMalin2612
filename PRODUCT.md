# FrigoMalin — Application Anti-Gaspillage Alimentaire

## Vision

FrigoMalin est une application mobile qui aide les foyers français à réduire
le gaspillage alimentaire en gérant intelligemment le contenu de leur
réfrigérateur. Elle permet de suivre les dates de péremption, de suggérer des
recettes adaptées aux ingrédients disponibles et de planifier les repas pour
consommer les produits avant qu'ils ne se perdent.

## Le problème en chiffres (France — source ADEME)

| Indicateur | Valeur |
| --- | --- |
| Nourriture gaspillée par an en France | **10 millions de tonnes** sur toute la chaîne |
| Gaspillage au niveau du consommateur | **30 kg / personne / an** dont 7 kg encore emballés |
| Coût pour un foyer de 4 personnes | **400 à 640 € / an** (100-160 €/pers.) |
| Coût national estimé | **16 milliards € / an** |
| Part des émissions nationales de GES | **~3 %** des émissions CO₂ françaises |
| Objectif loi AGEC (2025) | Réduire de **50 %** le gaspillage d'ici 2025 vs. 2015 |

### Causes principales au niveau des ménages

1. **Oubli** — produits perdus au fond du frigo, non consommés à temps
2. **Confusion DLC / DDM** — des produits encore consommables jetés par précaution
3. **Manque d'idées** — pas d'inspiration pour cuisiner avec ce qui reste
4. **Sur-achat** — aucune visibilité sur le stock réel avant de faire les courses

## Solution

FrigoMalin transforme le réfrigérateur en un espace connecté et intelligent :

### 1. Inventaire du frigo

- **Scan de codes-barres** pour ajouter rapidement des produits (via Open Food Facts)
- **Saisie manuelle** avec auto-complétion
- **Catégorisation automatique** (fruits, légumes, produits laitiers, viandes, etc.)
- **Suivi des quantités** et des dates de péremption

### 2. Alertes intelligentes

- **Notifications** avant l'expiration des produits (J-3, J-1, Jour J)
- **Code couleur** visuel : vert (OK), orange (bientôt), rouge (urgent)
- **Résumé hebdomadaire** des produits à consommer en priorité

### 3. Suggestions de recettes

- **Recettes générées** à partir des ingrédients disponibles dans le frigo
- **Priorisation** des recettes utilisant les produits proches de la péremption
- **Filtres** : temps de préparation, régime alimentaire, niveau de difficulté
- **Recettes anti-gaspi** pour utiliser les restes et épluchures

### 4. Liste de courses intelligente

- **Génération automatique** à partir des recettes planifiées
- **Détection des doublons** avec le stock existant
- **Historique d'achat** pour anticiper les besoins récurrents

### 5. Tableau de bord

- **Statistiques** de gaspillage évité (en kg et en €)
- **Score anti-gaspi** mensuel et évolution
- **Impact environnemental** (CO₂ économisé)
- **Conseils personnalisés** pour améliorer ses habitudes

## Personas

### 👨‍👩‍👧‍👦 Sarah — La mère de famille débordée

| | |
| --- | --- |
| **Profil** | 38 ans, 2 enfants, travaille à temps plein, fait les courses 1×/semaine |
| **Objectif** | Ne plus jeter de nourriture en fin de semaine et maîtriser le budget alimentaire familial |
| **Frustration** | « Je retrouve des yaourts périmés au fond du frigo chaque dimanche. On jette facilement 20 € par semaine. » |

### 🎓 Amine — L'étudiant au petit budget

| | |
| --- | --- |
| **Profil** | 22 ans, studio avec un mini-frigo, budget alimentaire de 150 €/mois |
| **Objectif** | Manger varié sans gaspiller, apprendre à cuisiner avec ce qu'il a |
| **Frustration** | « J'achète des légumes avec de bonnes intentions, mais ils finissent à la poubelle parce que je ne sais pas quoi en faire. » |

### 👩 Claire — La trentenaire vivant seule

| | |
| --- | --- |
| **Profil** | 31 ans, vit seule, achète souvent des formats trop grands pour une personne |
| **Objectif** | Consommer chaque produit avant sa date et ne plus culpabiliser de jeter |
| **Frustration** | « Un pack de 6 yaourts, c'est trop pour moi en une semaine. Les 2 derniers finissent toujours à la poubelle. » |

### 🌱 Thomas — L'éco-responsable engagé

| | |
| --- | --- |
| **Profil** | 28 ans, en couple, sensible au climat, déjà adepte du vrac et du compost |
| **Objectif** | Atteindre le zéro-gaspi et mesurer concrètement son impact environnemental |
| **Frustration** | « Je fais déjà attention, mais je n'ai aucun outil pour savoir combien je gaspille vraiment et où je peux encore progresser. » |

## Hors périmètre (V1)

Ces fonctionnalités sont **explicitement exclues** du périmètre actuel :

| Exclusion | Raison |
| --- | --- |
| **Marketplace / revente entre utilisateurs** | FrigoMalin n'est pas un Too Good To Go. Le focus est la gestion du frigo personnel, pas la redistribution. |
| **Matériel IoT / capteurs connectés** | Pas de hardware. Tout passe par l'app mobile (scan caméra, saisie manuelle). |
| **Gestion de stock professionnel** | L'app cible les particuliers. Restaurants et commerces sont hors scope. |
| **Livraison / commande de courses** | FrigoMalin génère la liste de courses, mais ne gère pas l'achat (pas d'intégration e-commerce en V1). |
| **Réseau social / fil d'actualité** | Pas de feed communautaire, de likes ou de partage de photos de plats. |

## Stack technique envisagée

- **Frontend** : React + TypeScript, application web installable (PWA), conformément à l'ADR-0002
- **Backend** : Node.js / Express
- **Base de données** : PostgreSQL + Redis (cache)
- **API externe** : Open Food Facts (données produits & codes-barres)
- **Notifications** : Firebase Cloud Messaging
- **IA / Recettes** : API Claude pour la suggestion de recettes intelligentes

## Modèle économique

- **Freemium** : fonctionnalités de base gratuites (inventaire, alertes)
- **Premium** (3,99 €/mois) : recettes IA illimitées, partage familial, statistiques avancées
- **Partenariats** : associations anti-gaspi, enseignes alimentaires

## Indicateurs clés (KPIs)

- Nombre de produits sauvés du gaspillage
- Taux de rétention à 30 jours
- Nombre de recettes cuisinées via l'app
- Économies réalisées par utilisateur (€/mois)
- Score NPS (satisfaction utilisateur)

## Roadmap

| Phase | Contenu | Échéance |
| --- | --- | --- |
| **MVP** | Inventaire, scan, alertes péremption | T1 2027 |
| **V1** | Recettes IA, liste de courses | T2 2027 |
| **V2** | Partage familial, tableau de bord, gamification | T3 2027 |
| **V3** | Intégration courses en ligne, communauté anti-gaspi | T4 2027 |