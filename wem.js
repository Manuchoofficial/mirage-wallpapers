/* La copia vieja en GitHub Pages (manuchoofficial.github.io/mirage-wallpapers) manda a la gente al dominio propio:
   así los buscadores y las IAs ven una sola web oficial. version.json y comprar.html no cargan este archivo (las apps 4.5.2 los usan ahí). */
(function () {
  if (location.hostname !== 'manuchoofficial.github.io' || !/^\/mirage-wallpapers(\/|$)/.test(location.pathname)) return;
  var p = location.pathname.replace(/^\/mirage-wallpapers/, '').replace(/\.html$/, '').replace(/\/index$/, '/');
  location.replace('https://miragewallpapers.com' + (p || '/') + location.search + location.hash);
})();
// Página «Wallpaper Engine para Mac»: idioma (los mismos 10 de la web) y el reloj de ejemplo con la hora de quien visita.
// Español e inglés son páginas propias (para Google); los otros 8 idiomas se cambian aquí con wem.json.
// Sin innerHTML: la página activa Trusted Types. Todo va con textContent.
(function () {
  'use strict';
  var root = document.documentElement, PAG = root.getAttribute('data-page') || 'es';
  var PAGINA = { es: 'wallpaper-engine-mac.html', en: 'wallpaper-engine-mac-en.html' };
  var IDI = ['es', 'en', 'pt', 'it', 'fr', 'de', 'ru', 'ja', 'ko', 'zh'];
  var gf = document.getElementById('gf'); if (gf) gf.media = 'all';
  var guardado = null; try { guardado = localStorage.getItem('mirageLang'); } catch (_) {}
  var nav = (navigator.language || '').slice(0, 2);
  // lo que eligió en la web; si no, el del navegador solo si no es español ni inglés (esos tienen su propia página)
  var L = IDI.indexOf(guardado) >= 0 ? guardado : (IDI.indexOf(nav) >= 2 ? nav : PAG);
  var datos = null, sel = document.getElementById('lang');

  function aplicar(l) {
    if (!datos || !datos[l]) return;
    var t = datos[l];
    document.querySelectorAll('[data-t]').forEach(function (e) { var v = t[e.getAttribute('data-t')]; if (v != null) e.textContent = v; });
    root.lang = l;
    document.querySelectorAll('a[href^="terminos"],a[href^="privacidad"]').forEach(function (a) { a.href = a.getAttribute('href').replace(/(-en)?\.html$/, (l === 'es' ? '' : '-en') + '.html'); });
    if (t.title) document.title = t.title;
    var m = document.querySelector('meta[name="description"]'); if (m && t.desc) m.content = t.desc;
    if (sel) { sel.value = l; sel.setAttribute('aria-label', (t.langLabel || 'Idioma') + ' / Language'); }
    reloj();
  }
  function cargar(l) {
    if (l === PAG) { reloj(); return; }
    fetch('wem.json?v=10').then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (j) { datos = j; aplicar(l); }).catch(function () {});
  }
  if (sel) sel.onchange = function () {
    var l = sel.value; try { localStorage.setItem('mirageLang', l); } catch (_) {}
    if (PAGINA[l] && l !== PAG) { location.href = PAGINA[l]; return; }   // español e inglés: su propia página
    if (l === PAG && !datos) { location.reload(); return; }
    if (datos) aplicar(l); else cargar(l);
  };

  // reloj de ejemplo (como en la app: el día en inglés y en mayúsculas; la fecha y la hora en el idioma de la página)
  function reloj() {
    var d = new Date(), l = root.lang || 'es', a = document.getElementById('clk-d'); if (!a) return;
    a.textContent = d.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
    try {
      var p = new Intl.DateTimeFormat(l, { day: '2-digit', month: 'long', year: 'numeric' }).formatToParts(d);
      var g = function (k) { var x = p.filter(function (q) { return q.type === k; })[0]; return x ? x.value : ''; };
      var mes = /^(ja|ko|zh)/.test(l) ? new Intl.DateTimeFormat(l, { month: 'long' }).format(d) : g('month');
      document.getElementById('clk-date').textContent = (g('day') + ' ' + mes + ', ' + g('year')).toLocaleUpperCase(l);
      document.getElementById('clk-h').textContent = '- ' + new Intl.DateTimeFormat(l, { hour: 'numeric', minute: '2-digit' }).format(d) + ' -';
    } catch (_) {}
  }
  (function cadaMinuto() { reloj(); setTimeout(cadaMinuto, 60000 - Date.now() % 60000 + 40); })();
  cargar(L);
})();

// Aviso «alguien está pagando»: al tocar un botón de compra se avisa al servidor (sin datos personales; ver privacidad)
document.addEventListener('click', function (e) { var a = e.target && e.target.closest && e.target.closest('a[href*="comprar.html"], a[href*="ko-fi.com/"]'); if (a && navigator.sendBeacon) { try { navigator.sendBeacon('https://mirage-pro.manuchoofficial0829.workers.dev/aviso/clic', JSON.stringify({ o: 'web' })); } catch (x) {} } }, true);
