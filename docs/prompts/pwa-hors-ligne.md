# Prompt confié au feature-lead : PWA installable et hors ligne (lab 6.3)

À coller dans le Chat Copilot après avoir sélectionné l'agent `feature-lead`.

```
Tu es le feature-lead. Orchestre la fonctionnalité « PWA installable et hors ligne »
de FrigoMalin (exigence M6 de #docs/mvp.md).

QUOI
- Manifeste web (nom, couleurs, display standalone, start_url et scope sous /frigomalin/).
- Icônes 192 px, 512 px et maskable, plus l'icône Apple pour iPhone.
- Service worker qui permet de recharger l'application hors ligne, y compris
  l'inventaire (déjà dans IndexedDB), sous le chemin /frigomalin/ de GitHub Pages.
- Bannière « Vous êtes hors ligne » visible, accessible (role="status"), qui disparaît au retour du réseau.

HORS PÉRIMÈTRE
- Synchronisation en arrière-plan, notifications push, mises à jour
  automatiques forcées, cache des réponses d'API Open Food Facts.
- Toute dépendance nouvelle (pas de plugin PWA) et tout backend.

PRINCIPES
- Respecte #.github/copilot-instructions.md (aucun secret, hash routing, domain sans React).
- Le service worker ignore tout ce qui n'est pas GET et tout ce qui n'est pas de la même origine.
- Poids total du précache : moins de 1 Mo.
- Une tâche = 1 à 3 fichiers, avec son critère de fin vérifiable.

CRITÈRE DE FIN
- `npm run lint`, `npm test` et `npm run build` passent.
- Après `npm run build` puis `npm run preview`, l'application est installable
  (manifeste valide, service worker actif) et se recharge avec le réseau coupé.

DÉROULÉ
1. Propose le plan en tâches courtes et ATTENDS MA VALIDATION avant toute délégation.
2. Délègue ensuite : developer, tester, refactorer, security-reviewer, dans cet ordre.
3. Décide sur chaque compte rendu (OK / KO / BLOQUÉ) selon tes règles ; arrête-toi après 2 échecs.

RAPPORT
Écris docs/reports/pwa-hors-ligne.md : nombre de tâches, retours au developer,
décisions du lead et raisons, points ouverts.
```
