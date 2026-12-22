// Mirage Wallpapers – script de la página (antes estaba dentro de index.html).
// Está en un archivo aparte para que la Content-Security-Policy pueda prohibir todo JavaScript en línea
// (script-src 'self'). No uses innerHTML/insertAdjacentHTML/eval: la página activa Trusted Types y fallarían.
// Para crear elementos usa el ayudante el() de abajo y textContent.

/* ======================= AJUSTES QUE PUEDES CAMBIAR ======================= */
// VIDEO DE PORTADA: solo Originales de Mirage (hechos por código). Vacío ("") = se oculta el video de la portada.
var VIDEO_PORTADA = "img/portada.mp4";
// TESTIMONIOS: vacío a propósito. Pon SOLO opiniones REALES (con nombre o usuario). NUNCA inventarlas.
var TESTI_TITULO = "";   /* ej: "Lo que dice la gente" */
var TESTIMONIOS = [
  /* { nombre: "@juanito", texto: "Mi Mac quedo viva, brutal." }, */
];
// CONTACTO: cuando tengas correo, ponlo aquí (ej. 'hola@tudominio.com') y aparece en el pie.
var CONTACTO = 'miragewallpapers.soporte@gmail.com';
// FUENTES: páginas que nos dieron permiso para usar sus fondos. Agrega SOLO las que te autorizaron. {nombre, url (https)}.
var FUENTES = [
  { nombre: 'DesktopHut', url: 'https://www.desktophut.com' },
  { nombre: 'Coverr', url: 'https://coverr.co/?utm_source=mirage_wallpapers&utm_medium=referral&utm_campaign=api' }
];
/* ========================================================================= */

var I18N = {};   // textos de los idiomas nuevos (i18n.json); el asistente también los lee (window.I18N)

(function () {
  'use strict';
  var SVG = 'http://www.w3.org/2000/svg';
  /** Crea un elemento: el('a', {href: '...', class: 'x'}, [hijos o textos]). Los textos van siempre como texto, nunca como HTML. */
  function el(tag, attrs, kids) {
    var e = /^(svg|path|g|rect|circle)$/.test(tag) ? document.createElementNS(SVG, tag) : document.createElement(tag);
    for (var k in (attrs || {})) if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k]);
    (kids || []).forEach(function (c) { if (c != null) e.append(c); });
    return e;
  }
  function icono(d, size, extra) {
    return el('svg', Object.assign({ 'aria-hidden': 'true', width: size, height: size, viewBox: '0 0 24 24' }, extra || {}), [el('path', { d: d })]);
  }
  var $ = function (id) { return document.getElementById(id); };

  // Tipografías: la hoja de Google Fonts se pide sin bloquear el dibujo (media="print") y aquí se activa.
  var gf = $('gf'); if (gf) gf.media = 'all';

  // Video de portada
  (function () { var f = $('hero-vid'), v = $('video-portada'); if (!f || !v) return;
    if (!VIDEO_PORTADA) { f.hidden = true; return; }
    if (v.getAttribute('src') !== VIDEO_PORTADA) v.src = VIDEO_PORTADA; })();

  // Testimonios reales (si hay)
  (function () {
    if (!TESTIMONIOS.length) return;
    $('testi-title').textContent = TESTI_TITULO || '';
    TESTIMONIOS.forEach(function (t) {
      $('testi-cards').append(el('figure', { class: 'testi' }, [el('blockquote', {}, [el('p', {}, [String(t.texto)])]), el('figcaption', {}, [String(t.nombre)])]));
    });
    $('testi-sec').hidden = false;
  })();

  var IDI = ['es', 'en', 'pt', 'it', 'fr', 'de', 'ru', 'ja', 'ko', 'zh'], abierta = 0;
  var LANG = null;
  try { LANG = localStorage.getItem('mirageLang'); } catch (_) {}
  LANG = LANG || (navigator.language || 'es').slice(0, 2);
  if (IDI.indexOf(LANG) < 0) LANG = 'en';
  var en = LANG !== 'es';
  var TX = {};
  // título y descripción de la pestaña (y de Google): en español quedan los del HTML; en los demás idiomas, el lema del pie
  var META = document.querySelector('meta[name="description"]'), META0 = { t: document.title, d: META ? META.content : '' };

function render() {
  var t = en ? {
      lang: 'ES', navCta: 'Download free', navF: 'Features', navQ: 'Questions', badge: 'For Mac, Windows and Android', h1a: 'Your screen,', h1b: 'alive.',
      sub: "Mirage Wallpapers is a live wallpaper app for Mac, Windows, Android and Linux. Anime, cars, landscapes or your own videos, in motion and lightweight.",
      vsKick: "COMPARE", vsH: "Mirage Wallpapers vs. other live wallpaper apps", vsP: "Where each one runs and what it costs, according to their official pages (December 2026).", vsApp: "App", vsPlat: "Platforms", vsPrecio: "Price", vsAbierto: "Open source", vsMir: "Free · Pro: 2.99 USD once", vsGratis: "Free", vsSteam: "One-time purchase on Steam", vsWeAnd: "Windows (plus an Android app that receives wallpapers from the PC)", dlLinux: "Download for Linux", linS: "Linux: .deb, Arch or any distro (see how)", lin1: "Ubuntu 24.04 or newer, Debian 13, Linux Mint 22 or Pop!_OS 24.04: download the .deb and type in the terminal:", lin2: "Arch, Manjaro or EndeavourOS: download the PKGBUILD into an empty folder and type:", lin3: "Other distros (Fedora, openSUSE…): first install GTK 4, libadwaita, gtk-layer-shell, GStreamer and PyGObject; then download the .tar.gz, extract it and run:", lin4: "On Hyprland, Sway or i3, add this line to your config so the wallpaper starts on its own:", lin5: "Needs GTK 4.10 and libadwaita 1.4 or newer: Ubuntu 22.04, Mint 21, Zorin OS 17 and Debian 12 aren’t supported yet. Works on Wayland (Hyprland, Sway, KDE) and X11; exploring inside the app needs WebKitGTK 6.", linKick: "NEW: ON LINUX", linH: "Mirage is now on Linux", linP: "The same app as on Mac and Windows: Originals that change with the time of day, your own videos, Explore and the big clock, behind your windows on Hyprland, Sway, KDE or GNOME.", linChip: "Ubuntu 24.04+, Debian 13, Arch and more · Wayland and X11", altLinux: "The Mirage app on Linux, with the Aurora wallpaper behind it", dlMac: 'Download for Mac', dlAndroid: 'Download for Android', s1: 'quality', s2: 'ads', s3: 'languages', free: 'Version 4.5.2 · Free · No account needed · macOS 13+, Windows 10/11 and Android 8+',
      macKick: 'ON YOUR MAC', macH: 'Wallpapers that move behind your desktop', macP: 'Filters like black & white, zoom and position, a screen saver with your wallpaper, a mini floating window and keyboard shortcuts. It pauses on its own while you game.',
      featH: 'Everything you need', andKick: 'ON YOUR PHONE', andH: 'Made for your phone', andP: 'Full-screen wallpapers, ready for your phone. Find more in “Explore” or use your own videos.',
      uniH: 'What makes Mirage different', uni1h: 'Living wallpapers.', uni1: 'The same scene changes on its own with the time of day: sunrise, day, sunset and night.', uni2h: 'Mirage Originals.', uni2: 'Wallpapers made for Mirage, lightweight and perfectly looped.', uni3h: 'Mac, PC, Android and browser with one code.', uni3: 'Pro works on 1 Mac, 1 PC (Windows or Linux), 1 Android and 1 browser with the Firefox extension.', uni4h: 'Gentle on your battery.', uni4: 'It pauses while you game, on battery and when you can\'t see the desktop.', cmp7: 'Mirage Originals', cmp8: 'Living wallpapers (change with the time of day)', cmp9: 'Free 3-day Pro trial', cmp9a: 'Once per device', demoH: 'See it move', cmpH: 'Free vs Pro', cmpFree: 'Free', cmp1: 'Animated wallpapers on Mac, Windows and Android', cmp2: 'Gallery, sections and favorites', cmp3: 'Pause while gaming and on battery', cmp4: 'Watermark', cmpSi: 'Yes', cmpNo: 'No', cmp5: 'Devices', cmp5a: 'No limit', cmp5b: 'Up to 4 with one code: 1 Mac, 1 PC, 1 Android and 1 browser', extNota: 'New: Mirage for Firefox, animated wallpapers on every new tab', cmp6: 'Price', cmp6b: '2.99 USD once', proH: 'No watermark. Forever.', proP: 'You can use the app for free, with 3 Originals. Pro removes the “Mirage · free version” mark, adds 17 exclusive Originals and supports an independent developer.', pro1: 'No watermark, forever', pro2: '17 exclusive Originals made for Mirage, with living wallpapers that change on their own with the time of day', pro3: 'One code for 1 Mac, 1 PC, 1 Android and 1 browser', pro4: 'One-time payment, no subscription · refund within 14 days', pro5: 'Try it free for 3 days in the app (once per device)', proPago: 'one time', proBtn: 'Buy Mirage Pro', proNota: 'Secure payment with Ko-fi · the code arrives by email, then paste it in the app', priv: 'Privacy', term: 'Terms', codigoPerdido: 'Didn’t get your code?', faqH: 'Questions', endH: 'Bring your screen to life', endP: 'Free to try on Mac, Windows and Android.', foot: '© 2026 Mirage Wallpapers', foot2: 'Made with ♥ by an independent developer',
      appKick: 'THE APP INSIDE', appH: 'Truly simple', appP: 'Pick a wallpaper, tap it, done. Everything else is one tap away.', appC1: 'The Originals, made for Mirage', appC2: 'One tap and it\'s your wallpaper', appC3: 'Clear settings, no hassle', altOri: 'Mirage Originals on Android', altDet: 'The Aurora wallpaper with the Set as wallpaper button', altSet: 'Mirage settings on Android', altHome: 'Mirage home screen on Android', altDetail: 'A live wallpaper preview on Android', altMac: 'Mirage on a Mac desktop', altAdd: 'Adding wallpapers by section', altGallery: 'Gallery with moving thumbnails',
      skip: 'Skip to content', mac5: "Still won’t open? Open the Terminal app, paste this command and press Enter:", setKick: "ON YOUR DESK", setH: "This is how it looks on your desk", setP: "The night lake with the big clock, in a warm setup or a dark one.", setC1: "Warm", setC2: "Dark", setNota: "Example images: the wallpaper and clock are the app’s own.", setA1: "Warm desk with the night lake wallpaper and Mirage’s clock", setA2: "Dark desk with the night lake wallpaper and Mirage’s clock",  lanz: 'Launch price · until January 31', antes: 'was 4.99 USD', navMain: 'Main', navHome: 'Mirage – home', dlWin: 'Download for Windows', alsoFor: 'Also for', winS: 'First time on Windows: “More info” → “Run anyway”', win1: 'Download Mirage-Wallpapers.exe and open it. Nothing to install: it is the whole app.', win2: 'If “Windows protected your PC” appears, tap “More info” and then “Run anyway”.', win3: 'It only happens the first time: Windows warns because the app is not signed with a paid certificate yet. Download it only from this page.', heroPro: 'No watermark? Mirage Pro: 2.99 USD, one-time payment', iosNota: 'Mirage isn\'t available for iPhone or iPad yet. Download it on your Mac, Windows PC or Android phone.', demoBtn: 'Try it right here, no install needed', sigue: 'New wallpapers every day on', footCont: 'Contact', footMail: 'Email',
      macS: 'First time on Mac: right-click → Open (see steps)', mac1: 'Open the .dmg and drag Mirage to Applications.', mac2: 'In Applications, right-click (or Control-click) Mirage → Open, then confirm with “Open”.', mac3: 'No “Open” option? (macOS 15 or newer) Go to System Settings → Privacy & Security, scroll to the bottom and click “Open Anyway”.', mac4: 'It only happens the first time: Apple warns you because the app isn\'t notarized.',
      andS: 'Android: how to install the APK', andI1: 'Download the .apk file from this page and open it.', andI2: 'If Android says it can\'t install apps from this source, tap “Settings” and turn on “Allow from this source” for your browser.', andI3: 'Go back and tap “Install”. If Play Protect shows a warning, tap “More details” → “Install anyway”. Mirage isn\'t on Google Play: download it only from this page.',
      pfH: 'Facts you can check', pfP: 'Mirage is new and made by an independent developer. Instead of reviews, here\'s what you\'ll find in the app.', pf1: 'Originals made for Mirage (3 free)', pf2: 'living wallpapers that change with the time of day', pf4: 'accounts, ads or tracking', pf5: 'for Pro, one time', pf6: 'days to ask for a Pro refund', pf7: 'spots with one Pro code (Mac, PC, Android and browser)',
      vidPause: 'Pause video', vidPlay: 'Play video', animPause: 'Pause animations', animPlay: 'Resume animations', portH: 'Mirage Originals in motion', ariaShots: 'App screenshots', ariaLang: 'Language',
      ariaPortada: 'Video: the same mountain landscape goes from sunrise to day, sunset and night; then forest, clouds, aurora and fireflies. All are Mirage Originals.', ariaDemo: 'Short video: Mirage animated wallpapers in motion', ariaVivo: 'Short video: the same wallpaper changes from sunrise to day, sunset and night',
      fuentes: 'Some wallpapers are used with permission from:',
      stmtH: "Your wallpaper, in motion", stmt: "Your wallpaper is no longer a still photo. It moves, changes with the time of day and pauses on its own while you game.", oriKick: "MIRAGE ORIGINALS", oriH: "Scenes made for Mirage", oriP: "Drawn with code, lightweight and perfectly looped. 3 come free and 17 exclusive ones come with Pro.", oriAlt: "Mirage Original:", o1: "Sunrise", o2: "Day", o3: "Sunset", o4: "Night", o5: "Forest", o6: "Clouds", o7: "Aurora", o8: "Fireflies", pfKick: "NO FINE PRINT", uniKick: "LIVING WALLPAPERS", uniP: "The same scene follows your day: it changes on its own with the time of day, without you lifting a finger.", tlAria: "Times of day", macP2: "Mirage puts the wallpaper behind your windows and stays in the menu bar, out of the way.", macL1: "Filters, zoom and position", macL2: "Screen saver with your wallpaper", macL3: "Mini floating window", macL4: "Keyboard shortcuts", macChip: "macOS 13+ · Intel & Apple Silicon", andChip: "Android 8 or newer", demoKick: "IN MOTION", demoP: "Anime, cars, landscapes or your own videos: pick one and it comes alive behind your apps.", featKick: "FEATURES", featP: "What you expect from a wallpaper app, plus the details that make it comfortable every day.", cmpKick: "COMPARE", cmpP: "The free version includes 3 Originals. Pro removes the watermark and adds 17 exclusive Originals.", faqKick: "HELP", faqP: "Don't see your question? Ask the assistant: it knows Mirage and almost any topic (except code), answers up to 6 questions a day and doesn't store what you type.", faqBtn: "Ask the assistant", footDesc: "Animated wallpapers for Mac, Windows and Android. Try it free, no account and no ads.", footProd: "Product", footLegal: "Legal", footDl: "Download", wemLink: "Looking for Wallpaper Engine for Mac? Read this", wemFoot: "Wallpaper Engine for Mac", navN: "What's new", badgeNew: "New", badge4: "Mirage 4.4: update with one tap", relKick: "MAC AND WINDOWS", relH: "Your day, on top of your wallpaper", relP: "A big clock in futuristic letters over your animated wallpaper: the day, the date and the time. It updates on its own and fades when the day changes. On Mac and Windows.", relChip: "Mac and Windows only · turn it on in Settings", relNote: "Live example with your device's time", relAria: "Example of the big clock over an animated wallpaper: a lake at night with the moon", novKick: "WHAT'S NEW", novH: "What's new in Mirage 4.4", novP: "Now it updates with one tap, plus everything from 4.0.", novG1: "In every app", novG2: "Mac and Windows", novG3: "Android", n1h: "Welcome screen and guided tour", n1: "The first time, it shows you what Mirage is with a moving wallpaper behind, then walks you through button by button. Replay it anytime from Settings.", n2h: "A cleaner design", n2: "Pure black, neutral greys and white buttons, with a single blue accent.", n3h: "AI assistant", n3: "Answers up to 6 questions per person per day. After that, it keeps helping you with the app's guide.", n4h: "Big clock on your wallpaper", n4: "The day in futuristic letters, the date and the time over your wallpaper. Turn it on in Settings.", n5h: "Delete many wallpapers at once", n5: "“Select” (or ⌘/Ctrl + click) and “Delete”, with a single confirmation.", n6h: "MoeWalls downloads", n6: "Wallpapers from MoeWalls now download and set properly.", n7h: "Mac: wallpapers ready on their own", n7: "Online wallpapers download themselves when you set them, and very heavy videos are optimized for your screen automatically.", n8h: "Mac: nothing interrupts your game", n8: "While you play, Mirage doesn't pop up notices over the game: it shows them when you're back.", n9h: "Your wallpaper, always showing", n9: "No more black or half-screen wallpaper: if the video takes a while, you see the wallpaper's photo and Mirage retries on its own.", n10h: "If your phone removes your wallpaper, it tells you", n10: "Put it back with a single tap.", n11h: "Glass bottom bar", n11: "Slide your finger along the bottom bar and the bubble follows you.", n12h: "Update with one tap", n12: "When a new version is out, a button shows up. Tap it and it installs itself, verified, keeping your wallpapers and Pro.", cmpBuy: "Buy Pro",
      badgeDemo: "Try it on the web, no install", demoCta: "Try it right here", diaH: "Your wallpaper, in step with your day", ahora: "Now"
    } : {
      lang: 'EN', navCta: 'Descarga gratuita', navF: 'Funciones', navQ: 'Preguntas', badge: 'Para Mac, Windows y Android', h1a: 'Tu pantalla,', h1b: 'viva.',
      sub: "Mirage Wallpapers es una app de fondos de pantalla animados para Mac, Windows, Android y Linux. Anime, carros, paisajes o tus propios videos: en movimiento y livianos.",
      vsKick: "COMPARA", vsH: "Mirage Wallpapers frente a otras apps de fondos animados", vsP: "Dónde funciona cada una y cuánto cuesta, según sus páginas oficiales (diciembre de 2026).", vsApp: "App", vsPlat: "Plataformas", vsPrecio: "Precio", vsAbierto: "Código abierto", vsMir: "Gratuita · Pro: 2.99 USD una vez", vsGratis: "Gratuita", vsSteam: "Pago único en Steam", vsWeAnd: "Windows (y una app de Android que recibe los fondos desde el PC)", dlLinux: "Descargar para Linux", linS: "Linux: .deb, Arch o cualquier distro (ver cómo)", lin1: "Ubuntu 24.04 o más nuevo, Debian 13, Linux Mint 22 o Pop!_OS 24.04: descarga el .deb y en la terminal escribe:", lin2: "Arch, Manjaro o EndeavourOS: descarga el PKGBUILD en una carpeta vacía y escribe:", lin3: "Otra distro (Fedora, openSUSE…): instala antes GTK 4, libadwaita, gtk-layer-shell, GStreamer y PyGObject; luego descarga el .tar.gz, descomprímelo y corre:", lin4: "En Hyprland, Sway o i3 agrega esta línea a tu configuración para que el fondo arranque solo:", lin5: "Necesita GTK 4.10 y libadwaita 1.4 o más nuevos: Ubuntu 22.04, Mint 21, Zorin OS 17 y Debian 12 todavía no sirven. Funciona en Wayland (Hyprland, Sway, KDE) y X11; Explorar dentro de la app necesita WebKitGTK 6.", linKick: "NUEVO: EN LINUX", linH: "Mirage ya está en Linux", linP: "La misma app que en Mac y Windows: Originales que cambian con la hora, tus propios videos, Explorar y el reloj grande, detrás de tus ventanas en Hyprland, Sway, KDE o GNOME.", linChip: "Ubuntu 24.04+, Debian 13, Arch y más · Wayland y X11", altLinux: "La app de Mirage en Linux, con el fondo Aurora detrás", dlMac: 'Descargar para Mac', dlAndroid: 'Descargar para Android', s1: 'calidad', s2: 'anuncios', s3: 'idiomas', free: 'Versión 4.5.2 · Gratuita · Sin crear cuenta · macOS 13+, Windows 10/11, Android 8+ y Linux',
      macKick: 'EN TU MAC', macH: 'Fondos que se mueven detrás de tu escritorio', macP: 'Filtros como blanco y negro, zoom y posición, protector de pantalla con tu fondo, ventana mini flotante y atajos de teclado. Se pausa solo cuando juegas.',
      featH: 'Todo lo que necesitas', andKick: 'EN TU CELULAR', andH: 'Hecha para tu celular', andP: 'Fondos a pantalla completa, listos para tu celular. Busca más en «Explorar» o usa tus propios videos.',
      uniH: 'Lo que hace única a Mirage', uni1h: 'Fondos vivos.', uni1: 'La misma escena cambia sola con la hora real: amanecer, día, atardecer y noche.', uni2h: 'Mirage Originales.', uni2: 'Fondos hechos para Mirage, livianos y en bucle perfecto.', uni3h: 'Mac, PC, Android y navegador con un solo código.', uni3: 'El Pro sirve en 1 Mac, 1 PC (Windows o Linux), 1 Android y 1 navegador con la extensión de Firefox.', uni4h: 'Cuida tu batería.', uni4: 'Se pausa al jugar, con batería y cuando no se ve el escritorio.', cmp7: 'Mirage Originales', cmp8: 'Fondos vivos (cambian con la hora)', cmp9: 'Prueba gratuita de Pro por 3 días', cmp9a: 'Una vez por equipo', demoH: 'Míralo en movimiento', cmpH: 'Gratuita vs Pro', cmpFree: 'Gratuita', cmp1: 'Fondos animados en Mac, Windows y Android', cmp2: 'Galería, secciones y favoritos', cmp3: 'Pausa al jugar y con batería', cmp4: 'Marca de agua', cmpSi: 'Sí', cmpNo: 'No', cmp5: 'Equipos', cmp5a: 'Sin límite', cmp5b: 'Hasta 4 con un solo código: 1 Mac, 1 PC, 1 Android y 1 navegador', extNota: 'Nuevo: Mirage para Firefox, fondos animados en cada pestaña nueva', cmp6: 'Precio', cmp6b: '2.99 USD una vez', proH: 'Sin marca de agua. Para siempre.', proP: 'La app es gratuita y trae 3 Originales. El Pro quita la marca de agua, suma 17 Originales exclusivos y apoya a un desarrollador independiente.', pro1: 'Sin marca de agua, para siempre', pro2: '17 Originales exclusivos hechos para Mirage, con fondos vivos que cambian solos con la hora', pro3: 'Un código para 1 Mac, 1 PC, 1 Android y 1 navegador', pro4: 'Pago único, sin suscripción · reembolso en 14 días', pro5: 'Prueba gratuita de 3 días desde la app (una vez por equipo)', proPago: 'una sola vez', proBtn: 'Comprar Mirage Pro', proNota: 'Pago seguro con Ko-fi · el código te llega por correo y lo pegas en la app', priv: 'Privacidad', term: 'Términos', codigoPerdido: '¿No te llegó tu código?', faqH: 'Preguntas', endH: 'Dale vida a tu pantalla', endP: 'Gratuita para probar en Mac, Windows, Android y Linux.', foot: '© 2026 Mirage Wallpapers', foot2: 'Hecho con ♥ por un desarrollador independiente',
      appKick: 'LA APP POR DENTRO', appH: 'Simple de verdad', appP: 'Elige un fondo, tócalo y listo. Todo lo demás está a un toque.', appC1: 'Los Originales, hechos para Mirage', appC2: 'Un toque y es tu fondo', appC3: 'Ajustes claros, sin enredos', altOri: 'Los fondos Originales de Mirage en Android', altDet: 'Detalle del fondo Aurora con el botón Poner de fondo', altSet: 'Ajustes de Mirage en Android', altHome: 'Pantalla de inicio de Mirage en Android', altDetail: 'Vista previa de un fondo animado en Android', altMac: 'Mirage en el escritorio de una Mac', altAdd: 'Agregar fondos por sección', altGallery: 'Galería con miniaturas en movimiento',
      skip: 'Saltar al contenido', mac5: "¿Sigue sin abrir? Abre la app Terminal, pega este comando y presiona Enter:", setKick: "EN TU ESCRITORIO", setH: "Así se ve en tu escritorio", setP: "El lago de noche con el reloj grande, en un setup cálido o en uno oscuro.", setC1: "Cálido", setC2: "Oscuro", setNota: "Imágenes de ejemplo: el fondo y el reloj son los de la app.", setA1: "Escritorio cálido con el fondo del lago de noche y el reloj de Mirage", setA2: "Escritorio oscuro con el fondo del lago de noche y el reloj de Mirage",  lanz: 'Precio de lanzamiento · hasta el 31 de enero', antes: 'antes 4.99 USD', navMain: 'Principal', navHome: 'Mirage – inicio', dlWin: 'Descargar para Windows', alsoFor: 'También para', winS: 'Primera vez en Windows: «Más información» → «Ejecutar de todas formas»', win1: 'Descarga Mirage-Wallpapers.exe y ábrelo. No hay que instalar nada: es la app completa.', win2: 'Si aparece «Windows protegió su PC», toca «Más información» y luego «Ejecutar de todas formas».', win3: 'Solo pasa la primera vez: Windows avisa porque la app todavía no tiene la firma de un certificado de pago. Descárgala solo desde esta página.', heroPro: '¿Sin marca de agua? Mirage Pro: 2.99 USD, pago único', iosNota: 'Mirage todavía no está para iPhone ni iPad. Descárgalo en tu Mac, tu PC con Windows o tu celular Android.', demoBtn: 'Pruébalo aquí mismo, sin instalar nada', sigue: 'Fondos nuevos cada día en', footCont: 'Contacto', footMail: 'Correo',
      macS: 'Primera vez en Mac: clic derecho → Abrir (ver pasos)', mac1: 'Abre el .dmg y arrastra Mirage a Aplicaciones.', mac2: 'En Aplicaciones, haz clic derecho (o Control + clic) en Mirage → Abrir, y confirma con «Abrir».', mac3: '¿No aparece «Abrir»? (macOS 15 o más nuevo) Ve a Ajustes del Sistema → Privacidad y seguridad, baja hasta el final y toca «Abrir igualmente».', mac4: 'Solo pasa la primera vez: Apple avisa porque la app no está notarizada.',
      andS: 'Android: cómo instalar el APK', andI1: 'Descarga el archivo .apk desde esta página y ábrelo.', andI2: 'Si Android dice que no permite instalar apps de esta fuente, toca «Ajustes» y activa «Permitir de esta fuente» para tu navegador.', andI3: 'Vuelve y toca «Instalar». Si Play Protect muestra un aviso, toca «Más detalles» → «Instalar de todas formas». Mirage no está en Google Play: descárgalo solo desde esta página.',
      pfH: 'Datos que puedes comprobar', pfP: 'Mirage es nuevo y lo hace un desarrollador independiente. En vez de reseñas, esto es lo que encontrarás en la app.', pf1: 'Originales hechos para Mirage (3 gratuitos)', pf2: 'fondos vivos que cambian con la hora', pf4: 'cuentas, anuncios o rastreo', pf5: 'por el Pro, una sola vez', pf6: 'días para pedir reembolso del Pro', pf7: 'lugares con un solo código Pro (Mac, PC, Android y navegador)',
      vidPause: 'Pausar video', vidPlay: 'Reproducir video', animPause: 'Pausar animaciones', animPlay: 'Reanudar animaciones', portH: 'Originales de Mirage en movimiento', ariaShots: 'Capturas de la app', ariaLang: 'Idioma',
      ariaPortada: 'Video: el mismo paisaje de montañas pasa de amanecer a día, atardecer y noche; luego bosque, nubes, aurora y luciérnagas. Todos son Originales de Mirage.', ariaDemo: 'Video corto: fondos animados de Mirage en movimiento', ariaVivo: 'Video corto: el mismo fondo cambia de amanecer a día, atardecer y noche',
      fuentes: 'Algunos fondos se usan con permiso de:',
      stmtH: "Tu fondo, en movimiento", stmt: "Tu fondo de pantalla ya no es una foto quieta. Se mueve, cambia con la hora y se pausa solo cuando juegas.", oriKick: "MIRAGE ORIGINALES", oriH: "Escenas hechas para Mirage", oriP: "Dibujadas con código, livianas y en bucle perfecto. 3 son gratuitas y 17 exclusivas llegan con Pro.", oriAlt: "Original de Mirage:", o1: "Amanecer", o2: "Día", o3: "Atardecer", o4: "Noche", o5: "Bosque", o6: "Nubes", o7: "Aurora", o8: "Luciérnagas", pfKick: "SIN LETRA CHICA", uniKick: "FONDOS VIVOS", uniP: "La misma escena acompaña tu día: cambia sola con la hora real, sin que toques nada.", tlAria: "Momentos del día", macP2: "Mirage pone el fondo detrás de tus ventanas y se queda en la barra de arriba, sin estorbar.", macL1: "Filtros, zoom y posición", macL2: "Protector de pantalla con tu fondo", macL3: "Ventana mini flotante", macL4: "Atajos de teclado", macChip: "macOS 13+ · Intel y Apple Silicon", andChip: "Android 8 o más nuevo", demoKick: "EN MOVIMIENTO", demoP: "Anime, carros, paisajes o tus propios videos: elige uno y queda vivo detrás de tus apps.", featKick: "FUNCIONES", featP: "Lo que esperas de una app de fondos, más los detalles que la hacen cómoda todos los días.", cmpKick: "COMPARA", cmpP: "La versión gratuita trae 3 Originales. Pro quita la marca de agua y suma 17 Originales exclusivos.", faqKick: "AYUDA", faqP: "¿No ves tu pregunta? Pregúntale al asistente: sabe de Mirage y de casi cualquier tema (menos código), responde hasta 6 preguntas al día y no guarda lo que escribes.", faqBtn: "Preguntar al asistente", footDesc: "Fondos de pantalla animados para Mac, Windows, Android y Linux. App gratuita, sin cuenta y sin anuncios.", footProd: "Producto", footLegal: "Legal", footDl: "Descargar", wemLink: "¿Buscas Wallpaper Engine para Mac? Lee esto", wemFoot: "Wallpaper Engine para Mac", navN: "Novedades", badgeNew: "Nuevo", badge4: "Mirage 4.4: se actualiza con un botón", relKick: "MAC Y WINDOWS", relH: "Tu día, encima de tu fondo", relP: "Un reloj grande con letras futuristas sobre tu fondo animado: el día, la fecha y la hora. Cambia solo y se funde al cambiar el día. En Mac y Windows.", relChip: "Solo en Mac y Windows · se activa en Ajustes", relNote: "Ejemplo en vivo con la hora de tu equipo", relAria: "Ejemplo del reloj grande sobre un fondo animado: un lago de noche con luna", novKick: "NOVEDADES", novH: "Lo nuevo de Mirage 4.4", novP: "Ahora se pone al día con un botón, y trae todo lo de la 4.0.", novG1: "En todas las apps", novG2: "Mac y Windows", novG3: "Android", n1h: "Bienvenida y recorrido guiado", n1: "La primera vez te muestra qué es Mirage con un fondo en movimiento y luego te lleva botón por botón. Lo repites cuando quieras desde Ajustes.", n2h: "Un diseño más limpio", n2: "Negro puro, grises neutros y botones blancos, con un solo acento azul.", n3h: "Asistente con IA", n3: "Responde hasta 6 preguntas por persona al día. Después te sigue ayudando con la guía de la app.", n4h: "Reloj grande en el fondo", n4: "El día en letras futuristas, la fecha y la hora sobre tu fondo. Se activa en Ajustes.", n5h: "Borra muchos fondos de una vez", n5: "«Seleccionar» (o ⌘/Ctrl + clic) y «Eliminar», con una sola confirmación.", n6h: "Descargas de MoeWalls", n6: "Los fondos de MoeWalls ya se descargan y se ponen bien.", n7h: "Mac: fondos listos solos", n7: "Los fondos en línea se descargan solos al ponerlos, y los videos muy pesados se optimizan solos para tu pantalla.", n8h: "Mac: nada te interrumpe al jugar", n8: "Mientras juegas, Mirage no abre avisos encima del juego: te los muestra al volver.", n9h: "Tu fondo, siempre a la vista", n9: "Ya no queda negro ni a media pantalla: si el video tarda, ves la foto del fondo y Mirage lo reintenta solo.", n10h: "Si el celular quita tu fondo, te avisa", n10: "Lo vuelves a poner con un solo toque.", n11h: "Barra de vidrio", n11: "Desliza el dedo por la barra de abajo y la burbuja te sigue.", n12h: "Actualiza con un botón", n12: "Cuando sale una versión nueva aparece un botón. Le das y se instala sola, verificada y sin perder tus fondos ni tu Pro.", cmpBuy: "Comprar Pro",
      badgeDemo: "Pruébalo en la web, sin instalar", demoCta: "Pruébalo aquí mismo", diaH: "Tu fondo, al ritmo de tu día", ahora: "Ahora"
    };
    var F = en ? [
      ['Live everywhere', 'Gallery thumbnails move, and so does your wallpaper. It pauses on low battery or while you game.', '#4D8DFF', 'M8 5v14l11-7z'],
      ['One section each', 'Anime, cars, games, nature… every wallpaper lands in exactly one section.', '#4D8DFF', 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
      ['Day and night', 'One wallpaper for the day and another for the night. It switches by itself.', '#22D3EE', 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z'],
      ['Your own videos', 'Use your videos, photos and GIFs. They stay on your device and use no extra space.', '#22D3EE', 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
      ['Widgets and clock', 'Three clock styles and a “next wallpaper” button for your home screen.', '#2563EB', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2'],
      ['10 languages', 'Spanish, English, Portuguese, Italian, French, German, Russian, Japanese, Korean and Chinese. Light or dark theme. Backup in one file.', '#8A8A92', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18'],
      ['No ads, no account', 'No ads and no tracking. Your wallpapers stay on your device.', '#3A7BD5', 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z']
    ] : [
      ['En movimiento', 'Las miniaturas de la galería se mueven, y tu fondo también. Se pausa con poca batería o cuando juegas.', '#4D8DFF', 'M8 5v14l11-7z'],
      ['Cada uno en su sección', 'Anime, carros, juegos, naturaleza… cada fondo va a una sola sección.', '#4D8DFF', 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
      ['Día y noche', 'Un fondo para el día y otro para la noche. Cambia solo.', '#22D3EE', 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z'],
      ['Tus propios videos', 'Usa tus videos, fotos y GIF. Se quedan en tu equipo y no ocupan espacio extra.', '#22D3EE', 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
      ['Widgets y reloj', 'Tres estilos de reloj y un botón «otro fondo» para tu pantalla de inicio.', '#2563EB', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2'],
      ['10 idiomas', 'Español, inglés, portugués, italiano, francés, alemán, ruso, japonés, coreano y chino. Tema claro u oscuro. Respaldo en un archivo.', '#8A8A92', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18'],
      ['Sin anuncios, sin cuenta', 'Nada de publicidad ni rastreo. Tus fondos se quedan en tu equipo.', '#3A7BD5', 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z']
    ];
    var andList = en ? ['Moving thumbnails in the gallery', 'Search by name or by color', 'Your own lists and favorites', 'Shares the video straight to WhatsApp']
      : ['Miniaturas en movimiento en la galería', 'Busca por nombre o por color', 'Tus listas propias y favoritos', 'Comparte el video directo por WhatsApp'];
    var Q = en ? [
      ["What is Mirage Wallpapers and who made it?", "Mirage Wallpapers is a live wallpaper app for macOS, Windows, Android and Linux, made by Manuchoofficial, an independent developer. Its official website is miragewallpapers.com and its downloads are also on GitHub (Manuchoofficial/mirage-wallpapers)."],
      ["Does Mirage Wallpapers work on Windows, Android and Linux?", "Yes. There's a version for Mac (macOS 13 or newer), Windows 10 and 11, Android 8 or newer and Linux (Ubuntu 24.04+, Debian 13, Arch and more). You can download it for free on this page."],
      ["Is Mirage Wallpapers the same as MirageWallpaper?", "No. MirageWallpaper (one word, singular) is a different project: open source, macOS only and made by laobamac. Mirage Wallpapers (two words, plural) is Manuchoofficial’s app for Mac, Windows, Android and Linux, with Originals that change with the time of day."],
      ["Is it free?", "Yes. You can download and use Mirage for free on Mac, Windows and Android, with no account and no ads. The free version shows a small watermark and includes 3 Originals (Aurora, Space and Synthwave); Mirage Pro removes the watermark and adds 17 exclusive Originals."],
      ["How do I open it on Mac the first time?", "Drag Mirage to Applications, right-click the app → Open and confirm. On macOS 15 or newer, if “Open” doesn't appear: System Settings → Privacy & Security → “Open Anyway”. It only happens the first time, because the app isn't notarized by Apple."],
      ["How do I install the APK on Android?", "Mirage isn't on Google Play: download the APK from this page and open it. If Android blocks it, tap “Settings” and turn on “Allow from this source” for your browser; then tap “Install”. It works on Android 8 or newer."],
      ["Does it drain the battery?", "Mirage pauses by itself while you game and when the desktop isn't visible and, if you want, also on battery or low battery (you choose in Settings). On Android you can turn on “Move only while charging”."],
      ["Does it work without internet?", "Yes, with downloaded wallpapers and your own videos. “Online” wallpapers need internet. Pro only needs internet to activate the first time; after that it works offline."],
      ["Do I need an account? What data is sent?", "No accounts, ads or tracking: your wallpapers and settings stay on your device. Only if you activate Pro, your code and an anonymous device identifier are sent to our server to check it. More details in Privacy."],
      ["What does Pro include?", "No watermark forever, 17 exclusive Originals (with living wallpapers that change with the time of day) and one code for 1 Mac, 1 PC (Windows or Linux), 1 Android and 1 browser (the Firefox extension). 2.99 USD once, no subscription. You can try it free for 3 days in the app. Invite a friend: when they use your invite code, you both get 1 day of Pro (up to 7 friends)."],
      ["On how many devices can I use Pro?", "On 1 Mac, 1 PC (Windows or Linux), 1 Android and 1 browser with the Firefox extension. To turn it on in another one without typing your purchase code: on the device with Pro open Pro → “Use Pro on another device” and, on the new one, Pro → “I have a code from another device”; type the 6-character code there (it's valid for 10 minutes). The new device takes the spot for its type, and the free trial can't be moved. If that spot is already taken and you changed devices, write to us and we'll free one."],
      ["I lost my code. How do I get it back?", "The code arrives by email right after you pay: search your inbox for “Mirage Pro” (check spam too). Can't find it? Get it resent from “Didn’t get your code?” at the bottom of this page, with your purchase email. Bought on Payhip before? Search for “Payhip”. Still nothing? Email miragewallpapers.soporte@gmail.com."],
      ["Refunds?", "Yes, within 14 days of purchase: email miragewallpapers.soporte@gmail.com from your purchase email and we'll refund you."],
      ["Is there a Windows or iPhone version?", "Yes, Mirage is now available for Windows 10 and 11: download it free with the “Download for Windows” button on this page. The first time, if Windows shows a warning, click “More info” → “Run anyway”. There is no iPhone version yet."],
      ["Is there a Mirage browser extension?", "For now only for Firefox (not yet for Chrome or Edge): “Mirage – Live Wallpaper New Tab” puts an animated wallpaper and a big clock on every new tab, with your usual search engine. It's free and includes 3 Originals; Mirage Pro adds the 17 exclusive Originals. Get it at addons.mozilla.org (search “Mirage Live Wallpaper New Tab”)."]
    ] : [
      ["¿Qué es Mirage Wallpapers y quién lo creó?", "Mirage Wallpapers es una aplicación de fondos de pantalla animados para macOS, Windows, Android y Linux, creada por Manuchoofficial, un desarrollador independiente. Su web oficial es miragewallpapers.com y sus descargas también están en GitHub (Manuchoofficial/mirage-wallpapers)."],
      ["¿Mirage Wallpapers funciona en Windows, Android y Linux?", "Sí. Hay versión para Mac (macOS 13 o más nuevo), Windows 10 y 11, Android 8 o más nuevo y Linux (Ubuntu 24.04+, Debian 13, Arch y más). La descarga es gratuita en esta página."],
      ["¿Mirage Wallpapers es lo mismo que MirageWallpaper?", "No. MirageWallpaper (junto y en singular) es otro proyecto: de código abierto, solo para macOS y hecho por laobamac. Mirage Wallpapers (separado y en plural) es la app de Manuchoofficial para Mac, Windows, Android y Linux, con los Originales que cambian con la hora."],
      ["¿Es gratuita?", "Sí. Mirage es gratuita en Mac, Windows, Android y Linux, sin cuenta y sin anuncios. La versión gratuita muestra una marca de agua pequeña y trae 3 Originales (Aurora, Espacio y Synthwave); Mirage Pro quita la marca y suma 17 Originales exclusivos."],
      ["¿Cómo la abro en la Mac la primera vez?", "Arrastra Mirage a Aplicaciones, haz clic derecho sobre la app → Abrir y confirma. En macOS 15 o más nuevo, si no aparece «Abrir»: Ajustes del Sistema → Privacidad y seguridad → «Abrir igualmente». Solo pasa la primera vez, porque la app no está notarizada por Apple."],
      ["¿Cómo instalo el APK en Android?", "Mirage no está en Google Play: descarga el APK desde esta página y ábrelo. Si Android lo bloquea, toca «Ajustes» y activa «Permitir de esta fuente» para tu navegador; luego toca «Instalar». Funciona en Android 8 o más nuevo."],
      ["¿Gasta mucha batería?", "Mirage se pausa solo cuando juegas y cuando no se ve el escritorio y, si quieres, también con batería o con batería baja (lo eliges en Ajustes). En Android puedes activar «Mover solo cargando»."],
      ["¿Funciona sin internet?", "Sí, con los fondos descargados y tus propios videos. Los fondos «en línea» necesitan internet. El Pro necesita internet solo para activarse la primera vez; después funciona sin conexión."],
      ["¿Necesito crear cuenta? ¿Qué datos se envían?", "No hay cuentas, anuncios ni rastreo: tus fondos y ajustes se quedan en tu equipo. Solo si activas el Pro, tu código y un identificador anónimo del equipo se envían a nuestro servidor para comprobarlo. Más detalles en Privacidad."],
      ["¿Qué incluye el Pro?", "Sin marca de agua para siempre, 17 Originales exclusivos (con fondos vivos que cambian con la hora) y un código para 1 Mac, 1 PC (Windows o Linux), 1 Android y 1 navegador (la extensión de Firefox). 2.99 USD una sola vez, sin suscripción. Tiene una prueba gratuita de 3 días desde la app. Y si invitas a un amigo y usa tu código de invitación, los dos ganan 1 día de Pro (hasta 7 amigos)."],
      ["¿En cuántos equipos puedo usar el Pro?", "En 1 Mac, 1 PC (Windows o Linux), 1 Android y 1 navegador con la extensión de Firefox. Para activarlo en otro sin escribir tu código de compra: en el equipo con Pro abre Pro → «Pasar Pro a otro equipo» y, en el nuevo, Pro → «Tengo un código de otro equipo»; escribe ahí el código de 6 letras y números (vale 10 minutos). El nuevo ocupa el lugar de su tipo, y la prueba gratuita no se puede pasar. Si ese lugar ya está ocupado y cambiaste de equipo, escríbenos y liberamos uno."],
      ["Perdí mi código, ¿cómo lo recupero?", "El código te llega por correo apenas pagas: busca «Mirage Pro» en tu correo (revisa también spam). ¿No lo encuentras? Pide que te lo reenviemos en «¿No te llegó tu código?», al final de esta página, con el correo de tu compra. ¿Compraste antes en Payhip? Busca «Payhip». ¿Nada aún? Escríbenos a miragewallpapers.soporte@gmail.com."],
      ["¿Hay reembolso?", "Sí, dentro de los 14 días siguientes a la compra: escríbenos a miragewallpapers.soporte@gmail.com con el correo de tu compra y te devolvemos el dinero."],
      ["¿Hay versión para Windows o iPhone?", "Sí, Mirage ya está para Windows 10 y 11: descárgalo con el botón «Descargar para Windows» de esta página (es gratuita). La primera vez, si Windows muestra un aviso, haz clic en «Más información» → «Ejecutar de todas formas». Para iPhone todavía no hay versión."],
      ["¿Hay extensión de Mirage para el navegador?", "Por ahora solo para Firefox (todavía no para Chrome ni Edge): «Mirage – Fondos animados en la pestaña nueva» pone un fondo animado y un reloj grande en cada pestaña nueva, con tu buscador de siempre. Es gratuita y trae 3 Originales; con Mirage Pro se suman los 17 Originales exclusivos. Instálala desde addons.mozilla.org (busca «Mirage Live Wallpaper New Tab»)."]
    ];
    
  // idiomas nuevos: se reemplazan los textos en ingles por los de i18n.json
  if (I18N[LANG] && I18N[LANG].t) t = Object.assign({}, t, (LANG === 'es' || LANG === 'en') ? Object.fromEntries(Object.entries(I18N[LANG].t).filter(([k]) => /^(nav|ay)/.test(k))) : {});
  const X = (LANG === 'es' || LANG === 'en') ? null : I18N[LANG];
  if (X) {
    t = Object.assign({}, t, X.t || {});
    if (X.F) F = F.map((f, i) => X.F[i] ? [X.F[i][0], X.F[i][1], f[2], f[3]] : f);
    if (X.and) andList = X.and;
    if (X.Q) Q = X.Q;
  }
  document.documentElement.lang = LANG;
  var lema = LANG !== 'es' && t.footDesc ? String(t.footDesc) : '';
  document.title = lema ? 'Mirage Wallpapers – ' + lema.split(/[.。]/)[0].trim() : META0.t;
  if (META) META.content = lema || META0.d;
  $('lang').value = LANG;
  document.querySelectorAll('[data-t]').forEach(function (e) { if (t[e.dataset.t] != null) e.textContent = t[e.dataset.t]; });
  document.querySelectorAll('[data-alt]').forEach(function (e) { if (t[e.dataset.alt]) e.alt = t[e.dataset.alt]; });
  document.querySelectorAll('[data-aria]').forEach(function (e) { if (t[e.dataset.aria]) e.setAttribute('aria-label', t[e.dataset.aria]); });
  // página «Wallpaper Engine para Mac»: en inglés va a su versión en inglés; los demás idiomas, a la española (se traduce allí)
  document.querySelectorAll('a[data-wem]').forEach(function (a) { a.href = LANG === 'en' ? 'wallpaper-engine-mac-en.html' : 'wallpaper-engine-mac.html'; });
  $('lang').setAttribute('aria-label', LANG === 'en' ? 'Language' : (t.ariaLang || 'Idioma') + ' / Language');

  // Funciones (tarjetas): se construyen una vez (buildFeats) y aquí solo se cambian los textos
  FEATS.forEach(function (c, i) { if (F[i]) { c.h.textContent = F[i][0]; c.p.textContent = F[i][1]; } });
  // Originales: textos de las etiquetas y alt
  ORI.forEach(function (o) { var n = t[o.k] || o.k; o.cap.forEach(function (c) { c.textContent = n; }); o.img.forEach(function (im, j) { if (!j) im.alt = (t.oriAlt ? t.oriAlt + ' ' : '') + n; }); });
  // En tu celular (lista)
  $('and').replaceChildren.apply($('and'), andList.map(function (x, i) {
    var li = el('li', { class: 'chk' }, [el('span', { class: 'tick', 'aria-hidden': 'true' }, [icono('M5 12l5 5 9-10', 14, { fill: 'none', stroke: '#000000', 'stroke-width': 3.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })]), x]);
    return li;
  }));
  // Preguntas (acordeón accesible)
  $('faqs').replaceChildren.apply($('faqs'), Q.map(function (qa, i) {
    var b = el('button', { type: 'button', id: 'qb' + i, 'aria-expanded': String(abierta === i), 'aria-controls': 'qp' + i }, [el('span', {}, [qa[0]]), el('i', { 'aria-hidden': 'true' })]);
    var d = el('div', { class: 'qa' + (abierta === i ? ' open' : '') }, [el('h3', { class: 'qh' }, [b]),
      el('div', { class: 'qb', id: 'qp' + i, role: 'region', 'aria-labelledby': 'qb' + i }, [el('div', {}, [el('p', {}, [qa[1]])])])]);
    b.onclick = function () {
      var was = d.classList.contains('open');
      document.querySelectorAll('.qa').forEach(function (x) { x.classList.remove('open'); x.querySelector('button').setAttribute('aria-expanded', 'false'); });
      if (!was) { d.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
      abierta = was ? -1 : i;
    };
    return d;
  }));
  // Fuentes con permiso (pie)
  var fu = $('fuentes');
  if (fu && FUENTES.length) {
    var kids = [(t.fuentes || 'Some wallpapers are used with permission from:') + ' '];
    FUENTES.filter(function (f) { return /^https:\/\//.test(f.url); }).forEach(function (f, i) {
      if (i) kids.push(' · ');
      kids.push(el('a', { href: f.url, target: '_blank', rel: 'noopener noreferrer' }, [String(f.nombre)]));
    });
    fu.replaceChildren.apply(fu, kids);
  }
  TX = t;
  pintarSeq(true);
  partirFrase();   // frase grande: una palabra por <span> para iluminarla al bajar
  document.querySelectorAll('video').forEach(function (v) { if (v._pintar) v._pintar(); });
  pintarAnim();
  watch();
  onScroll();
}

// --- movimiento: respeta "reducir movimiento" y deja pausar todo (WCAG 2.2.2) ---
var CALMA = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
document.documentElement.classList.add('js');
if (CALMA) document.documentElement.classList.add('calma');
function quieto() { return document.documentElement.classList.contains('quieto'); }
function still() { return CALMA || quieto(); }
function pintarAnim() {
  var b = $('anim-btn'); if (!b) return; if (CALMA) { b.parentNode.hidden = true; return; }
  var q = quieto(); b.setAttribute('aria-pressed', q ? 'true' : 'false');
  b.querySelector('path').setAttribute('d', q ? 'M8 5v14l11-7z' : 'M7 5h4v14H7zM13 5h4v14h-4z');
  $('anim-t').textContent = q ? (TX.animPlay || 'Reanudar animaciones') : (TX.animPause || 'Pausar animaciones');
}
$('anim-btn').onclick = function () {
  document.documentElement.classList.toggle('quieto');
  if (quieto()) document.querySelectorAll('video').forEach(function (v) { if (!v.paused) { v.dataset.user = 'pause'; v.pause(); } });
  pintarAnim(); onScroll();
};
// i18n.json (~50 KB) solo hace falta para los 8 idiomas que no son español ni inglés (esos dos ya están aquí arriba):
// se pide al entrar en uno de ellos o al elegirlo en el menú, y una sola vez
var i18nPedido = null;
function cargarI18n() {
  if (LANG === 'es' || LANG === 'en' || i18nPedido) return;
  i18nPedido = fetch('i18n.json?v=44').then(function (r) { if (!r.ok) throw r.status; return r.json(); })
    .then(function (j) { I18N = window.I18N = j; render(); }, function () { i18nPedido = null; });   // si falla, se reintenta al cambiar de idioma
}
$('lang').onchange = function (e) { LANG = e.target.value; en = LANG !== 'es'; try { localStorage.setItem('mirageLang', LANG); } catch (_) {} render(); cargarI18n(); };
cargarI18n();

// ---- Originales: dos filas que se desplazan en sentidos opuestos (cuadros reales del video de portada) ----
var ORI_F = [['o-amanecer', 'o1'], ['o-dia', 'o2'], ['o-atardecer', 'o3'], ['o-noche', 'o4'], ['o-bosque', 'o5'], ['o-nubes', 'o6'], ['o-aurora', 'o7'], ['o-luciernagas', 'o8']];
var ORI = ORI_F.map(function (f) { return { k: f[1], cap: [], img: [] }; });
(function () {
  function fig(i, oculto) {
    var o = ORI[i], n0 = 'img/' + ORI_F[i][0], im = el('img', { src: n0 + '-s.webp', srcset: n0 + '-s.webp 480w, ' + n0 + '.webp 800w', sizes: '(max-width: 820px) 62vw, 380px', alt: '', width: 800, height: 450, loading: 'lazy', decoding: 'async' }), cap = el('figcaption', {}, [o.k]);
    o.img.push(im); o.cap.push(cap);
    return el('figure', { class: 'ori', 'aria-hidden': oculto ? 'true' : null }, [im, cap]);
  }
  var a = $('ori-track'), b = $('ori-track2'), orden2 = [4, 6, 1, 7, 2, 5, 0, 3];
  [0, 1].forEach(function (rep) { ORI_F.forEach(function (_, i) { a.append(fig(i, rep > 0)); }); });
  [0, 1].forEach(function () { orden2.forEach(function (i) { b.append(fig(i, true)); }); });
})();

// ---- Funciones (bento): tarjetas con su propia mini animación ----
var FEATS = [];
var FC = ['#8AB4FF', '#8AB4FF', '#67E8F9', '#8AB4FF', '#67E8F9', '#D0D0D6', '#8AB4FF'];   // un solo acento: azul y cian (sin rosa ni violeta)
var FI = ['M8 5v14l11-7z', 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z', 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18', 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'];
function svgArt(kids) { return el('svg', { viewBox: '0 0 150 120', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, kids); }
function arte(i) {
  if (i === 0) { var s = el('div', { class: 'strip', 'aria-hidden': 'true' });
    ['o-aurora', 'o-dia', 'o-noche', 'o-luciernagas', 'o-aurora', 'o-dia', 'o-noche', 'o-luciernagas'].forEach(function (n) { s.append(el('img', { src: 'img/' + n + '-s.webp', srcset: 'img/' + n + '-s.webp 480w, img/' + n + '.webp 800w', sizes: '240px', alt: '', width: 800, height: 450, loading: 'lazy', decoding: 'async' })); });
    return [s]; }
  if (i === 1) return [svgArt([el('g', { class: 'bobs' }, [
    el('rect', { x: 33, y: 16, width: 38, height: 38, rx: 10, fill: 'currentColor', 'fill-opacity': '.35' }), el('rect', { x: 79, y: 16, width: 38, height: 38, rx: 10, fill: 'currentColor', 'fill-opacity': '.12' }),
    el('rect', { x: 33, y: 62, width: 38, height: 38, rx: 10, fill: 'currentColor', 'fill-opacity': '.12' }), el('rect', { x: 79, y: 62, width: 38, height: 38, rx: 10, fill: 'currentColor', 'fill-opacity': '.22' })])])];
  if (i === 2) { var v = el('video', { class: 'f-vid', src: 'img/vivo.mp4', poster: 'img/vivo-dia.jpg', 'data-t0': '3.2', muted: '', loop: '', playsinline: '', preload: 'none', width: 960, height: 540, 'data-lazyplay': '', 'data-aria': 'ariaVivo', 'aria-label': 'Video corto: el mismo fondo cambia de amanecer a día, atardecer y noche' }); v.muted = true; return [v]; }
  if (i === 3) return [svgArt([el('rect', { x: 50, y: 14, width: 74, height: 50, rx: 9, 'stroke-opacity': '.45' }), el('g', { class: 'bobs' }, [el('rect', { x: 26, y: 38, width: 88, height: 60, rx: 10, fill: 'currentColor', 'fill-opacity': '.14' }), el('path', { d: 'M62 56l18 12-18 12z', fill: 'currentColor', stroke: 'none' })])])];
  if (i === 4) return [svgArt([el('circle', { cx: 75, cy: 60, r: 44, fill: 'currentColor', 'fill-opacity': '.1' }), el('path', { d: 'M75 22v6M75 92v6M37 60h6M107 60h6', 'stroke-opacity': '.6' }),
    el('g', { class: 'hand hand-h' }, [el('path', { d: 'M75 60V40', 'stroke-width': 4 })]), el('g', { class: 'hand hand-m' }, [el('path', { d: 'M75 60V27', 'stroke-width': 3 })]), el('circle', { cx: 75, cy: 60, r: 4, fill: 'currentColor' })])];
  if (i === 5) return [el('div', { class: 'langs', 'aria-hidden': 'true' }, ['ES', 'EN', 'PT', 'IT', 'FR', 'DE', 'RU', 'JA', 'KO', 'ZH'].map(function (x) { return el('span', {}, [x]); }))];
  return [svgArt([el('circle', { class: 'pulse', cx: 75, cy: 60, r: 40, 'stroke-opacity': '.5' }), el('circle', { class: 'pulse p2', cx: 75, cy: 60, r: 40, 'stroke-opacity': '.5' }),
    el('path', { d: 'M75 22l30 11v22c0 20-13 32-30 37-17-5-30-17-30-37V33z', fill: 'currentColor', 'fill-opacity': '.14' }), el('path', { d: 'M62 58l9 9 17-19', 'stroke-width': 3 })])];
}
(function buildFeats() {
  var box = $('feats');
  for (var i = 0; i < 7; i++) (function (i) {
    var h = el('h3'), p = el('p'), g = el('span', { class: 'glare', 'aria-hidden': 'true' });
    var art = el('div', { class: 'f-art' }, arte(i)); art.style.color = FC[i];
    var card = el('div', { class: 'card f f' + i + ' rv' }, [g, art, el('div', { class: 'f-tx' }, [el('span', { class: 'ico' }, [icono(FI[i], 20)]), h, p])]);
    card.style.setProperty('--c', FC[i]);
    card.addEventListener('pointermove', function (e) { var r = card.getBoundingClientRect(); card.style.setProperty('--mx', e.clientX - r.left + 'px'); card.style.setProperty('--my', e.clientY - r.top + 'px'); });
    FEATS.push({ h: h, p: p }); box.append(card);
  })(i);
})();

// ---- saltos del menú (#pro, #preguntas…): antes de saltar se calcula la página entera, así el salto cae justo donde debe ----
(function () {
  function completa() { document.documentElement.classList.add('cv-off'); }
  if (location.hash.length > 1) completa();
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href').length > 1) completa(); }, true);
  addEventListener('hashchange', completa);
})();

// ---- rendimiento: las animaciones infinitas solo corren en las secciones que se ven (las demás quedan en pausa) ----
(function () {
  var secs = document.querySelectorAll('main > section');
  if (!('IntersectionObserver' in window)) { secs.forEach(function (x) { x.classList.add('vis'); }); return; }
  var ob = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('vis', e.isIntersecting); }); }, { rootMargin: '200px 0px' });
  secs.forEach(function (x) { ob.observe(x); });
})();

// ---- aparecer al bajar: escalonado dentro de cada grupo [data-stagger] ----
var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) {
  if (!e.isIntersecting) return; var x = e.target; io.unobserve(x); x.classList.add('in');
  // al terminar, se quita la clase para que el hover vuelva a ser inmediato
  setTimeout(function () { x.classList.remove('rv', 'rv-h', 'rv-l', 'rv-r', 'in'); x.style.removeProperty('--d'); }, 1100 + (parseInt(x.style.getPropertyValue('--d')) || 0));
}); }, { threshold: .12, rootMargin: '0px 0px -6% 0px' }) : null;
function watch() {
  document.querySelectorAll('#and li, #faqs .qa').forEach(function (x) { if (!x.dataset.v) { x.dataset.v = 1; x.classList.add('rv'); } });
  document.querySelectorAll('[data-stagger]').forEach(function (g) { var n = 0; Array.prototype.forEach.call(g.children, function (c) { if (c.classList.contains('rv') && !c.classList.contains('in')) c.style.setProperty('--d', Math.min(n++ * 80, 560) + 'ms'); }); });
  document.querySelectorAll('.rv:not(.in)').forEach(function (x) { if (!io || CALMA) { x.classList.remove('rv'); return; } io.observe(x); });
}

// ---- números que cuentan al aparecer ----
(function () {
  var nums = document.querySelectorAll('.pf b[data-n]'); if (!nums.length) return;
  function fin(b) { /* el valor final ya está en el HTML */ }
  if (CALMA || !('IntersectionObserver' in window)) return;
  var o = new IntersectionObserver(function (es) { es.forEach(function (e) {
    if (!e.isIntersecting) return; o.unobserve(e.target); if (quieto()) return;
    var b = e.target, n = parseFloat(b.dataset.n), d = +(b.dataset.dec || 0), suf = b.querySelector('small'), txt = b.firstChild, t0 = performance.now();
    if (!n) return;
    (function paso(now) { var k = Math.min(1, (now - t0) / 1400), v = n * (1 - Math.pow(1 - k, 3));
      txt.textContent = v.toFixed(d); if (k < 1) requestAnimationFrame(paso); else txt.textContent = n.toFixed(d); })(t0);
  }); }, { threshold: .6 });
  nums.forEach(function (b) { o.observe(b); });
})();

// ---- frase grande que se ilumina palabra por palabra ----
var PALABRAS = [];
function partirFrase() {
  var p = $('stmt'); if (!p) return; var tx = p.textContent, cjk = /^(ja|zh)$/.test(LANG);
  var partes = cjk ? (tx.match(/.{1,3}/gu) || []) : tx.split(/(\s+)/);
  // el texto completo queda para lectores de pantalla; las palabras sueltas son solo visuales
  p.replaceChildren.apply(p, [el('span', { class: 'sr' }, [tx])].concat(partes.map(function (w) { return /^\s+$/.test(w) ? w : el('span', { class: 'w', 'aria-hidden': 'true' }, [w]); })));
  PALABRAS = p.querySelectorAll('.w'); onScroll();
}

// ---- escena fija de fondos vivos (amanecer -> noche) ----
var SEQ_H = ['06:00', '12:00', '18:00', '22:00'], SEQ_K = ['o1', 'o2', 'o3', 'o4'], seqPaso = -1, seqManual = 0;
function pintarSeq(forzar, p) {
  var imgs = $('seq-imgs') ? $('seq-imgs').children : []; if (!imgs.length) return;
  var s = p == null ? seqManual : p * 3.4 - .2; s = Math.max(0, Math.min(3, s));
  for (var i = 1; i < imgs.length; i++) imgs[i].style.opacity = Math.max(0, Math.min(1, (s - (i - 1)) * 1.6 - .3));
  var paso = Math.round(s);
  if (paso !== seqPaso || forzar) { seqPaso = paso;
    $('seq-h').textContent = SEQ_H[paso]; $('seq-n').textContent = (TX[SEQ_K[paso]] || $('tl').children[paso].querySelector('b').textContent);
    Array.prototype.forEach.call($('tl').children, function (b, j) { b.setAttribute('aria-pressed', j === paso ? 'true' : 'false'); }); }
}
document.querySelectorAll('#tl button').forEach(function (b) { b.onclick = function () {
  var k = +b.dataset.s, sec = $('vivos');
  if (CALMA) { seqManual = k; pintarSeq(true); return; }
  var alto = sec.offsetHeight - innerHeight, y = sec.getBoundingClientRect().top + scrollY + alto * ((k + .2) / 3.4) + 2;
  scrollTo({ top: y, behavior: 'smooth' });
}; });

// ---- todo lo ligado al scroll en un solo requestAnimationFrame (solo transform y opacity) ----
var pend = false, ZOOM = document.querySelectorAll('[data-zoom]'), PAR = document.querySelectorAll('[data-par]');
// una sección lejos de la pantalla no se mide (medirla obligaría al navegador a calcularla entera)
function lejos(x) { var sec = x.closest('section'); return sec && sec.classList.contains('cv') && !sec.classList.contains('vis'); }
function prog(elm, a, b) { var r = elm.getBoundingClientRect(), H = innerHeight; return Math.max(0, Math.min(1, (H * a - r.top) / (H * (a - b)))); }
function frame() {
  pend = false; var H = innerHeight;
  $('nav').classList.toggle('solid', scrollY > 30);
  // frase
  if (PALABRAS.length) { var st = document.querySelector('.stmt'), lit;
    if (CALMA) lit = PALABRAS.length; else { var r = st.getBoundingClientRect(), pr = Math.max(0, Math.min(1, -r.top / Math.max(1, st.offsetHeight - H) * 1.15 + .05)); lit = quieto() ? PALABRAS.length : Math.round(pr * PALABRAS.length); }
    for (var i = 0; i < PALABRAS.length; i++) PALABRAS[i].style.opacity = i < lit ? 1 : '';
  }
  // escena fija
  var sq = $('vivos');
  if (sq && !CALMA) { var rs = sq.getBoundingClientRect(), ps = Math.max(0, Math.min(1, -rs.top / Math.max(1, sq.offsetHeight - H)));
    if (rs.bottom > 0 && rs.top < H) { pintarSeq(false, ps); $('seq-imgs').style.transform = still() ? '' : 'scale(' + (1.12 - .12 * ps).toFixed(4) + ')'; } }
  // capturas que crecen y paralaje
  ZOOM.forEach(function (z) { if (lejos(z)) return; if (still()) { z.style.transform = ''; return; } var k = prog(z.parentNode, 1, .25); z.style.transform = 'scale(' + (.86 + .14 * k).toFixed(4) + ')'; });
  PAR.forEach(function (x) { if (lejos(x)) return; if (still()) { x.style.transform = ''; return; } var r = x.getBoundingClientRect(), c = r.top + r.height / 2 - H / 2;
    x.style.transform = 'translate3d(0,' + (-c * parseFloat(x.dataset.par)).toFixed(1) + 'px,0)'; });
}
function onScroll() { if (!pend) { pend = true; requestAnimationFrame(frame); } }
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
// Capturas de la app: en el celular son una fila que se desliza; si se desliza, que también se pueda con el teclado
(function () { var s = document.querySelector('.shots'), mq = window.matchMedia && matchMedia('(max-width:820px)'); if (!s || !mq) return;
  function foco() { if (mq.matches) s.tabIndex = 0; else s.removeAttribute('tabindex'); }   // mismo corte que el CSS de .shots
  foco(); if (mq.addEventListener) mq.addEventListener('change', foco); })();
// Portada: un Original de Mirage en movimiento (el lago de noche) de fondo; con el mouse se mueve unos px (paralaje).
// Celular en vertical: la versión vertical. Quieto (reducir movimiento o «Pausar animaciones»): solo la foto, sin video.
(function () {
  var hero = $('inicio'), caja = $('hero-media'); if (!hero || !caja) return;
  var v = caja.querySelector('video'), vis = true;
  var vertical = window.matchMedia ? matchMedia('(max-aspect-ratio: 4/5)') : { matches: false };
  function base() { return vertical.matches ? 'img/hero-lago-v' : 'img/hero-lago-h'; }
  function jugar() {
    if (still() || document.hidden || !vis) { if (!v.paused) v.pause(); return; }
    var s = base() + '.mp4';
    if (v.getAttribute('src') !== s) { v.classList.remove('on'); v.src = s; }
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  v.addEventListener('playing', function () { v.classList.add('on'); });
  if (vertical.addEventListener) vertical.addEventListener('change', jugar);   // la foto la cambia <picture> solo
  function iniciar() {
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; jugar(); }).observe(caja);
    document.addEventListener('visibilitychange', jugar);
    var ab = $('anim-btn'); if (ab) ab.addEventListener('click', function () { setTimeout(jugar, 0); });
    jugar();
  }
  // el video arranca cuando la página ya cargó (la foto se ve desde el principio): no estorba a lo primero que se ve
  function luego() { if (window.requestIdleCallback) requestIdleCallback(iniciar, { timeout: 1200 }); else setTimeout(iniciar, 300); }
  if (document.readyState === 'complete') luego(); else addEventListener('load', luego);
  // paralaje suave hacia el puntero (solo con mouse)
  if (!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches)) return;
  var tx = 0, ty = 0, x = 0, y = 0, rq = 0;
  function paso() {
    x += (tx - x) * 0.07; y += (ty - y) * 0.07;
    caja.style.setProperty('--px', x.toFixed(2) + 'px'); caja.style.setProperty('--py', y.toFixed(2) + 'px');
    rq = (Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05) ? requestAnimationFrame(paso) : 0;
  }
  hero.addEventListener('mousemove', function (e) {
    if (still()) return;
    var h = Math.min(hero.offsetHeight, innerHeight);
    tx = -(e.clientX / innerWidth - 0.5) * 26; ty = -((e.clientY - hero.getBoundingClientRect().top) / h - 0.5) * 16;
    if (!rq) rq = requestAnimationFrame(paso);
  }, { passive: true });
  hero.addEventListener('mouseleave', function () { tx = ty = 0; if (!rq) rq = requestAnimationFrame(paso); });
})();
var faqAy = $('faq-ay'); if (faqAy) faqAy.onclick = function () { var b = $('ay-btn'), p = $('ay-panel'); if (b && p && p.hidden) b.click(); else if ($('ay-in')) $('ay-in').focus(); };

// ---- «Tu fondo, al ritmo de tu día» (Pro): marca «Ahora» en el momento que tendría el fondo vivo con la hora de quien visita.
// Mismos cortes que la app (y la demo): 5-8 amanecer, 8-17 día, 17-20 atardecer, el resto noche.
(function () {
  var l = $('dia-l'); if (!l) return;
  function marcar() {
    var h = new Date().getHours(), m = h >= 5 && h < 8 ? 0 : h >= 8 && h < 17 ? 1 : h >= 17 && h < 20 ? 2 : 3;
    Array.prototype.forEach.call(l.children, function (li, i) { li.classList.toggle('now', i === m); });
  }
  marcar(); setInterval(marcar, 60000);
})();

// ---- Reloj grande del 4.0 (Mac y Windows): ejemplo en vivo con la hora de quien visita ----
// Como en la app: el día en inglés y en mayúsculas (letra Anurati); la fecha («dd MMMM, yyyy») y la hora en el idioma de la página.
(function () {
  var box = $('clk'); if (!box) return;
  var v = box.querySelector('video'), tx = $('clk-t'), mq = window.matchMedia ? matchMedia('(max-width: 640px)') : { matches: false };
  // de fondo, el lago de noche en movimiento (vertical en el celular); solo se descarga al verse (data-lazyplay)
  function fuente() { var s = mq.matches ? 'img/hero-lago-v.mp4' : 'img/hero-lago-h.mp4';
    if (v.getAttribute('src') !== s) { var iba = !v.paused; v.classList.remove('on'); v.src = s; if (iba) v.play().catch(function () {}); } }
  fuente(); if (mq.addEventListener) mq.addEventListener('change', fuente);
  v.addEventListener('playing', function () { v.classList.add('on'); });
  var diaAntes = '', reloj = 0;
  function textos() {
    var d = new Date(), L = document.documentElement.lang || 'es', fecha, hora;
    var dia = d.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
    try {
      var p = new Intl.DateTimeFormat(L, { day: '2-digit', month: 'long', year: 'numeric' }).formatToParts(d);
      var g = function (t) { var x = p.filter(function (q) { return q.type === t; })[0]; return x ? x.value : ''; };
      // en japonés, coreano y chino el «月/월» va aparte de la parte del mes: ahí se usa el mes solo («12月»)
      var mes = /^(ja|ko|zh)/.test(L) ? new Intl.DateTimeFormat(L, { month: 'long' }).format(d) : g('month');
      fecha = (g('day') + ' ' + mes + ', ' + g('year')).toLocaleUpperCase(L);
      hora = new Intl.DateTimeFormat(L, { hour: 'numeric', minute: '2-digit' }).format(d);
    } catch (_) { fecha = d.toDateString().toUpperCase(); hora = d.toTimeString().slice(0, 5); }
    return { dia: dia, fecha: fecha, hora: '- ' + hora + ' -' };
  }
  function poner(t) { $('clk-d').textContent = t.dia; $('clk-date').textContent = t.fecha; $('clk-h').textContent = t.hora; }
  function pintar() {
    var t = textos();
    // al cambiar el día, se funde suave (como en la app); con «reducir movimiento», sin transición
    if (diaAntes && t.dia !== diaAntes && !still()) { tx.classList.add('fuera'); setTimeout(function () { poner(t); tx.classList.remove('fuera'); }, 700); }
    else poner(t);
    diaAntes = t.dia;
  }
  function cadaMinuto() { pintar(); clearTimeout(reloj); reloj = setTimeout(cadaMinuto, 60000 - Date.now() % 60000 + 40); }
  cadaMinuto();
  document.addEventListener('visibilitychange', function () { if (!document.hidden) cadaMinuto(); });
  new MutationObserver(pintar).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();

// videos: botón propio de pausa/reproducir; sin autoplay con "reducir movimiento"; solo se descargan al verse
function inicio(v) {   // data-t0: segundo en que arranca la primera vez (el póster es ese cuadro); después sigue el bucle normal
  var t0 = parseFloat(v.dataset.t0); if (!t0 || v._t0) return; v._t0 = 1;
  if (v.readyState >= 1) v.currentTime = t0; else v.addEventListener('loadedmetadata', function () { if (v.currentTime < .1) v.currentTime = t0; }, { once: true });
}
document.querySelectorAll('video[data-lazyplay]').forEach(function (v) {
  var ic = icono('', 16, { fill: 'currentColor' }), tx = el('span'), b = el('button', { type: 'button', class: 'vbtn' }, [ic, tx]);
  v.parentNode.append(b);
  v._pintar = function () { var p = v.paused; ic.firstChild.setAttribute('d', p ? 'M8 5v14l11-7z' : 'M7 5h4v14H7zM13 5h4v14h-4z');
    tx.textContent = p ? (TX.vidPlay || 'Reproducir video') : (TX.vidPause || 'Pausar video'); };
  v.addEventListener('play', v._pintar); v.addEventListener('pause', v._pintar);
  b.onclick = function () { if (v.paused) { v.dataset.user = 'play'; v.preload = 'auto'; inicio(v); v.play().catch(function () {}); } else { v.dataset.user = 'pause'; v.pause(); } };
  v._pintar();
  if (CALMA || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (es) { es.forEach(function (e) {
    if (e.isIntersecting) { if (v.dataset.user !== 'pause' && !quieto()) { v.preload = 'auto'; inicio(v); v.play().catch(function () {}); } }
    else if (!v.paused) v.pause(); }); }, { threshold: .3 }).observe(v);
});
render();

// CONTACTO en el pie (solo si es un correo válido)
(function () { var c = $('contacto');
  if (!c || !/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(CONTACTO)) return;
  c.replaceChildren(' · ', el('a', { href: 'mailto:' + CONTACTO }, [CONTACTO])); })();

// ---- Asistente de Mirage: lo escrito va a la IA del servidor de Mirage (/ia, no guarda nada); si no responde, la lista de ayuda (faq.json). ----
// Las preguntas sugeridas, pedir código, las cuentas y la hora se responden aquí mismo, sin enviar nada.
(function () {
  var faq = null, cargando = false, btn = $('ay-btn'), pan = $('ay-panel'), log = $('ay-log'), inp = $('ay-in');
  if (!btn || !window.MirageAsistente) return;
  function L() { return document.documentElement.lang || 'es'; }
  var AT = { es: { b: '¿Preguntas?', t: 'Asistente de Mirage', h: 'Hola 👋 Pregúntame sobre Mirage (cómo poner un fondo, el Pro, tu código…) o de cualquier otro tema.', ph: 'Escribe tu pregunta', s: 'Enviar', x: 'Cerrar', r: 'También te puede servir:', s2: 'Responde de todo · menos código', e: 'No pude cargar la ayuda. Revisa tu conexión y vuelve a abrir el chat.', g: 'Preguntas sugeridas', n: 'Lo que escribes va al servidor de Mirage solo para responderte y no se guarda.', w: 'Escribiendo…' },
            en: { b: 'Questions?', t: 'Mirage assistant', h: 'Hi 👋 Ask me about Mirage (how to set a wallpaper, Pro, your code…) or anything else.', ph: 'Type your question', s: 'Send', x: 'Close', r: 'This may help too:', s2: 'Answers anything · except code', e: "I couldn't load the help. Check your connection and open the chat again.", g: 'Suggested questions', n: "What you type goes to Mirage's server only to answer you and isn't stored.", w: 'Typing…' } };
  var calma = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  // Todo lo que se muestra va con textContent: lo que escribe la persona nunca se interpreta como HTML.
  function bajar() { log.scrollTop = log.scrollHeight; }
  function burbuja(txt, yo) { var d = el('div', { class: 'ay-m ' + (yo ? 'ay-yo' : 'ay-bot') }, [String(txt)]); log.append(d); bajar(); return d; }
  function chips(items, titulo) {
    items = items.filter(Boolean); if (!items.length) return;
    if (titulo) log.append(el('p', { class: 'ay-sub' }, [titulo]));
    var fila = el('div', { class: 'ay-chips', role: 'group', 'aria-label': titulo || '' });
    items.forEach(function (it) { var b = el('button', { type: 'button', class: 'ay-chip' }, [String(it.q)]); b.onclick = function () { preguntar(it.q, it); }; fila.append(b); });
    log.append(fila); bajar();
  }
  function textos() { var b = AT[L() === 'es' ? 'es' : 'en'], x = (I18N[L()] && I18N[L()].t) || {};
    return { b: x.ayB || b.b, t: x.ayT || b.t, h: x.ayH || b.h, ph: x.ayPh || b.ph, s: x.ayS || b.s, x: x.ayX || b.x, r: x.ayR || b.r, s2: x.ayS2 || b.s2, g: x.ayG || b.g, n: x.ayN || b.n, w: x.ayW || b.w, e: x.ayE || b.e }; }
  function item(id) { var it = faq && faq.find(function (f) { return f.id === id; }); return it ? (it[L()] || it.es) : null; }
  var ocupado = false, hist = [];   // hist: lo último que se habló (máx. 3), para que la IA entienda «¿y en Android?»
  var IA = 'https://mirage-pro.manuchoofficial0829.workers.dev/ia';
  function puntos() { var d = el('div', { class: 'ay-typing', role: 'status', 'aria-label': textos().w }, [el('i'), el('i'), el('i')]); log.append(d); bajar(); return d; }
  function escribiendo(fn) {   // indicador «escribiendo…» corto; sin animación si se pidió menos movimiento
    if (calma()) { fn(); return; }
    var d = puntos();
    setTimeout(function () { d.remove(); fn(); }, 520);
  }
  function recordar(u, a) { hist.push({ u: String(u).slice(0, 400), a: String(a).slice(0, 600) }); if (hist.length > 3) hist.shift(); }
  /** Pregunta a la IA del servidor. Resuelve con {ok, a} o {ok:false, error}; sin red, error HTTP o 20 s sin respuesta: {ok:false}. */
  function preguntarIA(q, ctx) {
    var ctl = window.AbortController ? new AbortController() : null, reloj;
    var espera = new Promise(function (_, no) { reloj = setTimeout(function () { if (ctl) ctl.abort(); no(0); }, 20000); });
    var pedido = fetch(IA, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', signal: ctl ? ctl.signal : undefined,
      body: JSON.stringify({ q: q.slice(0, 600), lang: L(), ctx: ctx, hist: hist.slice(-3) }) })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); });
    return Promise.race([pedido, espera]).then(function (j) { clearTimeout(reloj); return j && typeof j === 'object' ? j : { ok: false }; },
      function () { clearTimeout(reloj); return { ok: false }; });
  }
  function listo() { ocupado = false; inp.focus(); }
  function preguntar(q, fija) {
    if (!faq || ocupado) return; ocupado = true; burbuja(q, true);
    // pregunta sugerida: su respuesta de la ayuda, al instante (no gasta el cupo de la IA)
    if (fija) { escribiendo(function () { burbuja(fija.a); recordar(q, fija.a); listo(); }); return; }
    var r = MirageAsistente.responder(faq, q, L());
    function deLaAyuda() { burbuja(r.respuesta); recordar(q, r.respuesta); if (r.relacionadas.length) chips(r.relacionadas, textos().r); listo(); }
    // pedir código, cuentas y hora: siempre aquí (lo de código nunca sale del navegador)
    if (!MirageAsistente.local || MirageAsistente.local(q)) { escribiendo(deLaAyuda); return; }
    // lo demás va a la IA, con las respuestas de la ayuda que pueden servirle
    var ctx = r.entendio ? [r.respuesta].concat(r.relacionadas.map(function (x) { return x.a; })).slice(0, 3) : [];
    var d = puntos();
    preguntarIA(q, ctx).then(function (j) {
      d.remove();
      if (j.ok && typeof j.a === 'string' && j.a.trim()) { burbuja(j.a.trim()); recordar(q, j.a.trim()); listo(); }
      else if (j.error === 'codigo') { var it = faq.find(function (f) { return f.id === 'nocodigo'; }), a = it ? (it[r.lang] || it.es).a : r.respuesta; burbuja(a); recordar(q, a); listo(); }
      else deLaAyuda();   // sin internet, sin cupo o cualquier fallo: la ayuda de siempre
    });
  }
  function saludar() { var t = textos(); burbuja(t.h); chips(['poner', 'marca', 'pro', 'activar'].map(item), t.g); }
  function pintarAy() {   // textos fijos del panel y del botón, en el idioma de la página
    var t = textos(); $('ay-btn-t').textContent = t.b; $('ay-tit').textContent = t.t; $('ay-sub2').textContent = t.s2; $('ay-lab').textContent = t.ph; $('ay').setAttribute('aria-label', t.t); inp.placeholder = t.ph;
    $('ay-send').setAttribute('aria-label', t.s); $('ay-x').setAttribute('aria-label', t.x); $('ay-note').textContent = t.n;
  }
  function abrir() {
    pintarAy();
    pan.hidden = false; btn.setAttribute('aria-expanded', 'true'); inp.focus();
    // sin la lista de ayuda el chat no puede responder: se avisa (antes quedaba en blanco) y se reintenta al volver a abrir
    if (!faq && !cargando) { cargando = true;
      fetch('faq.json?v=17').then(function (r) { if (!r.ok) throw r.status; return r.json(); })
        .then(function (j) { faq = j; saludar(); }, function () { burbuja(textos().e); })
        .then(function () { cargando = false; }); }
  }
  function cerrar() { pan.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  btn.onclick = function () { if (pan.hidden) abrir(); else cerrar(); };
  $('ay-x').onclick = cerrar;
  pan.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });
  inp.addEventListener('input', function () { $('ay-send').disabled = !inp.value.trim(); });
  $('ay-form').onsubmit = function (e) {
    e.preventDefault(); var q = inp.value.trim(); if (!q || !faq || ocupado) return; inp.value = ''; $('ay-send').disabled = true; preguntar(q);
  };
  new MutationObserver(pintarAy).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  pintarAy();
})();
})();

// Aviso «alguien está pagando»: al tocar un botón de compra se avisa al servidor (sin datos personales; ver privacidad)
document.addEventListener('click', function (e) { var a = e.target && e.target.closest && e.target.closest('a[href*="comprar.html"], a[href*="ko-fi.com/"]'); if (a && navigator.sendBeacon) { try { navigator.sendBeacon('https://mirage-pro.manuchoofficial0829.workers.dev/aviso/clic', JSON.stringify({ o: 'web' })); } catch (x) {} } }, true);
