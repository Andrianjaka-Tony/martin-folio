#!/usr/bin/env bash
set -euo pipefail

# Déploiement du portfolio sur le VPS (export statique + rsync)
SERVER="ubuntu@2.24.13.213"
SSH_KEY="$HOME/.ssh/martin_folio"
REMOTE_DIR="/var/www/martin-folio"

cd "$(dirname "$0")"

echo "==> Build (export statique)"
npm run build

echo "==> Synchronisation vers $SERVER:$REMOTE_DIR"
rsync -avz --delete \
  -e "ssh -i $SSH_KEY" \
  out/ "$SERVER:$REMOTE_DIR/"

echo "==> Vérification"
curl -s -o /dev/null -w "HTTP %{http_code}\n" http://2.24.13.213/

echo "✅ Déploiement terminé : http://2.24.13.213"
