/* Demo de Mirage en la web.
 * Una pantalla con SOLO el fondo y la app (sin barra arriba ni dock abajo). La app se mueve, se agranda, se minimiza y se cierra;
 * al cerrarla aparece al lado «Cerraste la aplicación», que nunca se quita solo: al tocarlo la app vuelve.
 * Tres pieles: Mac, Windows y Android (en un celular de verdad, siempre Android y a pantalla completa).
 * Cada visitante tiene su propia demo: lo que elige va a localStorage («mirageDemo») y sus archivos a IndexedDB
 * («mirage-demo»), solo en su navegador. Nada se sube a ningún lado. */
'use strict';
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const TX = window.TEXTOS, IDI = Object.keys(TX);
  const ALMACEN = 'mirageDemo';
  const COMPRAR = '../comprar.html';   // la tienda se cambia solo en comprar.html (hoy Ko-fi)
  const WORKER = 'https://mirage-pro.manuchoofficial0829.workers.dev';
  const DESCARGA = '../#descargar';
  // Precio de lanzamiento hasta el 31 de enero de 2027 (hora de Colombia); después vuelve a 4.99
  const PRECIO = Date.now() < Date.UTC(2027, 1, 1, 5) ? '2.99' : '4.99';
  const MAX_ARCHIVO = 300 * 1024 * 1024;
  const COLORES = { blanco: '#ffffff', azul: '#4D8DFF', cian: '#22D3EE', dorado: '#FFD58A', rojo: '#FF453A', verde: '#34D399' };
  const COMOS = ['mac', 'win', 'android'];

  // ---------- Mirage Originales (los mismos de la app: 3 gratis, solo de noche; 17 Pro que cambian con la hora) ----------
  const T4 = ['amanecer', 'dia', 'atardecer', 'noche'];
  const ORIG = [['aurora', ['noche'], 1], ['espacio', ['noche'], 1], ['synthwave', ['noche'], 1],
    ['montanas', T4], ['mar', T4], ['nubes', T4], ['nieve', ['dia', 'noche']], ['ciudad-lluvia', ['noche']], ['luciernagas', ['noche']],
    ['profundo', ['noche']], ['sakura', ['dia', 'atardecer', 'noche']], ['nebulosa', ['noche']], ['bosque', T4], ['desierto', T4],
    ['meteoros', ['noche']], ['playa', T4], ['skyline', T4], ['lago', T4], ['volcan', ['atardecer', 'noche']], ['planeta', ['noche']]
  ].map(([id, mom, g]) => ({ id, mom, g: !!g }));
  const O = Object.fromEntries(ORIG.map((o) => [o.id, o]));

  /** Momento del día como en la app: 5-8 amanecer, 8-17 día, 17-20 atardecer, el resto noche. */
  function momentoAhora(d) {
    const h = (d || new Date()).getHours();
    return h >= 5 && h < 8 ? 'amanecer' : h >= 8 && h < 17 ? 'dia' : h >= 17 && h < 20 ? 'atardecer' : 'noche';
  }
  function momentoPara(o) {
    const m = momentoAhora();
    if (o.mom.includes(m)) return m;
    if (o.mom.length === 1) return o.mom[0];
    const r = m === 'amanecer' ? 'dia' : 'noche';
    return o.mom.includes(r) ? r : o.mom[o.mom.length - 1];
  }

  // ---------- Idioma ----------
  let L = 'es';
  function elegirIdioma() {
    let l = null;
    const q = new URLSearchParams(location.search).get('lang');
    if (q && TX[q]) return q;
    try { l = localStorage.getItem('mirageLang'); } catch (e) { /* sin almacenamiento */ }
    if (TX[l]) return l;
    for (const x of navigator.languages || [navigator.language || 'en']) { const c = String(x).slice(0, 2).toLowerCase(); if (TX[c]) return c; }
    return 'en';
  }
  function t(k, v) {
    let s = TX[L][k];
    if (s == null) s = TX.en[k];
    if (s == null) return k;
    if (v && typeof s === 'string') for (const x in v) s = s.split('{' + x + '}').join(v[x]);
    return s;
  }
  const nombreO = (id) => (TX[L].N && TX[L].N[id]) || TX.en.N[id] || id;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const normal = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  // ---------- Íconos ----------
  const I = {
    corazon: '<svg viewBox="0 0 24 24"><path d="M12 20.3s-7.8-4.6-7.8-10.2A4.4 4.4 0 0 1 12 7.4a4.4 4.4 0 0 1 7.8 2.7c0 5.6-7.8 10.2-7.8 10.2z"/></svg>',
    candado: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>',
    grande: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    flecha: '<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    bajar: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M4.5 15v3.5A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5V15"/></svg>',
    subir: '<svg viewBox="0 0 24 24"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M4.5 15v3.5A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5V15"/></svg>',
    mas: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    basura: '<svg viewBox="0 0 24 24"><path d="M4.5 7h15M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2M6.5 7l.9 12a1.5 1.5 0 0 0 1.5 1.4h6.2a1.5 1.5 0 0 0 1.5-1.4l.9-12"/></svg>',
    salir: '<svg viewBox="0 0 24 24"><path d="M14 5h4.5A1.5 1.5 0 0 1 20 6.5v11a1.5 1.5 0 0 1-1.5 1.5H14M10 8l-4 4 4 4M6 12h10"/></svg>',
    estrella: '<svg viewBox="0 0 24 24"><path d="M12 3.2l2.1 5.7 5.7 2.1-5.7 2.1L12 18.8l-2.1-5.7L4.2 11l5.7-2.1z"/></svg>',
    mac: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="11" rx="1.6"/><path d="M2.5 19h19"/></svg>',
    win: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12.5" rx="1.6"/><path d="M9 20h6M12 16.5V20"/></svg>',
    android: '<svg viewBox="0 0 24 24"><rect x="7" y="2.8" width="10" height="18.4" rx="2.4"/><path d="M11 18.2h2"/></svg>',
    flechaDer: '<svg viewBox="0 0 24 24"><path d="M5 12h12M13 6l6 6-6 6"/></svg>'
  };

  // ---------- Estado de cada visitante (solo en su navegador) ----------
  const E = { como: null, fondo: { k: 'o', id: 'aurora' }, favs: [], reloj: true, color: 'blanco', vent: null };
  function cargar() {
    let j = null;
    try { j = JSON.parse(localStorage.getItem(ALMACEN) || 'null'); } catch (e) { j = null; }
    if (!j || typeof j !== 'object') return;
    if (COMOS.includes(j.como)) E.como = j.como;
    if (j.fondo && (j.fondo.k === 'o' || j.fondo.k === 'm') && typeof j.fondo.id === 'string') E.fondo = { k: j.fondo.k, id: j.fondo.id.slice(0, 80), ...(j.fondo.foto ? { foto: true } : {}) };
    if (Array.isArray(j.favs)) E.favs = j.favs.filter((x) => typeof x === 'string' && /^[om]:/.test(x)).slice(0, 200);
    if (typeof j.reloj === 'boolean') E.reloj = j.reloj;
    if (COLORES[j.color]) E.color = j.color;
    const v = j.vent;
    if (v && [v.x, v.y, v.w, v.h].every((n) => typeof n === 'number' && isFinite(n))) E.vent = { x: v.x, y: v.y, w: v.w, h: v.h, max: !!v.max };
  }
  function guardar() {
    try { localStorage.setItem(ALMACEN, JSON.stringify({ v: 1, como: E.como, fondo: E.fondo, favs: E.favs, reloj: E.reloj, color: E.color, vent: E.vent })); } catch (e) { /* modo privado */ }
  }

  // ---------- Archivos propios: IndexedDB del navegador del visitante ----------
  const DB = {
    p: null,
    abrir() {
      if (!this.p) this.p = new Promise((ok, mal) => {
        if (!window.indexedDB) return mal(new Error('sin indexedDB'));
        const r = indexedDB.open('mirage-demo', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('archivos', { keyPath: 'id' });
        r.onsuccess = () => ok(r.result);
        r.onerror = () => mal(r.error);
        r.onblocked = () => mal(new Error('bloqueada'));
      });
      return this.p;
    },
    async hacer(modo, fn) {
      const db = await this.abrir();
      return new Promise((ok, mal) => {
        const tx = db.transaction('archivos', modo), r = fn(tx.objectStore('archivos'));
        tx.oncomplete = () => ok(r && r.result);
        // en onerror, tx.error todavía puede ser null: el error está en el pedido que falló
        tx.onerror = (ev) => mal((ev && ev.target && ev.target.error) || tx.error);
        tx.onabort = (ev) => mal((ev && ev.target && ev.target.error) || tx.error);
      });
    },
    todos() { return this.hacer('readonly', (s) => s.getAll()); },
    poner(x) { return this.hacer('readwrite', (s) => s.put(x)); },
    quitar(id) { return this.hacer('readwrite', (s) => s.delete(id)); },
    vaciar() { return this.hacer('readwrite', (s) => s.clear()); }
  };
  let MIOS = [], M = {}, dbOk = true;
  function enMemoria(x) { x.url = URL.createObjectURL(x.blob); if (x.mini) x.miniUrl = URL.createObjectURL(x.mini); MIOS.push(x); M[x.id] = x; }
  function soltarUrls(m) { URL.revokeObjectURL(m.url); if (m.miniUrl) URL.revokeObjectURL(m.miniUrl); }
  /** Foto chiquita de un video propio (así las tarjetas no abren un video cada una: en celulares eso gasta mucha memoria). */
  function miniatura(blob) {
    return new Promise((ok) => {
      const v = document.createElement('video'), u = URL.createObjectURL(blob);
      let listo = false;
      const fin = (b) => { if (listo) return; listo = true; URL.revokeObjectURL(u); v.removeAttribute('src'); try { v.load(); } catch (e) { /* nada */ } ok(b || null); };
      v.muted = true; v.playsInline = true; v.preload = 'auto';
      v.onloadeddata = () => { try { v.currentTime = Math.min(0.5, (v.duration || 1) / 2); } catch (e) { fin(null); } };
      v.onseeked = () => {
        try {
          const w = 480, h = Math.max(1, Math.round(w * (v.videoHeight || 270) / (v.videoWidth || 480)));
          const c = document.createElement('canvas'); c.width = w; c.height = h;
          c.getContext('2d').drawImage(v, 0, 0, w, h);
          c.toBlob((b) => fin(b), 'image/jpeg', 0.8);
        } catch (e) { fin(null); }
      };
      v.onerror = () => fin(null);
      setTimeout(() => fin(null), 8000);
      v.src = u;
    });
  }
  /** Tipo de un archivo propio. Acepta también .mov del iPhone y archivos sin tipo (se mira la extensión). */
  function tipoDe(f) {
    const ty = String(f.type || '').toLowerCase(), n = String(f.name || '').toLowerCase();
    if (/^image\/(jpeg|png|webp|gif|avif)$/.test(ty) || (!ty && /\.(jpe?g|png|webp|gif|avif)$/.test(n))) return 'image';
    if (/^video\/(mp4|webm|quicktime)$/.test(ty) || (!ty && /\.(mp4|m4v|webm|mov)$/.test(n))) return 'video';
    return null;
  }
  async function cargarMios() {
    try {
      const xs = (await DB.todos()) || [];
      xs.sort((a, b) => (a.fecha || 0) - (b.fecha || 0));
      xs.forEach((x) => { if (x && x.blob && x.id) enMemoria(x); });
    } catch (e) { dbOk = false; }
  }
  const nuevoId = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  const nombreArchivo = (n) => (String(n || '').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[_]+/g, ' ').replace(/[\u0000-\u001f]/g, '').trim() || 'Mirage').slice(0, 40);

  // ---------- Fondos: lo que se muestra de cada uno ----------
  function item(ref) {
    if (!ref) return null;
    if (ref.k === 'o') {
      const o = O[ref.id];
      return o ? { k: 'o', id: o.id, key: 'o:' + o.id, nombre: nombreO(o.id), g: o.g, o } : null;
    }
    const m = M[ref.id];
    return m ? { k: 'm', id: m.id, key: 'm:' + m.id, nombre: m.nombre, video: m.tipo === 'video', url: m.url, mini: m.miniUrl || '' } : null;
  }
  const itemDeKey = (key) => (key ? item({ k: key.slice(0, 1), id: key.slice(2) }) : null);
  const bloqueado = (it) => it.k === 'o' && !it.g;
  /** Archivos de un fondo: or = 'h' (computadora) o 'v' (celular). Los Pro solo como foto fija del momento del día. */
  function medios(it, or) {
    if (it.k === 'o') {
      if (it.g) return { video: 'f/' + it.id + '-noche-' + or + '.mp4', img: 'f/' + it.id + '-noche-' + or + '.jpg' };
      return { img: 'f/' + it.id + '-' + momentoPara(it.o) + '-' + or + '.jpg' };
    }
    return it.video ? { video: it.url } : { img: it.url };
  }
  const esPuesto = (it) => E.fondo.k === it.k && E.fondo.id === it.id;
  /** Imagen (o video quieto) para tarjetas, portada y panel. */
  function vistaPrevia(it, med, lazy) {
    if (it.k === 'm' && it.video) return it.mini ? '<img src="' + esc(it.mini) + '" alt=""' + (lazy ? ' loading="lazy"' : '') + '>' : '<video src="' + esc(it.url) + '#t=0.5" muted playsinline preload="metadata" aria-hidden="true"></video>';
    return '<img src="' + esc(med.img) + '" alt=""' + (lazy ? ' loading="lazy" decoding="async"' : '') + '>';
  }
  function metaDe(it, comoFondo) {
    if (it.k === 'm') return t('tuArchivo') + ' · ' + (it.video ? t('video') : t('foto'));
    if (it.g) return t('original') + ' · ' + t('animado') + ' · ' + t('noche');
    if (comoFondo && E.fondo.foto) return 'Pro · ' + t('fotoFija') + ' · ' + t('ahoraMom', { m: t('mom')[momentoPara(it.o)] });
    return t('original') + ' Pro · ' + (it.o.mom.length > 1 ? t('hora') : t('noche'));
  }

  // ---------- Elementos ----------
  const esc_ = $('#escritorio'), ventana = $('#ventana'), app = $('#app'), lado = $('#lado'), vista = $('#vista'), detalle = $('#detalle');
  const telefono = $('#telefono'), pantalla = $('#pantalla'), gestos = $('#gestos'), redim = $('#redim');
  const fondoPC = $('#fondo-pc'), fondoCel = $('#fondo-cel'), relojPC = $('#reloj-pc'), relojCel = $('#reloj-cel'), fijas = [$('#fija-pc'), $('#fija-cel')];
  const aviso = $('#aviso'), pista = $('#pista'), hoja = $('#hoja'), hojaFondo = $('#hoja-fondo'), avisitoEl = $('#avisito');
  const buscar = $('#buscar'), archivo = $('#archivo'), soltarEl = $('#soltar'), bCompleta = $('#b-completa');

  const esCel = () => Math.min(innerWidth, innerHeight) < 560 || (innerWidth < 760 && matchMedia('(pointer: coarse)').matches);
  let piel = 'mac';   // lo que se ve; en un celular siempre Android, sin cambiar lo que la persona eligió (E.como)
  const esAndroid = () => piel === 'android';

  // ---------- Pintar el fondo (dos capas que se funden) ----------
  function limpiarCapa(c) {
    const v = $('video', c);
    if (v) { v.pause(); v.removeAttribute('src'); try { v.load(); } catch (e) { /* nada */ } }
    c.remove();
  }
  function pintarFondo(cont, med, soloFoto) {
    const clave = soloFoto ? med.img || '' : med.video || med.img || '';
    if (cont.dataset.src === clave) return;
    cont.dataset.src = clave;
    if (!clave) { $$('.capa', cont).forEach(limpiarCapa); return; }
    const capa = document.createElement('div');
    capa.className = 'capa';
    let el;
    if (med.video && !soloFoto) {
      el = document.createElement('video');
      el.muted = true; el.defaultMuted = true; el.loop = true; el.playsInline = true; el.autoplay = true;
      el.setAttribute('muted', ''); el.setAttribute('playsinline', ''); el.setAttribute('aria-hidden', 'true');
      el.preload = 'auto';
      if (med.img) el.poster = med.img;
      el.src = med.video;
    } else {
      el = new Image(); el.alt = ''; el.decoding = 'async'; el.src = med.img;
    }
    capa.appendChild(el);
    cont.appendChild(capa);
    let hecho = false;
    const mostrar = () => {
      if (hecho) return; hecho = true;
      if (cont.dataset.src !== clave) { limpiarCapa(capa); return; }   // ya se pidió otro fondo
      requestAnimationFrame(() => capa.classList.add('on'));
      const viejas = $$('.capa', cont).filter((c) => c !== capa);
      setTimeout(() => viejas.forEach(limpiarCapa), 800);
    };
    if (el.tagName === 'VIDEO') {
      el.addEventListener('loadeddata', mostrar, { once: true });
      el.addEventListener('error', mostrar, { once: true });
      setTimeout(mostrar, 2500);   // si el navegador no carga el video (ahorro de datos), al menos se ve el póster
      const p = el.play(); if (p && p.catch) p.catch(() => { /* sin reproducción automática: queda el póster */ });
    } else if (el.complete && el.naturalWidth) mostrar();
    else { el.onload = mostrar; el.onerror = mostrar; }
  }
  function aplicarFondo() {
    let it = item(E.fondo);
    if (!it || (bloqueado(it) && !E.fondo.foto)) { E.fondo = { k: 'o', id: 'aurora' }; it = item(E.fondo); }
    if (esAndroid()) {
      pintarFondo(fondoCel, medios(it, 'v'));
      if (document.body.classList.contains('cel')) pintarFondo(fondoPC, {}, true);
      else pintarFondo(fondoPC, medios(it, 'h'), true);
    } else {
      pintarFondo(fondoPC, medios(it, innerWidth >= innerHeight * 0.9 ? 'h' : 'v'));
      pintarFondo(fondoCel, {}, true);
    }
    // un Original Pro de fondo es solo su foto fija: se dice claro en la pantalla, para que nadie crea que «no se mueve»
    const foto = bloqueado(it) && !!E.fondo.foto;
    fijas.forEach((f) => { f.hidden = !foto; if (foto) f.innerHTML = I.candado + '<span>' + t(it.o.mom.length > 1 ? 'fija' : 'fija1') + '</span>'; });
  }
  document.addEventListener('visibilitychange', () => {
    // como la app: no gasta nada cuando no se ve
    $$('.fondo video').forEach((v) => { if (document.hidden) v.pause(); else { const p = v.play(); if (p && p.catch) p.catch(() => {}); } });
  });

  // ---------- Reloj grande y marca de agua ----------
  function pintarReloj() {
    const ahora = new Date(), loc = L === 'zh' ? 'zh-CN' : L;
    const dia = ahora.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
    let fecha;
    if (L === 'ja' || L === 'ko' || L === 'zh') fecha = ahora.toLocaleDateString(loc, { year: 'numeric', month: 'long', day: 'numeric' });
    else {
      const p = new Intl.DateTimeFormat(loc, { day: '2-digit', month: 'long', year: 'numeric' }).formatToParts(ahora);
      const g = (tp) => (p.find((x) => x.type === tp) || {}).value || '';
      fecha = g('day') + ' ' + g('month') + ', ' + g('year');
    }
    fecha = fecha.toLocaleUpperCase(loc);
    const hora = '- ' + ahora.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' }) + ' -';
    [relojPC, relojCel].forEach((r) => {
      $('.r-dia', r).textContent = dia; $('.r-fecha', r).textContent = fecha;
      const h = $('.r-hora', r);
      if (h.textContent && h.textContent !== hora) { h.classList.remove('tic'); void h.offsetWidth; h.classList.add('tic'); }
      h.textContent = hora;
    });
    $('.e-hora', telefono).textContent = ahora.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]\.?M\.?$/i, '');
  }
  function medirReloj() {
    relojPC.style.setProperty('--rh', Math.min(innerHeight, innerWidth * 0.75) + 'px');
    const r = pantalla.getBoundingClientRect();
    if (r.width) relojCel.style.setProperty('--rh', Math.min(r.height, r.width * 0.75) + 'px');
    const c = COLORES[E.color] || '#fff';
    [relojPC, relojCel].forEach((x) => x.style.setProperty('--rc', c));
    relojPC.hidden = !E.reloj || esAndroid();
    relojCel.hidden = !E.reloj || !esAndroid();
  }
  let ultimoMin = -1, ultimoMom = momentoAhora();
  function tic() {
    const d = new Date();
    if (d.getMinutes() !== ultimoMin) { ultimoMin = d.getMinutes(); pintarReloj(); }
    const m = momentoAhora(d);
    if (m !== ultimoMom) { ultimoMom = m; aplicarFondo(); render(); renderDetalle(); }   // los Pro cambian de foto con la hora
  }

  // ---------- Textos fijos de la página ----------
  function aplicarTextos() {
    document.documentElement.lang = L;
    document.title = 'Mirage Wallpapers – ' + t('demo');
    $$('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
    buscar.placeholder = t('buscar');
    buscar.setAttribute('aria-label', t('buscar'));
    $$('[data-acc="cerrar"]').forEach((b) => b.setAttribute('aria-label', t('cerrar')));
    $$('[data-acc="minimizar"]').forEach((b) => b.setAttribute('aria-label', t('minimizar')));
    $$('[data-acc="maximizar"]').forEach((b) => b.setAttribute('aria-label', E.vent && E.vent.max ? t('restaurar') : t('maximizar')));
    $$('[data-acc="cerrar"],[data-acc="minimizar"],[data-acc="maximizar"]').forEach((b) => b.setAttribute('title', b.getAttribute('aria-label')));
    $('.b-mas').setAttribute('aria-label', t('agregar'));
    gestos.setAttribute('aria-label', t('gestos'));
    gestos.title = t('gestos');
    $$('.marca').forEach((m) => { m.textContent = t('marca'); });
    textoCompleta();
  }

  // ---------- Vistas de la app ----------
  let vistaActual = 'inicio', sel = null, filtro = 'todos', busq = '';
  const or = () => (esAndroid() ? 'v' : 'h');
  let recienPuesto = '';   // la tarjeta que se acaba de poner: su «Puesto» aparece con un saltito
  function tarjeta(it, i) {
    const med = medios(it, or()), puesto = esPuesto(it) && !(bloqueado(it) && !E.fondo.foto), bloq = bloqueado(it);
    const fav = E.favs.includes(it.key);
    return '<button type="button" class="tarjeta' + (sel === it.key ? ' sel' : '') + '" style="--i:' + (i || 0) + '" data-ref="' + esc(it.key) + '" aria-label="' + esc(it.nombre + (bloq ? ' · Pro' : '')) + '">' + vistaPrevia(it, med, true) +
      '<span class="t-chips">' + (puesto ? '<span class="chip' + (recienPuesto === it.key ? ' pop' : '') + '">' + esc(t('puesto')) + '</span>' : '') + (bloq ? '<span class="chip pro">Pro</span>' : '') + '</span>' +
      (fav ? '<span class="t-fav" aria-hidden="true">' + I.corazon + '</span>' : '') +
      '<span class="t-nombre">' + (bloq ? I.candado : '') + esc(it.nombre) + '</span></button>';
  }
  const tarjetaNueva = () => '<button type="button" class="tarjeta nueva" data-acc="agregar">' + I.mas + '<span>' + esc(t('agregar')) + '</span></button>';
  const seccion = (titulo, tarjetas, extra) => '<div class="sec-t"><h3>' + esc(titulo) + '</h3>' + (extra || '') + '</div><div class="rejilla">' + tarjetas.join('') + '</div>';
  const gratisItems = () => ORIG.filter((o) => o.g).map((o) => item({ k: 'o', id: o.id }));
  const proItems = () => ORIG.filter((o) => !o.g).map((o) => item({ k: 'o', id: o.id }));
  const miosItems = () => MIOS.map((m) => item({ k: 'm', id: m.id }));

  function vInicio() {
    const it = item(E.fondo), med = medios(it, or());
    const fondoHero = vistaPrevia(it, med, false);
    return '<section class="hero">' + fondoHero + '<div class="hero-in"><span class="etq">' + esc(t('ahora')) + '</span><h2>' + esc(it.nombre) + '</h2><p>' + esc(metaDe(it, true)) + '</p>' +
      '<div class="hero-b"><button type="button" class="b-vidrio" data-acc="grande">' + I.grande + esc(t('grande')) + '</button>' +
      '<button type="button" class="b-vidrio" data-acc="sig">' + esc(t('sig')) + I.flecha + '</button></div></div></section>' +
      seccion(t('oGratis'), gratisItems().map(tarjeta)) +
      seccion(t('oPro'), proItems().map((x, i) => tarjeta(x, i + 3)), '<span>' + esc(t('pro3', { p: PRECIO })) + '</span>') +
      seccion(t('tuyos'), miosItems().map((x, i) => tarjeta(x, i + 20)).concat(tarjetaNueva())) +
      '<div class="cta-fin"><img src="../img/icono-128.webp" alt="" width="44" height="44"><div><strong>' + esc(t('ctaT')) + '</strong><p>' + esc(t('ctaP')) + '</p></div>' +
      '<a class="b-bajar" href="' + DESCARGA + '" target="_top">' + esc(t('bajar')) + '</a></div>';
  }
  function vOriginales() {
    const xs = filtro === 'gratis' ? gratisItems() : filtro === 'pro' ? proItems() : gratisItems().concat(proItems());
    const chip = (f, txt) => '<button type="button" data-filtro="' + f + '" aria-pressed="' + (filtro === f) + '">' + esc(txt) + '</button>';
    return '<div class="chips" role="group">' + chip('todos', t('todos')) + chip('gratis', t('gratis')) + chip('pro', 'Pro') + '</div>' +
      seccion(t('originales'), xs.map(tarjeta), '<span>' + esc(t('nFondos', { n: xs.length })) + '</span>');
  }
  function vMios() {
    const zona = '<div class="zona">' + I.subir + '<div><strong>' + esc(t('suelta')) + '</strong>' + esc(t('privado')) + '</div>' +
      '<button type="button" class="b-blanco" data-acc="agregar">' + I.mas + '<span>' + esc(t('agregar')) + '</span></button></div>';
    if (!MIOS.length) return zona + '<div class="vacio">' + I.subir + '<p>' + esc(t('vMios')) + '</p></div>';
    return zona + seccion(t('tuyos'), miosItems().map(tarjeta), '<span>' + esc(t('nFondos', { n: MIOS.length })) + '</span>');
  }
  function vFavs() {
    const xs = E.favs.map(itemDeKey).filter(Boolean);
    if (!xs.length) return '<div class="vacio">' + I.corazon + '<p>' + esc(t('vFav')) + '</p></div>';
    return seccion(t('favs'), xs.map(tarjeta));
  }
  function vAjustes() {
    const cel = document.body.classList.contains('cel');
    const nom = { mac: 'Mac', win: 'Windows', android: 'Android' };
    const seg = COMOS.map((p) => '<button type="button" data-como="' + p + '" aria-pressed="' + (piel === p) + '"' + (cel && p !== 'android' ? ' disabled' : '') + '>' + I[p] + nom[p] + '</button>').join('');
    const colores = Object.keys(COLORES).map((c) => '<button type="button" data-color="' + c + '" aria-pressed="' + (E.color === c) + '" aria-label="' + esc(t('col')[c]) + '" title="' + esc(t('col')[c]) + '"></button>').join('');
    const idiomas = IDI.map((l) => '<option value="' + l + '"' + (l === L ? ' selected' : '') + '>' + esc(window.IDIOMAS_NOMBRE[l] || l) + '</option>').join('');
    return '<div class="ajustes">' +
      '<div class="fila"><div><strong>' + esc(t('como')) + '</strong>' + (cel ? '<small>' + esc(t('comoCel')) + '</small>' : '') + '</div><div class="seg" role="group" aria-label="' + esc(t('como')) + '">' + seg + '</div></div>' +
      '<div class="fila"><div><strong>' + esc(t('reloj')) + '</strong><small>' + esc(t('relojP')) + '</small></div><button type="button" class="interruptor" role="switch" aria-checked="' + E.reloj + '" aria-label="' + esc(t('reloj')) + '" data-acc="reloj"></button></div>' +
      (E.reloj ? '<div class="fila"><div><strong>' + esc(t('color')) + '</strong></div><div class="colores" role="group" aria-label="' + esc(t('color')) + '">' + colores + '</div></div>' : '') +
      '<div class="fila"><div><strong>' + esc(t('idioma')) + '</strong></div><select class="sel-idioma" id="sel-idioma" aria-label="' + esc(t('idioma')) + '">' + idiomas + '</select></div>' +
      '<div class="fila"><div><strong>' + esc(t('pasar')) + '</strong></div><button type="button" class="b-borde" data-acc="pasar">' + I.flechaDer + esc(t('pasar')) + '</button></div>' +
      '<div class="fila"><div><strong>' + esc(t('borrar')) + '</strong><small>' + esc(t('borrarP')) + '</small></div><button type="button" class="b-peligro" data-acc="borrar" aria-label="' + esc(t('borrar')) + '">' + I.basura + '</button></div>' +
      '<div class="fila"><div><strong>' + esc(t('salir')) + '</strong></div><a class="b-borde" href="../" target="_top" aria-label="' + esc(t('salir')) + '">' + I.salir + '</a></div>' +
      '</div><p class="nota">' + esc(t('nota')) + '</p>';
  }
  function vBusqueda() {
    const q = normal(busq.trim());
    const nombres = (it) => (it.k === 'o' ? [it.nombre, TX.es.N[it.id], TX.en.N[it.id]] : [it.nombre]);
    const xs = gratisItems().concat(proItems(), miosItems()).filter((it) => nombres(it).some((n) => normal(n || '').includes(q)));
    if (!xs.length) return '<div class="vacio">' + I.estrella + '<p>' + esc(t('sinRes', { q: busq.trim() })) + '</p></div>';
    return seccion('“' + busq.trim() + '”', xs.map(tarjeta), '<span>' + esc(t('nFondos', { n: xs.length })) + '</span>');
  }
  /** Qué control tenía el foco dentro de `cont` (para devolvérselo al redibujar; si no, el foco se iría al body). */
  function claveFoco(cont) {
    const a = document.activeElement;
    if (!a || a === cont || !cont.contains(a) || !a.dataset) return null;
    for (const k of ['ref', 'acc', 'vista', 'filtro', 'como', 'color']) if (a.dataset[k]) return '[data-' + k + '="' + a.dataset[k] + '"]';
    return a.id ? '#' + a.id : null;
  }
  function devolverFoco(cont, sel) { if (!sel) return; const el = $(sel, cont); if (el) el.focus({ preventScroll: true }); }
  function render() {
    const navs = $$('.nav [data-vista]');
    navs.forEach((b) => { const si = b.dataset.vista === vistaActual && !busq.trim(); b.setAttribute('aria-selected', si); b.tabIndex = si ? 0 : -1; });
    if (busq.trim()) navs[0].tabIndex = 0;   // buscando, ninguna está elegida: igual se llega con Tab
    const arriba = vista.scrollTop, clave = vistaActual + '|' + busq + '|' + piel, misma = render.ultima === clave, foco = claveFoco(vista);
    vista.innerHTML = busq.trim() ? vBusqueda() : { inicio: vInicio, originales: vOriginales, mios: vMios, favs: vFavs, ajustes: vAjustes }[vistaActual]();
    if (misma) vista.scrollTop = arriba;
    else { vista.classList.remove('entra'); void vista.offsetWidth; vista.classList.add('entra'); }   // otra vista: entra animada
    devolverFoco(vista, foco);
    render.ultima = clave;
    recienPuesto = '';
  }
  function irA(v) { vistaActual = v; busq = ''; buscar.value = ''; render(); vista.scrollTop = 0; }

  // ---------- Panel del fondo elegido ----------
  function renderDetalle() {
    let it = itemDeKey(sel);
    if (!it) { sel = null; it = item(E.fondo); }
    const med = medios(it, or()), bloq = bloqueado(it), puesto = esPuesto(it) && !(bloq && !E.fondo.foto);
    const fav = E.favs.includes(it.key);
    const media = vistaPrevia(it, med, false), foco = claveFoco(detalle), otro = renderDetalle.ultimo !== it.key;
    let h = '<div class="d-cab"><h2>' + esc(t('elegido')) + '</h2><button type="button" class="d-cerrar" data-acc="cerrarDetalle" aria-label="' + esc(t('cerrar')) + '">' + I.x + '</button></div>' +
      '<div class="d-previa">' + media + (bloq ? '<span class="chip pro">Pro</span>' : '') + '</div>' +
      '<div><h3 class="d-nombre" id="d-nombre">' + esc(it.nombre) + '</h3><p class="d-meta">' + esc(metaDe(it, puesto)) + '</p></div>';
    if (!bloq) h += '<button type="button" class="b-prim" data-acc="poner"' + (puesto ? ' disabled' : '') + '>' + (puesto ? I.check + esc(t('puesto')) : esc(t('poner'))) + '</button>';
    else {
      h += '<div class="caja-pro"><h3>' + I.candado + esc(t('proT')) + '</h3><p>' + esc(t(it.o.mom.length > 1 ? 'proP' : 'proP1')) + '</p><ul>' +
        [t('pro1'), t('pro2'), t('pro3', { p: PRECIO })].map((x) => '<li>' + I.check + esc(x) + '</li>').join('') + '</ul>' +
        '<a class="b-pro" href="' + COMPRAR + '" target="_blank" rel="noopener noreferrer">' + esc(t('comprar')) + '</a></div>' +
        '<button type="button" class="b-prim" data-acc="foto"' + (puesto ? ' disabled' : '') + '>' + (puesto ? I.check + esc(t('puesto')) : esc(t('verFoto'))) + '</button>';
    }
    h += '<div class="b-par"><button type="button" class="b-sec" data-acc="fav" aria-pressed="' + fav + '" aria-label="' + esc(fav ? t('favQuitar') : t('favPoner')) + '">' + I.corazon + esc(t('fav')) + '</button>' +
      '<button type="button" class="b-sec" data-acc="grandeSel">' + I.grande + esc(t('grande')) + '</button></div>';
    if (it.k === 'm') h += '<button type="button" class="b-texto" data-acc="quitar">' + esc(t('quitar')) + '</button>';
    h += '<p class="d-marca"><span>' + esc(t('marcaP')) + '</span></p>';
    h += '<div class="d-cta"><strong>' + esc(t('ctaT')) + '</strong><p>' + esc(t('ctaP')) + '</p><a class="b-bajar" href="' + DESCARGA + '" target="_top">' + esc(t('bajar')) + '</a></div>';
    detalle.innerHTML = h;
    if (otro) { detalle.classList.remove('cambia'); void detalle.offsetWidth; detalle.classList.add('cambia'); }
    renderDetalle.ultimo = it.key;
    devolverFoco(detalle, foco);
  }
  function abrirDetalle() { detalle.classList.add('abierto'); }
  function cerrarDetalle() { detalle.classList.remove('abierto'); }
  const detalleSuelto = () => esAndroid() || ventana.getBoundingClientRect().width <= 1020;

  // ---------- Acciones sobre fondos ----------
  function elegir(key) {
    sel = key;
    $$('.tarjeta.sel', vista).forEach((x) => x.classList.remove('sel'));
    const b = $('.tarjeta[data-ref="' + (window.CSS && CSS.escape ? CSS.escape(key) : key) + '"]', vista);
    if (b) b.classList.add('sel');
    renderDetalle();
    abrirDetalle();
  }
  function poner(it, foto) {
    if (!it || (bloqueado(it) && !foto)) return;
    E.fondo = { k: it.k, id: it.id, ...(foto ? { foto: true } : {}) };
    recienPuesto = it.key;
    guardar(); aplicarFondo(); render(); renderDetalle();
  }
  function siguiente() {
    const xs = gratisItems().concat(miosItems());
    const i = xs.findIndex((x) => esPuesto(x));
    poner(xs[(i + 1) % xs.length]);
  }
  function alternarFav(it) {
    const i = E.favs.indexOf(it.key);
    if (i >= 0) E.favs.splice(i, 1); else E.favs.push(it.key);
    guardar(); render(); renderDetalle();
  }
  async function quitar(it) {
    if (!it || it.k !== 'm') return;
    try { if (dbOk) await DB.quitar(it.id); } catch (e) { /* igual se quita de la lista */ }
    const m = M[it.id];
    if (m) soltarUrls(m);
    MIOS = MIOS.filter((x) => x.id !== it.id); delete M[it.id];
    E.favs = E.favs.filter((k) => k !== it.key);
    if (E.fondo.k === 'm' && E.fondo.id === it.id) E.fondo = { k: 'o', id: 'aurora' };
    sel = null; guardar(); aplicarFondo(); render(); renderDetalle(); cerrarDetalle();
  }
  async function agregarArchivos(lista) {
    salirGrande();   // si se suelta un archivo en «Ver en grande», primero se vuelve
    let n = 0, ultimo = null;
    for (const f of Array.from(lista || [])) {
      const tipo = tipoDe(f);
      if (!tipo) { avisito(t('tipoMalo')); continue; }
      if (f.size > MAX_ARCHIVO) { avisito(t('pesado')); continue; }
      const mime = f.type || (tipo === 'video' ? (/\.webm$/i.test(f.name) ? 'video/webm' : /\.mov$/i.test(f.name) ? 'video/quicktime' : 'video/mp4') : 'image/jpeg');
      const x = { id: nuevoId(), nombre: nombreArchivo(f.name), tipo, mime, blob: f.slice(0, f.size, mime), fecha: Date.now() };
      if (tipo === 'video') x.mini = await miniatura(x.blob);
      if (dbOk) {
        try { await DB.poner(x); } catch (e) {
          if (e && e.name === 'QuotaExceededError') { avisito(t('lleno')); continue; }
          dbOk = false; avisito(t('sinGuardar'));
        }
      }
      enMemoria(x); n++; ultimo = x;
    }
    if (!ultimo) return;
    E.fondo = { k: 'm', id: ultimo.id };
    sel = 'm:' + ultimo.id;
    guardar(); aplicarFondo();
    vistaActual = 'mios'; busq = ''; buscar.value = '';
    render(); renderDetalle();
    avisito(dbOk ? t('agregados', { n }) : t('sinGuardar'));
  }
  function bajarMios() {
    const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif', 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov' };
    MIOS.forEach((m, i) => setTimeout(() => {
      const a = document.createElement('a');
      a.href = m.url; a.download = m.nombre + '.' + (ext[m.mime] || 'bin');
      document.body.appendChild(a); a.click(); a.remove();
    }, i * 350));
  }
  async function borrarTodo() {
    try { localStorage.removeItem(ALMACEN); } catch (e) { /* nada */ }
    try { if (dbOk) await DB.vaciar(); } catch (e) { /* nada */ }
    MIOS.forEach(soltarUrls);
    MIOS = []; M = {};
    Object.assign(E, { fondo: { k: 'o', id: 'aurora' }, favs: [], reloj: true, color: 'blanco' });
    sel = null; focoAntes = null; cerrarHoja(); aplicarFondo(); medirReloj(); render(); renderDetalle();
    const n = $('.nav [aria-selected="true"]'); if (n) n.focus({ preventScroll: true });
    avisito(t('listo'));
  }

  // ---------- Hojas (ventanitas dentro de la app) y avisos cortos ----------
  let focoAntes = null;
  function abrirHoja(html) {
    focoAntes = document.activeElement;
    hoja.innerHTML = html;
    hoja.setAttribute('aria-labelledby', 'hoja-t');
    hojaFondo.hidden = false; hoja.hidden = false;
    const b = $('button, a', hoja); if (b) b.focus({ preventScroll: true });
  }
  function cerrarHoja() {
    if (hoja.hidden) return;
    hoja.hidden = true; hojaFondo.hidden = true; hoja.innerHTML = '';
    if (focoAntes && focoAntes.focus && document.contains(focoAntes)) focoAntes.focus({ preventScroll: true });
  }
  function hojaPasar() {
    const it = item(E.fondo);
    const p2 = it.k === 'm' ? t('paso2m') : it.g ? t('paso2', { n: it.nombre }) : t('paso2p', { n: it.nombre });
    const pasos = ['<li><div>' + esc(t('paso1')) + '<br><a class="b-bajar" href="' + DESCARGA + '" target="_top">' + esc(t('bajar')) + '</a></div></li>', '<li><div>' + esc(p2) + '</div></li>'];
    if (MIOS.length) pasos.push('<li><div>' + esc(t('paso3')) + '<br><button type="button" class="b-sec" data-acc="bajarMios">' + I.bajar + esc(t('bajarMios', { n: MIOS.length })) + '</button></div></li>');
    abrirHoja('<h2 id="hoja-t">' + esc(t('pasar')) + '</h2><p>' + esc(t('pasarP')) + '</p><ol class="pasos">' + pasos.join('') + '</ol>' +
      '<div class="hoja-b"><button type="button" class="b-sec" data-acc="cerrarHoja">' + esc(t('listo')) + '</button></div>');
  }
  function hojaBorrar() {
    abrirHoja('<h2 id="hoja-t">' + esc(t('borrar')) + '</h2><p>' + esc(t('borrarP')) + '</p>' +
      '<div class="hoja-b"><button type="button" class="b-sec" data-acc="cerrarHoja">' + esc(t('cancelar')) + '</button><button type="button" class="b-peligro" data-acc="borrarSi">' + esc(t('borrarSi')) + '</button></div>');
  }
  let avisitoT = 0;
  function avisito(txt) {
    avisitoEl.textContent = txt;
    avisitoEl.classList.add('on');
    clearTimeout(avisitoT);
    avisitoT = setTimeout(() => avisitoEl.classList.remove('on'), 3800);
  }

  // ---------- La ventana: mover, cambiar tamaño, maximizar, minimizar y cerrar ----------
  let estadoApp = 'abierta';   // 'abierta' | 'cerraste' | 'minim'
  function ventanaInicial() {
    const W = innerWidth, H = innerHeight;
    const w = Math.round(Math.min(1180, Math.max(Math.min(660, W), W * 0.86)));
    let h = Math.round(Math.min(760, Math.max(Math.min(440, H), H * 0.84))), y = Math.round((H - h) / 2);
    // si cabe, la ventana empieza debajo del reloj grande, para que se vea completo (como en un escritorio de verdad)
    const rh = Math.min(H, W * 0.75), bajoReloj = Math.round(H * 0.16 + rh * 0.075 + 20);
    if (E.reloj && y < bajoReloj && H - bajoReloj - 16 >= 520) { y = bajoReloj; h = Math.min(h, H - y - 16); }
    return { x: Math.round((W - w) / 2), y, w, h, max: false };
  }
  /** Lo que se ve: la ventana guardada, ajustada a la pantalla de ahora (sin cambiar lo guardado: si la pantalla se achica
   *  un momento, al volver a agrandarse la ventana recupera su tamaño). */
  function ventanaVisible(suelta) {
    const v = E.vent, W = innerWidth, H = innerHeight;
    const w = Math.max(Math.min(640, W), Math.min(v.w, W)), h = Math.max(Math.min(420, H), Math.min(v.h, H));
    // al arrastrarla puede salirse un poco (siempre queda un pedazo para agarrarla); al abrir o cambiar el tamaño de la
    // pantalla, entra completa
    if (suelta) return { x: Math.min(Math.max(v.x, 120 - w), W - 120), y: Math.min(Math.max(v.y, 0), H - 56), w, h, max: v.max };
    return { x: Math.min(Math.max(v.x, 0), Math.max(0, W - w)), y: Math.min(Math.max(v.y, 0), Math.max(0, H - h)), w, h, max: v.max };
  }
  function ponerVentana(suelta) {
    const v = ventanaVisible(suelta);
    ventana.style.left = v.x + 'px'; ventana.style.top = v.y + 'px';
    ventana.style.width = v.w + 'px'; ventana.style.height = v.h + 'px';
    ventana.classList.toggle('max', v.max);
    $$('[data-acc="maximizar"]').forEach((b) => { b.setAttribute('aria-label', v.max ? t('restaurar') : t('maximizar')); b.title = b.getAttribute('aria-label'); });
  }
  let animT = 0;
  function maximizar() {
    ventana.classList.add('animar'); clearTimeout(animT);
    animT = setTimeout(() => ventana.classList.remove('animar'), 380);
    E.vent.max = !E.vent.max; ponerVentana(); guardar();
  }
  const esZonaArrastre = (el) => !!el.closest('[data-arrastre], .barra') && !el.closest('button, a, input, select, textarea, label, .tarjeta, .chips, .seg');
  ventana.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !esZonaArrastre(e.target) || E.vent.max) return;
    e.preventDefault();
    E.vent = ventanaVisible(true);
    const sx = e.clientX, sy = e.clientY, ox = E.vent.x, oy = E.vent.y;
    ventana.setPointerCapture(e.pointerId);
    ventana.classList.add('moviendo');
    const mover = (ev) => { E.vent.x = ox + ev.clientX - sx; E.vent.y = oy + ev.clientY - sy; ponerVentana(true); };
    const fin = () => {
      ventana.removeEventListener('pointermove', mover); ventana.removeEventListener('pointerup', fin); ventana.removeEventListener('pointercancel', fin);
      ventana.classList.remove('moviendo'); E.vent = ventanaVisible(true); guardar();
    };
    ventana.addEventListener('pointermove', mover); ventana.addEventListener('pointerup', fin); ventana.addEventListener('pointercancel', fin);
  });
  ventana.addEventListener('dblclick', (e) => { if (esZonaArrastre(e.target)) maximizar(); });
  redim.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    E.vent = ventanaVisible(true);
    const sx = e.clientX, sy = e.clientY, ow = E.vent.w, oh = E.vent.h;
    redim.setPointerCapture(e.pointerId);
    ventana.classList.add('moviendo');
    const mover = (ev) => { E.vent.w = ow + ev.clientX - sx; E.vent.h = oh + ev.clientY - sy; ponerVentana(true); };
    const fin = () => {
      redim.removeEventListener('pointermove', mover); redim.removeEventListener('pointerup', fin); redim.removeEventListener('pointercancel', fin);
      ventana.classList.remove('moviendo'); E.vent = ventanaVisible(true); guardar();
    };
    redim.addEventListener('pointermove', mover); redim.addEventListener('pointerup', fin); redim.addEventListener('pointercancel', fin);
  });

  function cerrarApp(modo) {
    if (estadoApp !== 'abierta') return;
    estadoApp = modo;
    cerrarHoja(); cerrarDetalle(); salirGrande();
    mostrarAviso(modo);
    if (esAndroid()) {
      app.classList.add('cerrando');
      setTimeout(() => { app.classList.remove('cerrando'); if (estadoApp !== 'abierta') app.classList.add('cerrada'); }, 240);
    } else if (modo === 'minim') {
      const r = ventana.getBoundingClientRect(), a = aviso.getBoundingClientRect();
      ventana.style.setProperty('--mx', Math.round(a.left + a.width / 2 - (r.left + r.width / 2)) + 'px');
      ventana.style.setProperty('--my', Math.round(a.top + a.height / 2 - (r.top + r.height / 2)) + 'px');
      ventana.classList.add('minimizando');
      setTimeout(() => { ventana.classList.remove('minimizando'); if (estadoApp !== 'abierta') ventana.hidden = true; }, 440);
    } else {
      ventana.classList.add('cerrando');
      setTimeout(() => { ventana.classList.remove('cerrando'); if (estadoApp !== 'abierta') ventana.hidden = true; }, 210);
    }
  }
  function abrirApp() {
    if (estadoApp === 'abierta') return;
    estadoApp = 'abierta';
    aviso.hidden = true;
    if (esAndroid()) {
      app.classList.remove('cerrada', 'cerrando');
      app.classList.add('abriendo');
      setTimeout(() => app.classList.remove('abriendo'), 320);
    } else {
      ventana.classList.remove('cerrando', 'minimizando');
      ventana.hidden = false;
      ventana.classList.add('abriendo');
      setTimeout(() => ventana.classList.remove('abriendo'), 300);
    }
    const n = $('.nav [aria-selected="true"]'); if (n) n.focus({ preventScroll: true });
  }
  function mostrarAviso(modo) {
    $('#aviso-t').textContent = t(modo === 'minim' ? 'minim' : 'cerraste');
    $('#aviso-p').textContent = t('abrir');
    aviso.hidden = false;
    // vuelve a correr la animación de entrada
    aviso.style.animation = 'none'; void aviso.offsetWidth; aviso.style.animation = '';
    ponerAviso();
    aviso.focus({ preventScroll: true });
  }
  /** En Android (celular dibujado), el aviso va al lado del celular; si no cabe, al otro lado o abajo. */
  function ponerAviso() {
    if (aviso.hidden) return;
    aviso.style.left = ''; aviso.style.top = '';
    if (!esAndroid() || document.body.classList.contains('cel')) return;
    const r = telefono.getBoundingClientRect(), a = aviso.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    let x = r.right + 24, y = r.top + r.height / 2 - a.height / 2;
    if (x + a.width > W - 12) x = r.left - 24 - a.width;
    if (x < 12) { x = Math.max(12, Math.min(W - a.width - 12, r.left + r.width / 2 - a.width / 2)); y = Math.min(H - a.height - 16, r.bottom + 14); }
    aviso.style.left = Math.round(x) + 'px';
    aviso.style.top = Math.round(Math.max(12, Math.min(H - a.height - 12, y))) + 'px';
  }
  aviso.addEventListener('click', abrirApp);

  // ---------- El celular (Android): fijo en el centro (un celular no se arrastra como una ventana) ----------
  function ponerTelefono() {
    if (document.body.classList.contains('cel')) { telefono.style.removeProperty('--tw'); return; }
    const W = innerWidth, H = innerHeight;
    const tw = Math.round(Math.min(Math.min(H * 0.9, 900) / 2.08, W * 0.9, 430));
    telefono.style.setProperty('--tw', tw + 'px');
    telefono.style.left = Math.round((W - tw) / 2) + 'px';
    telefono.style.top = Math.round((H - tw * 2.08) / 2) + 'px';
  }
  gestos.addEventListener('click', () => cerrarApp('cerraste'));

  // ---------- Mac / Windows / Android ----------
  function cambiarComo(p) {
    salirGrande();   // el fondo temporal de «Ver en grande» nunca se guarda
    const cel = esCel();
    if (COMOS.includes(p)) E.como = p;
    piel = cel ? 'android' : E.como;
    p = piel;
    document.body.classList.remove('mac', 'win', 'android');
    document.body.classList.add(p);
    document.body.classList.toggle('cel', cel);
    if (p === 'android') {
      if (app.parentNode !== pantalla) pantalla.insertBefore(app, gestos);
      telefono.hidden = false;
      ventana.hidden = true;
      app.classList.toggle('cerrada', estadoApp !== 'abierta');
      ponerTelefono();
    } else {
      if (app.parentNode !== ventana) ventana.insertBefore(app, redim);
      app.classList.remove('cerrada', 'cerrando', 'abriendo');
      telefono.hidden = true;
      ventana.hidden = estadoApp !== 'abierta';
      ponerVentana();
    }
    cerrarDetalle();
    aplicarFondo(); medirReloj(); render(); renderDetalle(); ponerAviso(); guardar();
  }

  // ---------- Ver en grande (la app se esconde un momento) ----------
  let enGrande = false, fondoAntes = null, pistaT = 0;
  function verGrande(itTemp) {
    if (enGrande) return;
    enGrande = true;
    if (itTemp && !esPuesto(itTemp)) { fondoAntes = E.fondo; E.fondo = { k: itTemp.k, id: itTemp.id, ...(bloqueado(itTemp) ? { foto: true } : {}) }; aplicarFondo(); }
    esc_.classList.add('grande');
    pista.textContent = t('volver'); pista.hidden = false; pista.classList.remove('fuera');
    clearTimeout(pistaT);
    pistaT = setTimeout(() => pista.classList.add('fuera'), 2600);
    setTimeout(() => { document.addEventListener('click', salirGrandeEv, true); document.addEventListener('keydown', salirGrandeEv, true); }, 60);
  }
  function salirGrandeEv(e) { e.preventDefault(); e.stopPropagation(); salirGrande(); }
  function salirGrande() {
    if (!enGrande) return;
    enGrande = false;
    document.removeEventListener('click', salirGrandeEv, true);
    clearTimeout(pistaT);
    document.removeEventListener('keydown', salirGrandeEv, true);
    esc_.classList.remove('grande');
    pista.hidden = true;
    if (fondoAntes) { E.fondo = fondoAntes; fondoAntes = null; aplicarFondo(); }
  }

  // ---------- Pantalla completa del navegador ----------
  const puedeCompleta = !!(document.fullscreenEnabled && document.documentElement.requestFullscreen);
  function textoCompleta() {
    bCompleta.hidden = !puedeCompleta;
    const txt = document.fullscreenElement ? t('completaNo') : t('completa');
    bCompleta.setAttribute('aria-label', txt); bCompleta.title = txt;
  }
  function alternarCompleta() {
    if (!puedeCompleta) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
  }
  document.addEventListener('fullscreenchange', textoCompleta);

  // ---------- Clics y teclas ----------
  function accion(acc, el) {
    const it = itemDeKey(sel) || item(E.fondo);
    switch (acc) {
      case 'cerrar': return cerrarApp('cerraste');
      case 'minimizar': return cerrarApp('minim');
      case 'maximizar': return maximizar();
      case 'agregar': return archivo.click();
      case 'pasar': return hojaPasar();
      case 'completa': return alternarCompleta();
      case 'grande': return verGrande();
      case 'grandeSel': return verGrande(it);
      case 'sig': return siguiente();
      case 'poner': return poner(it);
      case 'foto': return poner(it, true);
      case 'fav': return alternarFav(it);
      case 'quitar': return quitar(it);
      case 'cerrarDetalle': return cerrarDetalle();
      case 'cerrarHoja': return cerrarHoja();
      case 'bajarMios': return bajarMios();
      case 'borrar': return hojaBorrar();
      case 'borrarSi': return borrarTodo();
      case 'reloj': E.reloj = !E.reloj; guardar(); medirReloj(); render(); if (el) { const b = $('[data-acc="reloj"]', vista); if (b) b.focus(); } return;
      default:
    }
  }
  app.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="comprar.html"], a[href*="ko-fi.com/"]');
    if (a && navigator.sendBeacon) { try { navigator.sendBeacon(WORKER + '/aviso/clic', JSON.stringify({ o: 'web' })); } catch (x) { /* nada */ } }
    const v = e.target.closest('[data-vista]'); if (v) { irA(v.dataset.vista); cerrarDetalle(); return; }
    const tj = e.target.closest('.tarjeta[data-ref]'); if (tj) { elegir(tj.dataset.ref); return; }
    const f = e.target.closest('[data-filtro]'); if (f) { filtro = f.dataset.filtro; render(); return; }
    const c = e.target.closest('[data-como]'); if (c && !c.disabled) { cambiarComo(c.dataset.como); return; }
    const col = e.target.closest('[data-color]'); if (col) { E.color = col.dataset.color; guardar(); medirReloj(); render(); const b = $('[data-color="' + E.color + '"]', vista); if (b) b.focus(); return; }
    const b = e.target.closest('[data-acc]'); if (b) { accion(b.dataset.acc, b); return; }
    // tocar fuera del panel suelto lo cierra
    if (detalle.classList.contains('abierto') && detalleSuelto() && !e.target.closest('#detalle')) cerrarDetalle();
  });
  app.addEventListener('dblclick', (e) => {
    const tj = e.target.closest('.tarjeta[data-ref]');
    if (tj) { const it = itemDeKey(tj.dataset.ref); if (it && !bloqueado(it)) poner(it); }
  });
  hojaFondo.addEventListener('click', cerrarHoja);
  hoja.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const fs = $$('button:not(:disabled), a[href], input, select', hoja);
    if (!fs.length) return;
    const i = fs.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); fs[fs.length - 1].focus(); }
    else if (!e.shiftKey && i === fs.length - 1) { e.preventDefault(); fs[0].focus(); }
  });
  $('.barra').addEventListener('click', (e) => { const b = e.target.closest('[data-acc]'); if (b) accion(b.dataset.acc, b); });
  app.addEventListener('change', (e) => {
    if (e.target.id === 'sel-idioma' && TX[e.target.value]) {
      L = e.target.value;
      try { localStorage.setItem('mirageLang', L); } catch (x) { /* nada */ }
      aplicarTextos(); pintarReloj(); aplicarFondo(); render(); renderDetalle();
      const s = $('#sel-idioma'); if (s) s.focus();
    }
  });
  buscar.addEventListener('input', () => { busq = buscar.value; render(); vista.scrollTop = 0; });
  archivo.addEventListener('change', () => { agregarArchivos(archivo.files); archivo.value = ''; });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!hoja.hidden) { cerrarHoja(); return; }
    if (detalle.classList.contains('abierto') && detalleSuelto()) { cerrarDetalle(); return; }
    if (busq) { busq = ''; buscar.value = ''; render(); }
  });
  // flechas en la barra lateral (tablist)
  lado.addEventListener('keydown', (e) => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const bs = $$('.nav [data-vista]'), i = bs.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const n = bs[(i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length];
    irA(n.dataset.vista); n.focus();
  });

  // soltar archivos en cualquier parte de la pantalla
  let arrastres = 0;
  const traeArchivos = (e) => e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');
  window.addEventListener('dragenter', (e) => { if (!traeArchivos(e)) return; e.preventDefault(); arrastres++; if (estadoApp === 'abierta') soltarEl.hidden = false; });
  window.addEventListener('dragleave', (e) => { if (!traeArchivos(e)) return; arrastres = Math.max(0, arrastres - 1); if (!arrastres) soltarEl.hidden = true; });
  window.addEventListener('dragover', (e) => { if (traeArchivos(e)) e.preventDefault(); });
  window.addEventListener('drop', (e) => {
    if (!traeArchivos(e)) return;
    e.preventDefault(); arrastres = 0; soltarEl.hidden = true;
    agregarArchivos(e.dataTransfer.files);
  });

  // ---------- Tamaño de la pantalla ----------
  let rTimer = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(rTimer);
    rTimer = requestAnimationFrame(() => {
      const cel = esCel();
      if (cel !== document.body.classList.contains('cel') || (cel && piel !== 'android')) { cambiarComo(E.como); return; }
      if (esAndroid()) ponerTelefono(); else ponerVentana();
      aplicarFondo(); medirReloj(); ponerAviso();
    });
  });

  // ---------- Empezar ----------
  async function iniciar() {
    L = elegirIdioma();
    cargar();
    const q = new URLSearchParams(location.search).get('como');
    const qc = q === 'windows' ? 'win' : q;
    if (COMOS.includes(qc)) E.como = qc;
    if (!E.como) {
      const ua = navigator.userAgent || '', pl = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
      E.como = /Android|iPhone|iPad|iPod/i.test(ua) || (/Mac/i.test(pl) && navigator.maxTouchPoints > 1) ? 'android' : /Win/i.test(pl) || /Windows/i.test(ua) ? 'win' : /Mac/i.test(pl) || /Mac OS X/i.test(ua) ? 'mac' : 'win';
    }
    if (!E.vent) E.vent = ventanaInicial();
    lado.setAttribute('data-arrastre', '');
    await cargarMios();
    aplicarTextos();
    pintarReloj();
    cambiarComo(E.como);
    document.body.classList.remove('cargando');
    esc_.classList.add('intro');
    setTimeout(() => esc_.classList.remove('intro'), 1800);
    if (!esAndroid()) { ventana.classList.add('abriendo'); setTimeout(() => ventana.classList.remove('abriendo'), 900); }
    setInterval(tic, 1000);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(medirReloj);
  }
  iniciar();
})();
