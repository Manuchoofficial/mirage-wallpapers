// El movimiento del panel: la entrada, el cambio de sección, los números que cuentan y las gráficas que se dibujan.
// Todo es adorno: si algo falla, si la pestaña está escondida o si el equipo pide «reducir movimiento», el panel se ve igual, ya puesto.
(function () {
  "use strict";
  var SALE = "cubic-bezier(.2,.8,.2,1)", mq = window.matchMedia("(prefers-reduced-motion:reduce)");
  var NUMEROS = ".pr-v,.med b,.llave b,.marca-r b,.kpi-v b,.ap b,.ka-t b,.cifrota:not(:has(*)),.cif-n", vigia = null, turno = 0, corriendo = new WeakMap();
  function quieto() { return mq.matches || document.hidden || !Element.prototype.animate; }
  function todos(e, sel) { try { return Array.prototype.slice.call(e.querySelectorAll(sel)); } catch (x) { return []; } }
  function numeros(e) { var r = todos(e, NUMEROS); if (r.length) return r; return todos(e, ".pr-v,.med b,.llave b,.marca-r b,.kpi-v b,.ap b,.ka-t b,.cif-n"); }
  function mover(e, pasos, ms, espera, curva, pseudo) {
    try { var o = { duration: ms, delay: espera || 0, easing: curva || SALE, fill: "backwards" }; if (pseudo) o.pseudoElement = pseudo; return e.animate(pasos, o); } catch (x) { return null; }
  }

  // ---------- números ----------
  /** Lee el primer número de un texto escrito como en Colombia: «$1.234,50», «12,3 %», «3 ventas». */
  function leer(t) {
    var m = /\d[\d.]*(?:,\d+)?/.exec(t); if (!m) return null;
    var s = m[0].replace(/\.$/, ""), c = s.indexOf(",");
    return { v: Number(s.replace(/\./g, "").replace(",", ".")), dec: c < 0 ? 0 : s.length - c - 1, antes: t.slice(0, m.index), despues: t.slice(m.index + s.length), signo: t.slice(0, m.index).indexOf("−") >= 0 ? -1 : 1 };
  }
  /** El número corre desde «desde» hasta el que ya está escrito. Si alguien cambia el texto mientras tanto, se detiene. */
  function contar(nodo, desde, ms, espera) {
    var otro = corriendo.get(nodo), fin = otro && otro.puesto() === nodo.textContent ? otro.fin : nodo.textContent; if (otro) otro.acabar();   // si ya venía contando, el número bueno es el de antes, no el que va a medias
    var p = leer(fin); if (!p || !isFinite(p.v) || p.v === desde) return;
    var f; try { f = new Intl.NumberFormat("es-CO", { minimumFractionDigits: p.dec, maximumFractionDigits: p.dec }); } catch (x) { return; }
    var ancho = nodo.getBoundingClientRect().width, t0 = performance.now() + (espera || 0), puesto = null, ya = false;
    var escribir = function (t) { puesto = t; nodo.textContent = t; };
    var acabar = function () { if (ya) return; ya = true; corriendo.delete(nodo); if (nodo.textContent === puesto) nodo.textContent = fin; nodo.style.minWidth = ""; };
    corriendo.set(nodo, { fin: fin, puesto: function () { return puesto; }, acabar: acabar }); nodo.style.minWidth = Math.ceil(ancho) + "px"; escribir(p.antes + f.format(desde) + p.despues);
    var paso = function () {
      if (ya) return; if (nodo.textContent !== puesto || !nodo.isConnected) { acabar(); return; }
      var t = (performance.now() - t0) / ms; if (t >= 1) { acabar(); return; }
      if (t > 0) escribir(p.antes + f.format(desde + (p.v - desde) * (1 - Math.pow(1 - t, 4))) + p.despues);
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso); setTimeout(acabar, (espera || 0) + ms + 250);
  }

  // ---------- gráficas ----------
  function trazar(l, ms, espera) { l.setAttribute("pathLength", "1"); mover(l, [{ strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDasharray: "1 1", strokeDashoffset: 0 }], ms, espera, "cubic-bezier(.4,.1,.2,1)"); }
  function aparecer(e, ms, espera) { mover(e, [{ opacity: 0 }, { opacity: 1 }], ms, espera, "ease-out"); }
  /** Lo de adentro de una placa: barras que crecen, líneas que se dibujan, cuadros que se prenden. */
  function dibujar(caja, espera) {
    todos(caja, "svg").forEach(function (s) {
      var cols = todos(s, ".col"), alto = Number(s.getAttribute("height")) || 0, cada = Math.min(26, 420 / Math.max(1, cols.length));
      cols.forEach(function (c, i) {
        todos(c, ".barra").forEach(function (b) { b.style.transformOrigin = "0px " + (alto - 24) + "px"; mover(b, [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], 620, espera + i * cada); });
        todos(c, ".val").forEach(function (v) { aparecer(v, 260, espera + i * cada + 420); });
      });
      todos(s, ".linea,.pr-l,.ch-l").forEach(function (l, i) { trazar(l, l.classList.contains("ch-l") ? 800 : 1150, espera + i * 90); });
      todos(s, ".pr-a,.ch-a").forEach(function (a) { aparecer(a, 700, espera + 620); });
      if (s.querySelector(".linea,.pr-l,.ch-l")) todos(s, "circle,.lin-et").forEach(function (c) { aparecer(c, 300, espera + (s.querySelector(".ch-l") ? 700 : 950)); });
      if (s.classList.contains("aparato")) todos(s, "image").forEach(function (im) { aparecer(im, 900, espera + 260); });   // la pantalla se prende
    });
    todos(caja, ".hb-p i,.em-p i,.md-p i,.avance i").forEach(function (b, i) { b.style.transformOrigin = "0 50%"; mover(b, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], 800, espera + Math.min(i, 8) * 50); });
    todos(caja, ".avance em").forEach(function (m) { aparecer(m, 300, espera + 600); });
    todos(caja, ".seg:not(.vacia)").forEach(function (s, i) { mover(s, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], 800, espera + i * 90); });
    todos(caja, ".cal-d").forEach(function (d, i) { mover(d, [{ opacity: 0, transform: "scale(.82)" }, { opacity: 1, transform: "none" }], 320, espera + i * 13); });
    var cs = todos(caja, ".calor .cc"), por = caja.querySelector(".calor.vert") ? 7 : 24;
    cs.forEach(function (c, i) { if (c.style.background) aparecer(c, 360, espera + ((por === 24 ? i % 24 : Math.floor(i / 7)) * 22)); });
  }
  /** La línea vieja se convierte en la nueva (al cambiar de medida o de periodo). */
  function puntos(d) { if (!d || d.indexOf("H") > 0) return null; var n = d.match(/-?[\d.]+/g) || [], r = []; for (var i = 0; i + 1 < n.length; i += 2) r.push([Number(n[i]), Number(n[i + 1])]); return r.length > 1 ? r : null; }
  function alturaEn(p, q) { var x = p[0][0] + (p[p.length - 1][0] - p[0][0]) * q; for (var i = 1; i < p.length; i++) if (p[i][0] >= x) { var a = p[i - 1], b = p[i], t = (x - a[0]) / Math.max(0.001, b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; } return p[p.length - 1][1]; }
  function transformar(svg, dViejo) {
    var l = svg.querySelector(".pr-l"), a = svg.querySelector(".pr-a"), pto = svg.querySelector("circle"), dN = l.getAttribute("d"), dA = a.getAttribute("d"), nue = puntos(dN), vie = puntos(dViejo);
    if (!nue || !vie) return false;
    var cola = dA.slice(dN.length), x0 = nue[0][0], x1 = nue[nue.length - 1][0], ini = nue.map(function (p) { return alturaEn(vie, (p[0] - x0) / Math.max(0.001, x1 - x0)); }), t0 = performance.now(), ya = false, cy = pto && pto.getAttribute("cy");
    var acabar = function () { if (ya) return; ya = true; l.setAttribute("d", dN); a.setAttribute("d", dA); if (pto && pto.getAttribute("cx") === pto._x) pto.setAttribute("cy", cy); };
    if (pto) pto._x = pto.getAttribute("cx");
    var paso = function () {
      if (ya) return; var t = (performance.now() - t0) / 560; if (t >= 1 || !l.isConnected) { acabar(); return; }
      var k = 1 - Math.pow(1 - Math.max(0, t), 4), d = "", y = 0;
      nue.forEach(function (p, i) { y = ini[i] + (p[1] - ini[i]) * k; d += (i ? "L" : "M") + p[0] + " " + y.toFixed(1); });
      l.setAttribute("d", d); a.setAttribute("d", d + cola); if (pto) pto.setAttribute("cy", y.toFixed(1)); requestAnimationFrame(paso);
    };
    paso(); svg.addEventListener("pointermove", acabar, { once: true }); setTimeout(acabar, 850); return true;
  }

  // ---------- secciones ----------
  function bloques(sec) {
    var r = [];
    Array.prototype.forEach.call(sec.children, function (h) {
      if (h.hidden) return; var c = h.classList;
      if (c.contains("fila") || c.contains("kpis") || c.contains("caja-pagos") || c.contains("principal")) Array.prototype.forEach.call(h.children, function (x) { if (!x.hidden) r.push(x); }); else r.push(h);
    });
    return r;
  }
  function entrarBloque(b, dir, espera) {
    b.classList.remove("aun");
    mover(b, [{ opacity: 0, transform: "translateY(" + 26 * dir + "px)" }, { opacity: 1, transform: "none" }], 520, espera);
    dibujar(b, espera + 140); numeros(b).concat(b.matches(".cifrota") ? [b] : []).forEach(function (n) { contar(n, 0, 1000, espera + 80); });
  }
  function soltar() { if (vigia) { vigia.disconnect(); vigia = null; } todos(document, ".aun").forEach(function (b) { b.classList.remove("aun"); }); }
  /** Entra una sección: lo que se ve sube en orden; lo de más abajo espera a que llegues. dir: 1 viene de abajo, -1 de arriba. */
  function seccion(sec, dir, espera) {
    soltar(); if (!sec || quieto()) return;
    var mio = ++turno, alto = window.innerHeight, k = 0, luego = [];
    bloques(sec).forEach(function (b) { var r = b.getBoundingClientRect(); if (!r.height) return; if (r.top < alto) entrarBloque(b, dir || 1, (espera || 0) + Math.min(k++, 7) * 65); else luego.push(b); });
    if (!luego.length || !window.IntersectionObserver) return;
    luego.forEach(function (b) { b.classList.add("aun"); });
    vigia = new IntersectionObserver(function (es) {
      if (mio !== turno) return; var j = 0;
      es.forEach(function (e) { if (e.isIntersecting) { this.unobserve(e.target); if (quieto()) e.target.classList.remove("aun"); else entrarBloque(e.target, 1, 90 * j++); } }, this);
    });
    luego.forEach(function (b) { vigia.observe(b); });
  }

  // ---------- cambios dentro de la misma sección ----------
  function elegido(sec, sel) { var e = sec.querySelector(sel); return e ? e.getBoundingClientRect() : null; }
  function foto(sec) {
    if (!sec || quieto()) return null;
    var f = { n: numeros(sec).map(function (x) { return x.textContent; }), g: {}, r: {}, l: null, med: elegido(sec, ".med.activo"), llave: elegido(sec, ".llave.activo") };
    todos(sec, ".graf[id]").forEach(function (g) { f.g[g.id] = g.innerHTML; });
    todos(sec, ".rep[data-r]").forEach(function (r) { f.r[r.getAttribute("data-r")] = r.getBoundingClientRect().top; });
    var l = sec.querySelector(".pr-l"); if (l) f.l = l.getAttribute("d"); return f;
  }
  function raya(sec, sel, antes, pseudo) {
    var e = sec.querySelector(sel); if (!e || !antes || !antes.width) return; var a = e.getBoundingClientRect(); if (Math.abs(a.left - antes.left) + Math.abs(a.top - antes.top) < 2 || Math.abs(a.top - antes.top) > 2) return;
    mover(e, [{ transform: "translateX(" + (antes.left - a.left) + "px)" }, { transform: "none" }], 380, 0, SALE, pseudo);
  }
  function cambios(sec, f) {
    if (!f || !sec || quieto()) return;
    var ns = numeros(sec);
    if (ns.length === f.n.length) ns.forEach(function (n, i) { if (n.textContent === f.n[i]) return; var v = leer(f.n[i]); if (v && leer(n.textContent)) contar(n, v.v, 560, 0); else aparecer(n, 260, 0); });
    todos(sec, ".graf[id]").forEach(function (g) { if (f.g[g.id] !== undefined && f.g[g.id] !== g.innerHTML && !g.closest(".aun")) dibujar(g, 0); });
    var l = sec.querySelector(".pr-l"); if (l && f.l !== null && l.getAttribute("d") !== f.l && !transformar(l.ownerSVGElement, f.l)) dibujar(l.ownerSVGElement.parentNode, 0);
    raya(sec, ".med.activo", f.med, "::before"); raya(sec, ".llave.activo", f.llave, "::after");
    todos(sec, ".rep[data-r]").forEach(function (r) {   // al resolver un reporte, los demás suben a su puesto
      var y = f.r[r.getAttribute("data-r")], a = r.getBoundingClientRect().top;
      if (y === undefined) mover(r, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], 320); else if (Math.abs(y - a) > 1) mover(r, [{ transform: "translateY(" + (y - a) + "px)" }, { transform: "none" }], 380);
    });
  }

  // ---------- el menú: la marca se desliza hasta la sección elegida ----------
  var nav = document.getElementById("nav"), marca = null;
  function menu() {
    if (!nav) return; if (!marca) { marca = document.createElement("i"); marca.className = "nav-m"; marca.setAttribute("aria-hidden", "true"); nav.appendChild(marca); nav.classList.add("viva"); if (window.ResizeObserver) new ResizeObserver(function () { marca.classList.add("fija"); ubicar(); void marca.offsetWidth; marca.classList.remove("fija"); }).observe(nav); }
    ubicar();
  }
  function ubicar() { var a = nav.querySelector("a.activo"); if (!a || !a.offsetWidth) return; marca.style.width = a.offsetWidth + "px"; marca.style.height = a.offsetHeight + "px"; marca.style.transform = "translate(" + a.offsetLeft + "px," + a.offsetTop + "px)"; }

  // ---------- la entrada ----------
  var saliendo = 0, ida = null;
  /** Del lago al panel: la cámara avanza sobre el agua y el panel aparece detrás. Devuelve cuánto esperar para empezar adentro. */
  function abrir(entrada, app, aMano) {
    if (quieto()) { entrada.hidden = true; return 0; }
    var ms = aMano ? 900 : 380, lago = entrada.querySelector(".lago"), caja = entrada.querySelector(".login-caja"), lado = app.querySelector(".lado"), abajo = window.matchMedia("(max-width:760px)").matches;
    entrada.classList.add("sale"); entrada.setAttribute("inert", "");
    if (aMano) mover(caja, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(22px)" }], 260, 0, "ease-in");
    caja.style.opacity = "0";
    ida = mover(lago, [{ opacity: 1, transform: "scale(1)" }, { opacity: 1, offset: aMano ? 0.25 : 0 }, { opacity: 0, transform: "scale(" + (aMano ? 1.28 : 1.04) + ")" }], ms, 0, "cubic-bezier(.5,0,.3,1)");
    if (ida) try { ida.effect.updateTiming({ fill: "both" }); } catch (x) {}   // se queda apagado hasta esconderse: en un equipo lento no vuelve a asomarse
    clearTimeout(saliendo); saliendo = setTimeout(function () { entrada.hidden = true; limpiar(entrada); }, ms - 20);
    var base = aMano ? 380 : 90;
    mover(lado, [{ transform: abajo ? "translateY(100%)" : "translateX(-40px)", opacity: 0 }, { transform: "none", opacity: 1 }], 560, base);
    todos(lado, ".nav a").forEach(function (a, i) { mover(a, [{ opacity: 0, transform: abajo ? "translateY(14px)" : "translateX(-14px)" }, { opacity: 1, transform: "none" }], 420, base + 120 + i * 45); });
    mover(app.querySelector(".barra"), [{ opacity: 0 }, { opacity: 1 }], 500, base + 200, "ease-out");
    return base + 60;
  }
  function limpiar(entrada) { if (ida) { ida.cancel(); ida = null; } entrada.classList.remove("sale"); entrada.removeAttribute("inert"); entrada.querySelector(".login-caja").style.opacity = ""; }
  function volver(entrada) { clearTimeout(saliendo); soltar(); turno++; limpiar(entrada); }
  /** Código malo: el cuadro dice que no con la cabeza. */
  function no(entrada) { if (quieto()) return; mover(entrada.querySelector(".login-fila"), [{ transform: "none" }, { transform: "translateX(-9px)" }, { transform: "translateX(8px)" }, { transform: "translateX(-5px)" }, { transform: "translateX(3px)" }, { transform: "none" }], 380, 0, "ease-out"); }

  window.addEventListener("beforeprint", soltar);
  if (mq.addEventListener) mq.addEventListener("change", function () { if (mq.matches) soltar(); });
  document.addEventListener("focusin", function (ev) { var b = ev.target.closest && ev.target.closest(".aun"); if (b) b.classList.remove("aun"); });
  window.Movimiento = { seccion: seccion, foto: foto, cambios: cambios, menu: menu, abrir: abrir, volver: volver, no: no };
})();
