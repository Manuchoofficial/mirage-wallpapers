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

Cada `git push` a `main` publica la web en dos lugares:

- **miragewallpapers.com** (Cloudflare): lo hace `.github/workflows/cloudflare.yml`, con `wrangler.jsonc`. Lo que no se sube está en `.assetsignore` y las cabeceras de seguridad, en `_headers`. `www.miragewallpapers.com` redirige al dominio sin www (`cloudflare/www/`).
- **manuchoofficial.github.io/mirage-wallpapers** (GitHub Pages): sigue igual. Las apps leen `version.json` y abren `comprar.html` desde aquí, así que no hay que apagarlo.

Para publicar a mano desde el computador: `npx wrangler deploy` (y `npx wrangler deploy --config cloudflare/www/wrangler.jsonc` para la redirección de www).
