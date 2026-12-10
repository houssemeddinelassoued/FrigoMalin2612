# FrigoMalin — Périmètre du POC (MVP)

Méthode : MoSCoW. Contraintes : application statique sur GitHub Pages, sans compte utilisateur, sans backend.

## Must (7 maximum)

| # | Fonctionnalité | Critère de réussite mesurable |
|---|----------------|-------------------------------|
| M1 | Saisie manuelle d'un produit avec auto-complétion | Un produit est ajouté en moins de 10 secondes, mesuré sur 10 ajouts chronométrés |
| M2 | Scan de code-barres via Open Food Facts (caméra) | Au moins 80 % de 30 produits courants test sont reconnus en moins de 3 secondes |
| M3 | Suivi des quantités et dates de péremption avec code couleur (vert / orange / rouge) | 100 % des produits de test affichent la bonne couleur sur 10 dates de référence |
| M4 | Liste « à consommer en priorité » affichée à l'ouverture (J-3, J-1, Jour J) | 100 % des produits dont la date est dans les 3 jours apparaissent dans la liste, testé sur 10 cas |
| M5 | Inventaire conservé entre les sessions (stockage local IndexedDB) | 100 % des produits sont présents après fermeture et réouverture de l'onglet, sur Chrome et Safari |
| M6 | Application installable sur téléphone (PWA) | Installation réussie sur 1 Android et 1 iPhone, avec un score Lighthouse PWA sans erreur bloquante |

## Should

| Fonctionnalité | Critère de réussite mesurable |
|----------------|-------------------------------|
| Catégorisation automatique (fruits, légumes, produits laitiers, viandes) | Au moins 85 % des 30 produits test sont classés dans la bonne catégorie |
| Recettes proposées à partir d'une base de recettes statique embarquée (filtrées par ingrédients disponibles, produits proches de la péremption en priorité) | Pour un frigo test de 5 ingrédients, au moins 3 recettes proposées en moins de 1 seconde |
| Liste de courses générée depuis les recettes choisies | La liste contient 100 % des ingrédients manquants pour les recettes sélectionnées, sur 3 cas test |
| Tableau de bord simple (produits sauvés, kg et € évités) | Les totaux correspondent au calcul manuel sur un jeu de 20 actions test |

## Could

| Fonctionnalité | Critère de réussite mesurable |
|----------------|-------------------------------|
| Filtres de recettes (temps de préparation, niveau de difficulté) | Chaque filtre réduit la liste à des recettes conformes, vérifié sur 5 combinaisons |
| Recettes anti-gaspi (restes, épluchures) | Au moins 5 recettes de ce type présentes dans la base statique |

## Won't (exige un backend, un compte ou une clé secrète)

| Fonctionnalité | Raison |
|----------------|--------|
| Notifications push (Firebase Cloud Messaging) | L'envoi des notifications demande un serveur. Remplacé en MVP par la liste d'alertes à l'ouverture (M4). |
| Recettes générées par l'API Claude | Une clé d'API ne peut pas être exposée dans une application statique. |
| Partage familial et comptes utilisateurs | Demande un compte et une base de données partagée. |
| Statistiques synchronisées entre appareils | Demande une base serveur. |
| Intégration courses en ligne | Hors périmètre V1 (pas d'e-commerce). |
| Marketplace / revente entre utilisateurs | Hors périmètre V1 (cf. PRODUCT.md). |
| Matériel IoT / capteurs connectés | Hors périmètre V1 (cf. PRODUCT.md). |
| Réseau social / fil d'actualité | Hors périmètre V1 (cf. PRODUCT.md). |

## Critères de succès du POC (globaux)

- Un utilisateur test peut ajouter 10 produits (manuel ou scan) en moins de 3 minutes au total.
- Les produits proches de la péremption sont visibles dès l'ouverture de l'application.
- Aucune étape ne nécessite de créer un compte ni de connexion au réseau pour l'inventaire.
