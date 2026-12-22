# Mirage Wallpapers

Fondos de pantalla animados para Mac, Windows y Android. Gratis, sin cuenta.

**Página:** https://miragewallpapers.com/
**Descargas:** ver [Releases](https://github.com/Manuchoofficial/mirage-wallpapers/releases/latest)

- Mac: macOS 13 o más nuevo (Intel y Apple Silicon). La primera vez: clic derecho en la app → Abrir.
  - En macOS 15 o más nuevo, si no aparece «Abrir»: Ajustes del Sistema → Privacidad y seguridad → «Abrir igualmente».
  - ¿Sigue sin abrir? Abre Terminal, pega esto y presiona Enter (solo la primera vez):

    ```
    xattr -dr com.apple.quarantine "/Applications/Mirage Wallpapers.app"
    ```

- Windows: 10 u 11. La primera vez, si Windows muestra un aviso: «Más información» → «Ejecutar de todas formas».
- Android: 8 o más nuevo.

## Cómo se publica la web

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
