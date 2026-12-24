// Deja lista la conexión con el PayPal de verdad. No publica nada: nadie puede comprar hasta que se publique mirage-pagos.
//   node cloudflare/pagos/conectar-real.mjs [Client ID]
// Lee de lo copiado, sin mostrarlo, la clave de la app «Mirage» real (y el Client ID, si no se le da). Se puede correr otra vez sin problema.
//   1. Comprueba con PayPal que la clave sirve y que no es de otra app.
//   2. Comprueba que PayPal deja abrir un cobro (nadie lo paga: se vence solo).
//   3. Crea en esa app la dirección de avisos (pagos y reembolsos).
//   4. Guarda la clave en Cloudflare, en mirage-pagos. Si no existe todavía, Cloudflare crea el espacio vacío, sin página.
//   5. Escribe en wrangler.jsonc el modo real, el Client ID y el número de los avisos. La clave no se escribe en ningún archivo.
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { crearOrden, pedir } from './paypal.js';

const AQUI = fileURLToPath(new URL('.', import.meta.url)), CONFIG = AQUI + 'wrangler.jsonc', SITIO = 'https://pagos.miragewallpapers.com', AVISOS = SITIO + '/aviso';
const EVENTOS = ['CHECKOUT.ORDER.APPROVED', 'PAYMENT.CAPTURE.COMPLETED', 'PAYMENT.CAPTURE.PENDING', 'PAYMENT.CAPTURE.DENIED', 'PAYMENT.CAPTURE.REFUNDED', 'PAYMENT.CAPTURE.REVERSED'];
const ENSAYO = /^http:\/\/localhost:\d+$/.test(process.env.PAYPAL_API || '') ? process.env.PAYPAL_API : undefined; // solo para probar este programa
const dePrueba = /"PAYPAL_CLIENT_ID": "([^"]+)"/.exec(readFileSync(AQUI + 'pruebas/sandbox/wrangler.jsonc', 'utf8'))[1];
const para = (t) => { console.error('\n' + t); process.exit(1); };
const copiado = () => String(spawnSync('pbpaste', { encoding: 'utf8' }).stdout || '').replace(/\s+/g, '');

const teclado = createInterface({ input: process.stdin }), lineas = teclado[Symbol.asyncIterator]();
async function pide(texto, revisa) {
  for (;;) {
    process.stdout.write('\n' + texto + ' y toca Enter aquí. No hay que pegar nada: ');
    if ((await lineas.next()).done) para('Se cerró sin terminar. No cambié nada.');
    const v = copiado(), mal = await revisa(v);
    if (!mal) return v;
    console.log('\n' + mal);
  }
}

console.log('En PayPal, arriba a la izquierda, tiene que decir «Live». Abre la app «Mirage».');
const malId = (v) =>
  v === dePrueba ? 'Ese es el de la app de prueba. En PayPal, cambia arriba a la izquierda a «Live» y copia el de ahí.'
    : /^E[A-Za-z0-9_-]{60,100}$/.test(v) ? 'Eso parece la clave. Primero copia el «Client ID», que está arriba de la clave.'
      : /^[AB][A-Za-z0-9_-]{60,100}$/.test(v) ? '' : 'Lo que copiaste no es el Client ID. Tócale el ícono de copiar en PayPal y prueba otra vez.';
const dado = process.argv[2];
if (dado && malId(dado)) para(malId(dado));
const id = dado || (await pide('Copia el «Client ID» de «Mirage»', malId));
const env = { PAYPAL_MODO: 'real', PAYPAL_API: ENSAYO, PAYPAL_CLIENT_ID: id };
const clave = await pide((dado ? 'Copia' : 'Ahora copia') + ' la «Secret key 1» de «Mirage»', async (v) => {
  if (v === id) return 'Eso es el Client ID. Copia la clave, que está debajo.';
  if (!/^E[A-Za-z0-9_-]{60,100}$/.test(v)) return 'Lo que copiaste no es la clave. Tócale el ícono de copiar en PayPal y prueba otra vez.';
  try { await pedir({ ...env, PAYPAL_SECRET: v }, 'GET', '/v1/notifications/webhooks'); return ''; } catch (e) {
    return /: 401$/.test(e.message) ? 'PayPal dice que esa clave no es de ese Client ID. Cópiala otra vez, de la misma app.' : 'PayPal no contestó bien. Espera un minuto y toca Enter.';
  }
});
teclado.close();
env.PAYPAL_SECRET = clave;
console.log('\n1 de 5: PayPal aceptó la clave.');

const hay = await pedir(env, 'GET', '/v1/notifications/webhooks');
if (!hay.ok) para('PayPal no dejó ver los avisos de la app (' + hay.status + ' ' + hay.problema + '). No cambié nada. Avísame en el chat.');
const avisos = hay.datos.webhooks || [];
if (avisos.some((w) => w.url !== AVISOS)) para('Esa app ya manda avisos a otra página, así que no es «Mirage». No cambié nada. Revisa que copiaste los datos de la app «Mirage».');

const orden = await crearOrden(env, { compra: crypto.randomUUID(), monto: '4.99', idioma: 'es', pais: 'US', origen: SITIO });
if (!orden.ok) para('PayPal no dejó abrir un cobro de 4.99 USD (' + orden.status + ' ' + orden.problema + '). No cambié nada. Avísame en el chat.');
console.log('2 de 5: PayPal deja cobrar 4.99 USD. Nadie pagó nada.');

let aviso = avisos[0];
if (!aviso) {
  const r = await pedir(env, 'POST', '/v1/notifications/webhooks', { url: AVISOS, event_types: EVENTOS.map((name) => ({ name })) });
  if (!r.ok || !r.datos.id) para('PayPal no dejó crear los avisos (' + r.status + ' ' + r.problema + '). No guardé nada. Avísame en el chat.');
  aviso = r.datos;
}
console.log('3 de 5: PayPal ya sabe a dónde mandar los avisos.');

const w = spawnSync('npx', ['--yes', 'wrangler@4.176.2', 'secret', 'put', 'PAYPAL_SECRET', '--config', CONFIG], { input: clave, encoding: 'utf8', env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } });
if (w.status !== 0) para('Cloudflare no guardó la clave. Avísame en el chat.\n' + String(w.stderr || w.stdout || w.error).replaceAll(clave, '•••').slice(-600));
console.log('4 de 5: la clave quedó guardada en Cloudflare.');

let texto = readFileSync(CONFIG, 'utf8');
for (const [k, v] of [['PAYPAL_MODO', 'real'], ['PAYPAL_CLIENT_ID', id], ['PAYPAL_WEBHOOK_ID', aviso.id]]) {
  const linea = new RegExp('("' + k + '": ")[^"]*(")', 'g');
  if ((texto.match(linea) || []).length !== 1) para('No encontré ' + k + ' en wrangler.jsonc. Avísame en el chat.');
  texto = texto.replace(linea, (_, a, b) => a + v + b);
}
writeFileSync(CONFIG, texto);
if (copiado() === clave) { spawnSync('pbcopy', { input: '' }); console.log('5 de 5: todo anotado, y borré la clave de lo copiado.'); } else console.log('5 de 5: todo anotado.');
console.log('\nListo. Todavía no se puede comprar: no publiqué nada. Vuelve al chat y avísame.');
