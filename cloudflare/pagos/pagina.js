// Las dos páginas: la de comprar y la de después del pago. Los textos están en textos.js
import { TEXTOS, NOMBRES, BANDERAS } from './textos.js';
/** Súbelo al cambiar pagos.css o pagos.js: el navegador los guarda una hora. */
const V = 2;

const WEB = 'https://miragewallpapers.com', SOPORTE = 'miragewallpapers.soporte@gmail.com';
const seguro = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');

/** Los términos y la privacidad están en español y en inglés. */
const legal = (l, cual) => `${WEB}/${cual}${l === 'es' ? '' : '-en'}`;
const bandera = (l) => `<img src="/recursos/banderas/${BANDERAS[l]}.svg" alt="" width="24" height="16">`;

/** El idioma que pide el enlace (?l=pt) o, si no, el primero del navegador que tengamos. */
export function idiomaDe(request, url) {
  const l = url.searchParams.get('l');
  if (l && Object.hasOwn(TEXTOS, l)) return l;
  for (const p of (request.headers.get('Accept-Language') || '').split(',')) {
    const x = p.trim().slice(0, 2).toLowerCase();
    if (Object.hasOwn(TEXTOS, x)) return x;
  }
  return 'en';
}

function marco(env, l, titulo, cuerpo, menu) {
  const t = TEXTOS[l], h = TEXTOS[l].h;
  return `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#000000">
<title>${seguro(titulo)}</title>
<link rel="icon" href="/recursos/icono.webp">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;family=Space+Grotesk:wght@500;600;700&amp;display=swap">
<link rel="stylesheet" href="/recursos/pagos.css?v=${V}">
</head>
<body>
<div class="lago" aria-hidden="true"><img src="/recursos/lago-noche.webp" alt="" class="ya" width="1920" height="1080"><img data-src="/recursos/lago-amanecer.webp" alt=""><img data-src="/recursos/lago-dia.webp" alt=""><img data-src="/recursos/lago-atardecer.webp" alt=""></div>
<header>
<a class="marca" href="${WEB}/"><img src="/recursos/icono.webp" alt="" width="36" height="36"><span>Mirage Pro</span></a>
${menu ? `<details class="idioma" id="idioma"><summary aria-label="${seguro(t.idioma)}: ${NOMBRES[l]}">${bandera(l)}<span>${NOMBRES[l]}</span></summary>
<nav aria-label="${seguro(t.idioma)}">${Object.entries(NOMBRES).map(([k, n]) => `<a href="/?l=${k}" lang="${k}"${k === l ? ' aria-current="true"' : ''}>${bandera(k)}<span>${n}</span></a>`).join('')}</nav></details>` : ''}
</header>
<main>
${env.PAYPAL_MODO === 'real' ? '' : `<p class="prueba">${seguro(t.prueba)}</p>`}
${cuerpo}
</main>
<footer><a href="${legal(l, 'terminos')}">${seguro(t.terminos)}</a><a href="${legal(l, 'privacidad')}">${seguro(t.privacidad)}</a><a href="mailto:${SOPORTE}">${SOPORTE}</a></footer>
<script src="/recursos/pagos.js?v=${V}" defer></script>
</body>
</html>`;
}

export function paginaCompra(env, l, { monto, cancelado, pais }) {
  const t = TEXTOS[l], li = (x) => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${seguro(x)}</li>`;
  return marco(env, l, 'Mirage Pro', `<section class="compra">
<h1>${seguro(t.h)}</h1>
<ul>${li(t.li1)}${li(t.li2)}${li(t.li3)}</ul>
<div class="precio"><b>${monto}</b><span>USD<small>${seguro(t.vez)}</small></span></div>
${pais === 'CO' && env.PAYPAL_PAIS === 'CO' ? `<p class="aviso">${seguro(t.mismoPais).replace('{soporte}', `<a href="mailto:${SOPORTE}">${SOPORTE}</a>`)}</p>
` : ''}<label class="acepto" for="acepto"><input type="checkbox" id="acepto" aria-describedby="estado"><span>${seguro(t.acepto).replace('{terminos}', `<a href="${legal(l, 'terminos')}" target="_blank" rel="noopener">${seguro(t.terminos)}</a>`)}</span></label>
<p class="estado" id="estado" role="status">${cancelado ? seguro(t.cancelado) : ''}</p>
<button type="button" class="pagar" id="pagar" data-lang="${l}" data-falta="${seguro(t.falta)}" data-abriendo="${seguro(t.abriendo)}" data-paypal="${seguro(t.errPaypal)}" data-espera="${seguro(t.errEspera)}">${seguro(t.boton)}</button>
<p class="nota">${seguro(t.nota)}</p>
<p class="nota">${seguro(t.final)}</p>
</section>`, true);
}

/** Qué se ve al volver de PayPal, según cómo quedó la compra. */
export function paginaListo(env, l, v, id) {
  const t = TEXTOS[l], boton = (href, x) => `<a class="pagar" href="${seguro(href)}">${seguro(x)}</a>`, volver = boton('/?l=' + l, t.volver);
  const dos = (n, mas = '') => [t[n + '_h'], `<p>${seguro(t[n + '_p'])}</p>${mas}`];
  let h, p, vigila = '';
  if (v.estado === 'entregada' && v.codigo) {
    h = t.ok_h;
    p = `<p>${seguro(v.correo ? t.ok_p.replace('{correo}', v.correo) : t.ok_solo)}</p>
<output class="codigo" id="codigo">${seguro(v.codigo)}</output>
<button type="button" class="pagar" id="copiar" data-copiado="${seguro(t.copiado)}">${seguro(t.copiar)}</button>
<h2>${seguro(t.act_h)}</h2>
<ul class="pasos">${t.activar.map(([donde, como]) => `<li><b>${seguro(donde)}</b> ${seguro(como)}</li>`).join('')}</ul>
<p>${seguro(t.act_fin)}</p>`;
  } else if (v.estado === 'entregada') [h, p] = dos('otro');
  else if (v.estado === 'pagada') { [h, p] = dos('pagada', '<div class="barra" aria-hidden="true"></div>'); if (v.suya) vigila = id; }
  else if (v.estado === 'revision') [h, p] = dos('revision');
  else if (v.estado === 'rechazada') [h, p] = dos('rechazada', boton(v.ir || '/?l=' + l, t.otra));
  else if (v.estado === 'creada') { h = t.creada_h; p = `<p>${seguro(t.cancelado)}</p>${volver}`; }
  else if (v.estado === 'devuelta') [h, p] = dos('devuelta', volver);
  else if (v.estado === 'nada') [h, p] = dos('nada', volver);
  else { [h, p] = dos('espera'); if (v.estado === 'espera' && id) vigila = id; } // «alerta» también cae aquí: se revisa a mano
  return marco(env, l, h + ' · Mirage Pro', `<section class="listo"${vigila ? ` data-vigila="${vigila}" data-estado="${v.estado}"` : ''}>
<h1>${seguro(h)}</h1>
${p}
</section>`, false);
}
