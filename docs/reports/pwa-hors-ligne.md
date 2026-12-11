# Rapport : PWA installable et hors ligne (lab 6.3)

**Statut final : OK avec réserve** (voir « Points ouverts »).

## Honnêteté sur le déroulé
Ce rapport n'a **pas** été produit par des sous-agents Copilot : la feature a été réalisée dans une session Claude Code qui a joué les rôles dans l'ordre du lead (developer, tester, refactorer, security-reviewer). Les agents `.github/agents/*.agent.md` existent mais n'ont pas encore été lancés dans le Chat de VS Code. Le plan n'a pas fait l'objet d'une validation humaine distincte avant l'exécution.

## Tâches (4) et résultats
| # | Tâche | Rôle | Statut | Retours au developer |
|---|-------|------|--------|----------------------|
| 1 | Manifeste, icônes (192, 512, maskable, Apple), balises `index.html` | developer | OK | 0 |
| 2 | `public/sw.js` (précache du shell et des fichiers hashés, navigation réseau d'abord, cache d'abord pour le reste) et `src/offline.ts` | developer | OK | 0 |
| 3 | Bannière `src/OfflineBanner.tsx` + styles | developer | OK | 0 |
| 4 | Test e2e hors ligne `tests/pwa/offline.spec.ts` (`npm run test:pwa`) | tester | OK après 1 correction du test | 0 (erreur dans le test, pas dans le code) |

## Décisions du lead et raisons
- **Pas de plugin PWA** : service worker écrit à la main, pour respecter la règle « aucune dépendance sans justification ».
- **Chemin `/frigomalin/`** : le scope est déduit de l'emplacement de `sw.js` et le manifeste utilise des chemins relatifs. Aucun chemin figé dans le service worker, donc valable en local et sur GitHub Pages. Vérifié par le test (scope terminé par `/frigomalin/`).
- **Fichiers hashés** : `sw.js` lit `index.html` à l'installation pour précacher les JS et CSS du build, sinon le premier rechargement hors ligne échouerait.
- **Test sur `vite preview`** : le service worker n'est enregistré qu'en production (`import.meta.env.PROD`). Une config Playwright dédiée évite de fausser les e2e existants.
- **Refactorer : aucun changement.** Code court, rien à simplifier sans risque.
- **security-reviewer : aucun finding bloquant.** Seulement GET de même origine, aucun secret, aucune dépendance ajoutée, aucun `innerHTML`, aucun cache de réponses d'API.

## Vérifications
- `npm run lint` : OK.
- `npm run build` : OK (JS 327 kB, bien sous le budget de 1 Mo).
- `npm run test:e2e` : 1 test OK.
- `npm run test:pwa` : 2 tests OK (manifeste et service worker actif ; rechargement avec réseau coupé, bannière affichée puis retirée au retour du réseau).
- `npm test` : **ÉCHEC non lié à cette feature.** Les 3 suites Vitest tombent sur `TypeError: Cannot read properties of undefined (reading 'config')`, y compris un test trivial et avec l'arbre git d'origine. L'installation de Vitest 5.1.2 est à réparer (piste : `npm ci`).

## Points ouverts
1. Réparer Vitest : tant que `npm test` est rouge, le critère de fin « lint, test, build verts » n'est pas atteint.
2. Test d'installation réel sur 1 Android et 1 iPhone (exigence M6) : à faire après publication sur GitHub Pages, et score Lighthouse PWA à relever.
3. Mises à jour : `sw.js` ne change pas entre deux builds, donc le précache n'est rafraîchi qu'au changement de ce fichier. Les navigations en ligne prennent toujours la dernière version ; seul le repli hors ligne peut rester sur une ancienne. À traiter avec une version de cache injectée au build (hors périmètre ici).
4. Pas de bouton « Installer » : l'installation passe par le navigateur.
