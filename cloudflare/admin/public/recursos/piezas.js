// Piezas del panel: la gráfica principal, los aparatos, el calendario de ventas y la conversión.
// panel.js las usa pasándole sus utilidades. Igual que allá: todo texto entra como texto, nunca como HTML.
(function () {
  "use strict";
  window.Piezas = function (u) {
    var el = u.el, svg = u.svg, vaciar = u.vaciar, conTip = u.conTip, f1 = u.f1, C = u.colores, serie = 0;

    /** Tope de la escala con números redondos (4 partes como mucho). */
    function escala(max) {
      max = Math.max(1, max); var x = max / 4, p = Math.pow(10, Math.floor(Math.log(x) / Math.LN10 + 1e-9)), c = [1, 2, 2.5, 5, 10], paso = 10 * p;
      for (var i = 0; i < c.length; i++) if (c[i] * p >= x - 1e-9) { paso = c[i] * p; break; }
      return { paso: paso, tope: Math.ceil(max / paso - 1e-9) * paso };
    }

    /** La gráfica principal: la cifra grande y su línea. Al pasar el mouse o el dedo, la cifra cambia a la de ese día.
        o: filas [{v, x (rótulo corto), et (texto de ese día)}], valor, fmt, fmtEje, nombre, pie (nodos), titulo */
    function principal(caja, o) {
      vaciar(caja);
      var cab = el("div", "pr-cab"), nom = el("p", "pr-n", o.nombre), val = el("p", "pr-v", o.fmt(o.valor)), pie = el("div", "pr-p"), dib = el("div", "pr-g");
      cab.appendChild(nom); cab.appendChild(val); cab.appendChild(pie); caja.appendChild(cab); caja.appendChild(dib);
      var normal = function () { nom.textContent = o.nombre; val.textContent = o.fmt(o.valor); vaciar(pie); o.pie.forEach(function (n) { if (n) pie.appendChild(typeof n === "string" ? el("span", null, n) : n); }); };
      normal();
      u.registrar(dib, function () {
        vaciar(dib); var W = Math.floor(dib.clientWidth), filas = o.filas, n = filas.length; if (W < 60 || !n) return;
        var grande = !!document.fullscreenElement, H = grande ? Math.max(240, Math.round(window.innerHeight * 0.39)) : W < 560 ? 220 : 300, ARR = 12, base = H - 30, max = 0;
        filas.forEach(function (r) { max = Math.max(max, r.v); });
        var e = escala(o.dinero ? max / 100 : max), k = o.dinero ? 100 : 1, tope = Math.max(e.tope * k, 1), id = "pr" + (++serie), der = 0;
        for (var i = 1; i * e.paso <= e.tope + 1e-9; i++) der = Math.max(der, o.fmtEje(i * e.paso * k).length * 7.4 + 16);
        var ancho = W - der, X = function (j) { return n === 1 ? ancho : 1 + j * (ancho - 8) / (n - 1); }, Y = function (v) { return base - v / tope * (base - ARR); };
        var s = svg("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": o.titulo }), d = svg("defs", {}), g = svg("linearGradient", { id: id, x1: 0, y1: 0, x2: 0, y2: 1 });
        g.appendChild(svg("stop", { offset: "0", "stop-color": C.verde, "stop-opacity": ".30" })); g.appendChild(svg("stop", { offset: "1", "stop-color": C.verde, "stop-opacity": "0" })); d.appendChild(g); s.appendChild(d);
        for (var q = 0; q * e.paso <= e.tope + 1e-9; q++) {
          var y = Math.round(Y(q * e.paso * k)) + 0.5; s.appendChild(svg("line", { x1: 0, x2: ancho, y1: y, y2: y, stroke: q ? C.raya : C.raya2, "stroke-width": 1 }));
          if (q) { var t = svg("text", { x: W, y: y + 4, "text-anchor": "end" }); t.textContent = o.fmtEje(q * e.paso * k); s.appendChild(t); }
        }
        var linea = ""; filas.forEach(function (r, j) { linea += (j ? "L" : "M") + f1(X(j)) + " " + f1(Y(r.v)); }); if (n === 1) linea = "M1 " + f1(Y(filas[0].v)) + "H" + f1(ancho);
        s.appendChild(svg("path", { d: linea + "V" + base + "H1Z", fill: "url(#" + id + ")", "class": "pr-a" }));
        s.appendChild(svg("path", { d: linea, fill: "none", stroke: C.verde, "stroke-width": 2.5, "stroke-linejoin": "round", "stroke-linecap": "round", "class": "pr-l" }));
        var guia = svg("line", { y1: ARR, y2: base, stroke: "#FFFFFF", "stroke-width": 1, opacity: ".55", visibility: "hidden" }), pto = svg("circle", { r: 5, fill: C.verde, stroke: C.fondo, "stroke-width": 3 });
        s.appendChild(guia); s.appendChild(pto);
        var poner = function (j) { pto.setAttribute("cx", f1(X(j))); pto.setAttribute("cy", f1(Y(filas[j].v))); }; poner(n - 1);
        u.marcasX(n, ancho).forEach(function (j) { var tx = svg("text", { x: f1(X(j)), y: H - 6, "text-anchor": j === 0 ? "start" : j === n - 1 ? "end" : "middle" }); tx.textContent = filas[j].x; s.appendChild(tx); });
        var actual = -1, ver = function (j) {
          if (j === actual) return; actual = j; poner(j); guia.setAttribute("x1", f1(X(j))); guia.setAttribute("x2", f1(X(j))); guia.setAttribute("visibility", "visible");
          val.textContent = o.fmt(filas[j].v); nom.textContent = filas[j].t; vaciar(pie).appendChild(el("span", null, filas[j].et));
        }, dejar = function () { if (actual < 0) return; actual = -1; guia.setAttribute("visibility", "hidden"); poner(n - 1); normal(); };
        var mover = function (ev) { var b = s.getBoundingClientRect(); ver(Math.max(0, Math.min(n - 1, Math.round((ev.clientX - b.left - 1) / Math.max(1, ancho - 8) * (n - 1))))); };
        s.addEventListener("pointermove", mover); s.addEventListener("pointerdown", mover); s.addEventListener("pointerleave", dejar); s.addEventListener("pointercancel", dejar);
        dib.appendChild(s);
      });
    }

    // ---------- los aparatos, con un fondo de Mirage puesto ----------
    function dibujarAparato(cual) {
      var k = ++serie, s = svg("svg", { viewBox: "0 0 240 150", "aria-hidden": "true", "class": "aparato" }), d = svg("defs", {});
      var pantalla = function (x, y, w, h, r, img) { var cp = svg("clipPath", { id: "pan" + k }); cp.appendChild(svg("rect", { x: x, y: y, width: w, height: h, rx: r })); d.appendChild(cp); s.appendChild(svg("image", { href: "/recursos/img/" + img + ".webp", x: x, y: y, width: w, height: h, preserveAspectRatio: "xMidYMid slice", "clip-path": "url(#pan" + k + ")" })); };
      s.appendChild(d);
      if (cual === "mac") {
        s.appendChild(svg("rect", { x: 27, y: 6, width: 186, height: 124, rx: 9, fill: "#050606", stroke: "#4A4E50", "stroke-width": 1.5 })); pantalla(33, 12, 174, 112, 4, "luna");
        s.appendChild(svg("path", { d: "M6 130h228v3q0 8-9 8H15q-9 0-9-8z", fill: "#8E9496" })); s.appendChild(svg("path", { d: "M100 130h40q0 5-5 5h-30q-5 0-5-5z", fill: "#5E6466" }));
      } else if (cual === "win") {
        s.appendChild(svg("rect", { x: 22, y: 6, width: 196, height: 116, rx: 6, fill: "#050606", stroke: "#4A4E50", "stroke-width": 1.5 })); pantalla(27, 11, 186, 106, 2, "ciudad");
        s.appendChild(svg("path", { d: "M108 122h24v14h-24z", fill: "#5E6466" })); s.appendChild(svg("rect", { x: 78, y: 135, width: 84, height: 6, rx: 3, fill: "#8E9496" }));
      } else {
        s.appendChild(svg("rect", { x: 85, y: 3, width: 70, height: 140, rx: 14, fill: "#050606", stroke: "#6A7072", "stroke-width": 1.5 })); pantalla(89, 7, 62, 132, 10.5, "bosque");
        s.appendChild(svg("rect", { x: 112, y: 12, width: 16, height: 4.5, rx: 2.2, fill: "#050606" }));
      }
      return s;
    }
    /** Mac, PC y teléfono con su número y su parte del total. */
    function aparatos(caja, o, plats, titulo, extra) {
      vaciar(caja); var total = 0; plats.forEach(function (p) { total += u.num(o[p.k]); });
      plats.forEach(function (p) {
        var f = el("figure", "ap"), v = u.num(o[p.k]); f.appendChild(dibujarAparato(p.k));
        var fc = el("figcaption"), n = el("span", "ap-n"), sw = el("i", "sw"); sw.style.background = p.c; n.appendChild(sw); n.appendChild(document.createTextNode(p.n)); fc.appendChild(n);
        fc.appendChild(el("b", null, u.entero(v))); fc.appendChild(el("span", "ap-q", total ? u.porcentaje(v, total) : "")); if (extra) extra(p, fc);
        f.appendChild(fc); conTip(f, function () { return { t: titulo, filas: [{ c: p.c, v: u.entero(v), n: p.n }], pie: u.porcentaje(v, total) + " del total" }; });
        caja.appendChild(f);
      });
    }

    /** Conversión: de los que tocan «Comprar», cuántos compran. */
    function conversion(caja, a, b, nota) {
      vaciar(caja); a = u.num(a); b = u.num(b);
      if (!a) { caja.appendChild(u.vacio("Nadie ha tocado «Comprar» todavía", "Cuando alguien lo toque, aquí ves cuántos terminan comprando.")); return; }
      var n = b > 0 ? Math.max(1, Math.min(100, Math.round(b / a * 100))) : 0;
      caja.appendChild(el("p", "cifrota", u.porcentaje(b, a)));
      caja.appendChild(el("p", "nota", "De cada 100 que tocan «Comprar», " + (n === 1 ? "compra 1" : "compran " + n) + "."));
      var w = el("div", "embudo"); [["Tocaron «Comprar»", a, C.acero], ["Compraron", b, C.verde]].forEach(function (x) {
        var r = el("div", "em-f"); r.appendChild(el("span", null, x[0])); r.appendChild(el("b", null, u.entero(x[1]))); var p = el("div", "em-p"), i = el("i"); i.style.width = (x[1] > 0 ? Math.max(1, Math.min(100, x[1] / Math.max(a, b) * 100)) : 0) + "%"; i.style.background = x[2]; p.appendChild(i); r.appendChild(p); w.appendChild(r);
      }); caja.appendChild(w);
      if (nota) caja.appendChild(el("p", "nota", nota));
    }

    /** Calendario: un cuadro por día; más verde = más ventas. */
    function calendario(caja, dias, o) {
      vaciar(caja); if (!dias.length) { caja.appendChild(u.vacio(null, "Todavía no hay ventas anotadas.")); return; }
      var g = el("div", "cal"), max = 1; dias.forEach(function (d) { max = Math.max(max, u.num(d.ventas)); });
      ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].forEach(function (d) { g.appendChild(el("span", "cal-s", d)); });
      var hueco = (new Date(dias[0].dia + "T12:00:00Z").getUTCDay() + 6) % 7; for (var i = 0; i < hueco; i++) g.appendChild(el("span"));
      dias.forEach(function (d) {
        var v = u.num(d.ventas), q = v / max, c = el("div", "cal-d" + (d.dia === o.hoy ? " hoy" : "") + (v ? " con" : "") + (q > 0.5 ? " alto" : "")); c.appendChild(el("small", null, String(Number(d.dia.slice(8))))); c.appendChild(el("b", null, v ? String(v) : ""));
        if (v) c.style.background = "rgba(53,208,127," + (0.16 + 0.84 * q).toFixed(2) + ")";
        if (u.num(d.reembolsos)) c.appendChild(el("i", "cal-r"));
        conTip(c, function () { var f = [{ v: u.plata(d.bruto), n: v + (v === 1 ? " venta" : " ventas") }]; if (u.num(d.reembolsos)) f.push({ v: "−" + u.plata(d.devuelto), n: "devuelto" }); return { t: u.diaLargo(d.dia), filas: f }; });
        g.appendChild(c);
      });
      caja.appendChild(g);
    }

    /** Mejores marcas. */
    function marcas(caja, lista) {
      vaciar(caja);
      lista.forEach(function (r) { var c = el("div", "marca-r"); c.appendChild(el("span", null, r.nombre)); c.appendChild(el("b", null, r.valor)); if (r.cuando) c.appendChild(el("small", null, r.cuando)); caja.appendChild(c); });
    }

    return { principal: principal, aparatos: aparatos, conversion: conversion, calendario: calendario, marcas: marcas };
  };
})();

// Las letras se piden desde aquí: si Google tarda, el panel abre igual con las del equipo y se cambian al llegar.
(function () { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap"; document.head.appendChild(l); })();
