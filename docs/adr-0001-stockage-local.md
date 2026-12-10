# ADR 0001 — Stockage local

**Statut : validé**

Le [MVP](./mvp.md) doit conserver l’inventaire hors ligne, sans backend.

| Option | Stockage | Requêtes et tri par date | Bundle | Tests |
|---|---|---|---|---|
| localStorage | Environ 5 Mio par origine, selon navigateur | Tri en mémoire, sans index | Aucun ajout | Simple à simuler |
| IndexedDB + Dexie | Quota variable selon navigateur | Index et tri natifs, API expressive | Plus lourd qu’idb ; à mesurer | IndexedDB simulée |
| IndexedDB + idb | Même quota | Index et tri natifs, API plus proche du navigateur | Léger ; à mesurer | IndexedDB simulée, plus de code |

**Décision :** IndexedDB via **Dexie**.

- **Positif :** inventaire hors ligne, requêtes et évolution du schéma simplifiées.
- **Négatif :** dépendance supplémentaire ; données sur un seul appareil, d’où le partage prévu en V2. Le navigateur peut aussi les effacer.
- **À réexaminer si :** le poids mesuré devient problématique ou si la synchronisation entre appareils devient nécessaire.

### Contexte cible — C4 niveau 1

```mermaid
C4Context
Person(user, "Utilisateur")
System(app, "FrigoMalin")
System_Ext(off, "Open Food Facts")
Rel(user, app, "Gère son inventaire")
Rel(app, off, "Recherche des produits")
```

### Conteneurs cibles — C4 niveau 2

```mermaid
C4Container
Person(user, "Utilisateur")
Container(web, "Application web", "React + TypeScript")
ContainerDb(db, "Inventaire local", "IndexedDB + Dexie")
System_Ext(off, "Open Food Facts")
Rel(user, web, "Utilise")
Rel(web, db, "Lit et écrit")
Rel(web, off, "Recherche des produits")
```

Ces schémas décrivent la **cible**, pas une implémentation existante.
