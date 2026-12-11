# Prompt confié au feature-lead : « Que cuisiner ? » (feature à orchestrer)

Pourquoi cette feature : la logique de suggestion existe déjà (`src/domain/recipes.ts`, testée) mais rien ne l'affiche, et il n'y a aucune base de recettes. Elle traverse domaine, données, interface et tests (de quoi exercer les 4 spécialistes), sans réseau ni secret, et reste utilisable hors ligne. Elle correspond à la ligne « Recettes proposées à partir d'une base statique » de `docs/mvp.md` (Should).

À lancer dans une nouvelle session : `claude --agent feature-lead`, puis coller le bloc ci-dessous.

```
Tu es le feature-lead. Orchestre la fonctionnalité « Que cuisiner ? » de FrigoMalin
(ligne « Recettes proposées… » de docs/mvp.md, section Should).

QUOI
- Base de recettes statique embarquée (src/data/recipes-data.ts), au moins 12 recettes
  françaises simples, dont au moins 5 recettes anti-gaspi (restes, épluchures) pour couvrir
  aussi la section Could.
- Écran « Que cuisiner ? » sur la route #/recettes (routage par hash, ADR-0003) : liste les
  recettes réalisables avec le stock actuel, via suggestRecipes de src/domain/recipes.ts
  (à réutiliser tel quel, sans le réécrire), les recettes utilisant les produits proches de
  la péremption en premier.
- Lien d'accès depuis l'écran d'inventaire, et état vide clair si aucune recette n'est possible.

HORS PÉRIMÈTRE
- Recettes générées par une API ou par l'IA (Won't : clé d'API impossible dans une app statique).
- Filtres (temps, difficulté), liste de courses, planification de repas, images de recettes.
- Toute nouvelle dépendance, tout appel réseau.

PRINCIPES
- Respecte CLAUDE.md et .github/copilot-instructions.md : src/domain/ sans React ni Dexie,
  dates ISO, aucun secret.
- Tests : la date du jour est passée en paramètre, jamais lue dans le domaine ni dans les tests.
- Une tâche = 1 à 3 fichiers, avec son critère de fin vérifiable.

CRITÈRE DE FIN
- Pour un frigo de test de 5 ingrédients, au moins 3 recettes proposées en moins de 1 seconde
  (test automatisé).
- Les produits proches de la péremption influencent l'ordre des recettes (test automatisé).
- npm run lint, npm test, npm run build et npm run test:e2e passent, et l'écran fonctionne hors
  ligne (le service worker met déjà en cache le build).

DÉROULÉ
1. Propose le plan en tâches courtes et ATTENDS MA VALIDATION avant toute délégation.
2. Délègue ensuite : developer, tester, refactorer, security-reviewer, dans cet ordre.
3. Décide sur chaque compte rendu (OK / KO / BLOQUÉ) selon tes règles ; arrête-toi après 2 échecs.

RAPPORT
Écris docs/reports/que-cuisiner.md : nombre de tâches, retours au developer,
décisions du lead et raisons, points ouverts.
```

## À savoir avant de lancer
- `npm test` est actuellement rouge à cause d'une installation Vitest cassée (suites en erreur `reading 'config'`, indépendantes du code). Réparez-la d'abord (`npm ci`, puis `npm test`), sinon le lead s'arrêtera après 2 échecs sans pouvoir faire mieux.
- Les agents `.claude/agents/` ne sont chargés qu'au démarrage d'une session : lancez bien une nouvelle session.
