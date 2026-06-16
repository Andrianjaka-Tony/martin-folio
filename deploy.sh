#!/usr/bin/env bash
set -euo pipefail

# Déploiement du portfolio sur le VPS (export statique + rsync)
SERVER="ubuntu@2.24.13.213"
SSH_KEY="$HOME/.ssh/martin_folio"
REMOTE_DIR="/var/www/martin-folio"
SITE_URL="https://martinrivet.com"

cd "$(dirname "$0")"

echo "==> Build (export statique)"
npm run build

echo "==> Synchronisation vers $SERVER:$REMOTE_DIR"
# Media + content.json live in /var/www/media on the VPS (CMS-managed), never here.
rsync -avz --delete --exclude='.DS_Store' --exclude='content.json' \
  -e "ssh -i $SSH_KEY" \
  out/ "$SERVER:$REMOTE_DIR/"

echo "==> Vérification"
curl -s -o /dev/null -w "HTTP %{http_code}\n" "$SITE_URL/"

echo "✅ Déploiement terminé : $SITE_URL"
