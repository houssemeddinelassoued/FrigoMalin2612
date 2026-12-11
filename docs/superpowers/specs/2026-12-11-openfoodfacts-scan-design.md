# Conception du Lab 4.3 - scan Open Food Facts

## Objectif

Ajouter au dépôt le skill `openfoodfacts-api`, un accès typé à l'API Open Food Facts et un parcours de scan avec repli en saisie manuelle. La fonctionnalité reste locale, statique et hors ligne d'abord.

## Contenu du skill

- `.github/skills/openfoodfacts-api/SKILL.md`
  - Décrit quand utiliser l'API et le scan.
  - Donne l'URL HTTPS de l'endpoint de produit.
  - Documente les cas trouvé, inconnu, hors ligne, lent et réponse invalide.
  - Réduit les champs utiles aux champs suivants : `code`, `product_name`, `brands`, `quantity`, `image_front_url`.
- `.github/skills/openfoodfacts-api/examples/`
  - Une réponse réelle réduite pour le produit Nutella, code `3017620422003`.
  - Une réponse réduite pour un produit inconnu.

## Accès aux données

Créer `src/data/off.ts` avec :

- Une fonction `fetchProductByBarcode(code, fetchImplementation?)` adaptée aux tests.
- Une URL HTTPS vers `https://world.openfoodfacts.org/api/v2/product/{code}.json`.
- Une validation du code-barres avant l'appel réseau.
- Un délai maximal de 5 secondes avec `AbortController`.
- Un retour discriminé : `found`, `unknown`, `offline`, `timeout`, `invalid`.
- Aucun accès Dexie, aucune règle métier et aucune écriture de secret.

## Interface

- Utiliser `BarcodeDetector` lorsque l'API est disponible dans le navigateur.
- Arrêter proprement le flux caméra après détection.
- Afficher une fiche produit avec nom, marque, quantité et image lorsque le produit existe.
- Prévoir toujours une saisie manuelle du code-barres.
- En cas d'inconnu, hors ligne, lenteur ou absence de détection native, proposer la saisie manuelle.
- Ne jamais injecter de HTML.

## Tests

- Ajouter des tests Vitest avec `fetch` simulé.
- Tester les cas trouvé, inconnu, hors ligne, délai dépassé, réponse invalide et code invalide.
- Aucun test ne doit appeler Open Food Facts sur le réseau.
- Les tests peuvent utiliser l'exemple réel réduit conservé dans le skill.
- Conserver les commandes de vérification existantes : `npm test`, `npm run lint`, `npm run build` et, si applicable, `npm run test:e2e`.

## Hors périmètre

- Aucun backend, compte utilisateur ou clé API.
- Aucun stockage local du résultat dans `localStorage`.
- Aucune dépendance de bibliothèque de scan supplémentaire : la détection native est utilisée et la saisie manuelle reste le repli.
