# Cómo se publica la web (notas internas)


Todo vive en Cloudflare, en la cuenta de Mirage, y se publica desde el computador con un solo comando:

```sh
./publicar.sh
```

Publica tres cosas:

- **miragewallpapers.com**: la web, con `wrangler.jsonc`. Lo que no se sube está en `.assetsignore`, y las cabeceras de seguridad en `_headers`.
- **www.miragewallpapers.com**: redirige al dominio sin www (`cloudflare/www/`).
- **admin.miragewallpapers.com**: el Panel del dueño con el diseño de Mirage (`cloudflare/admin/`). Los datos salen del servidor `mirage-pro` y piden el código de dueño. El panel original sigue en `/clasico`.

Para que el comando entre a Cloudflare, crea un archivo `.env` en esta carpeta con la línea `CLOUDFLARE_API_TOKEN=…` (git no lo sube). Sin ese archivo, `npx wrangler login` también sirve.

GitHub Pages (manuchoofficial.github.io/mirage-wallpapers) sigue prendido por ahora: las apps 4.5.2 leen `version.json` y abren `comprar.html` desde ahí. Se puede apagar cuando salga una versión de las apps que use miragewallpapers.com.
