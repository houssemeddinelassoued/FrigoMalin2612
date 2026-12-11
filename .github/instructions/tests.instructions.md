---
applyTo: "**/*.{test,spec}.{ts,tsx}"
description: "Règles pour les tests unitaires (Vitest) et e2e (Playwright)"
---
# Règles des tests'''''''

- Figer la date du jour : une fonction qui dépend d'« aujourd'hui » reçoit `today` en paramètre. Dans un test unitaire, `today` est une constante littérale (ex. `'2026-12-10'`) ; ne jamais appeler `new Date()` ni `Date.now()`.
- Un `describe` par règle métier, un `it` par cas. Le nom du test décrit le comportement attendu, en français.
- Pour chaque règle DLC/DDM, tester la date du jour exacte, la veille et le lendemain.
- Ne pas mocker `src/domain/` : tester les vraies fonctions. Mocker seulement les frontières (IndexedDB via Dexie, réseau).
- Aucun `test.only` ni `test.skip` commité.
- Les tests e2e doivent couvrir les scénarios utilisateurs principaux, y compris la navigation, l'ajout et la suppression d'éléments, et la gestion des erreurs.
- Les tests doivent être reproductibles et indépendants les uns des autres : chaque test commence avec un état connu et ne dépend pas de l'exécution d'un autre test.
