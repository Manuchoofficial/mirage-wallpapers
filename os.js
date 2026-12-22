/* Antes de dibujar la página: qué sistema tiene quien entra (para mostrar su botón de descarga sin que la página «brinque") */
(function () {
  var u = navigator.userAgent || '', p = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
  var o = /Android/i.test(u) ? 'android' : (/Win/i.test(p) || /Windows NT/i.test(u)) ? 'win' : /iPhone|iPad|iPod/i.test(u) ? ''
    : (/Mac/i.test(p) || /Macintosh/i.test(u)) ? (navigator.maxTouchPoints > 1 ? '' : 'mac')
    : (/Linux|X11/i.test(p) || /Linux|X11/i.test(u)) && !/CrOS/i.test(u) ? 'linux' : '';
  if (o) document.documentElement.setAttribute('data-os', o);
  // iPhone o iPad (el iPad se presenta como «Macintosh» pero con pantalla táctil): no hay versión para iOS y la página lo avisa
  else if (/iPhone|iPad|iPod/i.test(u) || ((/Mac/i.test(p) || /Macintosh/i.test(u)) && navigator.maxTouchPoints > 1)) document.documentElement.setAttribute('data-ios', '');
})();
