(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var pagar = $('pagar'), estado = $('estado'), acepto = $('acepto'), idioma = $('idioma'), copiar = $('copiar'), listo = document.querySelector('[data-vigila]');

  // El menú de idiomas se cierra al tocar afuera o con Escape
  if (idioma) {
    document.addEventListener('click', function (e) { if (idioma.open && !idioma.contains(e.target)) idioma.open = false; });
    idioma.addEventListener('keydown', function (e) { if (e.key === 'Escape' && idioma.open) { idioma.open = false; idioma.querySelector('summary').focus(); } });
  }

  if (pagar) {
    var texto = pagar.textContent, ocupado = false;
    var suelta = function () { ocupado = false; pagar.removeAttribute('aria-disabled'); pagar.textContent = texto; };
    pagar.onclick = function () {
      if (ocupado) return;
      if (!acepto.checked) { estado.textContent = pagar.dataset.falta; acepto.parentNode.classList.add('falta'); acepto.focus(); return; }
      ocupado = true; estado.textContent = ''; pagar.setAttribute('aria-disabled', 'true'); pagar.textContent = pagar.dataset.abriendo;
      fetch('/pagar?l=' + pagar.dataset.lang, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"acepto":true}' }).then(function (r) {
        return r.json().then(function (j) { if (!r.ok || !j.ir) throw r.status; location.href = j.ir; });
      }).catch(function (e) { suelta(); estado.textContent = e === 429 ? pagar.dataset.espera : pagar.dataset.paypal; });
    };
    acepto.onchange = function () { if (acepto.checked) { estado.textContent = ''; acepto.parentNode.classList.remove('falta'); } };
    // Si vuelve con la flecha de atrás, el botón tiene que servir otra vez
    addEventListener('pageshow', function (e) { if (e.persisted) suelta(); });
  }

  if (copiar) copiar.onclick = function () {
    var c = $('codigo'), antes = copiar.textContent;
    var ok = function () { copiar.textContent = copiar.dataset.copiado; setTimeout(function () { copiar.textContent = antes; }, 2200); };
    var aMano = function () { var s = getSelection(); s.selectAllChildren(c); try { if (document.execCommand('copy')) ok(); } catch (_) {} };
    if (navigator.clipboard) navigator.clipboard.writeText(c.textContent).then(ok, aMano); else aMano();
  };

  // Ya pagó y falta el código: pregunta cada 3 segundos y se recarga cuando sale
  if (listo) {
    var veces = 0, id = listo.dataset.vigila;
    var mira = function () {
      if (++veces > 60) return;
      fetch('/estado?c=' + id).then(function (r) { return r.json(); }).then(function (j) {
        if (j.estado === 'nada') return;
        if (j.estado !== listo.dataset.estado && ['entregada', 'devuelta', 'revision', 'rechazada'].indexOf(j.estado) >= 0) return location.reload();
        setTimeout(mira, 3000);
      }).catch(function () { setTimeout(mira, 6000); });
    };
    setTimeout(mira, 3000);
  }

  // El lago empieza en la hora de verdad y va pasando por las otras tres
  var fotos = [].slice.call(document.querySelectorAll('.lago img')), h = new Date().getHours();
  var i = h >= 5 && h < 8 ? 1 : h >= 8 && h < 17 ? 2 : h >= 17 && h < 20 ? 3 : 0;
  var poner = function (n) {
    var f = fotos[n], ver = function () { fotos.forEach(function (x, k) { x.classList.toggle('ya', k === n); }); };
    if (f.dataset.src) { f.onload = ver; f.src = f.dataset.src; delete f.dataset.src; } else ver();
  };
  poner(i);
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) setInterval(function () { if (!document.hidden) poner(i = (i + 1) % 4); }, 7000);
})();
