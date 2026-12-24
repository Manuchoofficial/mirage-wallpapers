// Prueba la compra completa contra falso.mjs (tiene que estar corriendo).   node cloudflare/pagos/pruebas/probar.mjs
import { readFileSync } from 'node:fs';
import { localDe } from '../paypal.js';
import { paginaCompra } from '../pagina.js';
import { TEXTOS, BANDERAS } from '../textos.js';
const W = 'http://localhost:8799', P = 'http://localhost:8798';
let ip = Math.floor(Math.random() * 60000), malas = 0, buenas = 0;
const va = (que, bien, extra) => { bien ? buenas++ : malas++; if (!bien) console.log('MAL  ' + que, extra === undefined ? '' : JSON.stringify(extra)); };
const modo = (m) => fetch(P + '/_modo', { method: 'POST', body: JSON.stringify({ pago: 'COMPLETED', pro: 'bien', paypal: 'bien', monto: null, ...m }) });
const todo = () => fetch(P + '/_todo').then((r) => r.json());
const cambia = (c) => fetch(P + '/_cambia', { method: 'POST', body: JSON.stringify(c) });
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));

async function crear(l = 'es', cab = {}, cuerpo = '{"acepto":true}') {
  const n = ++ip;
  const r = await fetch(W + '/pagar?l=' + l, { method: 'POST', headers: { Origin: W, 'Content-Type': 'application/json', 'CF-Connecting-IP': `10.1.${n >> 8 & 255}.${n & 255}`, ...cab }, body: cuerpo });
  const j = await r.json(), orden = j.ir && new URL(j.ir).searchParams.get('token');
  return { s: r.status, j, orden, galleta: (r.headers.get('set-cookie') || '').split(';')[0] };
}
async function aprobar(o) { const r = await fetch(P + '/aprobar?token=' + o.orden, { redirect: 'manual' }); o.vuelta = r.headers.get('location'); o.id = new URL(o.vuelta).searchParams.get('c'); return o; }
async function volver(o, galleta = o.galleta) { const r = await fetch(o.vuelta, { headers: { Cookie: galleta } }); return { s: r.status, h: await r.text() }; }
const aviso = (tipo, resource, sig = 'buena') => fetch(W + '/aviso', { method: 'POST', headers: { 'paypal-transmission-sig': sig, 'paypal-transmission-id': 'x', 'paypal-transmission-time': 't', 'paypal-auth-algo': 'a', 'paypal-cert-url': 'https://api.paypal.com/c.pem' }, body: JSON.stringify({ event_type: tipo, resource }) }).then(async (r) => ({ s: r.status, j: await r.json() }));
const codigo = (h) => (/id="codigo">([^<]+)</.exec(h) || [])[1];
// Los correos que se le mandarían al dueño por esta compra (van aparte de la respuesta: se les da un momento)
const avisosDe = async (o) => { await espera(400); await datos(o); return (await todo()).avisos.filter((x) => [o.orden, o.cap].includes(x.tx)); };
const miCodigo = async (o) => (await todo()).codigos.filter((c) => c.tx === (o.cap || '-'))[0];
const datos = async (o) => { const { id, ...d } = (await todo()).ordenes.find((x) => x.id === o.orden); return Object.assign(o, d); };

const pruebas = {
  async 'compra normal'() {
    const o = await aprobar(await crear()), v = await volver(o); await datos(o);
    va('sale el código', v.s === 200 && codigo(v.h), v.h.slice(0, 200)); va('se cobró una vez', o.cobros === 1, o.cobros);
    va('monto del servidor', o.monto === '4.99', o.monto);
    va('correo tapado', v.h.includes('c••••••@ejemplo.test') && !v.h.includes('comprador@'));
    const c = await miCodigo(o); va('datos a mirage-pro', c.email === 'comprador@ejemplo.test' && c.monto === o.monto && c.comision === '0.46' && c.idioma === 'es' && c.prueba === true, c);
    const otra = await volver(o); va('recargar no cobra de nuevo', codigo(otra.h) === codigo(v.h) && (await datos(o)).cobros === 1);
    const ajeno = await volver(o, ''); va('otro navegador no ve el código', !codigo(ajeno.h) && ajeno.h.includes('Tu código está en tu correo') && !ajeno.h.includes(codigo(v.h)));
    const mala = await volver(o, 'compra=11111111-1111-4111-8111-111111111111'); va('galleta ajena no sirve', !codigo(mala.h));
    const e = await fetch(W + '/estado?c=' + o.id); va('estado sin galleta', e.status === 404);
    const x = o.pedido.payment_source.paypal.experience_context; va('pedido a PayPal', x.brand_name === 'Mirage Wallpapers' && x.shipping_preference === 'NO_SHIPPING' && x.user_action === 'PAY_NOW' && /^[a-z]{2}-[A-Z]{2}$/.test(x.locale), x);
  },
  async 'aceptar antes de pagar'() {
    const antes = (await todo()).ordenes.length;
    for (const cuerpo of ['', '{}', '{"acepto":false}', '{"acepto":"true"}', 'null', 'no es json']) { const o = await crear('es', {}, cuerpo); va('sin aceptar no se paga: ' + cuerpo, o.s === 400 && o.j.error === 'acepto' && !o.galleta, o); }
    va('y PayPal ni se entera', (await todo()).ordenes.length === antes);
    const web = new URL('../../../', import.meta.url), meses = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' '), months = 'January February March April May June July August September October November December'.split(' ');
    const lee = (f) => readFileSync(new URL(f, web), 'utf8'), [, d, m, a] = /actualización: (\d+) de (\w+) de (\d+)/.exec(lee('terminos.html')), [, mm, dd, aa] = /updated: (\w+) (\d+), (\d+)/.exec(lee('terminos-en.html'));
    const fecha = (y, mes, dia) => y + '-' + String(mes + 1).padStart(2, '0') + '-' + dia.padStart(2, '0'), guardada = /TERMINOS = '([\d-]+)'/.exec(lee('cloudflare/pagos/index.js'))[1];
    va('se guarda la fecha de los términos publicados', fecha(a, meses.indexOf(m), d) === guardada && fecha(aa, months.indexOf(mm), dd) === guardada, [guardada, d, m, a, mm, dd, aa]);
    for (const l of Object.keys(TEXTOS)) {
      const t = TEXTOS[l], h = await fetch(W + '/?l=' + l).then((r) => r.text()), en = l === 'es' ? '' : '-en';
      va('casilla sin marcar en ' + l, /<input type="checkbox" id="acepto"(?![^>]*checked)[^>]*>/.test(h) && h.includes(`href="https://miragewallpapers.com/terminos${en}" target="_blank"`) && t.acepto.includes('{terminos}') && t.acepto.includes('14') && !h.includes('{terminos}'));
      va('dice venta final en ' + l, !!t.final && h.includes(t.final.replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')));
      va('menú de idiomas en ' + l, (h.match(/<a href="\/\?l=/g) || []).length === 10 && h.includes(`lang="${l}" aria-current="true"`));
    }
    for (const b of Object.values(BANDERAS)) { const r = await fetch(W + '/recursos/banderas/' + b + '.svg'); va('bandera ' + b, r.status === 200 && /svg/.test(r.headers.get('content-type'))); }
  },
  async 'vuelta y aviso a la vez'() {
    const o = await aprobar(await crear());
    const r = await Promise.all([volver(o), aviso('CHECKOUT.ORDER.APPROVED', { purchase_units: [{ custom_id: o.id }] }), volver(o), aviso('PAYMENT.CAPTURE.COMPLETED', { custom_id: o.id }), volver(o)]);
    await datos(o); const t = await todo();
    va('un solo cobro', o.cobros === 1, o.cobros); va('un solo código', t.codigos.filter((c) => c.tx === o.cap).length === 1);
    va('todos ven el mismo', new Set([r[0], r[2], r[4]].map((x) => codigo(x.h))).size === 1 && codigo(r[0].h), [r[0], r[2], r[4]].map((x) => codigo(x.h))); va('avisos bien', r[1].s === 200 && r[3].s === 200, [r[1], r[3]]);
  },
  async 'cierra la pestaña después de pagar'() {
    const o = await aprobar(await crear()); const a = await aviso('CHECKOUT.ORDER.APPROVED', { purchase_units: [{ custom_id: o.id }] });
    await datos(o); va('el aviso cobra y entrega', a.s === 200 && o.cobros === 1 && (await miCodigo(o)), a);
  },
  async 'cancela o no paga'() {
    const o = await crear(); const p = await fetch((await datos(o)).cancela, { headers: { 'Accept-Language': 'en' } }).then((r) => r.text()); va('dice que no se cobró, en el idioma de la compra', p.includes('No se cobró nada'));
    o.id = o.custom; o.vuelta = W + '/listo?c=' + o.id; const v = await volver(o); await datos(o);
    va('entrar sin pagar no da código', !codigo(v.h) && o.cobros === 0 && v.h.includes('El pago no se terminó'), v.h.slice(-600));
  },
  async 'aviso con firma falsa'() {
    const o = await aprobar(await crear()); const a = await aviso('PAYMENT.CAPTURE.COMPLETED', { custom_id: o.id }, 'mala'); await datos(o);
    va('se rechaza', a.s === 403 && o.cobros === 0, a);
    const s = await fetch(W + '/aviso', { method: 'POST', body: '{"event_type":"PAYMENT.CAPTURE.COMPLETED"}' }); va('sin firma', s.status === 403);
    va('mal escrita', (await aviso('PAYMENT.CAPTURE.COMPLETED', { custom_id: o.id }, 'rota')).s === 403);
    const b = await fetch(W + '/aviso', { method: 'POST', body: 'no es json' }); va('basura', b.status === 400);
    const f = await fetch(W + '/aviso', { method: 'POST', headers: { 'paypal-transmission-sig': 'buena', 'paypal-transmission-id': 'x', 'paypal-cert-url': 'https://paypal.com.malo.test/c' }, body: '{}' }); va('certificado de otro sitio', f.status === 403);
  },
  async 'reembolso y contracargo'() {
    for (const [tipo, est, rec] of [['PAYMENT.CAPTURE.REFUNDED', 'REFUNDED', (o) => ({ custom_id: o.id })], ['PAYMENT.CAPTURE.REFUNDED', 'REFUNDED', (o) => ({ links: [{ rel: 'up', href: 'https://api.paypal.com/v2/payments/captures/' + o.cap }] })], ['PAYMENT.CAPTURE.REVERSED', 'COMPLETED', (o) => ({ custom_id: o.id })]]) {
      const o = await aprobar(await crear()); await volver(o); await datos(o); await cambia({ orden: o.orden, estadoCap: est });
      const a = await aviso(tipo, rec(o)); va(tipo + ' apaga el código', a.s === 200 && (await miCodigo(o)).activo === false, a);
      const v = await volver(o); va('la página lo dice', !codigo(v.h) && v.h.includes('fue reembolsada')); await aviso('PAYMENT.CAPTURE.COMPLETED', { custom_id: o.id }); va('un aviso viejo no lo prende', (await miCodigo(o)).activo === false);
    }
    const o = await aprobar(await crear()); await volver(o); await datos(o); await cambia({ orden: o.orden, estadoCap: 'PARTIALLY_REFUNDED' });
    await aviso('PAYMENT.CAPTURE.REFUNDED', { custom_id: o.id }); va('reembolso de una parte no lo apaga', (await miCodigo(o)).activo === true);
  },
  async 'direcciones y seguridad'() {
    const c = async (r, o) => (await fetch(W + r, o)).status;
    va('/listo inventado', (await c('/listo?c=x')) === 404 && (await c('/listo?c=11111111-1111-4111-8111-111111111111')) === 404); va('GET /pagar', (await c('/pagar')) === 404); va('/aviso GET', (await c('/aviso')) === 404); va('no existe', (await c('/index.js')) === 404 && (await c('/recursos/nada.js')) === 404);
    va('otra página no puede crear pagos', (await crear('es', { Origin: 'https://malo.test' })).s === 403);
    const h = (await fetch(W + '/')).headers; va('cabeceras', /frame-ancestors 'none'/.test(h.get('content-security-policy')) && h.get('x-robots-tag') === 'noindex' && h.get('cache-control') === 'no-store');
    const x = await fetch(W + '/?l=%22%3E%3Cscript%3E').then((r) => r.text()); va('idioma raro', x.includes('lang="en"') && !x.includes('"><script>')); va('idioma toString', (await fetch(W + '/?l=toString').then((r) => r.text())).includes('lang="en"'));
    const n = '10.250.1.' + (ip % 250), s = []; for (let i = 0; i < 12; i++) s.push((await crear('es', { 'CF-Connecting-IP': n })).s); va('freno a muchos intentos', s[0] === 200 && s.at(-1) === 429, s);
    for (const l of ['es', 'en', 'pt', 'it', 'fr', 'de', 'ru', 'ja', 'ko', 'zh']) { const t = await fetch(W + '/?l=' + l).then((r) => r.text()); va('idioma ' + l, t.includes(`<html lang="${l}">`) && !/undefined|null|\{correo\}/.test(t)); }
  },
  async 'pago en revisión'() {
    await modo({ pago: 'PENDING' }); const o = await aprobar(await crear()), v = await volver(o); await datos(o);
    va('sin código todavía', !codigo(v.h) && v.h.includes('PayPal está revisando') && !(await miCodigo(o)), v.h.slice(-500));
    await volver(o); const a = await avisosDe(o); va('le avisa una vez al dueño', a.length === 1 && a[0].tipo === 'revision', a);
    await cambia({ orden: o.orden, estadoCap: 'COMPLETED' }); await aviso('PAYMENT.CAPTURE.COMPLETED', { custom_id: o.id }); const w = await volver(o); va('al aprobarse sale', codigo(w.h) && (await datos(o)).cobros === 1); await modo();
  },
  async 'idioma y país de cada comprador'() {
    const casos = { 'es MX': 'es-MX', 'es CO': 'es-CO', 'es ES': 'es-ES', 'es US': 'es-US', 'en GB': 'en-GB', 'en IN': 'en-IN', 'pt BR': 'pt-BR', 'pt PT': 'pt-PT', 'fr CA': 'fr-CA', 'fr SN': 'fr-SN', 'de AT': 'de-AT', 'de CH': 'de-CH', 'it IT': 'it-IT', 'ja JP': 'ja-JP', 'ko KR': 'ko-KR', 'zh TW': 'zh-TW', 'zh CN': 'zh-CN', 'ru LV': 'ru-LV', 'es JP': 'en-JP', 'ko FR': 'en-FR', 'en CN': 'en-CN', 'es T1': 'es-US', 'pt undefined': 'pt-BR', 'es toString': 'es-US' };
    for (const [k, v] of Object.entries(casos)) { const [l, p] = k.split(' '), r = localDe(l, p === 'undefined' ? undefined : p); va(k + ' → ' + v, r === v, r); }
  },
  async 'aviso a quien compra desde Colombia'() {
    const ve = (cuenta, pais, l = 'es') => paginaCompra({ PAYPAL_PAIS: cuenta }, l, { monto: '4.99', pais }).includes('class="aviso"');
    va('solo Colombia con cuenta de Colombia', ve('CO', 'CO') && !ve('CO', 'MX') && !ve('CO', undefined) && !ve('US', 'CO') && !ve('US', 'US') && !ve(undefined, undefined));
    for (const l of ['es', 'en', 'pt', 'it', 'fr', 'de', 'ru', 'ja', 'ko', 'zh']) va('en ' + l, ve('CO', 'CO', l) && !paginaCompra({ PAYPAL_PAIS: 'CO' }, l, { monto: '4.99', pais: 'CO' }).includes('{soporte}'));
  },
  async 'PayPal no acepta a esa persona (país o cuenta)'() {
    await modo({ pago: 'PAYER_CANNOT_PAY' }); const o = await aprobar(await crear()), v = await volver(o); await modo(); await datos(o); va('dice que no se cobró', o.cobros === 0 && v.h.includes('No se cobró nada'), v.h.slice(-400));
    const a = await avisosDe(o); va('le avisa al dueño por qué', a.length === 1 && a[0].tipo === 'rechazado' && a[0].motivo === 'PAYER_CANNOT_PAY' && a[0].monto === '4.99' && a[0].prueba === true, a); va('con el correo de quien quiso pagar', a[0].email === 'comprador@ejemplo.test' && a[0].nombre === 'Ana Prueba', a);
  },
  async 'tarjeta rechazada'() {
    await modo({ pago: 'INSTRUMENT_DECLINED' }); const o = await aprobar(await crear()), v = await volver(o); await aprobar(o); await volver(o); await modo();
    const a = await avisosDe(o); va('dos rechazos de la misma compra, un solo aviso', a.length === 1 && a[0].motivo === 'INSTRUMENT_DECLINED', a);
    va('ofrece otra forma de pago', !codigo(v.h) && v.h.includes('Elegir otra forma de pago') && v.h.includes('/pagar?token=' + o.orden), v.h.slice(-500));
    await aprobar(o); const w = await volver(o); va('el segundo intento funciona', codigo(w.h) && (await datos(o)).cobros === 1);
    va('y al pagar no llega otro rechazo', (await avisosDe(o)).length === 1);
  },
  async 'monto que no cuadra'() { await modo({ monto: '0.01' }); const o = await aprobar(await crear()), v = await volver(o); await modo(); await datos(o); va('no entrega', !codigo(v.h) && !(await miCodigo(o)) && v.h.includes('Todavía no pudimos'), v.h.slice(-400)); const a = await avisosDe(o); va('le avisa al dueño con lo que entró', a.length === 1 && a[0].tipo === 'alerta' && a[0].monto === '0.01', a); },
  async 'PayPal cobra y se corta la respuesta'() { await modo({ paypal: 'corta' }); const o = await aprobar(await crear()), v = await volver(o); va('no miente', !codigo(v.h) && v.h.includes('No pagues otra vez'), v.h.slice(-400)); const w = await volver(o); await datos(o); va('se recupera sin cobrar otra vez', codigo(w.h) && o.cobros === 1, o.cobros); },
  async 'PayPal caído'() { await modo({ paypal: 'caido' }); const o = await crear(); va('avisa', o.s >= 500 && o.j.error === 'paypal', o); await modo(); },
  async 'mirage-pro caído'() {
    await modo({ pro: 'caido' }); const o = await aprobar(await crear()), v = await volver(o); await datos(o); va('dice que ya pagó', v.h.includes('Recibimos tu pago') && v.h.includes('data-vigila') && o.cobros === 1, v.h.slice(-500));
    await modo(); let j; for (let i = 0; i < 22; i++) { await espera(1000); j = await fetch(W + '/estado?c=' + o.id, { headers: { Cookie: o.galleta } }).then((r) => r.json()); if (j.estado === 'entregada') break; }
    va('se entrega sola después', j.estado === 'entregada' && (await miCodigo(o)) && (await datos(o)).cobros === 1, j);
  },
};
await modo();
for (const [n, f] of Object.entries(pruebas)) { const a = malas; try { await f(); } catch (e) { malas++; console.log('MAL  ' + n, e.stack.split('\n').slice(0, 3).join(' ')); await modo(); } console.log((malas === a ? 'bien ' : 'FALLA ') + n); }
console.log(`${buenas} bien, ${malas} mal`); process.exitCode = malas ? 1 : 0;
