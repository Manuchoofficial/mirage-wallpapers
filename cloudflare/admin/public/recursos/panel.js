
(function () {
  "use strict";
  var CLAVE = "mirage-panel-codigo", CLAVE_META = "mirage-panel-meta", CLAVE_OJO = "mirage-panel-oculto", NS = "http://www.w3.org/2000/svg";
  // Colores de plataforma revisados para fondo oscuro y para daltonismo (cobre, dorado, verde)
  var PLAT = [{ k: "mac", n: "Mac", c: "#CF5A2C" }, { k: "win", n: "Windows", c: "#B8981C" }, { k: "android", n: "Android", c: "#2E8F57" }];
  // El verde es para la plata y para lo que sube; los grises, para todo lo demás; el blanco marca hoy
  var VERDE = "#35D07F", VERDE_OSC = "#1F7F4E", ACERO = "#7A8083", ACERO_OSC = "#565B5E", CLARO = "#EDEFEF", COBRE = "#CF5A2C", GRIS = "#565B5E", PLACA = "#131415", RAYA = "#1F2223", RAYA2 = "#3A3D3F";
  // Las descargas: el conteo público de GitHub. Los botones de la web bajan esos mismos archivos, así que la web ya va incluida
  var GITHUB = "https://api.github.com/repos/Manuchoofficial/mirage-wallpapers/releases?per_page=100", CLAVE_DESC = "mirage-panel-descargas", CLAVE_OF = "mirage-panel-version";
  var DESC = PLAT.concat([{ k: "linux", n: "Linux", c: "#A7ACAE" }, { k: "nav", n: "Navegador", c: "#6B7174" }]);
  var ARCHIVOS = [["mac", /\.(dmg|pkg)$/i], ["win", /\.(exe|msi|msix)$/i], ["android", /\.apk$/i], ["linux", /\.(deb|rpm|appimage|flatpak|tar\.gz)$/i], ["nav", /extension.*\.(zip|crx|xpi)$/i]];
  var PORTALES = { poki: "Poki", crazygames: "CrazyGames", itch: "itch.io", y8: "Y8", gamepix: "GamePix", playgama: "Playgama", otro: "Otro" };
  var JUEGOS = { "shadow-katana": "Shadow Katana" };
  var DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"], DIAS_C = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  var TITULOS = { resumen: "Resumen", usuarios: "Usuarios", pagos: "Pagos", horarios: "Horarios", moderacion: "Moderación", juegos: "Juegos" };
  var ICO = {
    usuarios: ["M9 4.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z", "M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5", "M16 4.8a3.3 3.3 0 0 1 0 6.4", "M18 14.8c2 .7 3.2 2.4 3.5 5.2"],
    hoy: ["M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z", "M12 7.5V12l3 2"],
    semana: ["M5.5 5h13a2 2 0 0 1 2 2v11.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z", "M3.5 10h17", "M8 3v4", "M16 3v4"],
    plata: ["M12 3v18", "M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3 2 2.6 4.5 3 4.5 1.4 4.5 3.2-2 3-4.5 3-4.5-1.3-4.5-3"],
    tarjeta: ["M5 5.5h14a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 16V8A2.5 2.5 0 0 1 5 5.5z", "M2.5 10h19", "M6.5 15h4"],
    clic: ["M6 3.5 18.5 10l-6 1.8-2.3 6.2z", "M13 13l5 5"],
    prueba: ["M12 3.5v4", "M12 16.5v4", "M3.5 12h4", "M16.5 12h4", "M6 6l2.5 2.5", "M15.5 15.5 18 18", "M18 6l-2.5 2.5", "M8.5 15.5 6 18"],
    juego: ["M7.5 6.5h9a5.5 5.5 0 0 1 0 11c-1.6 0-2.4-1-3-2h-3c-.6 1-1.4 2-3 2a5.5 5.5 0 0 1 0-11z", "M7.5 10v4M5.5 12h4", "M15.5 11h.01M17.5 13h.01"],
    instalar: ["M12 3.5v11", "M7.5 10l4.5 4.5 4.5-4.5", "M4.5 19.5h15"],
    reporte: ["M4.5 5.5h15a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-4.5 3.5v-3.5h-1a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z", "M12 8.5V12", "M12 14.5h.01"],
    robot: ["M8 8h8a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3z", "M12 4.5V8", "M9.5 13h.01M14.5 13h.01", "M9.5 16h5"],
    cupo: ["M4 17a8 8 0 1 1 16 0", "M12 17l4-5"],
    check: ["M5 12.5l4.5 4.5L19 7.5"],
    ocultar: ["M3 3l18 18", "M10.6 6.2A9.8 9.8 0 0 1 12 6c5 0 8.5 4.5 9.5 6-.4.6-1.2 1.7-2.4 2.9", "M6.4 7.6C4.6 8.9 3.2 10.7 2.5 12c1 1.5 4.5 6 9.5 6 1.6 0 3-.4 4.3-1.1", "M9.9 9.9a3 3 0 0 0 4.2 4.2"],
    ver: ["M2.5 12c1-1.5 4.5-6 9.5-6s8.5 4.5 9.5 6c-1 1.5-4.5 6-9.5 6s-8.5-4.5-9.5-6z", "M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"],
    deshacer: ["M9 14 4.5 9.5 9 5", "M4.5 9.5h10a5 5 0 0 1 0 10H11"],
    sube: ["M12 19V5", "M6 11l6-6 6 6"],
    baja: ["M12 5v14", "M6 13l6 6 6-6"],
    igual: ["M5 12h14"],
    ir: ["M9 6l6 6-6 6"],
    fuego: ["M12 21c3.9 0 6.5-2.6 6.5-6.3 0-3.6-2.6-5.7-4-8.7-.9 2.2-2 3.3-3.5 3.8.2-2.4-.6-4.6-2.5-6.3C8.7 7 5.5 9.4 5.5 14.7 5.5 18.4 8.1 21 12 21z"],
    reembolso: ["M9 14 4.5 9.5 9 5", "M4.5 9.5h10a5 5 0 0 1 0 10H11"],
    trofeo: ["M8 4h8v5.5a4 4 0 0 1-8 0z", "M8 5.5H4.5v1.5A3.5 3.5 0 0 0 8 10.5", "M16 5.5h3.5v1.5a3.5 3.5 0 0 1-3.5 3.5", "M12 13.5V17", "M8.5 20h7l-1-3h-5z"],
    camino: ["M9.5 4 5 20", "M14.5 4 19 20", "M12 5v2.5", "M12 11v2.5", "M12 17v2.5"],
    escudo: ["M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z", "M9 12l2 2 4-4"]
  };
  var $ = function (id) { return document.getElementById(id); };
  var datos = null, dibujos = [], vista = "resumen", filtroRep = "nuevos", queHora = "uso", nGrad = 0, ocupado = false, idsTodos = [], rango = 30, queUso = "hoy", latido = null, medida = "ventas", rangoP = 30, oculto = false, mostrada = null, espera0 = 0, aMano = false, descargas = null, descFallo = false, descPidiendo = false, oficial = null, ofFallo = false;
  var M = window.Movimiento || null;   // animar.js: solo adorno
  try { oculto = localStorage.getItem(CLAVE_OJO) === "1"; } catch (e) {}

  // ---------- utilidades (todo texto entra con textContent o nodos creados: nunca como HTML) ----------
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = String(txt); return e; }
  function svg(tag, at) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, String(at[k])); return e; }
  function vaciar(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; }
  function ico(n, cls) { var s = svg("svg", { "class": "ico" + (cls ? " " + cls : ""), viewBox: "0 0 24 24", "aria-hidden": "true" }); (ICO[n] || []).forEach(function (d) { s.appendChild(svg("path", { d: d })); }); return s; }
  function num(x) { x = Number(x); return isFinite(x) ? x : 0; }
  function suma(a) { var t = 0; for (var i = 0; i < a.length; i++) t += num(a[i]); return t; }
  function entero(n) { return Math.round(num(n)).toLocaleString("es-CO"); }
  var formatoCorto = null; try { formatoCorto = new Intl.NumberFormat("es-CO", { notation: "compact", maximumFractionDigits: 1 }); } catch (e) {}
  function compacto(n) { n = num(n); return Math.abs(n) >= 10000 && formatoCorto ? formatoCorto.format(n) : entero(n); }
  function dinero(c, m) { m = m || "USD"; if (oculto) return "••••"; try { return (num(c) / 100).toLocaleString("es-CO", { style: "currency", currency: m, minimumFractionDigits: 2 }); } catch (e) { return (num(c) / 100).toFixed(2) + " " + m; } }
  function plata(c) { if (oculto) return "$••••"; var v = num(c) / 100, a = Math.abs(v); return (v < 0 ? "−$" : "$") + (a >= 100000 && formatoCorto ? formatoCorto.format(a) : a.toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })); }
  function plataEje(c) { if (oculto) return "$••"; var v = num(c) / 100; return "$" + (v >= 10000 ? compacto(v) : v.toLocaleString("es-CO", { maximumFractionDigits: 2 })); }
  function porcentaje(a, b) { if (!num(b)) return "—"; var p = num(a) / num(b) * 100; return (p >= 10 || p === 0 ? Math.round(p) : Math.round(p * 10) / 10).toLocaleString("es-CO") + " %"; }
  function diaCorto(d) { return new Date(d + "T12:00:00Z").toLocaleDateString("es-CO", { day: "numeric", month: "short", timeZone: "UTC" }).split(".").join(""); }
  function diaLargo(d) { var t = new Date(d + "T12:00:00Z").toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }); return t.charAt(0).toUpperCase() + t.slice(1); }
  function fechaCO(s) { return new Date(s * 1000).toLocaleString("es-CO", { timeZone: "America/Bogota", dateStyle: "medium", timeStyle: "short" }); }
  function mesCorto(m) { return new Date(m + "-15T12:00:00Z").toLocaleDateString("es-CO", { month: "short", timeZone: "UTC" }).split(".").join(""); }
  function mesLargo(m) { return new Date(m + "-15T12:00:00Z").toLocaleDateString("es-CO", { month: "long", year: "numeric", timeZone: "UTC" }); }
  function mesSolo(m) { return new Date(m + "-15T12:00:00Z").toLocaleDateString("es-CO", { month: "long", timeZone: "UTC" }); }
  function hora12(h) { h = ((h % 24) + 24) % 24; return (h % 12 || 12) + (h < 12 ? " a. m." : " p. m."); }
  function horaCorta(h) { h = ((h % 24) + 24) % 24; return (h % 12 || 12) + (h < 12 ? " am" : " pm"); }
  function rangoHora(h) { return hora12(h) + " a " + hora12(h + 1); }
  function mayus(t) { t = String(t || ""); return t.charAt(0).toUpperCase() + t.slice(1); }
  function hace(s) { var d = Math.max(0, num(datos && datos.ahora) - num(s)); if (d < 3600) return "hace " + Math.max(1, Math.round(d / 60)) + " min"; if (d < 86400) return "hace " + Math.round(d / 3600) + " h"; var n = Math.round(d / 86400); return n === 1 ? "ayer" : "hace " + n + " días"; }
  function recorte(t, n) { t = String(t || "").split(String.fromCharCode(10)).join(" "); return t.length > n ? t.slice(0, n - 1) + "…" : t; }
  function nombreJuego(j) { return JUEGOS[j] || j || "Juego"; }
  function platDe(k) { for (var i = 0; i < PLAT.length; i++) if (PLAT[i].k === k) return PLAT[i]; return { k: k, n: k || "—", c: GRIS }; }
  function totDia(r) { return num(r.mac) + num(r.win) + num(r.android); }
  function versionMayor(a, b) { var x = String(a).split("."), y = String(b).split("."); for (var i = 0; i < Math.max(x.length, y.length); i++) { var d = num(x[i]) - num(y[i]); if (d) return d; } return 0; }
  function codigo() { try { return sessionStorage.getItem(CLAVE); } catch (e) { return null; } }
  function vacio(titulo, txt) { var p = el("div", "vacio"); if (titulo) p.appendChild(el("b", null, titulo)); if (txt) p.appendChild(document.createTextNode(txt)); return p; }
  function dato(nombre, valor) { var s = el("span"); s.appendChild(document.createTextNode(nombre + " ")); s.appendChild(el("b", null, valor)); return s; }
  function plats(o) { var w = el("span", "plats"); PLAT.forEach(function (p) { var s = el("span"), sw = el("i", "sw"); sw.style.background = p.c; s.appendChild(sw); s.appendChild(document.createTextNode(p.n + " ")); s.appendChild(el("b", null, entero((o || {})[p.k]))); w.appendChild(s); }); return w; }
  function leyenda(caja, series) { vaciar(caja); series.forEach(function (p) { var s = el("span"), sw = el("i", "sw"); sw.style.background = p.c; s.appendChild(sw); s.appendChild(document.createTextNode(p.n)); caja.appendChild(s); }); }
  function cifra(caja, nombre, valor) { var c = el("div", "cifra"); c.appendChild(el("small", null, nombre)); c.appendChild(el("b", null, valor)); caja.appendChild(c); }
  function ultimos(a, n, desde) { desde = desde || 0; return a.slice(Math.max(0, a.length - n - desde), a.length - desde); }

  // ---------- globo con el detalle (al pasar el mouse o al tocar) ----------
  var tip = $("tip"), tipDe = null, tipToque = 0;
  function pintarTip(d) {
    vaciar(tip); tip.appendChild(el("div", "tt", d.t));
    (d.filas || []).forEach(function (f) { var r = el("div", "tr"); if (f.c) { var k = el("i"); k.style.background = f.c; r.appendChild(k); } r.appendChild(el("b", null, f.v)); if (f.n) r.appendChild(el("span", null, f.n)); tip.appendChild(r); });
    if (d.pie) tip.appendChild(el("div", "tp", d.pie));
  }
  function moverTip(x, y) { var w = tip.offsetWidth, h = tip.offsetHeight, X = x + 14, Y = y - h - 12; if (X + w > innerWidth - 8) X = x - w - 14; if (X < 8) X = 8; if (Y < 8) Y = y + 22; if (Y + h > innerHeight - 8) Y = innerHeight - h - 8; tip.style.transform = ""; tip.style.left = Math.round(X) + "px"; tip.style.top = Math.round(Y) + "px"; }
  function ocultarTip() { tip.classList.remove("ver"); if (tipDe) tipDe.classList.remove("encima"); tipDe = null; }
  function conTip(nodo, fn) {
    nodo.setAttribute("data-tip", "1");
    var ver = function (ev) { if (tipDe !== nodo) { if (tipDe) tipDe.classList.remove("encima"); tipDe = nodo; nodo.classList.add("encima"); pintarTip(fn()); tip.classList.add("ver"); } moverTip(ev.clientX, ev.clientY); };
    nodo.addEventListener("pointermove", function (ev) { if (ev.pointerType !== "touch") ver(ev); });
    nodo.addEventListener("pointerdown", function (ev) { tipToque = Date.now(); ver(ev); });
    nodo.addEventListener("pointerleave", function (ev) { if (ev.pointerType !== "touch" && tipDe === nodo) ocultarTip(); });
  }
  document.addEventListener("pointerdown", function (ev) { var t = ev.target; if (!(t && t.closest && t.closest("[data-tip]"))) ocultarTip(); });
  window.addEventListener("scroll", function () { if (Date.now() - tipToque > 500) ocultarTip(); }, { passive: true });

  // ---------- gráficas en SVG, dibujadas con el ancho real (se redibujan al cambiar el tamaño o la sección) ----------
  function registrar(caja, f) { dibujos.push({ caja: caja, f: f }); f(); }
  function redibujar() { ocultarTip(); dibujos.forEach(function (d) { if (d.caja.isConnected && d.caja.getClientRects().length) d.f(); }); }
  function redondo(max) {
    if (!(max > 4)) return 4;
    var p = Math.pow(10, Math.floor(Math.log(max) / Math.LN10 + 1e-9)), c = [1, 2, 2.5, 3, 4, 5, 6, 8, 10];
    for (var i = 0; i < c.length; i++) { var t = c[i] * p; if (t >= max && (t / 2) % 1 === 0) return t; }
    return 20 * p;
  }
  function f1(x) { return Math.round(x * 10) / 10; }
  function topeRedondo(x, y, w, h, r) { return "M" + f1(x) + " " + f1(y + h) + "V" + f1(y + r) + "Q" + f1(x) + " " + f1(y) + " " + f1(x + r) + " " + f1(y) + "H" + f1(x + w - r) + "Q" + f1(x + w) + " " + f1(y) + " " + f1(x + w) + " " + f1(y + r) + "V" + f1(y + h) + "Z"; }
  function cuadro(x, y, w, h) { return "M" + f1(x) + " " + f1(y) + "h" + f1(w) + "v" + f1(h) + "h" + f1(-w) + "Z"; }
  function marcasX(n, ancho) { var k = Math.max(2, Math.min(n, 6, Math.floor(ancho / 74))), r = []; for (var j = 0; j < k; j++) { var i = Math.round(j * (n - 1) / (k - 1)); if (r.indexOf(i) < 0) r.push(i); } return r; }
  /** Columnas (apiladas si hay varias series): barras de 24 px como mucho, punta redondeada, 2 px de aire entre partes. */
  function columnas(caja, o) {
    registrar(caja, function () {
      vaciar(caja);
      var W = Math.floor(caja.clientWidth); if (W < 60) return;
      var H = Math.max(o.alto || 200, o.llenar ? Math.floor(caja.clientHeight) : 0), ABA = 24, ARR = o.etiqueta ? 22 : 8, filas = o.filas, n = filas.length, max = 0;
      if (!n) return;
      filas.forEach(function (r) { var t = 0; o.series.forEach(function (se) { t += Math.max(0, num(r[se.k])); }); if (t > max) max = t; });
      var tope = redondo(max), fe = o.fmtEje || compacto;
      var izq = Math.max(fe(tope).length, fe(tope / 2).length) * 6.6 + 12;
      var base = H - ABA, util = base - ARR, banda = (W - izq) / n, bw = Math.max(2, Math.min(24, banda * 0.66));
      var s = svg("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": o.titulo || "Gráfica" });
      [0, 0.5, 1].forEach(function (q) {
        var y = Math.round(base - q * util) + 0.5;
        s.appendChild(svg("line", { x1: izq, x2: W, y1: y, y2: y, stroke: q ? RAYA : RAYA2, "stroke-width": 1 }));
        var t = svg("text", { x: izq - 8, y: y + 4, "text-anchor": "end" }); t.textContent = fe(tope * q); s.appendChild(t);
      });
      filas.forEach(function (r, i) {
        var g = svg("g", { "class": "col" }), x = izq + i * banda + (banda - bw) / 2, y0 = base;
        g.appendChild(svg("rect", { "class": "hit", x: f1(izq + i * banda), y: ARR - 6, width: f1(banda), height: util + 6, rx: Math.min(6, banda / 3) }));
        var segs = o.series.filter(function (se) { return num(r[se.k]) > 0; });
        segs.forEach(function (se, j) {
          var h = num(r[se.k]) / tope * util, alto = Math.max(1.5, j ? h - 2 : h), y = y0 - h + (j ? 0 : 0);
          var color = o.color ? o.color(r, i, se) : o.ultima && i === n - 1 ? o.ultima : se.c, arriba = j === segs.length - 1;
          g.appendChild(svg("path", { d: arriba ? topeRedondo(x, y, bw, alto, Math.min(4, bw / 2, alto)) : cuadro(x, y, bw, alto), fill: color, "class": "barra" }));
          y0 -= h;
        });
        if (o.etiqueta) { var et = o.etiqueta(r, i); if (et) { var tv = svg("text", { x: f1(x + bw / 2), y: f1(Math.max(12, y0 - 7)), "text-anchor": "middle", "class": "val" }); tv.textContent = et; g.appendChild(tv); } }
        if (o.tip) conTip(g, function () { return o.tip(r, i); });
        s.appendChild(g);
      });
      (o.marcas ? o.marcas(n, W - izq) : marcasX(n, W - izq)).forEach(function (i) {
        var fin = i === n - 1 && banda < 40, t = svg("text", { x: f1(fin ? W : izq + i * banda + banda / 2), y: H - 6, "text-anchor": fin ? "end" : "middle" }); t.textContent = o.x(filas[i], i); s.appendChild(t);
      });
      caja.appendChild(s);
    });
  }
  /** Línea chiquita de tendencia (sparkline) con un velo suave debajo y el último punto marcado. */
  function chispa(caja, vals, color) {
    registrar(caja, function () {
      vaciar(caja);
      var W = Math.floor(caja.clientWidth), H = caja.clientHeight || 44, n = vals.length; if (W < 30 || n < 2) return;
      var max = Math.max.apply(null, vals.map(num).concat([1])), P = 5, id = "ch" + (++nGrad);
      var px = function (i) { return P + i * (W - 2 * P) / (n - 1); }, py = function (v) { return H - P - num(v) / max * (H - 2 * P); };
      var d = ""; vals.forEach(function (v, i) { d += (i ? "L" : "M") + f1(px(i)) + " " + f1(py(v)); });
      var s = svg("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H, "aria-hidden": "true" });
      var defs = svg("defs", {}), g = svg("linearGradient", { id: id, x1: 0, y1: 0, x2: 0, y2: 1 });
      g.appendChild(svg("stop", { offset: "0", "stop-color": color, "stop-opacity": ".22" })); g.appendChild(svg("stop", { offset: "1", "stop-color": color, "stop-opacity": "0" }));
      defs.appendChild(g); s.appendChild(defs);
      s.appendChild(svg("path", { d: d + "L" + f1(px(n - 1)) + " " + H + "L" + f1(px(0)) + " " + H + "Z", fill: "url(#" + id + ")", "class": "ch-a" }));
      s.appendChild(svg("path", { d: d, fill: "none", stroke: color, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round", "class": "ch-l" }));
      s.appendChild(svg("circle", { cx: f1(px(n - 1)), cy: f1(py(vals[n - 1])), r: 4, fill: color, stroke: PLACA, "stroke-width": 2 }));
      caja.appendChild(s);
    });
  }
  /** Líneas (una por serie), con el último valor y el nombre al final de cada línea y una guía al pasar el mouse. */
  function lineas(caja, o) {
    registrar(caja, function () {
      vaciar(caja);
      var W = Math.floor(caja.clientWidth); if (W < 60) return;
      var H = Math.max(o.alto || 220, o.llenar ? Math.floor(caja.clientHeight) : 0), ABA = 24, ARR = 10, filas = o.filas, n = filas.length, max = 0;
      if (!n) return;
      filas.forEach(function (r) { o.series.forEach(function (se) { if (num(r[se.k]) > max) max = num(r[se.k]); }); });
      var tope = redondo(max), fe = o.fmtEje || compacto;
      var izq = Math.max(fe(tope).length, fe(tope / 2).length) * 6.6 + 12, der = W < 420 ? 12 : 100;
      var base = H - ABA, util = base - ARR, ancho = Math.max(20, W - izq - der);
      var X = function (i) { return izq + (n === 1 ? ancho / 2 : i * ancho / (n - 1)); }, Y = function (v) { return base - num(v) / tope * util; };
      var s = svg("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": o.titulo || "Gráfica" });
      [0, 0.5, 1].forEach(function (q) {
        var y = Math.round(base - q * util) + 0.5;
        s.appendChild(svg("line", { x1: izq, x2: izq + ancho, y1: y, y2: y, stroke: q ? RAYA : RAYA2, "stroke-width": 1 }));
        var t = svg("text", { x: izq - 8, y: y + 4, "text-anchor": "end" }); t.textContent = fe(tope * q); s.appendChild(t);
      });
      var guia = svg("line", { "class": "guia", x1: 0, x2: 0, y1: ARR, y2: base, visibility: "hidden" }); s.appendChild(guia);
      o.series.forEach(function (se) {
        var d = ""; filas.forEach(function (r, i) { d += (i ? "L" : "M") + f1(X(i)) + " " + f1(Y(r[se.k])); });
        s.appendChild(svg("path", { d: d, fill: "none", stroke: se.c, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round", "class": "linea" }));
      });
      var ult = filas[n - 1];
      o.series.forEach(function (se) { s.appendChild(svg("circle", { cx: f1(X(n - 1)), cy: f1(Y(ult[se.k])), r: 3.5, fill: se.c, stroke: PLACA, "stroke-width": 2 })); });
      if (der > 12) {
        var ets = o.series.map(function (se) { return { se: se, y: Y(ult[se.k]), v: ult[se.k] }; }).sort(function (a, b) { return a.y - b.y; });
        for (var i = 1; i < ets.length; i++) if (ets[i].y - ets[i - 1].y < 16) ets[i].y = ets[i - 1].y + 16;
        var sobra = ets[ets.length - 1].y - base; if (sobra > 0) ets.forEach(function (e) { e.y -= sobra; });
        ets.forEach(function (e) {
          var t = svg("text", { x: f1(X(n - 1) + 11), y: f1(e.y + 4), "class": "lin-et" }), v = svg("tspan", { "class": "lin-v" });
          v.textContent = entero(e.v); t.appendChild(v); t.appendChild(document.createTextNode(" " + e.se.n)); s.appendChild(t);
        });
      }
      var puntos = o.series.map(function (se) { var c = svg("circle", { r: 4.5, fill: se.c, stroke: PLACA, "stroke-width": 2, visibility: "hidden" }); s.appendChild(c); return c; });
      var ver = function (i) {
        guia.setAttribute("x1", f1(X(i))); guia.setAttribute("x2", f1(X(i))); guia.setAttribute("visibility", "visible");
        o.series.forEach(function (se, j) { puntos[j].setAttribute("cx", f1(X(i))); puntos[j].setAttribute("cy", f1(Y(filas[i][se.k]))); puntos[j].setAttribute("visibility", "visible"); });
      };
      var esconder = function () { guia.setAttribute("visibility", "hidden"); puntos.forEach(function (p) { p.setAttribute("visibility", "hidden"); }); };
      var paso = n > 1 ? ancho / (n - 1) : ancho;
      filas.forEach(function (r, i) {
        var hit = svg("rect", { "class": "hit-l", x: f1(X(i) - paso / 2), y: ARR - 6, width: f1(paso), height: util + 6 });
        if (o.tip) conTip(hit, function () { ver(i); return o.tip(r, i); });
        s.appendChild(hit);
      });
      s.addEventListener("pointerleave", function (ev) { if (ev.pointerType !== "touch") esconder(); });
      (o.marcas ? o.marcas(n, ancho) : n <= 8 && ancho / n >= 56 ? filas.map(function (r, i) { return i; }) : marcasX(n, ancho)).forEach(function (i, j, todas) {
        var t = svg("text", { x: f1(X(i)), y: H - 6, "text-anchor": n > 1 && i === 0 ? "start" : n > 1 && i === n - 1 && j === todas.length - 1 ? "end" : "middle" }); t.textContent = o.x(filas[i], i); s.appendChild(t);
      });
      caja.appendChild(s);
    });
  }
  /** Botones de periodo (7 días, 30 días, todo) para las gráficas de uso. */
  function botonesRango(caja, total) {
    vaciar(caja);
    var ops = [];
    if (total > 30) ops.push([7, "7 días"], [30, "30 días"], [0, "Todo"]);
    else if (total > 7) ops.push([7, "7 días"], [0, entero(total) + " días"]);
    caja.hidden = ops.length < 2;
    var actual = rango > 0 && rango < total ? rango : 0;
    ops.forEach(function (op) {
      var on = op[0] === actual, b = el("button", "tab" + (on ? " activo" : ""), op[1]);
      b.type = "button"; b.setAttribute("aria-pressed", on ? "true" : "false");
      b.addEventListener("click", function () { rango = op[0]; pintar(); });
      caja.appendChild(b);
    });
  }
  function diasDeRango(dias) { return rango && rango < dias.length ? dias.slice(dias.length - rango) : dias; }
  function notaRango(dias) { var n = diasDeRango(dias).length; return n === dias.length && dias.length > 30 ? "Todos los días guardados (" + entero(n) + ")" : "Últimos " + entero(n) + " días"; }
  /** Barras horizontales con el nombre a la izquierda y la cifra a la derecha. */
  function barrasH(caja, filas, o) {
    o = o || {}; vaciar(caja);
    if (!filas.length) { caja.appendChild(vacio(null, o.vacio || "Todavía no hay datos.")); return; }
    var max = 0; filas.forEach(function (f) { if (num(f.v) > max) max = num(f.v); }); if (!max) max = 1;
    var lista = el("div", "hbs");
    filas.forEach(function (f) {
      var r = el("div", "hb"), nom = el("div", "hb-n");
      if (f.c && o.punto !== false) { var sw = el("i", "sw"); sw.style.background = f.c; nom.appendChild(sw); }
      nom.appendChild(el("span", "hb-t", f.n)); if (f.chip) nom.appendChild(el("em", "chip-mini", f.chip));
      var pista = el("div", "hb-p"), b = el("i"); b.style.width = (num(f.v) > 0 ? Math.max(1.5, num(f.v) / max * 100) : 0) + "%"; b.style.background = f.c || ACERO; pista.appendChild(b);
      r.appendChild(nom); r.appendChild(pista); r.appendChild(el("b", "hb-v", f.txt != null ? f.txt : entero(f.v)));
      if (f.tip) conTip(r, function () { return f.tip; });
      lista.appendChild(r);
    });
    caja.appendChild(lista);
  }
  /** Un todo partido en sus partes: barra alta con el % adentro si cabe (o fina, sin texto) y leyenda con las cifras. */
  function segmentada(caja, partes, o) {
    o = o || {};
    registrar(caja, function () {
      vaciar(caja);
      var total = 0; partes.forEach(function (p) { total += num(p.v); });
      if (o.titulo) { var t = el("div", "seg-t"); t.appendChild(el("span", null, o.titulo)); t.appendChild(el("b", null, o.totalTxt || (o.fmt || entero)(total))); caja.appendChild(t); }
      var barra = el("div", "seg" + (o.fina ? " fina" : ""));
      if (!total) barra.classList.add("vacia");
      caja.appendChild(barra);
      var W = barra.clientWidth || 300;
      partes.forEach(function (p) {
        if (!(num(p.v) > 0)) return;
        var b = el("div", "seg-p"), q = num(p.v) / total; b.style.flexGrow = String(num(p.v)); b.style.background = p.c;
        if (!o.fina && q * W >= 48) b.appendChild(el("span", null, porcentaje(num(p.v), total)));
        conTip(b, function () { return { t: p.n, filas: [{ c: p.c, v: (o.fmt || entero)(p.v), n: porcentaje(num(p.v), total) + " del total" }] }; });
        barra.appendChild(b);
      });
      if (o.leyenda !== false) { var l = el("div", "seg-ley"); partes.forEach(function (p) { var s = el("span"), sw = el("i", "sw"); sw.style.background = p.c; s.appendChild(sw); s.appendChild(document.createTextNode(p.n + " ")); s.appendChild(el("b", null, (o.fmt || entero)(p.v))); l.appendChild(s); }); caja.appendChild(l); }
    });
  }
  /** Mapa de calor día × hora (un solo color: más claro = más). En pantallas angostas, las horas van hacia abajo. */
  function calor(caja, semana, o) {
    registrar(caja, function () {
      vaciar(caja);
      var W = caja.clientWidth; if (W < 60) return;
      var orden = [1, 2, 3, 4, 5, 6, 0], max = 0, vert = W < 560, g = el("div", "calor" + (vert ? " vert" : ""));
      semana.forEach(function (r) { r.forEach(function (v) { if (num(v) > max) max = num(v); }); });
      var celda = function (w, h) {
        var v = num(semana[w][h]), c = el("span", "cc");
        if (v > 0) c.style.background = "rgba(53,208,127," + (0.12 + 0.88 * v / max).toFixed(3) + ")";
        if (o.ahora && o.ahora.w === w && o.ahora.h === h) c.classList.add("ahora");
        conTip(c, function () { return { t: mayus(DIAS[w]) + " · " + rangoHora(h), filas: [{ c: VERDE, v: entero(v), n: o.unidad }], pie: o.pie }; });
        return c;
      };
      g.appendChild(el("span"));
      if (!vert) {
        for (var h = 0; h < 24; h++) g.appendChild(el("span", "hx", h % 3 === 0 ? horaCorta(h) : ""));
        orden.forEach(function (w) { g.appendChild(el("span", "dy", DIAS_C[w])); for (var x = 0; x < 24; x++) g.appendChild(celda(w, x)); });
      } else {
        orden.forEach(function (w) { g.appendChild(el("span", "hx", DIAS_C[w])); });
        for (var y = 0; y < 24; y++) { g.appendChild(el("span", "dy", y % 2 === 0 ? horaCorta(y) : "")); for (var j = 0; j < orden.length; j++) g.appendChild(celda(orden[j], y)); }
      }
      caja.appendChild(g);
      if (o.sobre) { var so = el("div", "sobre"), dv = el("div"); dv.appendChild(el("b", null, o.sobre[0])); dv.appendChild(document.createTextNode(o.sobre[1])); so.appendChild(dv); caja.appendChild(so); }
    });
  }
  /** Cuánto va de un tope: gris normal, ámbar desde el 70 %, rojo desde el 90 %. */
  function medidor(padre, nombre, n, tope, nota, corto) {
    var q = n == null || !num(tope) ? null : num(n) / num(tope), r = el("div", "md" + (q >= 0.9 ? " roja" : q >= 0.7 ? " ambar" : "")), c = el("div", "md-c"); padre.appendChild(r);
    c.appendChild(el("span", null, nombre)); c.appendChild(el("b", null, q == null ? "Sin dato" : corto ? Math.round(q * 100) + " %" : entero(n) + " de " + entero(tope))); r.appendChild(c);
    var p = el("div", "md-p"), i = el("i"); i.style.width = (q ? Math.max(1.5, Math.min(100, q * 100)) : 0) + "%"; p.appendChild(i); r.appendChild(p); if (nota) r.appendChild(el("small", null, nota));
  }
  /** Un nombre chico con su valor debajo. */
  function par(nombre, valor, extra) { var p = el("div", "par"); p.appendChild(el("small", null, nombre)); p.appendChild(el("b", null, valor)); if (extra) p.appendChild(extra); return p; }
  /** Flecha de sube/baja contra otro periodo. alReves: para cosas donde subir es malo (reportes, robots). */
  function delta(actual, antes, txt, alReves, fmt) {
    if (antes == null) return null;
    var a = num(actual), b = num(antes), d = a - b, bueno = d === 0 ? null : (d > 0) !== !!alReves;
    var s = el("span", "delta " + (bueno === null ? "igual" : bueno ? "bien" : "mal"));
    s.appendChild(ico(d > 0 ? "sube" : d < 0 ? "baja" : "igual"));
    s.appendChild(document.createTextNode(d === 0 ? "igual" : b > 0 ? porcentaje(Math.abs(d), b) : (d > 0 ? "+" : "−") + (fmt || entero)(Math.abs(d))));
    if (txt) s.appendChild(el("em", null, txt));
    s.title = "Antes " + (fmt || entero)(b) + ", ahora " + (fmt || entero)(a);
    return s;
  }
  /** Tarjeta de número grande. o.ir: lleva a una sección al tocarla. */
  function kpi(padre, o) {
    var c = el(o.ir ? "a" : "div", "kpi" + (o.clase ? " " + o.clase : ""));
    if (o.ir) c.href = "#" + o.ir;
    var et = el("div", "kpi-et"), ic = el("span", "kpi-ic" + (o.tono ? " " + o.tono : "")); ic.appendChild(ico(o.icono)); et.appendChild(ic); et.appendChild(el("span", null, o.et));
    if (o.ir) et.appendChild(ico("ir", "kpi-ir"));
    c.appendChild(et);
    var v = el("div", "kpi-v"); v.appendChild(el("b", null, o.valor)); if (o.delta) v.appendChild(o.delta); c.appendChild(v);
    if (o.sub) { var s = el("div", "kpi-sub"); (Array.isArray(o.sub) ? o.sub : [o.sub]).forEach(function (x) { if (x) s.appendChild(typeof x === "string" ? el("span", null, x) : x); }); c.appendChild(s); }
    padre.appendChild(c);
    if (o.extra) c.appendChild(o.extra);
    if (o.chispa && o.chispa.length > 1) { var ch = el("div", "chispa"); c.appendChild(ch); chispa(ch, o.chispa, o.colorChispa || ACERO); }
    return c;
  }

  // ---------- piezas del panel (piezas.js) ----------
  var Z = window.Piezas({ el: el, svg: svg, vaciar: vaciar, registrar: registrar, conTip: conTip, marcasX: marcasX, f1: f1, num: num, entero: entero, plata: plata, porcentaje: porcentaje, diaLargo: diaLargo, vacio: vacio, colores: { verde: VERDE, acero: ACERO, raya: RAYA, raya2: RAYA2, fondo: "#0A0B0B" } });
  function mejor(lista, fn) { var m = null; lista.forEach(function (x) { var v = num(fn(x)); if (v > 0 && (!m || v >= m.v)) m = { v: v, x: x }; }); return m; }

  // ---------- la meta de ventas del mes (se guarda en este navegador) ----------
  function metaGuardada() { try { var m = Math.round(Number(localStorage.getItem(CLAVE_META))); return m > 0 ? Math.min(m, 9999999) : 0; } catch (e) { return 0; } }
  /** Sin meta propia se sugiere pasar lo del mes anterior, en número redondo. */
  function metaSugerida(v) { var x = num(v.mesPrev.bruto) / 100, p = x < 200 ? 25 : x < 1000 ? 50 : x < 10000 ? 250 : 1000; return Math.max(25, Math.ceil(x / p) * p); }
  function metaDe(v) { return metaGuardada() || metaSugerida(v); }
  function guardarMeta(m) { m = Math.round(num(m)); try { if (m > 0) localStorage.setItem(CLAVE_META, String(Math.min(m, 9999999))); else localStorage.removeItem(CLAVE_META); } catch (e) {} if (datos) pintar(); }
  function moverMeta(d) { var m = metaDe(ventasDe(est())), p = m >= 1000 ? 100 : m >= 300 ? 50 : 25; guardarMeta(Math.max(p, d > 0 ? Math.floor(m / p) * p + p : Math.ceil(m / p) * p - p)); }
  function pintarMeta(e, v) {
    var c = vaciar($("resMeta")), meta = metaDe(v), va = num(v.mes.bruto) / 100, hoy = e.hoy || new Date().toISOString().slice(0, 10), dia = num(hoy.slice(8)), largo = new Date(Date.UTC(num(hoy.slice(0, 4)), num(hoy.slice(5, 7)), 0)).getUTCDate();
    var q = va / meta, ya = va >= meta;
    document.querySelector("#cardMeta .meta-ed").hidden = oculto; $("metaTit").textContent = "Meta de " + mesSolo(hoy.slice(0, 7)); if (document.activeElement !== $("inMeta")) $("inMeta").value = String(meta);
    var t = el("p", "cifrota"); t.appendChild(el("span", "cif-n", plata(v.mes.bruto))); t.appendChild(el("small", null, ya ? "Meta cumplida" : porcentaje(va, meta) + " de la meta")); c.appendChild(t);
    var b = el("div", "avance"), lleno = el("i"), toca = el("em"); b.setAttribute("role", "img"); b.setAttribute("aria-label", porcentaje(va, meta) + " de la meta; hoy tocaría ir en " + porcentaje(dia, largo)); lleno.style.width = Math.min(100, q * 100) + "%"; toca.style.left = Math.min(100, dia / largo * 100) + "%"; b.appendChild(lleno); b.appendChild(toca); c.appendChild(b);
    var r = el("div", "pares"); r.appendChild(par("Hoy tocaría ir en", plata(meta * 100 * dia / largo))); r.appendChild(par("A este ritmo cierras en", plata(v.mes.bruto / dia * largo))); r.appendChild(par(largo === dia ? "Último día" : "Días que faltan", largo === dia ? "Hoy" : entero(largo - dia))); c.appendChild(r);
    if (!metaGuardada()) c.appendChild(el("p", "nota", num(v.mesPrev.bruto) ? "Meta sugerida: pasar lo del mes pasado (" + plata(v.mesPrev.bruto) + "). Pon la tuya con + y −." : "Es una meta para empezar. Pon la tuya con + y −."));
  }
  /** Shadow Katana: lo ganado, sobre la luna. */
  function pintarKatana(caja, jg, extra) {
    vaciar(caja); var t = el("div", "ka-t"); t.appendChild(el("span", null, "Shadow Katana")); t.appendChild(el("b", null, plata(jg.total))); t.appendChild(el("small", null, "ganado en total")); caja.appendChild(t);
    if (extra) { var p = el("div", "pares"); extra.forEach(function (x) { p.appendChild(x); }); caja.appendChild(p); }
  }

  // ---------- datos de cada parte (con valores vacíos si faltan) ----------
  function est() { return (datos && datos.estadisticas) || {}; }
  function usoDe(e) { var u = e.uso || {}; ["hoy", "ayer", "d7", "d7prev", "d30", "d30prev", "instalaciones"].forEach(function (k) { u[k] = u[k] || { mac: 0, win: 0, android: 0, total: 0 }; }); u.dias = u.dias || []; u.versiones = u.versiones || []; return u; }
  function ventasDe(e) { var v = e.ventas || {}; return { monedas: v.monedas || [], recientes: v.recientes || [], dias: v.dias || [], meses: v.meses || [], mes: v.mes || {}, mesPrev: v.mesPrev || {} }; }
  function usdDe(mon) { for (var i = 0; i < mon.length; i++) if (mon[i].moneda === "USD") return mon[i]; return { moneda: "USD", ventas: 0, bruto: 0, comision: 0, neto: 0, reembolsos: 0, devuelto: 0, ventas30: 0, bruto30: 0 }; }
  function reportesDe(e) { var r = e.reportes || {}; r.recientes = r.recientes || []; r.ocultosLista = r.ocultosLista || []; r.estados = r.estados || { nuevos: 0, resueltos: 0, ocultos: 0 }; r.dias = r.dias || []; r.porJuego = r.porJuego || []; return r; }
  function juegosDe(e) { var j = e.juegos || {}; j.porPortal = j.porPortal || {}; j.ingresos = j.ingresos || []; j.meses = j.meses || []; return j; }
  /** Activos hoy contra ayer: a esta misma hora si ya hay conteo por hora de TODO ayer; si no, contra ayer completo. */
  function contraAyer(e, u) {
    var h = e.horas, dias = u.dias, ayer = dias.length > 1 ? dias[dias.length - 2] : null;
    if (!ayer) return { n: null, txt: "" };
    if (h && h.desde && h.desde < ayer.dia && h.tipos && h.tipos.uso) return { n: suma(h.tipos.uso.ayer.slice(0, num(h.hora) + 1)), txt: "vs ayer a esta hora" };
    return { n: totDia(ayer), txt: "vs ayer completo" };
  }
  function tipUso(r) { return { t: diaLargo(r.dia), filas: PLAT.slice().reverse().map(function (p) { return { c: p.c, v: entero(r[p.k]), n: p.n }; }), pie: entero(totDia(r)) + " activos · " + entero(r.nuevos) + " instalaciones nuevas" }; }
  function porDiaX(r) { return diaCorto(r.dia); }

  // ---------- secciones ----------
  /** La gráfica principal y las cuatro medidas que la cambian. Todo son datos del servidor; lo acumulado empieza en cero. */
  function pintarPrincipal(d, e, u, v) {
    var ed = e.eventosDias || [], ca = contraAyer(e, u), ventas = function (n) { return entero(n) + (num(n) === 1 ? " venta" : " ventas"); };
    var M = [
      { k: "ventas", n: "Ventas", fmt: plata, eje: plataEje, dinero: true, acum: true, dias: v.dias.map(function (r) { return { dia: r.dia, v: num(r.bruto), n: num(r.ventas) }; }) },
      { k: "usuarios", n: "Usuarios activos", fmt: entero, eje: compacto, dias: u.dias.map(function (r) { return { dia: r.dia, v: totDia(r) }; }) },
      { k: "instalaciones", n: "Instalaciones nuevas", fmt: entero, eje: compacto, acum: true, que: "instalaciones", dias: u.dias.map(function (r) { return { dia: r.dia, v: num(r.nuevos) }; }) },
      { k: "pruebas", n: "Pruebas gratis", fmt: entero, eje: compacto, acum: true, que: "pruebas", dias: ed.map(function (r) { return { dia: r.dia, v: num(r.prueba) }; }) }
    ], A = M[0], caja = vaciar($("resMedidas"));
    M.forEach(function (m) {
      var on = m.k === medida, vals = m.dias.map(function (r) { return r.v; }), b = el("button", "med" + (on ? " activo" : "")); if (on) A = m;
      b.type = "button"; b.setAttribute("aria-pressed", on ? "true" : "false"); b.appendChild(el("span", "med-n", m.n));
      b.appendChild(el("b", null, m.acum ? m.fmt(suma(ultimos(vals, 30))) : m.fmt(u.hoy.total)));
      var de = m.acum ? (vals.length >= 14 ? delta(suma(ultimos(vals, 7)), suma(ultimos(vals, 7, 7)), "esta semana", false, m.fmt) : null) : delta(u.hoy.total, ca.n, ca.txt), p = el("span", "med-p", m.acum ? "30 días" : "hoy"); if (de) p.appendChild(de); b.appendChild(p);
      b.addEventListener("click", function () { medida = m.k; pintar(); }); caja.appendChild(b);
    });
    var ops = [[7, "7 días"], [30, "30 días"]]; if (A.k === "ventas" && v.meses.length > 1) ops.push([12, "12 meses"]); else if (A.dias.length > 30) ops.push([0, "Todo"]);
    var R = ops.some(function (o) { return o[0] === rangoP; }) ? rangoP : 30, tabs = vaciar($("resRango"));
    ops.forEach(function (o) { var on = o[0] === R, b = el("button", "tab" + (on ? " activo" : ""), o[1]); b.type = "button"; b.setAttribute("aria-pressed", on ? "true" : "false"); b.addEventListener("click", function () { rangoP = o[0]; pintar(); }); tabs.appendChild(b); });
    var base = R === 12 ? v.meses.slice(-12).map(function (r) { return { x: mesCorto(r.mes), t: mayus(mesLargo(r.mes)), v: num(r.bruto), n: num(r.ventas) }; }) : (R ? ultimos(A.dias, R) : A.dias).map(function (r) { return { x: diaCorto(r.dia), t: diaLargo(r.dia), v: r.v, n: r.n }; });
    var g = $("resPrincipal"); document.querySelector(".pr-botones").hidden = !base.length; if (!base.length) { vaciar(g).appendChild(vacio(A.n, "Todavía no hay datos. Apenas entren, aquí sale la gráfica.")); return; }
    var van = 0, filas = base.map(function (r) { van += r.v; return { x: r.x, t: A.acum ? r.t + ", acumulado" : r.t, v: A.acum ? van : r.v, et: !A.acum ? "usuarios activos" : A.dinero ? "Ese " + (R === 12 ? "mes" : "día") + ": " + ventas(r.n) + ", " + plata(r.v) : "Ese día: " + entero(r.v) + " " + A.que }; });
    var per = R === 12 ? "últimos 12 meses" : R ? "últimos " + entero(Math.min(R, base.length)) + " días" : "todos los días guardados", vals = A.dias.map(function (r) { return r.v; }), pie = [];
    if (!A.acum) pie.push(delta(u.hoy.total, ca.n, ca.txt)); else if (R === 7 && vals.length >= 14) pie.push(delta(suma(ultimos(vals, 7)), suma(ultimos(vals, 7, 7)), "vs los 7 días de antes", false, A.fmt));
    if (A.dinero) pie.push(ventas(suma(base.map(function (r) { return r.n; })))); else if (A.k === "usuarios") pie.push("Promedio de " + entero(van / base.length) + " al día"); else if (A.k === "instalaciones") pie.push(entero(u.instalaciones.total) + " desde el inicio"); else pie.push(entero(((e.eventos || {}).prueba || {}).siempre) + " desde el inicio");
    Z.principal(g, { nombre: A.acum ? A.n + ", " + per : "Usuarios activos hoy", valor: filas[filas.length - 1].v, filas: filas, fmt: A.fmt, fmtEje: A.eje, dinero: A.dinero, pie: pie, titulo: A.n + ", " + per + ": " + A.fmt(filas[filas.length - 1].v) + (A.acum ? " en total" : " hoy") });
  }
  function pintarResumen(d, e) {
    var u = usoDe(e), v = ventasDe(e), jg = juegosDe(e), rp = reportesDe(e), cl = (d.clics || []).map(function (c) { return num(c.n); });
    pintarPrincipal(d, e, u, v); pintarMeta(e, v); pintarKatana($("resKatana"), jg);
    // por revisar: solo aparece lo que pide atención; abajo, los dos cupos
    var rob = (d.robots || []).map(function (x) { return num(x.n); }), robHoy = rob.length ? rob[rob.length - 1] : 0, robAntes = ultimos(rob, 7, 1), robMedia = robAntes.length ? suma(robAntes) / robAntes.length : 0, dev7 = v.recientes.filter(function (r) { return r.tipo === "refunded" && num(d.ahora) - num(r.fecha) < 604800; }).length, nr = num(rp.estados.nuevos), cu = d.cupos || {};
    var pend = [], pe = vaciar($("resPend"));
    if (nr) pend.push(["reporte", nr === 1 ? "1 reporte de jugadores" : entero(nr) + " reportes de jugadores", "Sin revisar", "moderacion"]);
    if (dev7) pend.push(["reembolso", dev7 === 1 ? "1 reembolso" : entero(dev7) + " reembolsos", "En los últimos 7 días", "pagos"]);
    if (robHoy >= 10 && robHoy > robMedia * 2) pend.push(["robot", entero(robHoy) + " robots hoy", "Más del doble de lo normal", "moderacion"]);
    if (!pend.length) { var ok = el("p", "aldia"); if (e.ok) ok.appendChild(ico("check")); ok.appendChild(document.createTextNode(e.ok ? "Todo al día" : "Sin datos por ahora")); pe.appendChild(ok); }
    pend.forEach(function (p) { var a = el("a", "pend"); a.href = "#" + p[3]; a.appendChild(ico(p[0])); var c = el("div"); c.appendChild(el("b", null, p[1])); c.appendChild(el("span", null, p[2])); a.appendChild(c); a.appendChild(ico("ir", "pend-ir")); pe.appendChild(a); });
    var cups = el("div", "cupos"); pe.appendChild(cups);
    medidor(cups, "Cupo de IA de hoy", cu.ia ? cu.ia.n : null, cu.ia ? cu.ia.tope : 0, null, true); medidor(cups, "Pedidos a Coverr, esta hora", cu.coverr ? cu.coverr.n : null, cu.coverr ? cu.coverr.tope : 0, null, true);
    // aparatos
    var a7 = vaciar($("resAp7")); a7.appendChild(el("b", null, entero(u.d7.total))); a7.appendChild(document.createTextNode("activos en 7 días")); var da = delta(u.d7.total, u.d7prev.total); if (da) a7.appendChild(da);
    Z.aparatos($("resAparatos"), u.d7, PLAT, "Activos, últimos 7 días", function (p, donde) {
      var ch = el("div", "chispa"); donde.appendChild(ch); chispa(ch, u.dias.map(function (x) { return num(x[p.k]); }), p.c);
      var vs = versionesDe(u, p.k); if (vs.total && vs.nueva) donde.appendChild(el("small", null, porcentaje(vs.conNueva, vs.total) + " ya tiene la " + vs.nueva));
    });
    // mejores marcas
    var recU = mejor(u.dias, totDia), recV = mejor(v.dias, function (x) { return x.ventas; }), recM = mejor(v.meses, function (x) { return x.neto; }), larga = 0, van = 0, ahoraVan = 0;
    v.dias.forEach(function (x, i) { if (num(x.ventas)) { van++; larga = Math.max(larga, van); ahoraVan = van; } else { if (i < v.dias.length - 1) ahoraVan = 0; van = 0; } });
    Z.marcas($("resMarcas"), [
      { valor: recM ? plata(recM.v) : "—", nombre: "Mejor mes, lo que te quedó", cuando: recM ? mayus(mesLargo(recM.x.mes)) : "" },
      { valor: recV ? entero(recV.v) + (recV.v === 1 ? " venta" : " ventas") : "—", nombre: "Mejor día de ventas", cuando: recV ? diaLargo(recV.x.dia) : "" },
      { valor: entero(ahoraVan) + (ahoraVan === 1 ? " día" : " días"), nombre: "Días seguidos vendiendo", cuando: "Lo máximo en 30 días: " + entero(larga) },
      { valor: recU ? entero(recU.v) : "—", nombre: "Día con más usuarios", cuando: recU ? diaLargo(recU.x.dia) : "" }
    ]);
    // lo último: ventas, reportes nuevos y pagos de los juegos, mezclados por fecha
    var feed = [];
    v.recientes.slice(0, 8).forEach(function (r) { var re = r.tipo === "refunded"; feed.push({ t: r.fecha, cls: re ? "reemb" : "venta", icono: re ? "reembolso" : "plata", tit: (re ? "Reembolso · −" : "Venta · ") + dinero(re && r.devuelto != null ? r.devuelto : r.monto, r.moneda), sub: [r.producto || "Mirage Pro", ({ card: "Tarjeta", paypal: "PayPal" })[r.pago] || r.pago, r.cupon ? "cupón " + r.cupon : ""].filter(Boolean).join(" · "), ir: "pagos" }); });
    rp.recientes.filter(function (r) { return !r.estado; }).slice(0, 6).forEach(function (r) { feed.push({ t: r.fecha, cls: "rep", icono: "reporte", tit: recorte(r.t, 80), sub: "Reporte · " + nombreJuego(r.j) + (r.v ? " · v" + r.v : ""), ir: "moderacion" }); });
    jg.ingresos.slice(0, 4).forEach(function (r) { feed.push({ t: Date.parse(r.dia + "T17:00:00Z") / 1000, dia: r.dia, cls: "juego", icono: "juego", tit: "Pago de " + (PORTALES[r.portal] || r.portal) + " · " + dinero(r.centavos), sub: r.nota || "Juegos", ir: "pagos" }); });
    feed.sort(function (a, b) { return b.t - a.t; });
    var fd = vaciar($("resFeed"));
    if (!feed.length) fd.appendChild(vacio("Todo tranquilo", "Aquí salen las ventas, los reportes nuevos y los pagos de los juegos."));
    feed.slice(0, 5).forEach(function (f) {
      var a = el("a", "fd"); a.href = "#" + f.ir;
      var ic = el("span", "fd-ic " + f.cls); ic.appendChild(ico(f.icono)); a.appendChild(ic);
      var cu = el("div", "fd-cu"); cu.appendChild(el("div", "fd-t", f.tit)); cu.appendChild(el("div", "fd-s", f.sub)); a.appendChild(cu);
      a.appendChild(el("span", "fd-cuando", f.dia ? diaCorto(f.dia) : hace(f.t)));
      fd.appendChild(a);
    });
    var h = e.horas, hu = h && h.tipos && h.tipos.uso, hb = $("resHoras");
    if (hu && hu.total) barrasHora(hb, horasJuntas(hu.semana), "A qué hora abren la app", "abrieron la app"); else vaciar(hb).appendChild(vacio(null, "Se empieza a llenar desde mañana."));
    if (e.ok) Z.conversion($("resConv"), suma(cl), usdDe(v.monedas).ventas30); else vaciar($("resConv")).appendChild(vacio(null, "Sin datos de ventas por ahora."));
  }
  /** Las 24 horas en barras; la verde es la de más movimiento. */
  function barrasHora(caja, horas, titulo, unidad) {
    var total = suma(horas), pico = horas.indexOf(Math.max.apply(null, horas));
    columnas(caja, { filas: horas.map(function (v, h) { return { h: h, v: v }; }), series: [{ k: "v", c: ACERO }], alto: 230, llenar: true, titulo: titulo + (total ? ". Hora con más movimiento: " + hora12(pico) : ""), color: function (r) { return total && r.h === pico ? VERDE : ACERO; }, x: function (r) { return horaCorta(r.h); }, marcas: function (n, w) { return w < 420 ? [0, 6, 12, 18] : [0, 3, 6, 9, 12, 15, 18, 21]; }, tip: function (r) { return { t: rangoHora(r.h), filas: [{ c: r.h === pico ? VERDE : ACERO, v: entero(r.v), n: unidad }], pie: porcentaje(r.v, total) + " del día" }; } });
  }

  // ---------- la versión oficial ----------
  /** La última versión publicada, según el version.json de la web (el que leen las apps para actualizarse): la de una plataforma (k) o la más alta de todas. null mientras no se sepa. */
  function publicada(k) { if (!oficial) return null; if (k) return oficial[k] || null; return PLAT.map(function (p) { return oficial[p.k]; }).filter(Boolean).sort(versionMayor).pop() || null; }
  function pedirOficial() {
    var antes = JSON.stringify(oficial), fallaba = ofFallo;
    fetch("/version", { credentials: "omit" }).then(function (r) { if (!r.ok) throw new Error("version " + r.status); return r.json(); })
      .then(function (j) { if (!PLAT.some(function (p) { return j[p.k]; })) throw new Error("version vacía"); oficial = j; ofFallo = false; try { localStorage.setItem(CLAVE_OF, JSON.stringify(j)); } catch (e) {} })
      .catch(function () { ofFallo = true; })
      .then(function () { if (datos && (JSON.stringify(oficial) !== antes || (!oficial && ofFallo !== fallaba))) pintar(); });
  }
  try { oficial = JSON.parse(localStorage.getItem(CLAVE_OF)) || null; } catch (e) {}
  /** Los equipos de una plataforma por versión, de la más nueva a la más vieja. El número lo manda cada app y nadie lo comprueba: los más altos que la última publicada nunca salieron, así que van aparte (raras). */
  function versionesDe(u, k) {
    var tope = publicada(), nueva = publicada(k), todas = u.versiones.filter(function (x) { return x.p === k; }), lista = todas.filter(function (x) { return !tope || versionMayor(x.v, tope) <= 0; });
    var cuantos = function (l) { return suma(l.map(function (x) { return x.n; })); }, con = lista.filter(function (x) { return x.v === nueva; });
    if (nueva && !con.length) lista.push({ p: k, v: nueva, n: 0 });
    return { lista: lista.sort(function (a, b) { return versionMayor(b.v, a.v); }), total: cuantos(lista), nueva: nueva, conNueva: cuantos(con), raras: cuantos(todas) - cuantos(lista) };
  }

  // ---------- descargas ----------
  /** De la lista de versiones de GitHub, cuántas veces se bajó cada archivo de la app. No cuenta los fondos (originales-1) ni el PKGBUILD de Arch, que baja el .tar.gz: sería contarlo dos veces. */
  function sumarDescargas(lista, cuando) {
    var vs = [];
    (Array.isArray(lista) ? lista : []).forEach(function (r) {
      if (!r || r.draft || !r.published_at) return; var v = { total: 0 }, hay = false, tag = String(r.tag_name || ""), n = tag.replace(/^.*?v?(?=\d)/, "") || tag;
      (r.assets || []).forEach(function (a) { for (var i = 0; i < ARCHIVOS.length; i++) if (ARCHIVOS[i][1].test(String(a.name))) { var k = ARCHIVOS[i][0], c = num(a.download_count); v[k] = num(v[k]) + c; v.total += c; hay = true; return; } });
      if (!hay) return; v.app = v.mac != null || v.win != null || v.android != null; v.n = v.app ? n : (v.linux != null ? "Linux " : "Navegador ") + n; v.t = Date.parse(r.published_at) || 0; vs.push(v);
    });
    vs.sort(function (a, b) { return b.t - a.t; }); return vs.length ? { cuando: cuando, versiones: vs } : null;
  }
  function diaDe(ms) { return new Date(ms).toLocaleDateString("en-CA", { timeZone: "America/Bogota" }); }
  function pintarDescargas() {
    var u = usoDe(est()), g = descargas, vs = g ? g.versiones : [], por = function (k) { return suma(vs.map(function (v) { return v[k]; })); }, total = por("total");
    [["resDesc", "resDescBarras"], ["usDesc", "usDescBarras"]].forEach(function (x) {
      var c = vaciar($(x[0])), b = vaciar($(x[1])); $(x[0]).parentNode.classList.toggle("sin", !g);
      if (!g) { c.appendChild(descFallo ? vacio("No se pudo leer GitHub", "Prueba Actualizar en unos minutos.") : vacio(null, "Contando las descargas…")); return; }
      c.appendChild(el("p", "cifrota gigante", entero(total)));
      c.appendChild(el("p", "nota", "Web y GitHub juntas, desde el " + diaLargo(diaDe(vs[vs.length - 1].t)).replace(/^\S+ /, "") + (descFallo ? ". Último conteo: " + fechaCO(g.cuando / 1000) : "")));
      var p = el("div", "pares"), nueva = vs.filter(function (v) { return v.app; })[0]; if (nueva) p.appendChild(par("Bajaron la " + nueva.n, entero(nueva.total)));
      if (est().ok) p.appendChild(par("Equipos que ya la abrieron", entero(u.instalaciones.total))); c.appendChild(p);
      barrasH(b, DESC.map(function (d) { var v = por(d.k); return { n: d.n, v: v, c: d.c, tip: { t: "Descargas", filas: [{ c: d.c, v: entero(v), n: d.n }], pie: porcentaje(v, total) + " del total" } }; }));
    });
    var t = vaciar($("tablaDesc")), cab = el("tr"); $("usDescMas").hidden = !g; if (!g) return;
    ["Versión", "Salió"].concat(DESC.map(function (d) { return d.n; }), "Total").forEach(function (n, i) { cab.appendChild(el("th", i > 1 ? "num" : null, n)); }); t.appendChild(cab);
    vs.forEach(function (v) { var tr = el("tr"); tr.appendChild(el("td", null, v.n)); tr.appendChild(el("td", null, diaCorto(diaDe(v.t)))); DESC.forEach(function (d) { tr.appendChild(el("td", "num", v[d.k] == null ? "–" : entero(v[d.k]))); }); tr.appendChild(el("td", "num", entero(v.total))); t.appendChild(tr); });
  }
  /** Pide el conteo: primero al servidor del admin, que lo guarda 10 minutos; si no contesta o está viejo, directo a GitHub. Si nada contesta, se queda el último que se vio en este navegador. */
  function pedirDescargas() {
    if (descPidiendo || (descargas && Date.now() - descargas.cuando < 60000)) return; descPidiendo = true;
    var viejo = function () { return !descargas || Date.now() - descargas.cuando > 1800000; };
    var leer = function (url) { return fetch(url, { credentials: "omit", referrerPolicy: "no-referrer" }).then(function (r) { if (!r.ok) throw new Error(url + " " + r.status); return r.json(); }); };
    var usar = function (g) { if (g && (!descargas || g.cuando >= descargas.cuando)) { descargas = g; try { localStorage.setItem(CLAVE_DESC, JSON.stringify(g)); } catch (e) {} } };
    leer("/descargas").then(function (j) { usar(sumarDescargas(j.lista, num(j.contado))); }).catch(function () {})
      .then(function () { if (viejo()) return leer(GITHUB).then(function (j) { usar(sumarDescargas(j, Date.now())); }).catch(function () {}); })
      .then(function () { descFallo = viejo(); descPidiendo = false; if (datos) conMovimiento(pintarDescargas); });
  }
  try { var gd = JSON.parse(localStorage.getItem(CLAVE_DESC)); if (gd && Array.isArray(gd.versiones) && gd.versiones.length && num(gd.cuando)) descargas = gd; } catch (e) {}

  function pintarUsuarios(d, e) {
    var u = usoDe(e), k = vaciar($("usKpis")), ca = contraAyer(e, u);
    [["hoy", "Hoy", delta(u.hoy.total, ca.n, ca.txt)], ["d7", "Últimos 7 días", delta(u.d7.total, u.d7prev.total, "vs 7 antes")], ["d30", "Últimos 30 días", delta(u.d30.total, u.d30prev.total, "vs 30 antes")], ["instalaciones", "Instalaciones", null]].forEach(function (x) {
      var on = queUso === x[0], b = el("button", "llave" + (on ? " activo" : "")); b.type = "button"; b.setAttribute("aria-pressed", on ? "true" : "false");
      b.appendChild(el("span", null, x[1])); b.appendChild(el("b", null, entero(u[x[0]].total))); if (x[2]) b.appendChild(x[2]); else b.appendChild(el("small", null, "equipos que abrieron la app"));
      b.addEventListener("click", function () { queUso = x[0]; pintar(); }); k.appendChild(b);
      if (on) Z.aparatos($("usAparatos"), u[x[0]], PLAT, x[1]);
    });
    leyenda($("usLey"), PLAT);
    botonesRango($("usRango"), u.dias.length); $("usUsoNota").textContent = notaRango(u.dias) + ". Cada instalación cuenta una vez por día.";
    if (u.dias.length) lineas($("usUso"), { filas: diasDeRango(u.dias), series: PLAT, alto: 270, titulo: "Usuarios activos por día, " + notaRango(u.dias).toLowerCase(), x: porDiaX, tip: tipUso }); else vaciar($("usUso")).appendChild(vacio(null, "Todavía no hay datos de uso."));
    var tu = vaciar($("tablaUso")), cab = el("tr");
    ["Día", "Mac", "Windows", "Android", "Total", "Nuevas"].forEach(function (t, i) { cab.appendChild(el("th", i ? "num" : null, t)); }); tu.appendChild(cab);
    u.dias.slice().reverse().forEach(function (f) { var tr = el("tr"); tr.appendChild(el("td", null, diaCorto(f.dia))); [f.mac, f.win, f.android, totDia(f), f.nuevos].forEach(function (x) { tr.appendChild(el("td", "num", entero(x))); }); tu.appendChild(tr); });
    columnas($("usNuevos"), { filas: u.dias, series: [{ k: "nuevos", c: ACERO }], ultima: CLARO, alto: 190, titulo: "Instalaciones nuevas por día", x: porDiaX, tip: function (r) { return { t: diaLargo(r.dia), filas: [{ c: ACERO, v: entero(r.nuevos), n: "instalaciones nuevas" }] }; } });
    var ed = e.eventosDias || [], eo = e.eventos || {}, ev = function (t) { return eo[t] || { d30: { mac: 0, win: 0, android: 0, total: 0 }, siempre: 0 }; };
    var cif = vaciar($("usPruebasCif")); cifra(cif, "30 días", entero(ev("prueba").d30.total)); cifra(cif, "desde el inicio", entero(ev("prueba").siempre));
    columnas($("usPruebas"), { filas: ed, series: [{ k: "prueba", c: ACERO }], ultima: CLARO, alto: 190, titulo: "Pruebas gratis por día", x: porDiaX, tip: function (r) { return { t: diaLargo(r.dia), filas: [{ c: ACERO, v: entero(r.prueba), n: "pruebas empezadas" }] }; } });
    var SPRO = [{ k: "pro", n: "Pro comprado", c: VERDE }, { k: "regalo", n: "Regalo", c: ACERO_OSC }];
    leyenda($("usProLey"), SPRO);
    columnas($("usPro"), { filas: ed, series: SPRO, alto: 190, llenar: true, titulo: "Equipos nuevos con Pro por día", x: porDiaX, tip: function (r) { return { t: diaLargo(r.dia), filas: SPRO.slice().reverse().map(function (s) { return { c: s.c, v: entero(r[s.k]), n: s.n }; }) }; } });
    var ue = vaciar($("usEventos"));
    [["prueba", "Pruebas gratis"], ["pro", "Equipos nuevos con Pro"], ["regalo", "Equipos con regalo"]].forEach(function (x) { var w = el("div"); ue.appendChild(w); segmentada(w, PLAT.map(function (p) { return { n: p.n, v: ev(x[0]).d30[p.k], c: p.c }; }), { titulo: x[1], totalTxt: entero(ev(x[0]).d30.total) + " en 30 días · " + entero(ev(x[0]).siempre) + " desde el inicio" }); });
    pintarVersiones(u);
  }
  /** Versiones: una columna por plataforma, solo con versiones que sí salieron; la última publicada va marcada aunque nadie la tenga todavía. */
  function pintarVersiones(u) {
    var vv = vaciar($("usVersiones")), nota = $("usVersionesNota"), raras = 0; nota.hidden = true;
    if (!oficial && !ofFallo) { vv.appendChild(vacio(null, "Buscando las versiones publicadas…")); return; }
    PLAT.forEach(function (p) {
      var x = versionesDe(u, p.k), total = x.total; raras += x.raras;
      var c = el("div"), cab = el("div", "seg-t"), t = el("span"), sw = el("i", "sw"); sw.style.background = p.c; t.appendChild(sw); t.appendChild(document.createTextNode(" " + p.n)); cab.appendChild(t);
      cab.appendChild(el("b", null, !total ? "sin datos" : x.nueva ? porcentaje(x.conNueva, total) + " en la más nueva" : "")); c.appendChild(cab);
      var caja = el("div"); c.appendChild(caja); vv.appendChild(c);
      var resto = suma(x.lista.slice(12).map(function (y) { return y.n; }));
      var filas = !total ? [] : x.lista.slice(0, 12).map(function (y) { return { n: y.v, v: y.n, c: p.c, chip: y.v === x.nueva ? "nueva" : null, txt: entero(y.n), tip: { t: p.n + " " + y.v, filas: [{ c: p.c, v: entero(y.n), n: "equipos (" + porcentaje(y.n, total) + ")" }] } }; });
      if (resto) filas.push({ n: "Otras", v: resto, c: GRIS, txt: entero(resto) });
      barrasH(caja, filas, { vacio: "Nadie usó " + p.n + " esta semana." });
    });
    if (!oficial) nota.textContent = "No se pudo leer cuál es la última versión publicada: salen todas las que reportaron las apps, sin revisar.";
    else if (raras) nota.textContent = raras === 1 ? "No se cuenta 1 equipo: dice tener una versión que nunca salió." : "No se cuentan " + entero(raras) + " equipos: dicen tener una versión que nunca salió.";
    nota.hidden = !!oficial && !raras;
  }

  function pintarPagos(d, e) {
    var v = ventasDe(e), usd = usdDe(v.monedas), k = vaciar($("paKpis")), mes = (e.hoy || "").slice(0, 7), meta = metaDe(v);
    var cl = (d.clics || []).map(function (c) { return num(c.n); }), cl30 = suma(cl);
    $("paNeto").textContent = plata(usd.neto);
    k.appendChild(par("Ventas", entero(usd.ventas))); k.appendChild(par("Vendido", plata(usd.bruto))); k.appendChild(par("Reembolsos", entero(usd.reembolsos)));
    segmentada($("paDesglose"), [{ n: "Te queda", v: Math.max(0, num(usd.neto)), c: VERDE }, { n: "Comisiones", v: num(usd.comision), c: ACERO }, { n: "Reembolsos", v: num(usd.devuelto), c: COBRE }], { fmt: plata, titulo: "De todo lo vendido", totalTxt: plata(usd.bruto) });
    var pm = vaciar($("paMes")), qm = num(v.mes.bruto) / 100 / meta, av = el("div", "avance"), ll = el("i"); $("paMesTit").textContent = "Ventas de " + (mes ? mesSolo(mes) : "este mes");
    pm.appendChild(el("p", "cifrota", plata(v.mes.bruto))); ll.style.width = Math.min(100, qm * 100) + "%"; av.appendChild(ll); pm.appendChild(av);
    var uh = v.dias.length && v.dias[v.dias.length - 1].dia === e.hoy ? v.dias[v.dias.length - 1] : {}, dl = el("div", "datos");
    [["Hoy", plata(uh.bruto)], ["Te queda este mes", plata(v.mes.neto)], ["Mes pasado", plata(v.mesPrev.bruto)], ["Meta", plata(meta * 100)]].forEach(function (x) { var r = el("div"); r.appendChild(el("span", null, x[0])); r.appendChild(el("b", null, x[1])); dl.appendChild(r); }); pm.appendChild(dl);
    Z.calendario($("paCalendario"), v.dias, { hoy: e.hoy });
    var cf = vaciar($("paCifras")); cifra(cf, "este mes", plata(v.mes.bruto)); cifra(cf, "30 días", plata(usd.bruto30)); cifra(cf, "desde el inicio", plata(usd.bruto));
    if (v.dias.length) columnas($("paDias"), { filas: v.dias, series: [{ k: "bruto", c: VERDE_OSC }], ultima: VERDE, alto: 220, llenar: true, titulo: "Ventas por día en USD", fmtEje: plataEje, x: porDiaX, tip: function (r) {
      var f = [{ c: ACERO, v: plata(r.bruto), n: entero(r.ventas) + (num(r.ventas) === 1 ? " venta" : " ventas") }];
      if (num(r.reembolsos)) f.push({ c: COBRE, v: "−" + plata(r.devuelto), n: entero(r.reembolsos) + " reembolso" + (num(r.reembolsos) === 1 ? "" : "s") });
      return { t: diaLargo(r.dia), filas: f, pie: "Comisiones del día: " + plata(r.comision) };
    } }); else vaciar($("paDias")).appendChild(vacio(null, "Todavía no hay ventas anotadas."));
    var c7 = suma(ultimos(cl, 7)), v7 = suma(ultimos(v.dias.map(function (x) { return x.ventas; }), 7));
    if (!e.ok) vaciar($("paEmbudo")).appendChild(vacio(null, "Sin datos de ventas por ahora.")); else Z.conversion($("paEmbudo"), cl30, usd.ventas30, "En los últimos 7 días tocaron " + entero(c7) + " y compraron " + entero(v7) + ". Una persona cuenta una vez cada 30 minutos; los robots no cuentan.");
    if (cl.length) columnas($("paToques"), { filas: d.clics, series: [{ k: "n", c: ACERO }], ultima: CLARO, alto: 130, llenar: true, titulo: "Personas que tocaron Comprar, por día", x: porDiaX, tip: function (r) { return { t: diaLargo(r.dia), filas: [{ c: ACERO, v: entero(r.n), n: "tocaron «Comprar»" }] }; } }); else vaciar($("paToques"));
    if (v.meses.length) columnas($("paMeses"), { filas: v.meses, series: [{ k: "neto", c: VERDE_OSC }], ultima: VERDE, alto: 220, llenar: true, titulo: "Neto por mes", fmtEje: plataEje, x: function (r) { return mesCorto(r.mes); }, marcas: function (n, w) { var r = []; for (var i = n - 1; i >= 0; i -= (w < 420 ? 3 : 2)) r.push(i); return r; }, tip: function (r) { return { t: mayus(mesLargo(r.mes)), filas: [{ c: ACERO, v: plata(r.neto), n: "neto" }, { v: plata(r.bruto), n: "bruto · " + entero(r.ventas) + " ventas" }, { v: "−" + plata(num(r.comision) + num(r.devuelto)), n: "comisiones y reembolsos" }] }; } });
    var mo = vaciar($("paMonedas")), otras = v.monedas.filter(function (m) { return m.moneda !== "USD"; });
    mo.hidden = !otras.length;
    otras.forEach(function (m) { var s = el("span"); s.appendChild(document.createTextNode(m.moneda + ": ")); s.appendChild(el("b", null, entero(m.ventas) + " ventas")); s.appendChild(document.createTextNode(" · neto " + dinero(m.neto, m.moneda))); mo.appendChild(s); });
    // movimientos: los 6 más nuevos a la vista, los demás en la tabla plegada
    var mv = vaciar($("paMovs"));
    if (!v.recientes.length) mv.appendChild(vacio(null, "Todavía no hay ventas anotadas (se anotan desde que se activó el panel)."));
    v.recientes.slice(0, 6).forEach(function (r) {
      var re = r.tipo === "refunded", parcial = re && r.devuelto != null && r.devuelto < r.monto, fi = el("div", "mov");
      var ic = el("span", "fd-ic " + (re ? "reemb" : "venta")); ic.appendChild(ico(re ? "reembolso" : "plata")); fi.appendChild(ic);
      var cu = el("div", "fd-cu"); cu.appendChild(el("div", "mov-t", re ? (parcial ? "Reembolso parcial" : "Reembolso") : "Venta · " + (r.producto || "Mirage Pro")));
      cu.appendChild(el("div", "mov-s", [r.email || "—", ({ card: "Tarjeta", paypal: "PayPal" })[r.pago] || r.pago, r.cupon ? "cupón " + r.cupon : ""].filter(Boolean).join(" · "))); fi.appendChild(cu);
      var m = el("div", "mov-m", (re ? "−" : "") + dinero(re && r.devuelto != null ? r.devuelto : r.monto, r.moneda)); m.appendChild(el("small", null, hace(r.fecha))); fi.appendChild(m);
      // Ko-fi no avisa los reembolsos: después de devolver la plata en Ko-fi, se quita el código desde aquí
      if (!re && r.pago === "Ko-fi" && r.id) { var bq = el("button", "btn chico", "Quitar código"); bq.type = "button"; bq.title = "Reembolso hecho en Ko-fi: quita su código de Mirage Pro"; bq.addEventListener("click", function () { quitarKofi(r, bq); }); fi.appendChild(bq); }
      mv.appendChild(fi);
    });
    var tt = vaciar($("tablaVentas"));
    if (!v.recientes.length) tt.appendChild(el("caption", "vacio", "Todavía no hay ventas anotadas."));
    else {
      var hv = el("tr"); ["Fecha (Colombia)", "Tipo", "Monto", "Comisiones", "Pago con", "Comprador", "Cupón"].forEach(function (t, i) { hv.appendChild(el("th", i === 2 || i === 3 ? "num" : null, t)); }); tt.appendChild(hv);
      v.recientes.forEach(function (r) {
        var tr = el("tr"), re = r.tipo === "refunded", parcial = re && r.devuelto != null && r.devuelto < r.monto, tdT = el("td");
        tdT.appendChild(el("span", "pill " + (re ? "reembolso" : "venta"), re ? (parcial ? "Reembolso parcial" : "Reembolso") : "Venta"));
        tr.appendChild(el("td", null, fechaCO(r.fecha))); tr.appendChild(tdT);
        tr.appendChild(el("td", "num", (re ? "−" : "") + dinero(re && r.devuelto != null ? r.devuelto : r.monto, r.moneda)));
        tr.appendChild(el("td", "num", r.comision ? "−" + dinero(r.comision, r.moneda) : "—"));
        tr.appendChild(el("td", null, ({ card: "Tarjeta", paypal: "PayPal" })[r.pago] || r.pago || "—"));
        tr.appendChild(el("td", null, r.email || "—")); tr.appendChild(el("td", null, r.cupon || "—"));
        tt.appendChild(tr);
      });
    }
    // pagos de los portales de juegos
    var jg = juegosDe(e), jc = vaciar($("paJuegosCif")); cifra(jc, "total", plata(jg.total)); cifra(jc, "30 días", plata(jg.d30));
    var borrar = function (r) { if (confirm("¿Borrar este pago de " + (PORTALES[r.portal] || r.portal) + " por " + dinero(r.centavos) + "?")) enviarIngreso("/panel/ingreso/borrar", { id: r.id }); };
    var li = vaciar($("listaIngresos"));
    if (!jg.ingresos.length) li.appendChild(vacio(null, "Todavía no has anotado pagos de los juegos."));
    jg.ingresos.forEach(function (r) {
      var fi = el("div", "mov"), ic = el("span", "fd-ic juego"); ic.appendChild(ico("juego")); fi.appendChild(ic);
      var cu = el("div", "fd-cu"); cu.appendChild(el("div", "mov-t", (PORTALES[r.portal] || r.portal) + " · " + dinero(r.centavos))); cu.appendChild(el("div", "mov-s", diaLargo(r.dia) + (r.nota ? " · " + r.nota : ""))); fi.appendChild(cu);
      var bb = el("button", "mini", "Borrar"); bb.type = "button"; bb.addEventListener("click", function () { borrar(r); }); fi.appendChild(bb); li.appendChild(fi);
    });
    var ti = vaciar($("tablaIngresos"));
    if (!jg.ingresos.length) ti.appendChild(el("caption", "vacio", "Todavía no has anotado pagos de los juegos."));
    else {
      var hi = el("tr"); ["Fecha", "Portal", "Monto", "Nota", ""].forEach(function (t, i) { hi.appendChild(el("th", i === 2 ? "num" : null, t)); }); ti.appendChild(hi);
      jg.ingresos.forEach(function (r) {
        var fila = el("tr"); fila.appendChild(el("td", null, diaLargo(r.dia))); fila.appendChild(el("td", null, PORTALES[r.portal] || r.portal));
        fila.appendChild(el("td", "num", dinero(r.centavos))); fila.appendChild(el("td", null, r.nota || "—"));
        var tdB = el("td"), bb = el("button", "mini", "Borrar"); bb.type = "button";
        bb.addEventListener("click", function () { borrar(r); });
        tdB.appendChild(bb); fila.appendChild(tdB); ti.appendChild(fila);
      });
    }
  }

  // ---------- horarios ----------
  var FUENTES = [
    { k: "uso", n: "Uso de la app", ico: "usuarios", unidad: "abrieron la app", desc: "Hora del primer uso del día de cada instalación · últimos 28 días", de: function (h) { return h.tipos.uso; }, vivo: true },
    { k: "clic", n: "Clics en «Comprar»", ico: "clic", unidad: "tocaron «Comprar»", desc: "Personas que tocaron «Comprar» (sin robots) · últimos 28 días", de: function (h) { return h.tipos.clic; }, vivo: true },
    { k: "ventas", n: "Ventas", ico: "plata", unidad: "ventas", desc: "Todas las ventas de la tienda desde que se activó el panel", de: function (h) { return h.ventas; } },
    { k: "prueba", n: "Pruebas", ico: "prueba", unidad: "pruebas empezadas", desc: "Pruebas gratis empezadas · últimos 28 días", de: function (h) { return h.tipos.prueba; }, vivo: true },
    { k: "reportes", n: "Reportes", ico: "reporte", unidad: "reportes", desc: "Reportes de los jugadores de los últimos ~400 días", de: function (h) { return h.reportes; } },
    { k: "robot", n: "Robots", ico: "robot", unidad: "robots filtrados", desc: "Robots filtrados en «Comprar» · últimos 28 días", de: function (h) { return h.tipos.robot; }, vivo: true }
  ];
  function horasJuntas(semana) { var r = []; for (var h = 0; h < 24; h++) { var t = 0; for (var w = 0; w < 7; w++) t += num(semana[w] && semana[w][h]); r.push(t); } return r; }
  function semanaVacia() { var m = []; for (var w = 0; w < 7; w++) { var r = []; for (var h = 0; h < 24; h++) r.push(0); m.push(r); } return m; }
  function pintarHorarios(d, e) {
    var sel = vaciar($("hoSel")), F = FUENTES[0];
    FUENTES.forEach(function (f) {
      if (f.k === queHora) F = f;
      var b = el("button", "chip" + (f.k === queHora ? " activo" : "")); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", f.k === queHora ? "true" : "false");
      b.appendChild(ico(f.ico)); b.appendChild(document.createTextNode(f.n));
      b.addEventListener("click", function () { queHora = f.k; conMovimiento(function () { pintarHorarios(datos, est()); redibujar(); }); });
      sel.appendChild(b);
    });
    var h = e.horas || null, x = h ? F.de(h) : null, semana = x && x.semana ? x.semana : semanaVacia(), total = x ? num(x.total) : 0;
    var porH = horasJuntas(semana), porW = semana.map(function (r) { return suma(r); });
    var pico = porH.indexOf(Math.max.apply(null, porH)), diaF = [1, 2, 3, 4, 5, 6, 0].reduce(function (a, w) { return porW[w] > porW[a] ? w : a; }, 1);
    $("hoTit").textContent = "La semana, hora por hora";
    $("hoDesc").textContent = F.desc;
    var k = vaciar($("hoKpis"));
    k.appendChild(par("Hora pico", total ? hora12(pico) : "—", total ? el("em", null, porcentaje(porH[pico], total) + " del día") : null));
    k.appendChild(par("Día más fuerte", total ? mayus(DIAS[diaF]) : "—", total ? el("em", null, porcentaje(porW[diaF], total) + " de la semana") : null));
    k.appendChild(par("En total", entero(total), el("em", null, F.unidad + (F.vivo && h && h.desde ? ", desde el " + diaCorto(h.desde) : ""))));
    $("hoAhora").textContent = "La barra verde es la hora con más movimiento.";
    var es = vaciar($("hoEscala")); es.appendChild(el("span", null, "Menos")); [0.14, 0.35, 0.57, 0.78, 1].forEach(function (a) { var i = el("i"); i.style.background = "rgba(53,208,127," + a + ")"; es.appendChild(i); }); es.appendChild(el("span", null, "Más"));
    var hoyW = e.hoy ? new Date(e.hoy + "T12:00:00Z").getUTCDay() : -1;
    var sobre = null;
    if (!total) sobre = F.vivo && (!h || !h.desde || h.desde === e.hoy) ? ["Se empieza a llenar desde hoy", "El servidor cuenta desde ahora a qué hora pasa cada cosa (solo totales, nada de quién). Vuelve mañana para ver los primeros colores."] : ["Todavía no hay datos", F.k === "ventas" ? "Cuando entre la primera venta, aquí verás a qué hora compra la gente." : "Aún no hay nada que mostrar aquí."];
    calor($("hoCalor"), semana, { unidad: F.unidad, ahora: F.vivo && h ? { w: hoyW, h: num(h.hora) } : null, sobre: sobre, pie: F.vivo ? "Suma de los últimos 28 días" : "Suma de todo lo guardado" });
    if (total) barrasHora($("hoBarras"), porH, F.n + " por hora", F.unidad); else { registrar($("hoBarras"), function () { vaciar($("hoBarras")).appendChild(vacio(null, "Todavía no hay datos.")); }); }
  }

  // ---------- moderación ----------
  function pintarModeracion(d, e) {
    var r = reportesDe(e), k = vaciar($("moKpis")), rob = (d.robots || []).map(function (x) { return num(x.n); }), cu = d.cupos || {};
    var rd = r.dias.map(function (x) { return num(x.n); });
    var partes = el("div"); segmentada(partes, [{ n: "Nuevos", v: r.estados.nuevos, c: "#F0B03A" }, { n: "Resueltos", v: r.estados.resueltos, c: VERDE }, { n: "Ocultos", v: r.estados.ocultos, c: ACERO }], { fina: true });
    kpi(k, { et: "Reportes sin revisar", icono: "reporte", tono: r.estados.nuevos ? "rojo" : "verde", clase: r.estados.nuevos ? "urge" : "", valor: entero(r.estados.nuevos), extra: partes });
    kpi(k, { et: "Reportes · 30 días", icono: "semana", valor: entero(r.d30), delta: delta(suma(ultimos(rd, 7)), suma(ultimos(rd, 7, 7)), "vs semana antes", true), sub: [dato("hoy", entero(r.hoy))], chispa: rd });
    kpi(k, { et: "Robots filtrados · hoy", icono: "robot", valor: entero(rob.length ? rob[rob.length - 1] : 0), delta: rob.length > 1 ? delta(rob[rob.length - 1], rob[rob.length - 2], "vs ayer", true) : null, sub: [dato("en 30 días", entero(suma(rob)))], chispa: rob });
    var meds = vaciar($("moTopes"));
    medidor(meds, "Respuestas de la IA hoy", cu.ia ? cu.ia.n : null, cu.ia ? cu.ia.tope : 0, cu.ia ? "Cupo gratis de Workers AI; se reinicia cada día (UTC)." : "Sin dato (falta el candado o no respondió).");
    medidor(meds, "Pedidos a Coverr en esta hora", cu.coverr ? cu.coverr.n : null, cu.coverr ? cu.coverr.tope : 0, cu.coverr ? "El plan Demo da 50 por hora; el servidor corta antes." : "Sin dato (falta el candado o no respondió).");
    medidor(meds, "Reportes guardados hoy", r.hoy, r.topeDia || 300, "Los que pasen del tope se ignoran en silencio.");
    pintarBandeja();
    columnas($("moDias"), { filas: r.dias, series: [{ k: "n", c: ACERO }], ultima: CLARO, alto: 190, titulo: "Reportes por día", x: porDiaX, tip: function (x) { return { t: diaLargo(x.dia), filas: [{ c: ACERO, v: entero(x.n), n: "reportes" }] }; } });
    columnas($("moRobots"), { filas: d.robots || [], series: [{ k: "n", c: ACERO }], ultima: CLARO, alto: 190, titulo: "Robots filtrados por día", x: porDiaX, tip: function (x) { return { t: diaLargo(x.dia) + " (UTC)", filas: [{ c: ACERO, v: entero(x.n), n: "robots filtrados" }] }; } });
    barrasH($("moQuien"), (d.robotsQuien || []).map(function (q) { return { n: q.k, v: q.n, c: ACERO }; }), { punto: false, vacio: "No llegaron robots en los últimos 7 días." });
  }
  function nombreEstado(x) { return x === "resuelto" ? "resueltos" : x === "oculto" ? "ocultos" : "nuevos"; }
  function pintarBandeja() {
    var r = reportesDe(est()), tabs = vaciar($("moTabs")), caja = vaciar($("moReps"));
    [["nuevos", "Nuevos"], ["resueltos", "Resueltos"], ["ocultos", "Ocultos"]].forEach(function (t) {
      var b = el("button", "tab" + (filtroRep === t[0] ? " activo" : "")); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", filtroRep === t[0] ? "true" : "false");
      b.appendChild(document.createTextNode(t[1])); b.appendChild(el("em", null, entero(r.estados[t[0]])));
      b.addEventListener("click", function () { filtroRep = t[0]; conMovimiento(pintarBandeja); });
      tabs.appendChild(b);
    });
    var lista = filtroRep === "ocultos" ? r.ocultosLista : r.recientes.filter(function (x) { return filtroRep === "nuevos" ? !x.estado : x.estado === "resuelto"; });
    var bt = $("btnTodos"), ids = lista.slice(0, 100).map(function (x) { return x.id; });
    bt.hidden = !(filtroRep === "nuevos" && lista.length > 1); bt.disabled = ocupado;
    vaciar(bt).appendChild(ico("check")); bt.appendChild(document.createTextNode("Marcar los " + entero(ids.length) + " como resueltos"));
    idsTodos = ids;
    if (!lista.length) caja.appendChild(vacio(filtroRep === "nuevos" ? "Nada pendiente" : "Nada aquí", filtroRep === "nuevos" ? "No hay reportes nuevos de los jugadores." : filtroRep === "resueltos" ? "Todavía no marcaste reportes como resueltos." : "No hay reportes ocultos."));
    lista.slice(0, 60).forEach(function (x) {
      var it = el("article", "rep" + (x.estado ? " " + x.estado : "")); it.setAttribute("data-r", x.id); var cab = el("div", "rep-cab");
      var chip = el("span", "rep-juego"); chip.appendChild(ico("juego")); chip.appendChild(document.createTextNode(nombreJuego(x.j))); cab.appendChild(chip);
      var es = el("span", "rep-est " + (x.estado || "nuevo")); es.appendChild(ico(x.estado === "resuelto" ? "check" : x.estado === "oculto" ? "ocultar" : "reporte")); es.appendChild(document.createTextNode(x.estado === "resuelto" ? "Resuelto" : x.estado === "oculto" ? "Oculto" : "Nuevo")); cab.appendChild(es);
      cab.appendChild(el("span", "rep-meta", [x.v ? "v" + x.v : "", x.d, x.l ? "idioma " + x.l : ""].filter(Boolean).join(" · ")));
      var cuando = el("time", "rep-cuando", hace(x.fecha)); cuando.title = fechaCO(x.fecha); cab.appendChild(cuando);
      it.appendChild(cab);
      var msg = el("p", "rep-msg", x.t); it.appendChild(msg);   // lo escribió un desconocido: solo como texto
      if (String(x.t || "").length > 260 || String(x.t || "").split(String.fromCharCode(10)).length > 4) {
        msg.classList.add("corto"); var lr = el("button", "leer", "Leer todo"); lr.type = "button";
        lr.addEventListener("click", function () { var c = msg.classList.toggle("corto"); lr.textContent = c ? "Leer todo" : "Leer menos"; }); it.appendChild(lr);
      }
      if (x.n) { var dn = el("p", "rep-donde"); dn.appendChild(document.createTextNode("Dónde iba: ")); dn.appendChild(el("b", null, x.n)); it.appendChild(dn); }
      var acc = el("div", "rep-acc");
      var boton = function (txt, icono, estado, cls) { var b = el("button", "btn chico" + (cls ? " " + cls : "")); b.type = "button"; b.appendChild(ico(icono)); b.appendChild(document.createTextNode(txt)); b.addEventListener("click", function () { moderar([x.id], estado, x.estado || "nuevo"); }); acc.appendChild(b); };
      if (!x.estado) { boton("Resuelto", "check", "resuelto", "ok"); boton("Ocultar", "ocultar", "oculto"); }
      else if (x.estado === "resuelto") { boton("Volver a nuevos", "deshacer", "nuevo"); boton("Ocultar", "ocultar", "oculto"); }
      else boton("Mostrar otra vez", "ver", "nuevo");
      it.appendChild(acc); caja.appendChild(it);
    });
    if (lista.length > 60) caja.appendChild(el("p", "aviso", "Se ven los 60 más nuevos de " + entero(lista.length) + "."));
    var tr2 = vaciar($("tablaReportes")), todos = r.recientes;
    if (!todos.length) tr2.appendChild(el("caption", "vacio", "Todavía nadie ha mandado un reporte."));
    else {
      var hr = el("tr"); ["Fecha (Colombia)", "Estado", "Juego", "Versión", "Dónde", "Equipo", "Idioma", "Mensaje"].forEach(function (t) { hr.appendChild(el("th", null, t)); }); tr2.appendChild(hr);
      todos.forEach(function (x) { var fila = el("tr"); [fechaCO(x.fecha), x.estado === "resuelto" ? "Resuelto" : "Nuevo", nombreJuego(x.j), x.v || "—", x.n || "—", x.d || "—", x.l || "—"].forEach(function (v) { fila.appendChild(el("td", null, v)); }); fila.appendChild(el("td", "msg", x.t)); tr2.appendChild(fila); });
    }
  }
  var toastT = null;
  function aviso(txt, deshacer) {
    var t = vaciar($("toast")); t.appendChild(ico("check")); t.appendChild(el("span", null, txt));
    if (deshacer) { var b = el("button", "btn chico", "Deshacer"); b.type = "button"; b.addEventListener("click", function () { t.classList.remove("ver"); deshacer(); }); t.appendChild(b); }
    t.classList.add("ver"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("ver"); }, 5000);
  }
  /** POST /panel/kofi/quitar: reembolso hecho en Ko-fi (Ko-fi no lo avisa). Sus equipos pierden el Pro al renovar. */
  function quitarKofi(r, b) {
    var c = codigo(); if (!c) { salir(); return; }
    if (!window.confirm("¿Quitar el código de Mirage Pro de " + (r.email || "esta compra") + "?\n\nHazlo solo si ya le devolviste la plata en Ko-fi. Sus equipos pierden el Pro al renovar (máximo 1 día).")) return;
    b.disabled = true;
    fetch("/panel/kofi/quitar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: c, tx: r.id, email: r.email, monto: r.monto, moneda: r.moneda }), cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" })
      .then(function (x) { return x.json().catch(function () { return { ok: false }; }).then(function (j) { j._s = x.status; return j; }); })
      .then(function (j) {
        if (j.ok) { b.textContent = "Quitado"; aviso(j.quitadas ? "Código quitado: sus equipos pierden el Pro al renovar" : "Esa compra ya estaba quitada"); return; }
        if (j._s === 401) { salir("Tu sesión cambió. Vuelve a entrar."); return; }
        b.disabled = false; aviso(j._s === 429 ? "Vas muy rápido: espera un minuto y vuelve a intentar." : "No se pudo quitar. Prueba otra vez.");
      })
      .catch(function () { b.disabled = false; aviso("No se pudo quitar. Revisa tu internet."); });
  }
  /** POST /panel/reporte: cambia el estado en el servidor y, si sale bien, también aquí (sin volver a pedir todo). */
  function moderar(ids, estado, antes) {
    var c = codigo(); if (!c) { salir(); return; }
    if (ocupado || !ids.length) return;
    ocupado = true; $("errMod").textContent = "";
    var botones = document.querySelectorAll("#moReps button, #btnTodos"); for (var i = 0; i < botones.length; i++) botones[i].disabled = true;
    fetch("/panel/reporte", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: c, ids: ids, estado: estado }), cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (j) { j._s = r.status; return j; }); })
      .then(function (j) {
        ocupado = false;
        if (j.ok) {
          aplicarEstado(ids, estado);
          var n = ids.length, txt = estado === "resuelto" ? (n === 1 ? "Reporte marcado como resuelto" : entero(n) + " reportes marcados como resueltos") : estado === "oculto" ? "Reporte oculto" : "Reporte de vuelta en «Nuevos»";
          aviso(txt, antes && n === 1 ? function () { moderar(ids, antes); } : null);
          return;
        }
        if (j._s === 401) { salir("Tu sesión cambió. Vuelve a entrar."); return; }
        $("errMod").textContent = j._s === 429 ? "Vas muy rápido: espera un minuto y vuelve a intentar." : "No se pudo guardar. Prueba otra vez.";
        pintarBandeja();
      })
      .catch(function () { ocupado = false; $("errMod").textContent = "Sin conexión. Prueba otra vez."; pintarBandeja(); });
  }
  function aplicarEstado(ids, estado) {
    var r = reportesDe(est()), set = {}, nuevo = estado === "nuevo" ? "" : estado;
    ids.forEach(function (i) { set[i] = 1; });
    var todos = r.recientes.concat(r.ocultosLista);
    todos.forEach(function (x) { if (set[x.id] && (x.estado || "") !== nuevo) { r.estados[nombreEstado(x.estado)]--; r.estados[nombreEstado(nuevo)]++; x.estado = nuevo; } });
    var orden = function (a, b) { return b.id - a.id; };
    r.recientes = todos.filter(function (x) { return x.estado !== "oculto"; }).sort(orden);
    r.ocultosLista = todos.filter(function (x) { return x.estado === "oculto"; }).sort(orden);
    pintar();
  }

  function pintarJuegos(d, e) {
    var jg = juegosDe(e), rp = reportesDe(e), sk = 0;
    rp.porJuego.forEach(function (x) { if (x.j === "shadow-katana") sk = num(x.n); });
    pintarKatana($("juKatana"), jg, [par("Últimos 30 días", plata(jg.d30)), par("Pagos anotados", entero(jg.cuantos != null ? jg.cuantos : jg.ingresos.length)), par("Reportes en 30 días", entero(sk)), par("Sin revisar", entero(rp.estados.nuevos))]);
    var mes = (e.hoy || new Date().toISOString()).slice(0, 7), y = num(mes.slice(0, 4)), m = num(mes.slice(5, 7)), meses = [], por = {};
    jg.meses.forEach(function (x) { por[x.mes] = x; });
    for (var i = 11; i >= 0; i--) { var dt = new Date(Date.UTC(y, m - 1 - i, 15)), key = dt.toISOString().slice(0, 7); meses.push({ mes: key, c: por[key] ? por[key].centavos : 0, n: por[key] ? por[key].n : 0 }); }
    columnas($("juMeses"), { filas: meses, series: [{ k: "c", c: VERDE_OSC }], ultima: VERDE, alto: 210, llenar: true, titulo: "Ganancias de los juegos por mes", fmtEje: plataEje, x: function (r) { return mesCorto(r.mes); }, marcas: function (n, w) { var r = []; for (var i = n - 1; i >= 0; i -= (w < 420 ? 3 : 2)) r.push(i); return r; }, tip: function (r) { return { t: mayus(mesLargo(r.mes)), filas: [{ c: ACERO, v: plata(r.c), n: entero(r.n) + (r.n === 1 ? " pago" : " pagos") }] }; } });
    barrasH($("juPortales"), Object.keys(PORTALES).filter(function (p) { return num(jg.porPortal[p]); }).sort(function (a, b) { return num(jg.porPortal[b]) - num(jg.porPortal[a]); }).map(function (p) { return { n: PORTALES[p], v: jg.porPortal[p], c: VERDE, txt: plata(jg.porPortal[p]) }; }), { punto: false, vacio: "Todavía no has anotado pagos de los portales." });
    var ju = vaciar($("juUltimos"));
    if (jg.ingresos.length) {
      var tu = el("div", "seg-t"); tu.appendChild(el("span", null, "Últimos pagos anotados")); ju.appendChild(tu);
      var lu = el("div", "movs"); ju.appendChild(lu);
      jg.ingresos.slice(0, 3).forEach(function (r) {
        var fi = el("div", "mov"), ic = el("span", "fd-ic juego"); ic.appendChild(ico("plata")); fi.appendChild(ic);
        var cu = el("div", "fd-cu"); cu.appendChild(el("div", "mov-t", PORTALES[r.portal] || r.portal)); cu.appendChild(el("div", "mov-s", diaLargo(r.dia) + (r.nota ? " · " + r.nota : ""))); fi.appendChild(cu);
        fi.appendChild(el("div", "mov-m", dinero(r.centavos))); lu.appendChild(fi);
      });
    }
    var jr = vaciar($("juReps")), nuevos = rp.recientes.filter(function (x) { return !x.estado; }).slice(0, 3);
    if (!nuevos.length) jr.appendChild(vacio("Nada pendiente", "No hay reportes nuevos de los jugadores."));
    nuevos.forEach(function (x) {
      var a = el("a", "fd"); a.href = "#moderacion"; var ic = el("span", "fd-ic rep"); ic.appendChild(ico("reporte")); a.appendChild(ic);
      var cu = el("div", "fd-cu"); cu.appendChild(el("div", "fd-t", recorte(x.t, 90))); cu.appendChild(el("div", "fd-s", nombreJuego(x.j) + (x.v ? " · v" + x.v : "") + (x.n ? " · " + x.n : ""))); a.appendChild(cu);
      a.appendChild(el("span", "fd-cuando", hace(x.fecha))); jr.appendChild(a);
    });
  }

  function seccionDe(v) { return document.querySelector('.vista[data-v="' + v + '"]'); }
  /** Hace un cambio dentro de la sección que se ve y anima solo lo que cambió. */
  function conMovimiento(f) { var s = mostrada && seccionDe(mostrada), a = M && s ? M.foto(s) : null; f(); if (a) M.cambios(s, a); }
  function pintar() {
    if (mostrada === vista) conMovimiento(pintarTodo); else pintarTodo();
  }
  function pintarTodo() {
    dibujos = []; ocultarTip();
    var d = datos, e = est();
    $("hora").textContent = "Actualizado " + new Date(d.ahora * 1000).toLocaleTimeString("es-CO", { timeZone: "America/Bogota", hour: "numeric", minute: "2-digit" });
    var al = $("alerta"); al.hidden = !!e.ok;
    al.textContent = e.ok ? "" : e.error === "sin-binding" ? "Las estadísticas aún no están conectadas en el servidor (falta ESTADISTICAS): solo se ven los clics y los robots." : "No se pudieron leer las estadísticas. Prueba Actualizar en un minuto.";
    [pintarResumen, pintarDescargas, pintarUsuarios, pintarPagos, pintarHorarios, pintarModeracion, pintarJuegos].forEach(function (f) { try { f(d, e); } catch (x) { console.error(x); } });
    var nuevos = reportesDe(e).estados.nuevos, b = $("badgeMod"); b.hidden = !nuevos; b.textContent = nuevos > 99 ? "99+" : String(nuevos);
    $("pie").textContent = "Días de uso en hora de Colombia" + (e.inicio ? " · datos desde el " + diaLargo(e.inicio).toLowerCase() : "") + ". El uso es anónimo: solo se guardan cuentas, sin IPs ni ids en claro.";
    irA(vista, true);
  }

  // ---------- secciones del menú (con #resumen, #usuarios...) ----------
  function irA(v, quieto) {
    if (!TITULOS[v]) v = "resumen";
    vista = v;
    var secs = document.querySelectorAll(".vista"); for (var i = 0; i < secs.length; i++) secs[i].hidden = secs[i].getAttribute("data-v") !== v;
    var ls = document.querySelectorAll("#nav a"); for (var j = 0; j < ls.length; j++) { var act = ls[j].getAttribute("data-v") === v; ls[j].classList.toggle("activo", act); if (act) ls[j].setAttribute("aria-current", "page"); else ls[j].removeAttribute("aria-current"); }
    document.title = TITULOS[v] + " · Panel · Mirage Wallpapers";
    if (!quieto) window.scrollTo(0, 0);
    redibujar();
    if (!datos || $("app").hidden || mostrada === v) return;
    var orden = Object.keys(TITULOS), dir = mostrada === null || orden.indexOf(v) > orden.indexOf(mostrada) ? 1 : -1; mostrada = v;
    if (M) { M.menu(); M.seccion(seccionDe(v), dir, espera0); } espera0 = 0;
  }
  window.addEventListener("hashchange", function () { irA(location.hash.slice(1)); });

  function mostrar(cual) {
    var ent = $("entrar"), app = $("app");
    if (M && cual === "panel" && !ent.hidden && app.hidden) { app.hidden = false; espera0 = M.abrir(ent, app, aMano); return; }
    if (M && cual === "entrar") M.volver(ent);
    ent.hidden = cual !== "entrar"; app.hidden = cual !== "panel"; if (cual === "entrar") setTimeout(function () { $("codigo").focus(); }, 0);
  }
  function salir(msg) { mostrada = null; $("entrar").classList.remove("vuelve"); if (msg && M) M.no($("entrar")); try { sessionStorage.removeItem(CLAVE); } catch (e) {} datos = null; $("codigo").value = ""; $("error").textContent = msg || ""; mostrar("entrar"); }
  function cargar(code, desdeLogin) {
    var b1 = $("btnEntrar"), b2 = $("actualizar"); b1.disabled = b2.disabled = true; $("error").textContent = ""; $("entrar").classList.add("cargando"); b2.classList.add("girando"); var desde = Date.now();
    return fetch("/panel/datos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: code }), cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { st: r.status, j: j }; }); })
      .then(function (x) {
        if (x.st === 401) return salir("Ese código no es de dueño.");
        if (x.st === 429) { if (desdeLogin && !datos) $("error").textContent = "Demasiados intentos. Espera un minuto."; else aviso("Espera un minuto y vuelve a actualizar."); return; }
        if (!x.j || !x.j.ok) { if (datos) aviso("El servidor no respondió bien. Prueba otra vez."); else $("error").textContent = "El servidor no respondió bien. Prueba otra vez."; return; }
        try { sessionStorage.setItem(CLAVE, code); } catch (e) {}
        datos = x.j; mostrar("panel"); pintar(); pedirDescargas(); pedirOficial();
      })
      .catch(function () { if (datos) aviso("Sin conexión. Prueba otra vez."); else $("error").textContent = "Sin conexión. Prueba otra vez."; })
      .then(function () {
        b1.disabled = b2.disabled = false; $("entrar").classList.remove("cargando"); if (!datos) $("entrar").classList.remove("vuelve");
        setTimeout(function () { b2.classList.remove("girando"); }, Math.max(0, 600 - (Date.now() - desde)));   // que alcance a dar una vuelta
      });
  }
  function enviarIngreso(ruta, cuerpo) {
    var c = codigo(); if (!c) { salir(); return; }
    var b = $("btnAnotar"); b.disabled = true; $("errAnotar").textContent = "";
    cuerpo.code = c;
    fetch(ruta, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo), cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (j) { j._s = r.status; return j; }); })
      .then(function (j) {
        if (j.ok) { $("inMonto").value = ""; $("inNota").value = ""; aviso(ruta.indexOf("borrar") > 0 ? "Pago borrado" : "Pago anotado"); cargar(c, false); return; }
        if (j._s === 401) { salir("Tu sesión cambió. Vuelve a entrar."); return; }
        $("errAnotar").textContent = ({ monto: "Escribe un monto válido, por ejemplo 12.50.", fecha: "Elige la fecha del pago.", portal: "Elige el portal.", lleno: "Ya hay demasiados pagos anotados." })[j.error] || (j._s === 429 ? "Espera un minuto y prueba otra vez." : "No se pudo guardar. Prueba otra vez.");
      })
      .catch(function () { $("errAnotar").textContent = "Sin conexión. Prueba otra vez."; })
      .then(function () { b.disabled = false; });
  }
  $("btnAnotar").addEventListener("click", function () { enviarIngreso("/panel/ingreso", { portal: $("inPortal").value, monto: $("inMonto").value.trim(), fecha: $("inFecha").value, nota: $("inNota").value.trim() }); });
  /** POST /panel/correo/borrar: un comprador pidió que borremos su correo. La venta y su código siguen. */
  function borrarCorreo() {
    var c = codigo(); if (!c) { salir(); return; }
    var b = $("btnCorreo"), en = $("inCorreo"), er = $("errCorreo"), correo = en.value.trim(); er.textContent = "";
    if (!correo || !en.checkValidity()) { er.textContent = "Escribe el correo completo, por ejemplo nombre@correo.com."; en.focus(); return; }
    if (!window.confirm("¿Borrar " + correo + " del registro de ventas?\n\nNo se puede deshacer. Su código sigue funcionando, pero ya no se le puede reenviar.")) return;
    b.disabled = true;
    fetch("/panel/correo/borrar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: c, email: correo }), cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" })
      .then(function (x) { return x.json().catch(function () { return { ok: false }; }).then(function (j) { j._s = x.status; return j; }); })
      .then(function (j) {
        if (j.ok && !j.ventas && !j.compras) { er.textContent = "Ese correo no está en el registro. Revisa que esté bien escrito."; return; }
        if (j.ok) { en.value = ""; aviso("Correo borrado del registro de ventas"); cargar(c, false); return; }
        if (j._s === 401) { salir("Tu sesión cambió. Vuelve a entrar."); return; }
        er.textContent = j._s === 429 ? "Espera un minuto y prueba otra vez." : j.error === "dato" ? "Escribe el correo completo, por ejemplo nombre@correo.com." : "No se pudo borrar. Prueba otra vez.";
      })
      .catch(function () { er.textContent = "Sin conexión. Prueba otra vez."; })
      .then(function () { b.disabled = false; });
  }
  $("btnCorreo").addEventListener("click", borrarCorreo);
  $("inCorreo").addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); borrarCorreo(); } });
  $("btnTodos").addEventListener("click", function () { if (idsTodos.length && confirm("¿Marcar los " + idsTodos.length + " reportes nuevos como resueltos?")) moderar(idsTodos.slice(), "resuelto"); });
  $("btnIrAnotar").addEventListener("click", function () { location.hash = "pagos"; setTimeout(function () { $("cardJuegos").scrollIntoView({ behavior: "smooth", block: "start" }); $("inMonto").focus({ preventScroll: true }); }, 60); });
  try { $("inFecha").value = new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" }); } catch (e) {}

  $("btnDescMas").addEventListener("click", function () { $("usDescMas").open = true; });

  // la meta del mes
  $("metaMenos").addEventListener("click", function () { moverMeta(-1); });
  $("metaMas").addEventListener("click", function () { moverMeta(1); });
  $("inMeta").addEventListener("change", function () { var m = num(this.value.replace(/[^0-9]/g, "")); this.blur(); guardarMeta(m); });
  $("inMeta").addEventListener("keydown", function (ev) { if (ev.key === "Enter") this.blur(); });

  // esconder los montos, para mostrar el panel sin mostrar la plata
  function pintarOjo() { var b = $("btnOjo"); b.setAttribute("aria-pressed", oculto ? "true" : "false"); b.title = oculto ? "Mostrar los montos" : "Ocultar los montos"; b.setAttribute("aria-label", b.title); vaciar(b).appendChild(ico(oculto ? "ocultar" : "ver")); }
  $("btnOjo").addEventListener("click", function () { oculto = !oculto; try { if (oculto) localStorage.setItem(CLAVE_OJO, "1"); else localStorage.removeItem(CLAVE_OJO); } catch (e) {} pintarOjo(); if (datos) pintar(); });
  pintarOjo();

  // la gráfica principal en pantalla completa: para dejarla puesta en una pantalla; ahí se actualiza solo cada 5 minutos
  var bp = $("btnPantalla"); bp.hidden = !(document.fullscreenEnabled && $("principal").requestFullscreen);
  bp.addEventListener("click", function () { if (document.fullscreenElement) document.exitFullscreen(); else { var p = $("principal").requestFullscreen(); if (p && p.catch) p.catch(function () { aviso("Tu navegador no dejó ponerlo en pantalla completa."); }); } });
  document.addEventListener("fullscreenchange", function () {
    var on = !!document.fullscreenElement; bp.title = on ? "Salir de pantalla completa" : "Pantalla completa"; bp.setAttribute("aria-label", bp.title);
    clearInterval(latido); latido = on ? setInterval(function () { var c = codigo(); if (c) cargar(c, false); }, 300000) : null; redibujar();
  });

  var espera = null;
  window.addEventListener("resize", function () { clearTimeout(espera); espera = setTimeout(redibujar, 150); });
  $("btnEntrar").addEventListener("click", function () { var c = $("codigo").value.trim(); aMano = true; if (c) cargar(c, true); else { $("error").textContent = "Escribe tu código."; if (M) M.no($("entrar")); } });
  $("codigo").addEventListener("keydown", function (ev) { if (ev.key === "Enter") $("btnEntrar").click(); });
  $("actualizar").addEventListener("click", function () { var c = codigo(); if (c) cargar(c, false); else salir(); });
  $("salir").addEventListener("click", function () { salir(""); });
  vista = TITULOS[location.hash.slice(1)] ? location.hash.slice(1) : "resumen";
  var guardado = codigo();
  mostrar("entrar");
  if (guardado) { $("codigo").value = guardado; $("entrar").classList.add("vuelve"); cargar(guardado, true); }
})();
