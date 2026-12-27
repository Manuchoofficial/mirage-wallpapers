// admin.miragewallpapers.com: el Panel del dueño con el diseño de Mirage.
// La página (public/) vive aquí; los datos siguen en el servidor mirage-pro (enlace interno PRO, sin pasar por internet).
//   /           → panel nuevo (public/index.html)
//   /recursos/… → su estilo y su código
//   /panel/…    → los pedidos de datos y acciones, tal cual, al servidor mirage-pro (siguen pidiendo el código de dueño)
//   /clasico    → el panel original del servidor, por si se necesita
//   /descargas  → cuántas veces se bajó cada archivo de la app (conteo público de GitHub, guardado 10 minutos)
//   /version    → la última versión publicada en cada plataforma, según el version.json de la web
// Nada más del servidor se expone en este dominio.
const SEGURIDAD = {
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Strict-Transport-Security': 'max-age=31536000',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
};
// Solo código propio; letras de Google Fonts (igual que la web); los datos solo van a este mismo dominio. De GitHub se puede leer una sola dirección, la del conteo público de descargas, por si /descargas no contesta.
const CSP = "default-src 'none'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://api.github.com/repos/Manuchoofficial/mirage-wallpapers/releases; media-src blob:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

function conSeguridad(res, extra) {
  const h = new Headers(res.headers);
  for (const [k, v] of Object.entries(SEGURIDAD)) h.set(k, v);
  for (const [k, v] of Object.entries(extra || {})) h.set(k, v);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}
const texto = (cuerpo, status, extra) => new Response(cuerpo, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', ...SEGURIDAD, ...extra } });

// El conteo de GitHub. GitHub deja pocas consultas por hora, así que se guarda; si un rato no contesta, se entrega el último guardado con su hora.
const GITHUB = 'https://api.github.com/repos/Manuchoofficial/mirage-wallpapers/releases?per_page=100';
async function descargas(origen, ctx) {
  const llave = new Request(origen + '/descargas'), guardada = await caches.default.match(llave);
  if (guardada && Date.now() - Number(guardada.headers.get('X-Contado')) < 600000) return guardada;
  try {
    const r = await fetch(GITHUB, { headers: { 'User-Agent': 'panel', Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error('GitHub ' + r.status);
    const contado = Date.now(), lista = (await r.json()).filter((v) => !v.draft && v.published_at).map((v) => ({ tag_name: v.tag_name, published_at: v.published_at, assets: v.assets.filter((a) => !/\.(jpe?g|png|webp|mp4)$/i.test(a.name)).map((a) => ({ name: a.name, download_count: a.download_count })) }));
    const res = new Response(JSON.stringify({ contado, lista }), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=604800', 'X-Contado': String(contado) } });
    ctx.waitUntil(caches.default.put(llave, res.clone()));
    return res;
  } catch (e) { return guardada || new Response('{"error":"github"}', { status: 502, headers: { 'Content-Type': 'application/json; charset=utf-8' } }); }
}

// La última versión de cada plataforma. Sale del enlace de descarga (…/v4.8.0/…), por si un día no van todas iguales; si no trae número, vale la general.
const VERSION_JSON = 'https://miragewallpapers.com/version.json';
async function version() {
  const cabeceras = { 'Content-Type': 'application/json; charset=utf-8' };
  try {
    const r = await fetch(VERSION_JSON, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error('version.json ' + r.status);
    const j = await r.json(), sirve = (v) => (/^\d{1,3}(\.\d{1,4}){1,3}$/.test(v || '') ? v : null), de = (x) => (x && x.url ? sirve((/\/v([\d.]+)\//.exec(x.url) || [])[1]) || sirve(j.version) : null);
    return new Response(JSON.stringify({ mac: de(j.mac), win: de(j.windows), android: de(j.android) }), { headers: cabeceras });
  } catch (e) { return new Response('{"error":"version"}', { status: 502, headers: cabeceras }); }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url), ruta = url.pathname, leer = request.method === 'GET' || request.method === 'HEAD';

    if (ruta === '/robots.txt') return texto('User-agent: *\nDisallow: /\n', 200, { 'Cache-Control': 'no-store' });

    if (ruta === '/' && leer) {
      const res = await env.ASSETS.fetch(new Request(new URL('/index.html', url), request));
      return conSeguridad(res, { 'Content-Security-Policy': CSP, 'Cache-Control': 'no-store, no-transform' }); // no-transform: Cloudflare no le mete su medidor de visitas
    }
    if (ruta.startsWith('/recursos/') && leer) {
      const res = await env.ASSETS.fetch(request);
      return conSeguridad(res, { 'Content-Security-Policy': CSP, 'Cache-Control': res.ok ? 'public, max-age=300' : 'no-store' });
    }
    if (ruta === '/descargas' && request.method === 'GET') return conSeguridad(await descargas(url.origin, ctx), { 'Cache-Control': 'no-store' });
    if (ruta === '/version' && request.method === 'GET') return conSeguridad(await version(), { 'Cache-Control': 'no-store' });
    // La dirección vieja del panel lleva al nuevo
    if ((ruta === '/panel' || ruta === '/panel/') && leer) return Response.redirect(url.origin + '/', 302);
    // El panel original, servido por mirage-pro con su propia política de seguridad
    if (ruta === '/clasico' && leer) {
      const res = await env.PRO.fetch(new Request(new URL('/panel', url), request));
      return conSeguridad(res, { 'Cache-Control': 'no-store, no-transform' });
    }
    if (ruta.startsWith('/panel/')) {
      const res = await env.PRO.fetch(request);
      return conSeguridad(res, { 'Cache-Control': 'no-store' });
    }
    return texto('No encontrado', 404, { 'Cache-Control': 'no-store' });
  }
};
