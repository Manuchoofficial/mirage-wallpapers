// pagos.miragewallpapers.com
//   /          → la página de compra (en 10 idiomas)
//   /pagar     → crea la orden en PayPal y devuelve a dónde ir a pagar
//   /listo     → a dónde vuelve el cliente: se cobra y sale su código
//   /estado    → la página pregunta aquí si el código ya salió
//   /aviso     → los avisos de PayPal (pagos, revisiones y reembolsos), con la firma comprobada
import { avisoValido, crearOrden, pedir } from './paypal.js';
import { tapar } from './compra.js';
import { paginaCompra, paginaListo, idiomaDe } from './pagina.js';
export { Compra } from './compra.js';

// Lo que se cobra, en USD. Si cambia, cambia también en demo/demo.js y en los textos de la web
const PRECIO = '4.99';
// La fecha de los términos que acepta quien compra: la misma que dice terminos.html (la prueba lo revisa)
const TERMINOS = '2026-12-23';

const CSP = "default-src 'none'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const SEGURIDAD = {
  'Content-Security-Policy': CSP, 'Strict-Transport-Security': 'max-age=31536000', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store',
};
const html = (cuerpo, status = 200) => new Response(cuerpo, { status, headers: { ...SEGURIDAD, 'Content-Type': 'text/html; charset=utf-8' } });
const json = (o, status = 200, mas) => new Response(JSON.stringify(o), { status, headers: { ...SEGURIDAD, 'Content-Type': 'application/json; charset=utf-8', ...mas } });
const ES_COMPRA = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const compraDe = (env, id) => env.COMPRAS.get(env.COMPRAS.idFromName(id));
const huella = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, '0')).join('');

/** El código solo se muestra en el navegador que compró. A cualquier otro se le dice que está en el correo. */
async function esSuya(request, c) {
  const m = /(?:^|;\s*)compra=([0-9a-f-]{36})/.exec(request.headers.get('Cookie') || '');
  return !!m && (await huella(m[1])) === c.llave;
}

async function vista(request, c) {
  const suya = await esSuya(request, c);
  return { estado: c.estado, codigo: c.estado === 'entregada' && suya ? c.codigo : null, correo: suya && c.correo && !c.sinCorreo ? tapar(c.correo) : null, ir: suya ? c.ir : null, suya };
}

async function pagar(request, env, url) {
  if (request.headers.get('Origin') !== url.origin) return json({ error: 'origen' }, 403);
  const { success } = await env.LIMITADOR.limit({ key: request.headers.get('CF-Connecting-IP') || 'x' });
  if (!success) return json({ error: 'espera' }, 429);
  // Sin la casilla marcada no se cobra: es la prueba de que aceptó la venta final y recibir el código de una vez
  const pedido = await request.json().catch(() => null);
  if (!pedido || pedido.acepto !== true) return json({ error: 'acepto' }, 400);
  const compra = crypto.randomUUID(), llave = crypto.randomUUID(), monto = PRECIO, idioma = idiomaDe(request, url);
  const r = await crearOrden(env, { compra, monto, idioma, pais: (request.cf || {}).country, origen: url.origin });
  const ir = ((r.datos.links || []).find((l) => l.rel === 'payer-action' || l.rel === 'approve') || {}).href;
  if (!r.ok || !ir || !(/^https:\/\/([a-z]+\.)*paypal\.com\//.test(ir) || env.PAYPAL_API)) { console.error('PayPal no abrió la orden', r.status, r.problema); return json({ error: 'paypal' }, 502); }
  await compraDe(env, compra).iniciar({ compra, orden: r.datos.id, ir, monto, idioma, llave: await huella(llave), acepto: { terminos: TERMINOS, idioma, cuando: new Date().toISOString() } });
  return json({ ir }, 200, { 'Set-Cookie': 'compra=' + llave + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000' + (url.protocol === 'https:' ? '; Secure' : '') });
}

async function listo(request, env, url) {
  const id = url.searchParams.get('c') || '', idioma = idiomaDe(request, url);
  let c = ES_COMPRA.test(id) ? await compraDe(env, id).ver() : null;
  if (!c) return html(paginaListo(env, idioma, { estado: 'nada' }), 404);
  let fallo = false;
  try { c = (await compraDe(env, id).cobrar()) || c; } catch (e) { fallo = true; console.error(String(e)); }
  const v = await vista(request, c);
  if (fallo) v.estado = 'espera';
  return html(paginaListo(env, c.idioma || idioma, v, id));
}

/** De qué compra habla el aviso. Los de reembolso a veces no traen el número, pero sí el enlace al pago original. */
async function compraDelAviso(env, r) {
  const id = r.custom_id || ((r.purchase_units || [])[0] || {}).custom_id;
  if (id) return id;
  const arriba = /\/v2\/payments\/captures\/([A-Z0-9]+)$/.exec(((r.links || []).find((l) => l.rel === 'up') || {}).href || '');
  if (!arriba) return '';
  const cap = await pedir(env, 'GET', '/v2/payments/captures/' + arriba[1]);
  if (!cap.ok && cap.status !== 404) throw new Error('PayPal no mostró el pago: ' + cap.status);
  return cap.datos.custom_id || '';
}

async function aviso(request, env) {
  if (Number(request.headers.get('Content-Length') || 0) > 200000) return json({ error: 'grande' }, 413);
  const crudo = await request.text();
  let e; try { e = JSON.parse(crudo); } catch { return json({ error: 'formato' }, 400); }
  if (!e || typeof e !== 'object' || !(await avisoValido(env, request.headers, crudo))) return json({ error: 'firma' }, 403);
  const id = await compraDelAviso(env, e.resource || {});
  if (!ES_COMPRA.test(id)) return json({ ok: true, nota: 'no es de aquí' });
  const compra = compraDe(env, id);
  let c = await compra.ver();
  if (!c) return json({ ok: true, nota: 'no es de aquí' });
  if (['CHECKOUT.ORDER.APPROVED', 'PAYMENT.CAPTURE.COMPLETED', 'PAYMENT.CAPTURE.PENDING', 'PAYMENT.CAPTURE.DENIED'].includes(e.event_type)) await compra.cobrar();
  if (e.event_type === 'PAYMENT.CAPTURE.REVERSED') await compra.devolver('contracargo');
  if (e.event_type === 'PAYMENT.CAPTURE.REFUNDED') {
    // Un reembolso de solo una parte no apaga el código: se le pregunta a PayPal cómo quedó el pago
    if (!c.captura) c = await compra.cobrar();
    const cap = c.captura ? await pedir(env, 'GET', '/v2/payments/captures/' + c.captura) : null;
    if (cap && !cap.ok) throw new Error('PayPal no mostró el pago: ' + cap.status);
    if (cap && cap.datos.status === 'REFUNDED') await compra.devolver('reembolso');
  }
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url), ruta = url.pathname, leer = request.method === 'GET' || request.method === 'HEAD';
    try {
      if (ruta === '/' && leer) return html(paginaCompra(env, idiomaDe(request, url), { monto: PRECIO, cancelado: url.searchParams.has('cancelado'), pais: (request.cf || {}).country }));
      if (ruta === '/pagar' && request.method === 'POST') return await pagar(request, env, url);
      if (ruta === '/listo' && request.method === 'GET') return await listo(request, env, url);
      if (ruta === '/estado' && request.method === 'GET') {
        const id = url.searchParams.get('c') || '', c = ES_COMPRA.test(id) ? await compraDe(env, id).ver() : null;
        return c && (await esSuya(request, c)) ? json({ estado: c.estado }) : json({ estado: 'nada' }, 404);
      }
      if (ruta === '/aviso' && request.method === 'POST') return await aviso(request, env);
      if (ruta.startsWith('/recursos/') && leer) {
        const r = await env.ASSETS.fetch(request), h = new Headers(r.headers);
        for (const [k, v] of Object.entries(SEGURIDAD)) h.set(k, v);
        h.set('Cache-Control', r.ok ? 'public, max-age=3600' : 'no-store');
        return new Response(r.body, { status: r.status, headers: h });
      }
    } catch (e) {
      console.error(ruta, String((e && e.stack) || e));
      return ruta === '/pagar' || ruta === '/aviso' ? json({ error: 'paypal' }, 500) : html(paginaListo(env, idiomaDe(request, url), { estado: 'espera' }), 500);
    }
    return new Response('No encontrado', { status: 404, headers: { ...SEGURIDAD, 'Content-Type': 'text/plain; charset=utf-8' } });
  },
};
