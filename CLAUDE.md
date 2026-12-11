# FrigoMalin : instructions pour Claude Code

Les règles du projet (stack, commandes, structure, principes non négociables, interdits) vivent dans un seul fichier, partagé avec Copilot :

@.github/copilot-instructions.md

Périmètre du POC : `docs/mvp.md` (fait foi). Vision : `PRODUCT.md`. Choix techniques : `docs/adr-*.md`.
Règles de tests : `.github/instructions/tests.instructions.md`. Règles du domaine et de l'interface : `.github/instructions/domain.instructions.md` et `ui.instructions.md`.

## Spécifique à Claude Code
- Agents dans `.claude/agents/` : `developer`, `tester`, `refactorer`, `security-reviewer` (sous-agents) et `feature-lead` (agent principal : `claude --agent feature-lead`, un sous-agent ne peut pas en appeler d'autres). Équivalents de `.github/agents/` pour Copilot : garder les deux jeux cohérents.
- Les écritures du `feature-lead` (`docs/reports/` seulement) et du `tester` (fichiers de test seulement) sont bloquées par `.claude/hooks/restrict-writes.py`.
- Hors ligne : le service worker (`public/sw.js`) n'est actif qu'en build de production ; il se teste avec `npm run test:pwa`, pas avec `npm run test:e2e`.
- Secrets : `.env` et `.mcp.json` sont ignorés par git. `.mcp.json` référence `${STITCH_API_KEY}` ; ne jamais y écrire de clé en clair.
