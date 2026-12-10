# ADR 0002 — Framework

**Statut : validé**

| Option | Avantages | Limites |
|---|---|---|
| React + TypeScript | Composants réutilisables, écosystème et typage | Dépendances et configuration |
| Vue + TypeScript | Composants et typage, approche intégrée | Écosystème différent à maîtriser |
| TypeScript sans framework | Bundle potentiellement plus léger | Gestion manuelle de l’interface et de son état |

**Décision :** **React + TypeScript**.

- **Positif :** interface structurée en composants et erreurs de typage détectables avant exécution.
- **Négatif :** dépendances, compilation et configuration PWA nécessaires.
- **À réexaminer si :** le bundle mesuré ou la complexité dépassent les besoins du MVP.
