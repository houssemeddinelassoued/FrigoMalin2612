# Rapport : « Que cuisiner ? » (recettes depuis une base statique)

**Statut : ARRÊTÉ dans la session 1 après 3 passages bloqués sur T1, tous pour la même cause : le hook d'écriture du lead s'applique aux sous-agents.** Le blocage est retiré de la configuration sur le disque, mais il faut une **nouvelle session** pour qu'il cesse de s'appliquer. Aucun fichier de code n'a été modifié.

Origine : ligne « Recettes proposées à partir d'une base de recettes statique embarquée » de `docs/mvp.md` (Should), plus « Recettes anti-gaspi » (Could). Prompt : `docs/prompts/que-cuisiner.md`.

## Plan validé par l'humain (2 tâches)

| # | Tâche | Fichiers | Critère de fin | Statut |
|---|-------|----------|----------------|--------|
| T1 | Base de recettes statique | `src/data/recipes-data.ts` (developer), `src/data/recipes-data.test.ts` (tester) | Au moins 12 recettes et au moins 5 anti-gaspi ; ids uniques ; le frigo de référence (Œufs, Lait entier, Pâtes, Fromage râpé, Pain de mie) donne au moins 3 recettes en moins de 1 s ; un produit qui périme aujourd'hui place sa recette en tête ; date fixée `'2026-12-11'` dans les tests ; lint, test et build verts | **À reprendre (3 × BLOQUÉ, configuration)** |
| T2 | Écran `#/recettes` et lien depuis l'inventaire | `src/RecipesScreen.tsx`, `src/App.tsx`, `src/App.css` (developer) ; `tests/e2e/recipes.spec.ts`, `tests/pwa/offline.spec.ts` (tester) | Lien depuis l'inventaire, liste via `suggestRecipes`, état vide « Aucune recette possible avec votre stock actuel. », écran disponible hors ligne ; lint, test, build, `test:e2e` et `test:pwa` verts | Non commencée |

Ordre par tâche : `developer` → `tester` → `refactorer` → `security-reviewer`.

## Décisions du lead et raisons
1. **`src/domain/recipes.ts` reste inchangé** : le prompt demande de réutiliser `suggestRecipes` tel quel. Les étapes et l'indicateur anti-gaspi vont dans la couche données (`StaticRecipe extends Recipe`). L'écran retrouve chaque recette suggérée par son `id`.
2. **Les ingrédients reprennent exactement les noms de `src/data/seed.ts`** : `suggestRecipes` ne normalise que la casse et les espaces (« Oeufs » ne correspond pas à « Œufs »). Les unités doivent aussi être convertibles : seuls g↔kg et ml↔L le sont, `pièce` ne l'est pas.
3. **Aucun test unitaire de composant** : ni jsdom ni testing-library, et aucune dépendance à ajouter. La logique est testée avec Vitest, l'écran avec Playwright. Pour l'état vide, le test passe le statut des produits à consommé dans IndexedDB.
4. **Le lead n'écrit pas `src/data/recipes-data.ts` à la place du developer**, alors que le developer le propose à chaque passage. Le rôle du lead l'interdit, et ce serait contourner le garde-fou au lieu de le réparer.
5. **Arrêt après le passage 2**, selon la règle des 2 échecs.
6. **Pas de relance tant que la correction n'est pas visible sur le disque.** L'humain a annoncé trois fois une correction que le lead ne trouvait pas dans `q:\FrigoMalin\.claude\`. Relancer aurait été boucler sur un échec certain.
7. **Passage 3 accepté** une fois la suppression du bloc `hooks:` de `feature-lead.md` vérifiée sur le disque. L'accord de l'humain était explicite. Le lead avait prévenu qu'une nouvelle session serait sans doute nécessaire.

## Déroulé
- **Prérequis** : l'humain confirme que `npm test` est vert (Vitest était cassé, voir `pwa-hors-ligne.md`).
- **T1, developer, passage 1 : BLOQUÉ.** Le hook `restrict-writes.py '^docs/reports/'`, déclaré dans l'en-tête de `feature-lead.md`, s'applique à toute la session lancée en tant que `feature-lead` (`settings.local.json` : `"agent": "feature-lead"`), sous-agents compris.
- **Décision humaine : option 1** (rendre le hook sélectif).
- **État de départ, à la demande de l'humain** : le tester a lancé les 4 commandes sans modifier de fichier. Toutes passent (détail dans « Vérifications »).
- **T1, developer, passage 2 : BLOQUÉ, même cause.** `restrict-writes.py` était inchangé sur le disque. Arrêt selon la règle des 2 échecs.
- **Correction de la recommandation.** Un simple « si `agent_id` est présent, autoriser » lèverait aussi la restriction du `tester`, qui tourne toujours en sous-agent. La correction doit donc être sélective, avec un drapeau `--lead-only`. Le lead refuse deux relances, car la correction annoncée n'apparaît pas dans `.claude/`.
- **Option 2 retenue par l'humain** : le bloc `hooks:` est supprimé de `.claude/agents/feature-lead.md`. Le lead a constaté la suppression sur le disque.
- **T1, developer, passage 3 : BLOQUÉ, message identique** (`Écriture refusée sur « src/data/recipes-data.ts » : ton rôle n'autorise que ^docs/reports/.`). C'est la confirmation que les hooks déclarés dans l'en-tête de l'agent principal sont chargés **au démarrage de la session**. Les modifier sur le disque n'a aucun effet sur la session en cours. **Arrêt définitif de la session 1.**

## Reprise (session 2)
1. Ouvrir une **nouvelle session** (`claude --agent feature-lead`, ou via `settings.local.json`). Le bloc `hooks:` du lead est déjà retiré sur le disque.
2. Relancer T1 depuis le developer, avec la conception ci-dessous. L'humain a déjà donné son accord pour relancer T1 malgré la règle des 2 échecs.
3. Si le developer est encore bloqué dans la nouvelle session, la cause est ailleurs, par exemple un hook déclaré au niveau utilisateur ou dans une autre configuration. Arrêter alors et diagnostiquer avec l'humain.
4. Enchaîner tester, refactorer, security-reviewer, puis T2.

## Conception prête pour T1 (proposée par le developer, non écrite)
- **Type et constante** : `StaticRecipe extends Recipe { steps: readonly string[]; antiGaspi: boolean }` et `RECIPES: readonly StaticRecipe[]`. Seul un import de type depuis `'../domain/recipes'`.
- **Étapes** : chaque recette en a 3, en français.

| id | Anti-gaspi | Ingrédients |
|----|------------|-------------|
| pain-perdu | oui | Pain de mie 200 g, Œufs 2 pièce, Lait entier 0,25 L |
| gratin-pates-restes | oui | Pâtes 250 g, Fromage râpé 80 g, Lait entier 0,2 L |
| soupe-epluchures-carottes | oui | Carottes 0,5 kg, Beurre 20 g |
| chips-epluchures-carottes | oui | Carottes 0,3 kg, Huile d'olive 30 ml |
| croquettes-riz-restant | oui | Riz basmati 0,3 kg, Œufs 1 pièce, Fromage râpé 50 g, Farine 0,05 kg |
| compote-pommes-abimees | oui | Pommes 0,8 kg, Sucre 0,04 kg |
| omelette-fromage | non | Œufs 3 pièce, Fromage râpé 50 g |
| croque-fromage | non | Pain de mie 100 g, Fromage râpé 60 g |
| pates-carbonara | non | Pâtes 200 g, Lardons 150 g, Œufs 2 pièce, Fromage râpé 40 g |
| pates-sauce-tomate | non | Pâtes 200 g, Sauce tomate 300 g, Fromage râpé 30 g |
| salade-pates-thon | non | Pâtes 200 g, Thon en boîte 160 g, Carottes 0,2 kg |
| crepes | non | Farine 0,25 kg, Œufs 3 pièce, Lait entier 0,5 L, Beurre 30 g |
| quiche-lardons | non | Œufs 3 pièce, Lardons 200 g, Crème fraîche 200 ml, Lait entier 0,2 L |
| riz-au-lait | non | Riz basmati 0,15 kg, Lait entier 1 L, Sucre 0,08 kg |
| pizza-pain-de-mie | non | Pain de mie 150 g, Sauce tomate 150 g, Mozzarella 125 g |

**Réalisables avec le frigo de référence, calculées à la main par le developer, non testées** : `pain-perdu`, `gratin-pates-restes`, `omelette-fromage`, `croque-fromage`.

## Points ouverts
1. **Garde-fou du lead** : avec le bloc `hooks:` retiré, le lead n'est plus limité techniquement à `docs/reports/`, seulement par sa consigne. Pour rétablir la garantie, il faut un hook sélectif (`--lead-only` dans `restrict-writes.py` et dans la commande de `feature-lead.md`), à tester dans une nouvelle session. Il faut aussi vérifier que votre version de Claude Code transmet bien `agent_id` au hook.
2. **Cohérence avec Copilot** : `CLAUDE.md` demande de garder `.claude/agents/` et `.github/agents/` cohérents. Il faut vérifier si `.github/agents/feature-lead.agent.md` doit refléter ce changement.
3. **Rapprochement des noms d'ingrédients** : accents, ligatures, singulier et pluriel. Le traiter demanderait de modifier le domaine ; c'est hors périmètre de cette feature.
4. **Fichiers non suivis par git** : `tests/e2e/stitch-navigation.spec.ts` et `tests/e2e/stitch.config.ts`. Il faut les versionner ou les ignorer ; c'est hors périmètre de cette feature.

## Vérifications
Ces résultats décrivent l'état de départ du dépôt, **avant** tout code de la feature (rapportés par le tester) :

| Commande | Résultat |
|----------|----------|
| `npm test` | OK : 3 fichiers, 20 tests sur 20 |
| `npm run lint` | OK : aucune erreur ni avertissement |
| `npm run build` | OK : JS 327 kB (gzip 103 kB) |
| `npm run test:e2e` | OK : 4 tests sur 4 (`inventory.spec.ts` et 3 tests de `stitch-navigation.spec.ts`) |

`npm run test:pwa` n'a pas été lancé. **La feature n'est pas terminée** : aucune commande n'a été lancée sur du code de la feature.
