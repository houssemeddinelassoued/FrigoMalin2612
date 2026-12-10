# ADR 0003 — Routage sur GitHub Pages

**Statut : proposé**

GitHub Pages ne réécrit pas les URL vers l’application.

| Option | Avantages | Limites |
|---|---|---|
| Routage par hash | Liens directs et rechargement sans configuration serveur | URL avec `#`, ancres moins pratiques |
| Historique + repli `404.html` | URL plus lisibles | Redirection supplémentaire à maintenir |

**Décision :** routage **par hash**.

- **Positif :** compatible avec GitHub Pages sans repli `404.html`.
- **Négatif :** URL moins lisibles ; gestion spécifique des ancres.
- **À vérifier :** chemin de base GitHub Pages et ouverture hors ligne avec la PWA.
- **À réexaminer si :** des URL sans hash ou de meilleures capacités d’indexation deviennent nécessaires.
