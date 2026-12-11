# Open Food Facts Scan Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ajouter un parcours de scan Open Food Facts avec une fiche produit, un repli hors ligne et une saisie manuelle sans dépendance supplémentaire.

**Architecture:** Le skill embarque seulement les exemples utiles. `src/data/off.ts` normalise les réponses réseau dans un résultat discriminé. `src/App.tsx` pilote la caméra native ou la saisie manuelle et affiche la fiche trouvée.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, Playwright, API Open Food Facts v2.

**Spec:** `docs/superpowers/specs/2026-12-11-openfoodfacts-scan-design.md`

## Global Constraints

- Aucun backend, compte utilisateur, clé API ou secret.
- Aucun appel réseau dans les tests.
- HTTPS uniquement, délai maximal de 5 secondes, vérification de `res.ok`.
- BarcodeDetector natif en priorité, saisie manuelle comme repli.
- Aucun `innerHTML`.
- Utiliser les variables CSS existantes dans `src/index.css`.
- Tester `npm test`, `npm run lint`, `npm run build` et `npm run test:e2e`.

---

### Task 1: Créer le skill et les exemples OFF

**Files:**
- Create: `.github/skills/openfoodfacts-api/SKILL.md`
- Create: `.github/skills/openfoodfacts-api/examples/nutella-3017620422003.json`
- Create: `.github/skills/openfoodfacts-api/examples/unknown-0000000000000.json`

- [ ] **Step 1: Créer `SKILL.md` avec la description de chargement**

```markdown
---
name: openfoodfacts-api
description: Utiliser uniquement pour les fonctionnalités FrigoMalin qui recherchent un produit par code-barres via Open Food Facts, lisent une réponse OFF, détectent un code dans une caméra ou prévoient un repli hors ligne.
---

# Open Food Facts

Utiliser l'endpoint HTTPS `https://world.openfoodfacts.org/api/v2/product/{code}.json`.

Réduire chaque réponse aux champs utiles : `code`, `product_name`, `brands`, `quantity`, `image_front_url`.

Gérer les quatre états :
- produit trouvé ;
- produit inconnu ;
- hors ligne ou erreur réseau ;
- délai dépassé.

Ne jamais inventer les champs absents. Ne jamais exposer de clé. Ne jamais appeler le réseau depuis les tests.
```

- [ ] **Step 2: Ajouter les exemples réduits**

Nutella :

```json
{
  "status": 1,
  "code": "3017620422003",
  "product": {
    "product_name": "Nutella",
    "brands": "Ferrero, Nutella",
    "quantity": "400 g e",
    "image_front_url": "https://images.openfoodfacts.org/images/products/301/762/042/2003/front_en.879.400.jpg"
  }
}
```

Inconnu :

```json
{
  "status": 0,
  "code": "00000000",
  "status_verbose": "no code or invalid code"
}
```

- [ ] **Step 3: Vérifier les fichiers**

Run: `git diff --check -- .github/skills/openfoodfacts-api`
Expected: aucun résultat d'erreur.

- [ ] **Step 4: Committer**

```bash
git add -- .github/skills/openfoodfacts-api
git diff --cached --check
git commit -m "feat: add Open Food Facts skill"
```

### Task 2: Implémenter `src/data/off.ts` en TDD

**Files:**
- Create: `src/data/off.test.ts`
- Create: `src/data/off.ts`

**Interfaces:**
- Produit trouvé : `{ kind: 'found'; product: { code: string; name: string; brands: string; quantity: string; imageUrl?: string } }`
- Autres cas : `{ kind: 'unknown' } | { kind: 'offline' } | { kind: 'timeout' } | { kind: 'invalid' }`
- Signature : `fetchProductByBarcode(code: string, fetchImplementation?: typeof fetch): Promise<OffLookupResult>`

- [ ] **Step 1: Écrire les tests de recherche**

```ts
import { describe, expect, it, vi } from 'vitest';
import { fetchProductByBarcode } from './off';

describe('lookup de produit Open Food Facts', () => {
  it('normalise un produit trouvé', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      status: 1,
      code: '3017620422003',
      product: {
        product_name: 'Nutella',
        brands: 'Ferrero, Nutella',
        quantity: '400 g e',
        image_front_url: 'https://example.org/nutella.jpg',
      },
    }), { status: 200 }));

    await expect(fetchProductByBarcode('3017620422003', fetchMock)).resolves.toEqual({
      kind: 'found',
      product: {
        code: '3017620422003',
        name: 'Nutella',
        brands: 'Ferrero, Nutella',
        quantity: '400 g e',
        imageUrl: 'https://example.org/nutella.jpg',
      },
    });
  });

  it('retourne unknown pour un produit absent', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ status: 0, code: '00000000', status_verbose: 'no code or invalid code' }),
      { status: 200 },
    ));
    await expect(fetchProductByBarcode('00000000', fetchMock)).resolves.toEqual({ kind: 'unknown' });
  });

  it('retourne offline si fetch échoue', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('offline'));
    await expect(fetchProductByBarcode('3017620422003', fetchMock)).resolves.toEqual({ kind: 'offline' });
  });

  it('retourne timeout si AbortController abandonne', async () => {
    const fetchMock = vi.fn((_input: string | URL | Request, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
      }),
    );
    await expect(fetchProductByBarcode('3017620422003', fetchMock)).resolves.toEqual({ kind: 'timeout' });
  });

  it('rejette un code invalide sans appel réseau', async () => {
    const fetchMock = vi.fn();
    await expect(fetchProductByBarcode('abc', fetchMock)).resolves.toEqual({ kind: 'invalid' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Vérifier que les tests échouent**

Run: `npm test -- src/data/off.test.ts`
Expected: module `./off` introuvable.

- [ ] **Step 3: Implémenter l'accès OFF minimal**

```ts
export type OffLookupResult =
  | {
      kind: 'found';
      product: {
        code: string;
        name: string;
        brands: string;
        quantity: string;
        imageUrl?: string;
      };
    }
  | { kind: 'unknown' }
  | { kind: 'offline' }
  | { kind: 'timeout' }
  | { kind: 'invalid' };

export async function fetchProductByBarcode(
  code: string,
  fetchImplementation: typeof fetch = fetch,
): Promise<OffLookupResult> {
  const normalizedCode = code.trim();
  if (!/^\d{8,14}$/.test(normalizedCode)) return { kind: 'invalid' };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetchImplementation(
      `https://world.openfoodfacts.org/api/v2/product/${normalizedCode}.json`,
      { signal: controller.signal },
    );
    if (!response.ok) return { kind: 'offline' };

    const payload = await response.json() as {
      status?: number;
      code?: string;
      product?: {
        product_name?: string;
        brands?: string;
        quantity?: string;
        image_front_url?: string;
      };
    };
    if (payload.status !== 1 || !payload.product) return { kind: 'unknown' };

    return {
      kind: 'found',
      product: {
        code: payload.code ?? normalizedCode,
        name: payload.product.product_name?.trim() || 'Produit sans nom',
        brands: payload.product.brands?.trim() || '',
        quantity: payload.product.quantity?.trim() || '',
        imageUrl: payload.product.image_front_url?.trim() || undefined,
      },
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return { kind: 'timeout' };
    return { kind: 'offline' };
  } finally {
    clearTimeout(timeout);
  }
}
```

- [ ] **Step 4: Exécuter les tests ciblés**

Run: `npm test -- src/data/off.test.ts`
Expected: 5 tests passent.

- [ ] **Step 5: Committer**

```bash
git add -- src/data/off.ts src/data/off.test.ts
git diff --cached --check
git commit -m "feat: add OFF product lookup"
```

### Task 3: Ajouter le scan et la fiche produit à `App.tsx`

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/App.css`
- Create: `e2e/off-scan.spec.ts` (uniquement si le serveur e2e peut intercepter les appels navigateur)

- [ ] **Step 1: Ajouter les types Camera BarcodeDetector sans dépendance**

Dans `src/App.tsx`, étendre `Window` par interfaces locales :

```ts
interface BarcodeDetectorResult {
  rawValue: string;
}

interface BarcodeDetectorInstance {
  detect(source: ImageBitmapSource): Promise<BarcodeDetectorResult[]>;
}

interface BarcodeDetectorConstructor {
  new (options?: { formats: string[] }): BarcodeDetectorInstance;
}

declare global {
  interface Window {
    BarcodeDetector?: BarcodeDetectorConstructor;
  }
}
```

- [ ] **Step 2: Implémenter la saisie manuelle et l'appel OFF**

Créer un formulaire accessible avec `label htmlFor="barcode"`, un champ `inputMode="numeric"`, un bouton « Rechercher », un état `result` et une section `role="status"` pour les résultats. Utiliser `fetchProductByBarcode` pour remplacer toute implémentation réseau directe.

- [ ] **Step 3: Ajouter le chemin caméra natif**

Afficher un bouton « Scanner avec la caméra » seulement si `window.BarcodeDetector` existe. Demander `navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })`, afficher une vidéo, appeler `detect(video)` selon un intervalle stable, puis fermer le flux dès qu'un code est obtenu. Si la détection échoue ou si la caméra est absente, montrer la saisie manuelle.

- [ ] **Step 4: Afficher les états avec du texte**

- `found` : nom, marque, quantité et image avec `alt` vide si décorative.
- `unknown` : « Produit inconnu. Saisissez les informations manuellement. »
- `offline` : « Vous êtes hors ligne. Vous pouvez saisir le produit manuellement. »
- `timeout` : « La recherche a pris trop de temps. Réessayez ou saisissez le produit manuellement. »
- `invalid` : « Code-barres invalide. »
- Aucun état ne doit être signalé uniquement par une couleur.

- [ ] **Step 5: Construire les styles réactifs**

Modifier `src/App.css` avec les variables CSS existantes (`--text`, `--text-h`, `--bg`, `--border`, `--accent`) et des zones tactiles d'au moins 48 px. Conserver le focus visible.

- [ ] **Step 6: Vérifier l'interface avec Playwright**

Run: `npm run test:e2e`
Expected: au moins l'écran se charge et le formulaire de saisie reste utilisable.

- [ ] **Step 7: Exécuter les vérifications finales**

Run: `npm test && npm run lint && npm run build`
Expected: tous passent.

- [ ] **Step 8: Relire le diff puis committer**

```bash
git --no-pager diff --stat
git --no-pager diff
git diff --check
git add -- src/App.tsx src/App.css e2e/off-scan.spec.ts
git diff --cached --check
git commit -m "feat: add OFF barcode scan UI"
```
