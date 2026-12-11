# Instructions Copilot : FrigoMalin

Réponds en français. Commentaires et messages utilisateur en français ; identifiants en anglais, comme dans `src/domain/types.ts`.

FrigoMalin est une application web statique (PWA) qui aide les foyers à ne pas gaspiller : inventaire du frigo et dates de péremption.
- Périmètre du POC : `docs/mvp.md` (fait foi).
- Vision produit : `PRODUCT.md`.
- Choix techniques : `docs/adr-*.md`. Ne recopie pas ces documents, renvoie-y.

## Stack
- React 19 + TypeScript, Vite 8, base `/FrigoMalin2612/` pour GitHub Pages.
- Inventaire : IndexedDB via Dexie (`src/data/db.ts`), ADR-0001.
- Tests : Vitest (unitaires), Playwright (e2e). Lint : ESLint (`eslint.config.js`).

## Commandes
- `npm run dev` : serveur de développement.
- `npm run build` : vérification TypeScript (`tsc -b`) puis build.
- `npm run lint` : ESLint.
- `npm test` : Vitest.
- `npm run test:e2e` : Playwright.

Lance ces commandes pour vérifier ton travail. Utilise uniquement des commandes non interactives (`--yes`).

## Structure
- `src/domain/` : types et logique métier.
- `src/data/` : accès à IndexedDB et données de démonstration.
- `src/` : interface React (`App.tsx`, `main.tsx`).
- `docs/` : `mvp.md` et les ADR.
- `.github/agents/` : agents (`architect` est en lecture seule).

## Principes non négociables
1. Pas de backend, pas de compte utilisateur, pas de clé API dans le code ni dans la configuration (`docs/mvp.md`, section Won't).
2. L'inventaire est stocké localement dans IndexedDB et doit fonctionner hors ligne.
3. Le routage se fait par hash (ADR-0003).
4. Les dates suivent le format ISO `AAAA-MM-JJ`. DLC : à jeter après dépassement. DDM : consommable après dépassement (`src/domain/types.ts`).
5. `src/domain/` n'importe ni React ni Dexie.

## Interdits
- Ne pas remplacer React par un autre framework, ni introduire React Native (ADR-0002).
- Ne pas stocker l'inventaire dans `localStorage` (ADR-0001).
- Ne pas écrire de secret, de clé API ou de donnée utilisateur réelle dans le dépôt. `.env*` et `exports/` sont exclus par `.copilotignore` et `.gitignore`.
- Ne pas modifier un fichier `docs/adr-*.md` sans demande explicite : une décision validée se remplace par une nouvelle ADR.
- Ne pas ajouter de dépendance sans la signaler et la justifier.

## Avant de conclure
- `npm run lint`, `npm test` et `npm run build` passent.
- Liste les fichiers modifiés et les commandes lancées.
