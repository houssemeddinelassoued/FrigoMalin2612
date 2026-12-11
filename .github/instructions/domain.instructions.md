---
applyTo: "src/domain/**/*.ts"
description: "Règles pour la logique métier pure (src/domain/)"
---
# Règles du domaine

- Fonctions pures : aucune lecture de l'horloge (`new Date()`, `Date.now()`) ni d'aléatoire (`Math.random()`, `crypto.randomUUID()`). La date du jour et les identifiants sont passés en paramètres.
- Pour comparer deux dates `AAAA-MM-JJ`, comparer les chaînes : l'ordre lexicographique suit l'ordre chronologique. Ne pas passer par `Date`, qui introduit les fuseaux horaires.
- Ne pas additionner des unités différentes : `g` et `kg`, `ml` et `L` passent par une fonction de conversion explicite. `pièce` ne se convertit en aucune autre unité.
- Ne jamais muter un `StockItem` reçu : retourner un nouvel objet (ex. `{ ...item, status: 'jeté' }`).
- Pas d'effet de bord : aucun `console.*`, aucun appel réseau ni accès au stockage.
