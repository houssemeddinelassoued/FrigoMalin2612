"""Hook PreToolUse (Edit|Write) : n'autorise l'écriture que sur les chemins qui
correspondent à l'une des expressions régulières passées en arguments.
Exit 2 = refus, le message part vers l'agent."""
import json
import os
import re
import sys

data = json.load(sys.stdin)
path = (data.get("tool_input") or {}).get("file_path", "")
root = os.environ.get("CLAUDE_PROJECT_DIR") or data.get("cwd") or os.getcwd()
rel = os.path.relpath(os.path.abspath(path), root).replace("\\", "/")

if any(re.search(pattern, rel) for pattern in sys.argv[1:]):
    sys.exit(0)

print(
    f"Écriture refusée sur « {rel} » : ton rôle n'autorise que {' ou '.join(sys.argv[1:])}. "
    "Signale-le dans ton compte rendu au lieu de le modifier.",
    file=sys.stderr,
)
sys.exit(2)
