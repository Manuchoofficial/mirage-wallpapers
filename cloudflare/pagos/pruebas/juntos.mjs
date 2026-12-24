// La compra de principio a fin con el mirage-pro de verdad: código, correos, venta en el panel, reenvío y reembolso.
// Antes hay que levantar:   MIRAGE_PRO=<carpeta de mirage-pro> node cloudflare/pagos/pruebas/falso.mjs <carpeta de datos>
const W = 'http://localhost:8799', P = 'http://localhost:8798', PRO = 'http://localhost:8797', DUENO = 'DUENO-PRUEBA-1234';
let malas = 0, buenas = 0, ip = Math.floor(Math.random() * 60000);
const va = (que, bien, extra) => { bien ? buenas++ : malas++; console.log((bien ? 'ok   ' : 'MAL  ') + que, !bien && extra !== undefined ? JSON.stringify(extra).slice(0, 600) : ''); };
const modo = (m) => fetch(P + '/_modo', { method: 'POST', body: JSON.stringify({ pago: 'COMPLETED', pro: 'bien', paypal: 'bien', correo: 'bien', monto: null, ...m }) });
const todo = () => fetch(P + '/_todo').then((r) => r.json());
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
const otraIp = () => { const n = ++ip; return `10.2.${(n >> 8) & 255}.${n & 255}`; };
const pro = (ruta, b) => fetch(PRO + ruta, { method: 'POST', headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': otraIp() }, body: JSON.stringify(b) }).then((r) => r.json());
const activar = (key, platform) => pro('/', { key, platform, device: crypto.randomUUID(), name: platform });
const codigo = (h) => (/id="codigo">([^<]+)</.exec(h) || [])[1];
const aviso = (tipo, resource) => fetch(W + '/aviso', { method: 'POST', headers: { 'paypal-transmission-sig': 'buena', 'paypal-transmission-id': 'x', 'paypal-transmission-time': 't', 'paypal-auth-algo': 'a', 'paypal-cert-url': 'https://api.paypal.com/c' }, body: JSON.stringify({ event_type: tipo, resource }) }).then((r) => r.status);

async function comprar(l) {
  const r = await fetch(W + '/pagar?l=' + l, { method: 'POST', headers: { Origin: W, 'Content-Type': 'application/json', 'CF-Connecting-IP': otraIp() }, body: '{"acepto":true}' }), j = await r.json();
  const orden = new URL(j.ir).searchParams.get('token'), galleta = r.headers.get('set-cookie').split(';')[0];
  const vuelta = (await fetch(P + '/aprobar?token=' + orden, { redirect: 'manual' })).headers.get('location');
  const o = { orden, id: new URL(vuelta).searchParams.get('c'), ver: () => fetch(vuelta, { headers: { Cookie: galleta } }).then((x) => x.text()) };
  o.h = await o.ver(); o.codigo = codigo(o.h); o.cap = (await todo()).ordenes.find((x) => x.id === orden).cap;
  return o;
}
// Los avisos al dueño salen por Brevo (el correo de la cuenta de Resend aquí es otro): son los que no van al comprador
const alDueno = async (texto) => (await cartas('brevo', texto)).filter((c) => c.to[0].email !== 'comprador@ejemplo.test');
const cartas = async (por, texto) => (await todo()).cartas.filter((c) => c.por === por && JSON.stringify(c).includes(texto));

await modo({});
const a = await comprar('es');
va('sale un código de verdad', /^MIRAGE-PRO-[2-9A-HJKMNP-Z]{10}$/.test(a.codigo || ''), a.h.slice(-900));
va('la página dice a qué correo se mandó', a.h.includes('También te lo mandamos a c••••••@ejemplo.test'));
let c = await cartas('brevo', a.codigo);
va('un solo correo al comprador, en español', c.length === 1 && c[0].to[0].email === 'comprador@ejemplo.test' && c[0].subject === 'Tu código de Mirage Pro', c.map((x) => [x.to, x.subject]));
va('el correo confirma lo que aceptó, cuánto pagó y a quién', [c[0].htmlContent, c[0].textContent].every((t) => t.includes('así que la venta es final') && t.includes('https://miragewallpapers.com/terminos') && !t.includes('terminos-en') && t.includes(`4.99 USD · PayPal ${a.cap}`) && t.includes('Farcholabs LLC')), c[0].textContent);
await espera(600);
c = await alDueno(a.cap);
va('un aviso de venta al dueño, con lo que queda', c.length === 1 && c[0].subject.includes('4.99 USD (PayPal') && c[0].htmlContent.includes('4.53 USD'), c.map((x) => x.subject));
await a.ver(); await aviso('PAYMENT.CAPTURE.COMPLETED', { custom_id: a.id });
va('recargar y el aviso de PayPal no mandan otro correo', (await cartas('brevo', a.codigo)).length === 1 && (await alDueno(a.cap)).length === 1 && !(await cartas('resend', a.cap)).length);

const equipos = [];
for (const p of ['mac', 'linux', 'android', 'nav']) equipos.push([p, await activar(a.codigo, p)]);
va('activa 1 Mac, 1 PC, 1 Android y 1 navegador', equipos.every(([, r]) => r.ok && r.sig), equipos.map(([p, r]) => [p, r.error]));
va('y no una segunda PC', (await activar(a.codigo, 'win')).error === 'plataforma');

let ventas = (await pro('/panel/datos', { code: DUENO })).estadisticas.ventas.recientes.filter((v) => v.id === 'paypal-' + a.cap);
va('la venta sale en el panel', ventas.length === 1 && ventas[0].monto === 499 && ventas[0].comision === 46 && ventas[0].pago === 'PayPal' && ventas[0].email === 'comprador@ejemplo.test', ventas);

await modo({ correo: 'caido' });
const b = await comprar('de');
va('con el correo caído el código sale igual, sin prometer el correo', b.codigo && b.codigo !== a.codigo && b.h.includes('Kopier ihn') && !b.h.includes('ejemplo.test'), b.h.slice(-900));
c = await cartas('resend', b.cap);
va('y el aviso de venta no se pierde: sale por Resend', c.some((x) => x.subject.startsWith('✅ Payment Approved')), c.map((x) => x.subject));
await modo({}); for (let i = 0; i < 20 && !(await cartas('brevo', b.codigo)).length; i++) await espera(1000);
c = await cartas('brevo', b.codigo);
va('y el correo sale solo después, en alemán', c.length === 1 && c[0].subject === 'Dein Mirage-Pro-Code' && c[0].textContent.includes('Widerrufsrecht') && c[0].textContent.includes('/terminos-en'), c.length);
await espera(400); const h = await b.ver();
va('ahora la página sí dice a dónde se mandó', codigo(h) === b.codigo && h.includes('c••••••@ejemplo.test'));

// PayPal rechaza la tarjeta: 🔴 al dueño una vez, y si después paga, ✅
await modo({ pago: 'INSTRUMENT_DECLINED' });
const r1 = await comprar('fr'); await espera(600);
c = await alDueno(r1.orden);
va('tarjeta rechazada: sin código, y «Payment Declined» al dueño', !r1.codigo && c.length === 1 && c[0].subject.startsWith('🔴 Payment Declined · 4.99 USD (PayPal') && c[0].htmlContent.includes('no aceptó la tarjeta') && c[0].htmlContent.includes('comprador@ejemplo.test'), c.map((x) => x.subject));
await modo({}); await fetch(P + '/aprobar?token=' + r1.orden, { redirect: 'manual' });
const r2 = codigo(await r1.ver()), cap1 = (await todo()).ordenes.find((x) => x.id === r1.orden).cap; await espera(600);
va('si después paga con otra, sale el código y «Payment Approved»', /^MIRAGE-PRO-/.test(r2 || '') && (await alDueno(cap1)).some((x) => x.subject.startsWith('✅ Payment Approved')) && (await alDueno(r1.orden)).length === 1);

const re = await pro('/kofi/reenviar', { email: 'comprador@ejemplo.test' }); await espera(800);
if (re.error === 'espera') console.log('---- el reenvío solo sale cada 10 minutos por correo: espera, o usa otra carpeta de datos');
va('«¿No te llegó tu código?» lo reenvía', (await cartas('brevo', a.codigo)).length === 2 && (await cartas('brevo', b.codigo)).length === 2);

await fetch(P + '/_cambia', { method: 'POST', body: JSON.stringify({ orden: a.orden, estadoCap: 'REFUNDED' }) });
va('PayPal avisa el reembolso', (await aviso('PAYMENT.CAPTURE.REFUNDED', { custom_id: a.id })) === 200);
va('el código queda apagado', ['revocado', 'invalido'].includes((await activar(a.codigo, 'mac')).error));
va('la página lo dice', !codigo(await a.ver()));
ventas = (await pro('/panel/datos', { code: DUENO })).estadisticas.ventas.recientes.filter((v) => v.id === 'paypal-' + a.cap);
va('el reembolso sale en el panel con su comprador', ventas.length === 2 && ventas.some((v) => v.tipo === 'refunded' && v.devuelto === 499 && v.email === 'comprador@ejemplo.test'), ventas);
va('la otra compra sigue sirviendo', (await activar(b.codigo, 'mac')).ok);
// un comprador pide que borremos su correo: la venta y su código siguen, el correo no
va('sin el código de dueño no se borra ningún correo', (await pro('/panel/correo/borrar', { code: 'OTRO-CODIGO-0000', email: 'comprador@ejemplo.test' })).error === 'codigo');
const bo = await pro('/panel/correo/borrar', { code: DUENO, email: 'Comprador@Ejemplo.test' });
va('borra su correo de las ventas', bo.ok && bo.ventas >= 3 && bo.compras >= 2, bo);
ventas = (await pro('/panel/datos', { code: DUENO })).estadisticas.ventas.recientes;
va('la venta sigue en el panel, sin el correo', ventas.filter((v) => v.id === 'paypal-' + a.cap).length === 2 && !JSON.stringify(ventas).toLowerCase().includes('comprador@'), ventas.slice(0, 3));
va('y su código sigue sirviendo', (await activar(b.codigo, 'android')).ok);
va('nadie de afuera puede pedir códigos', (await fetch(PRO + '/interno/paypal/entregar', { method: 'POST', headers: { 'CF-Connecting-IP': otraIp() }, body: '{"tx":"12345678","monto":"4.99","moneda":"USD"}' })).status === 401);

console.log(`${buenas} bien, ${malas} mal`);
process.exit(malas ? 1 : 0);
