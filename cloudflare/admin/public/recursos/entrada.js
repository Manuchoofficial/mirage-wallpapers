// La entrada: el fondo Living Lake a pantalla completa. Primero se ve la foto (estilo.css); el video llega después y la reemplaza.
// Solo se baja si se ve la entrada, y se suelta al entrar al panel. Con «reducir movimiento» o ahorro de datos se queda la foto.
(function () {
  "use strict";
  var entrar = document.getElementById("entrar"), lago = entrar.querySelector(".lago"), alto = window.matchMedia("(max-aspect-ratio:4/5)"), quieto = window.matchMedia("(prefers-reduced-motion:reduce)");
  var video = null, enlace = "", turno = 0, espera = 0, corte = null;
  function quitar() {
    turno++; clearTimeout(espera); if (corte) { corte.abort(); corte = null; }
    if (video) { video.pause(); video.removeAttribute("src"); video.load(); video.remove(); video = null; }
    if (enlace) { URL.revokeObjectURL(enlace); enlace = ""; }
  }
  function poner() {
    quitar();
    if (entrar.hidden || quieto.matches || (navigator.connection && navigator.connection.saveData)) return;
    // Con el código ya guardado casi siempre se pasa derecho al panel: se espera un poco para no gastar datos
    espera = setTimeout(bajar, document.getElementById("codigo").value ? 2500 : 0);
  }
  function bajar() {
    var mio = turno; corte = window.AbortController ? new AbortController() : null;
    // Se baja entero (es corto): el servidor no manda los videos por partes y algunos Safari lo exigen
    fetch("/recursos/img/" + (alto.matches ? "lago-v" : "lago") + ".mp4?v=1", corte ? { signal: corte.signal } : {}).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
      if (mio !== turno) return;
      enlace = URL.createObjectURL(b);
      var v = video = document.createElement("video");
      v.muted = v.defaultMuted = v.loop = v.playsInline = v.autoplay = true; v.setAttribute("playsinline", ""); v.disablePictureInPicture = true; v.tabIndex = -1;
      v.addEventListener("playing", function () { v.classList.add("ver"); }, { once: true });
      v.src = enlace; lago.appendChild(v);
      var p = v.play(); if (p) p.catch(function () {});
    }).catch(function () {});
  }
  new MutationObserver(poner).observe(entrar, { attributes: true, attributeFilter: ["hidden"] });
  [alto, quieto].forEach(function (m) { if (m.addEventListener) m.addEventListener("change", poner); });
  poner();
})();
