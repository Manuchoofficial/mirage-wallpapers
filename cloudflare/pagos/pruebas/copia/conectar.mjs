// Conecta la copia de prueba (mirage-pagos-prueba) con el PayPal de prueba. No muestra la clave. Se puede correr otra vez sin problema.
//   1. En la app «Mirage» de prueba de PayPal, crea la dirección de avisos de la copia (pagos y reembolsos).
//   2. Guarda en Cloudflare, solo en la copia, la clave de prueba y el número de esos avisos.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = fileURLToPath(new URL('.', import.meta.url)), API = 'https://api-m.sandbox.paypal.com';
const AVISOS = 'https://mirage-pagos-prueba.manuchoofficial0829.workers.dev/aviso';
const EVENTOS = ['CHECKOUT.ORDER.APPROVED', 'PAYMENT.CAPTURE.COMPLETED', 'PAYMENT.CAPTURE.PENDING', 'PAYMENT.CAPTURE.DENIED', 'PAYMENT.CAPTURE.REFUNDED', 'PAYMENT.CAPTURE.REVERSED'];
const para = (t) => { console.error('\n' + t); process.exit(1); };

let clave = '';
try { clave = /^PAYPAL_SECRET=(\S+)/m.exec(readFileSync(AQUI + '../sandbox/.dev.vars', 'utf8'))[1]; } catch { para('No encontré la clave de prueba en este computador. Avísame en el chat.'); }
const id = /"PAYPAL_CLIENT_ID": "([^"]+)"/.exec(readFileSync(AQUI + 'wrangler.jsonc', 'utf8'))[1];

const pase = await fetch(API + '/v1/oauth2/token', { method: 'POST', body: 'grant_type=client_credentials', headers: { Authorization: 'Basic ' + btoa(id + ':' + clave), 'Content-Type': 'application/x-www-form-urlencoded' } });
if (!pase.ok) para('PayPal no aceptó la clave de prueba (' + pase.status + '). Avísame en el chat.');
const h = { Authorization: 'Bearer ' + (await pase.json()).access_token, 'Content-Type': 'application/json' };

const hay = await fetch(API + '/v1/notifications/webhooks', { headers: h }).then((r) => r.json());
let aviso = (hay.webhooks || []).find((w) => w.url === AVISOS);
if (!aviso) {
  const r = await fetch(API + '/v1/notifications/webhooks', { method: 'POST', headers: h, body: JSON.stringify({ url: AVISOS, event_types: EVENTOS.map((name) => ({ name })) }) });
  aviso = await r.json();
  if (!r.ok) para('PayPal no dejó crear los avisos: ' + (aviso.message || r.status));
}
console.log('1 de 2: PayPal ya sabe a dónde mandar los avisos.');

const w = spawnSync('npx', ['--yes', 'wrangler@4.176.2', 'secret', 'bulk', '--config', AQUI + 'wrangler.jsonc'], { input: JSON.stringify({ PAYPAL_SECRET: clave, PAYPAL_WEBHOOK_ID: aviso.id }), encoding: 'utf8', env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } });
if (w.status !== 0) para('Cloudflare no guardó la clave:\n' + String(w.stderr || w.stdout).replaceAll(clave, '•••').slice(-600));
console.log('2 de 2: la copia de prueba ya tiene la clave.\n\nListo. Vuelve al chat y avísame.');
