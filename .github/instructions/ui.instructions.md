---
applyTo: "src/**/*.tsx"
description: "Règles pour les composants React de l'interface"
---
# Règles de l'interface

- Aucune règle métier dans un composant : appeler les fonctions de `src/domain/` et afficher leur résultat.
- Pas d'accès à Dexie depuis un composant : passer par `src/data/`.
- Pas de couleur en dur : utiliser les variables CSS de `src/index.css` (`--text`, `--accent`, `--border`, etc.).
- Accessibilité AA : contraste d'au moins 4,5:1 pour le texte ; chaque image a un `alt` (vide si décorative) ; chaque bouton a un libellé texte ; le focus reste visible (`:focus-visible`).
- Un état (ex. produit périmé) ne se signale jamais par la seule couleur : ajouter un libellé texte.
- Les composants doivent être testés avec des tests unitaires et e2e pour vérifier l'affichage correct des états et l'accessibilité.