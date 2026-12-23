/* La copia vieja en GitHub Pages (manuchoofficial.github.io/mirage-wallpapers) manda a la gente al dominio propio:
   así los buscadores y las IAs ven una sola web oficial. version.json y comprar.html no cargan este archivo (las apps 4.5.2 los usan ahí). */
(function () {
  if (location.hostname !== 'manuchoofficial.github.io' || !/^\/mirage-wallpapers(\/|$)/.test(location.pathname)) return;
  var p = location.pathname.replace(/^\/mirage-wallpapers/, '').replace(/\.html$/, '').replace(/\/index$/, '/');
  location.replace('https://miragewallpapers.com' + (p || '/') + location.search + location.hash);
})();
/* Antes de dibujar la página: qué sistema tiene quien entra (para mostrar su botón de descarga sin que la página «brinque") */
(function () {
  var u = navigator.userAgent || '', p = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
  var o = /Android/i.test(u) ? 'android' : (/Win/i.test(p) || /Windows NT/i.test(u)) ? 'win' : /iPhone|iPad|iPod/i.test(u) ? ''
    : (/Mac/i.test(p) || /Macintosh/i.test(u)) ? (navigator.maxTouchPoints > 1 ? '' : 'mac')
    : (/Linux|X11/i.test(p) || /Linux|X11/i.test(u)) && !/CrOS/i.test(u) ? 'linux' : '';
  // portada: empieza con el lago a pantalla completa y app.js aleja la cámara (solo en pantallas grandes, arriba del todo y sin «reducir movimiento»)
  if (innerWidth > 900 && !location.hash && window.matchMedia && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('abre');
  if (o) document.documentElement.setAttribute('data-os', o);
  // iPhone o iPad (el iPad se presenta como «Macintosh» pero con pantalla táctil): no hay versión para iOS y la página lo avisa
  else if (/iPhone|iPad|iPod/i.test(u) || ((/Mac/i.test(p) || /Macintosh/i.test(u)) && navigator.maxTouchPoints > 1)) document.documentElement.setAttribute('data-ios', /iPhone|iPod/i.test(u) ? 'iphone' : 'ipad');
})();
