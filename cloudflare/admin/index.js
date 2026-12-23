// admin.miragewallpapers.com: el Panel del dueño con el diseño de Mirage.
// La página (public/) vive aquí; los datos siguen en el servidor mirage-pro (enlace interno PRO, sin pasar por internet).
//   /           → panel nuevo (public/index.html)
//   /recursos/… → su estilo y su código
//   /panel/…    → los pedidos de datos y acciones, tal cual, al servidor mirage-pro (siguen pidiendo el código de dueño)
//   /clasico    → el panel original del servidor, por si se necesita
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
// Solo código propio; letras de Google Fonts (igual que la web); los datos solo van a este mismo dominio. De GitHub se puede leer una sola dirección: la del conteo público de descargas.
const CSP = "default-src 'none'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://api.github.com/repos/Manuchoofficial/mirage-wallpapers/releases; media-src blob:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

function conSeguridad(res, extra) {
  const h = new Headers(res.headers);
  for (const [k, v] of Object.entries(SEGURIDAD)) h.set(k, v);
  for (const [k, v] of Object.entries(extra || {})) h.set(k, v);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}
const texto = (cuerpo, status, extra) => new Response(cuerpo, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', ...SEGURIDAD, ...extra } });

export default {
  async fetch(request, env) {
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
