// Un PayPal y un mirage-pro de mentira para probar la compra en este computador, sin dinero ni correos.
//   node cloudflare/pagos/pruebas/falso.mjs   → levanta todo; la página queda en http://localhost:8799
//   node cloudflare/pagos/pruebas/falso.mjs <carpeta de datos> sandbox   → igual, pero con el PayPal de prueba de verdad
//   MIRAGE_PRO=<carpeta de mirage-pro> node …/falso.mjs <carpeta de datos>   → con el mirage-pro de verdad (en http://localhost:8797);
//   los correos no salen: se quedan aquí. Se prueba con juntos.mjs
import http from 'node:http';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const AQUI = fileURLToPath(new URL('.', import.meta.url)), YO = 'http://localhost:8798';
const ordenes = new Map(), capturas = new Map(), codigos = new Map(), correos = [], cartas = [], avisos = [], pases = { pedidos: 0 };
let modo = { pago: 'COMPLETED', pro: 'bien', paypal: 'bien', correo: 'bien', monto: null };
// como los de PayPal, no se repiten aunque se reinicie con los datos de antes
const VEZ = Date.now().toString(36).toUpperCase(); let n = 0; const id = (p) => p + VEZ + String(++n).padStart(4, '0');

const leer = (q) => new Promise((ok) => { let t = ''; q.on('data', (d) => (t += d)).on('end', () => ok(t)); });
const capDe = (o) => ({ id: o.cap, status: o.estadoCap, custom_id: o.custom, amount: { currency_code: 'USD', value: modo.monto || o.monto }, seller_receivable_breakdown: { paypal_fee: { currency_code: 'USD', value: '0.46' } } });
const verOrden = (o) => ({ id: o.id, status: o.status, payer: { email_address: 'comprador@ejemplo.test', name: { given_name: 'Ana', surname: 'Prueba' } }, purchase_units: [{ custom_id: o.custom, payments: o.cap ? { captures: [capDe(o)] } : undefined }] });

http.createServer(async (q, s) => {
  const u = new URL(q.url, YO), r = u.pathname, cuerpo = await leer(q);
  const di = (c, o) => { s.writeHead(c, { 'Content-Type': 'application/json' }); s.end(JSON.stringify(o)); };
  const falla = (c, issue) => di(c, { name: 'UNPROCESSABLE_ENTITY', details: [{ issue }] });
  let m;
  if (r === '/_modo') { Object.assign(modo, JSON.parse(cuerpo)); return di(200, modo); }
  if (r === '/_todo') return di(200, { ordenes: [...ordenes.values()], codigos: [...codigos.values()], correos, cartas, avisos, pases });
  if (r === '/_cambia') { const c = JSON.parse(cuerpo), o = ordenes.get(c.orden); Object.assign(o, c); return di(200, o); }

  if (r.startsWith('/_correo/')) { // lo que el mirage-pro de verdad le manda a Brevo (compradores) y a Resend (dueño)
    if (modo.correo === 'caido' && r.endsWith('brevo')) return di(500, {});
    if (r.endsWith('resend') && JSON.parse(cuerpo).to[0] !== 'dueno@ejemplo.test') return di(403, {}); // gratis solo le escribe al correo de su cuenta
    cartas.push({ por: r.slice(9), ...JSON.parse(cuerpo) }); return di(200, { ok: true });
  }
  // ---- mirage-pro ----
  if (r.startsWith('/pro/')) {
    if (modo.pro === 'caido') return di(503, { ok: false });
    if (q.headers['x-clave-interna'] !== 'clave-de-prueba-de-este-computador') return di(403, { ok: false });
    const d = JSON.parse(cuerpo);
    if (r.endsWith('/entregar')) {
      if (!codigos.has(d.tx)) { codigos.set(d.tx, { ...d, codigo: 'MIRAGE-PRUE-BA' + String(codigos.size + 10) + '-DEMO', activo: true }); correos.push(d.email); }
      return di(200, { ok: true, codigo: codigos.get(d.tx).codigo });
    }
    if (r.endsWith('/avisar')) { avisos.push(d); return di(200, { ok: true }); }
    if (r.endsWith('/quitar')) { const c = codigos.get(d.tx); if (c) c.activo = false; return di(200, { ok: true }); }
  }
  // ---- PayPal ----
  if (modo.paypal === 'caido') return di(500, { name: 'INTERNAL_SERVER_ERROR' });
  if (r === '/v1/oauth2/token') {
    if (q.headers.authorization !== 'Basic ' + Buffer.from('cliente-de-prueba:secreto-de-prueba').toString('base64')) return di(401, {});
    pases.pedidos++; return di(200, { access_token: 'pase', expires_in: 32400 });
  }
  if (r.startsWith('/v1/') || r.startsWith('/v2/')) if (q.headers.authorization !== 'Bearer pase') return di(401, {});
  if (r === '/v1/notifications/verify-webhook-signature') { const j = JSON.parse(cuerpo); if (j.transmission_sig === 'rota') return di(400, { name: 'VALIDATION_ERROR' }); return di(200, { verification_status: j.transmission_sig === 'buena' && j.webhook_id === 'aviso-de-prueba' ? 'SUCCESS' : 'FAILURE' }); }
  if (r === '/v2/checkout/orders' && q.method === 'POST') {
    const j = JSON.parse(cuerpo), p = j.purchase_units[0], x = j.payment_source.paypal.experience_context;
    const o = { id: id('ORD'), status: 'PAYER_ACTION_REQUIRED', custom: p.custom_id, monto: p.amount.value, vuelta: x.return_url, cancela: x.cancel_url, pedido: j, cobros: 0 };
    ordenes.set(o.id, o); return di(201, { id: o.id, status: o.status, links: [{ rel: 'payer-action', href: YO + '/pagar?token=' + o.id }] });
  }
  if ((m = /^\/v2\/checkout\/orders\/(\w+)(\/capture)?$/.exec(r))) {
    const o = ordenes.get(m[1]); if (!o) return falla(404, 'INVALID_RESOURCE_ID');
    if (!m[2]) return di(200, verOrden(o));
    if (o.cap) return falla(422, 'ORDER_ALREADY_CAPTURED');
    if (o.status !== 'APPROVED') return falla(422, 'ORDER_NOT_APPROVED');
    if (/_/.test(modo.pago) && modo.pago !== 'PARTIALLY_REFUNDED') { o.status = 'PAYER_ACTION_REQUIRED'; return falla(422, modo.pago); }
    o.cap = id('CAP'); o.estadoCap = modo.pago; o.status = 'COMPLETED'; o.cobros++; capturas.set(o.cap, o);
    await new Promise((ok) => setTimeout(ok, 150)); // para que la vuelta y el aviso se crucen
    if (modo.paypal === 'corta') { modo.paypal = 'bien'; return s.destroy(); } // cobró, pero la respuesta se perdió
    return di(201, verOrden(o));
  }
  if ((m = /^\/v2\/payments\/captures\/(\w+)$/.exec(r))) { const o = capturas.get(m[1]); return o ? di(200, capDe(o)) : falla(404, 'INVALID_RESOURCE_ID'); }
  // La página de pago de mentira
  if (r === '/pagar') { const o = ordenes.get(u.searchParams.get('token')); s.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return s.end(`<!DOCTYPE html><meta name="viewport" content="width=device-width"><title>PayPal de mentira</title><body style="font:18px system-ui;padding:40px;max-width:520px;margin:auto"><h1>PayPal de mentira</h1><p>Aquí iría la página de PayPal. Total: <b>${o.monto} USD</b></p><p><a id="si" href="/aprobar?token=${o.id}">Pagar</a> &nbsp; <a id="no" href="${o.cancela}&token=${o.id}">Cancelar</a></p>`); }
  if (r === '/aprobar') { const o = ordenes.get(u.searchParams.get('token')); o.status = 'APPROVED'; s.writeHead(302, { Location: o.vuelta + '&token=' + o.id + '&PayerID=ANA' }); return s.end(); }
  di(404, {});
}).listen(8798, '127.0.0.1', async () => {
  const DATOS = process.argv[2] || AQUI + '.datos', PRO = process.env.MIRAGE_PRO, hijos = [];
  const levanta = (...mas) => {
    const h = spawn('npx', ['--yes', 'wrangler@4.176.2', 'dev', ...mas, '--ip', '127.0.0.1', '--local', '--show-interactive-dev-session=false'], { stdio: 'inherit', env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } });
    hijos.push(h); h.on('exit', (c) => { hijos.forEach((x) => x.kill()); process.exit(c || 0); });
  };
  for (const x of ['SIGINT', 'SIGTERM']) process.on(x, () => { hijos.forEach((h) => h.kill(x)); process.exit(0); });
  const cual = ['-c', AQUI + (process.argv[3] === 'sandbox' ? 'sandbox/' : '') + 'wrangler.jsonc'];
  if (!PRO) return levanta(...cual, '-c', AQUI + 'wrangler-pro.jsonc', '--port', '8799', '--persist-to', DATOS);
  levanta('-c', await proDeVerdad(PRO, DATOS + '-pro'), '--port', '8797', '--inspector-port', '9240', '--persist-to', DATOS + '-pro/datos');
  // «real» solo cambia lo que se le dice a mirage-pro: el PayPal sigue siendo el de mentira (PAYPAL_API)
  levanta(...cual, '--port', '8799', '--persist-to', DATOS, ...(process.argv[3] === 'sandbox' ? [] : ['--var', 'PAYPAL_MODO:real']));
});

/** El código de verdad de mirage-pro, con claves inventadas y sin poder hablar con nadie de afuera. */
async function proDeVerdad(carpeta, donde) {
  fs.mkdirSync(donde, { recursive: true });
  const k = await webcrypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const firma = Buffer.from(await webcrypto.subtle.exportKey('pkcs8', k.privateKey)).toString('base64');
  fs.writeFileSync(path.join(donde, 'pro.js'), `import pro from ${JSON.stringify(path.resolve(carpeta, 'index.js'))};
export { Candado, Estadisticas } from ${JSON.stringify(path.resolve(carpeta, 'index.js'))};
const salir = globalThis.fetch;
globalThis.fetch = (u, o) => { const m = /^https:\\/\\/api\\.(brevo|resend)\\.com\\//.exec(String(u.url || u)); return m ? salir('${YO}/_correo/' + m[1], { method: 'POST', body: o.body }) : Promise.resolve(new Response('{}', { status: 503 })); };
export default pro;
`);
  const c = path.join(donde, 'wrangler.json');
  fs.writeFileSync(c, JSON.stringify({
    name: 'mirage-pro', main: 'pro.js', compatibility_date: '2024-11-01', kv_namespaces: [{ binding: 'EQUIPOS', id: 'local' }],
    durable_objects: { bindings: [{ name: 'CANDADO', class_name: 'Candado' }, { name: 'ESTADISTICAS', class_name: 'Estadisticas' }] },
    migrations: [{ tag: 'v1', new_sqlite_classes: ['Candado', 'Estadisticas'] }],
    vars: { MIRAGE_SIGN_KEY: firma, OWNER_CODES: 'DUENO-PRUEBA-1234', BREVO_KEY: 'x', RESEND_KEY: 'x', AVISO_CORREO: 'dueno@ejemplo.test', PAYPAL_PRUEBAS: '1', CLAVE_INTERNA: 'clave-de-prueba-de-este-computador' },
  }));
  return c;
}
