# pagos.miragewallpapers.com (Worker `mirage-pagos`)

La compra de Mirage Pro con PayPal. `comprar.html` trae aquí a la gente, así que las apps no cambian.

Botón → PayPal → vuelve a `/listo`, se cobra y sale el código. Si la persona cierra la pestaña, el aviso de PayPal (`/aviso`) hace lo mismo. Un pago nunca se cobra ni se entrega dos veces: cada compra tiene su propio objeto (`compra.js`).

## Los códigos los hace `mirage-pro`

Es otro repositorio, privado. Tiene dos direcciones que solo aceptan la cabecera `X-Clave-Interna` igual al secreto `CLAVE_INTERNA` (24 caracteres o más, el mismo en los dos Workers; si falta, no entra nadie):

- `POST /interno/paypal/entregar` `{ tx, email, nombre, monto, moneda, comision, idioma, prueba }`: crea el código, lo manda por correo en el idioma de la compra, anota la venta y responde `{ ok, codigo, correo }`. Repetir el mismo `tx` devuelve el mismo código, sin otro correo ni otra venta. `correo: false` es que el correo falló: el código ya vale y se muestra, y `compra.js` lo vuelve a pedir hasta que salga.
- `POST /interno/paypal/quitar` `{ tx, motivo, prueba }`: apaga el código y anota el reembolso. Responde bien también si ese `tx` no existe o ya estaba apagado.

Con `prueba: true` (PayPal sin dinero real) hace falta `PAYPAL_PRUEBAS = "1"` en `mirage-pro`. La venta no se anota, el correo le llega al dueño, salen 20 códigos como mucho y todos dejan de servir al quitar esa variable.

La página `/kofi` («¿No te llegó tu código?») encuentra también las compras de PayPal.

## Correos al dueño

Los manda `mirage-pro` al correo que dice `AVISOS` en su `index.js` (por Resend, y por Brevo si Resend no puede):

- 🟡 Payment Normal: tocaron «Comprar» en la web o en una app.
- ✅ Payment Approved: pagó. Si PayPal lo está revisando, antes llega 🟠 Payment Pending.
- 🔴 Payment Declined: PayPal rechazó el pago, con el motivo y el correo de la persona. Uno por compra. Si la tarjeta falla dentro de la propia página de PayPal, no nos lo dice: llega el siguiente.
- 🔴 Payment Not Completed: pasaron 40 minutos y no pagó.
- ⚠️ Pago que no cuadra: entró plata, pero no 4.99 USD. No sale código; se revisa a mano.

Pruebas: `node prueba-avisos.mjs` en `mirage-pro` y `pruebas/juntos.mjs` aquí. Después de publicar, `/aviso/prueba` de `mirage-pro` manda uno de ejemplo (uno al día).

## Venta final y la casilla

La venta es final, con tres excepciones: el código no funciona y no se puede arreglar, se cobró dos veces o la ley del país del comprador lo exige. En la Unión Europea hay 14 días para arrepentirse, y solo se pierden si la persona lo acepta antes de pagar y se le confirma por escrito. Por eso:

- La casilla sale sin marcar, y sin ella `/pagar` responde 400 y no se crea nada en PayPal.
- La compra guarda qué términos aceptó, en qué idioma y cuándo (`acepto` en `compra.js`): es la prueba si hay una disputa.
- El correo del código repite lo que aceptó (`CORREO_PAYPAL.f` en `mirage-pro`). No se puede quitar.
- Si cambian los términos, se cambia la fecha en `terminos.html`, `terminos-en.html` y `TERMINOS` (`index.js`). La prueba falla si no coinciden.

Los reembolsos se hacen a mano en PayPal. El código se apaga solo cuando llega el aviso.

Si un comprador pide borrar sus datos: admin → Pagos → «Borrar el correo de un comprador». Lo quita del registro de ventas y de compras; la venta y el código siguen, pero ya no se le puede reenviar. El aviso de esa venta que llegó al correo del dueño se borra a mano, y Brevo, Resend y PayPal guardan lo suyo según sus reglas.

## Lo que falta

Las apps también tienen que decir 4.99 USD antes de cobrar de verdad.

Los pasos para poner el código (`activar` en `textos.js`) son los mismos en `faq.json` y en `CORREO_PAYPAL` de `mirage-pro`: si cambia un botón en las apps, hay que cambiarlos en los tres. Los nombres de Linux y de la extensión solo los sabemos en español (24 dic); en los otros 9 idiomas se explica dónde está cada botón, sin poner el nombre entre comillas.

Al cambiar `pagos.css` o `pagos.js`, sube `V` en `pagina.js`.

## Desde dónde se puede comprar

Desde cualquier país donde funciona PayPal; a PayPal se le manda el país y el idioma de cada persona (`localDe` en `paypal.js`). Con una cuenta de cobro colombiana no pueden pagar las cuentas de PayPal de Colombia, y la página lo avisa. Si algún día se cobra con una cuenta de otro país, se cambia `PAYPAL_PAIS` y el aviso desaparece.

Para pagar con tarjeta sin cuenta de PayPal: en la cuenta que cobra, Configuración → Pagos en el sitio web → «PayPal account optional» activado. PayPal decide a quién se lo ofrece.

## Probar en el computador (sin dinero ni correos)

    node cloudflare/pagos/pruebas/falso.mjs     # la página queda en http://localhost:8799
    node cloudflare/pagos/pruebas/probar.mjs    # en otra terminal

Con el `mirage-pro` de verdad (los correos no salen: se quedan en el computador):

    MIRAGE_PRO=../mirage-pro node cloudflare/pagos/pruebas/falso.mjs /tmp/pagos-juntos
    node cloudflare/pagos/pruebas/juntos.mjs    # en otra terminal

Con el PayPal de prueba de verdad (sandbox): primero `bash cloudflare/pagos/pruebas/sandbox/guardar-clave.sh`, que lee el secreto de lo copiado (sin mostrarlo) y lo comprueba con PayPal, y después:

    node cloudflare/pagos/pruebas/falso.mjs /tmp/pagos-sandbox sandbox

Los avisos de PayPal no llegan a localhost. Para probar un reembolso hay una copia publicada, aparte de todo lo real y sin dinero:

- `mirage-pagos-prueba` (`pruebas/copia/wrangler.jsonc`): https://mirage-pagos-prueba.manuchoofficial0829.workers.dev
- `mirage-pro-prueba` (`copia-prueba/` en el repositorio `mirage-pro`): no manda correos, no usa el KV real y firma con otra clave, así que sus códigos no sirven en las apps.

`node cloudflare/pagos/pruebas/copia/conectar.mjs` crea el webhook en la app «Mirage» de prueba y guarda la clave en la copia. Probado el 24 de diciembre de 2026: compra, reembolso en PayPal, y el código se apagó solo en 16 segundos. La lista de avisos de PayPal de prueba se llena con minutos de atraso, así que se mira el código, no la lista. Al terminar las pruebas, borrar los dos Workers (`npx wrangler delete --config …`) y ese webhook.

## Conectar el PayPal real

    node cloudflare/pagos/conectar-real.mjs [Client ID]

Lee de lo copiado, sin mostrarla, la clave de la app «Mirage» real (y el Client ID, si no se le da). Comprueba la clave, que no sea de otra app y que PayPal deje abrir un cobro de 4.99 USD (queda sin pagar y se vence solo). Crea el webhook, guarda la clave en Cloudflare y escribe en `wrangler.jsonc` el modo real, el Client ID y el número del webhook. No publica nada: solo queda en Cloudflare el espacio vacío de `mirage-pagos` con la clave. La app la crea el dueño de la cuenta, porque ese botón acepta un acuerdo de PayPal.

## Publicar

En este orden, y cada paso con el visto bueno del dueño:

1. PayPal real conectado (arriba) y las apps diciendo 4.99 USD.
2. `CLAVE_INTERNA`, la misma en los dos Workers. Desde la carpeta de este repositorio:

       C=$(openssl rand -hex 32)
       printf %s "$C" | npx wrangler secret put CLAVE_INTERNA --config cloudflare/pagos/wrangler.jsonc
       (cd ../mirage-pro && printf %s "$C" | npx wrangler secret put CLAVE_INTERNA)
       unset C

3. `mirage-pro`: `git pull`, unir la rama `paypal`, pruebas y `npx wrangler deploy`. Va antes que el admin y que la página de pago, que lo necesitan.
4. `npx wrangler deploy --config cloudflare/pagos/wrangler.jsonc`. Mirar que la página abra sin el aviso de «modo de prueba» y que un aviso inventado a `/aviso` responda 403.
5. La web y el admin, al final. Antes, `git fetch` y unir lo nuevo de `main`, y poner la fecha de ese día en los legales (`terminos*.html`, `privacidad*.html`, `TERMINOS` y `sitemap.xml`; si cambia `TERMINOS`, hacerlo antes del paso 4). Subir a `main` los publica solos. Desde ese momento «Comprar» lleva a PayPal.
6. Una compra de verdad con una cuenta de PayPal que no sea de Colombia, y su reembolso.

Si algo sale mal, se devuelve `comprar.html` a como estaba: la gente deja de llegar a la página de pago y lo ya vendido sigue funcionando.
