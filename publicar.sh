#!/bin/sh
# Publica la web en https://miragewallpapers.com (Cloudflare). Uso: ./publicar.sh
# Acceso a Cloudflare, una de dos:
#   - un archivo .env junto a este script con la línea  CLOUDFLARE_API_TOKEN=...  (no se sube a git), o
#   - npx wrangler login  (abre el navegador una vez).
set -e
cd "$(dirname "$0")"
if [ -f .env ]; then set -a; . ./.env; set +a; fi
W="npx --yes wrangler@4.176.2"
$W deploy
$W deploy --config cloudflare/www/wrangler.jsonc
$W deploy --config cloudflare/admin/wrangler.jsonc
code=$(curl -s -o /dev/null -w '%{http_code}' https://miragewallpapers.com/)
echo "miragewallpapers.com responde: $code"
