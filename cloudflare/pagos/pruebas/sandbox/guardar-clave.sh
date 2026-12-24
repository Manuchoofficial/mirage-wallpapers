#!/bin/bash
# Guarda el secreto del PayPal de prueba en este computador, sin mostrarlo, después de comprobar con PayPal que sirve.
set -u
cd "$(dirname "$0")" || exit 1
id=$(sed -n 's/.*"PAYPAL_CLIENT_ID": "\([^"]*\)".*/\1/p' wrangler.jsonc)
limpia() { printf '%s' "$1" | tr -d '[:space:]'; }
copiado() { command -v pbpaste >/dev/null && pbpaste; }
while :; do
  printf '\nCopia «Secret key 1» de la app «Mirage» en PayPal y toca Enter aquí. No hay que pegarla: '
  IFS= read -rs clave || { echo; exit 1; }
  echo
  clave=$(limpia "$clave"); [ -n "$clave" ] || clave=$(limpia "$(copiado)")
  if [ "$clave" = "$id" ]; then echo 'Lo que copiaste es el Client ID. Copia la clave, que está debajo.'; continue; fi
  if ! [[ "$clave" =~ ^E[A-Za-z0-9_-]{60,100}$ ]]; then echo 'Lo que copiaste no es la clave. Tócale el ícono de copiar en PayPal y prueba otra vez.'; continue; fi
  r=$(printf 'user = "%s:%s"\n' "$id" "$clave" | curl -s -o /dev/null -w '%{http_code}' --max-time 20 -K - -d grant_type=client_credentials https://api-m.sandbox.paypal.com/v1/oauth2/token)
  case "$r" in
    200) break;;
    401) echo 'PayPal dice que esa clave no es de la app «Mirage». Cópiala otra vez.';;
    *) echo "PayPal no contestó bien ($r). Espera un minuto y toca Enter.";;
  esac
done
(umask 077; printf 'PAYPAL_SECRET=%s\n' "$clave" > .dev.vars) && chmod 600 .dev.vars || { echo 'No pude guardar el archivo.'; exit 1; }
if [ "$(limpia "$(copiado)")" = "$clave" ]; then printf '' | pbcopy; echo 'También la borré de lo copiado.'; fi
echo 'Listo: PayPal aceptó la clave y quedó guardada solo en este computador. Vuelve al chat y avísame.'
