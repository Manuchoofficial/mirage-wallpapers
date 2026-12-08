// Asistente de Mirage: responde preguntas con la lista de ayuda (ayuda/faq.json), SIN internet y SIN ninguna API de pago.
// (Con internet, la app y la web preguntan primero a la IA del servidor de Mirage, /ia; esto queda para sin conexión y para lo exacto.)
// Busca palabras clave y sinónimos; tolera mayúsculas, tildes y un error de una letra.
// La misma lógica está en main.swift (Mac) y en Asistente.java (Android): si cambias una, cambia las tres.
(function (global) {
  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").replace(/[^\p{L}\p{N} ]+/gu, " ").replace(/\s+/g, " ").trim();
  }
  // distancia de edición pequeña (solo nos importa 0 o 1)
  function casi(a, b) {
    if (a === b) return true;
    if (Math.abs(a.length - b.length) > 1 || a.length < 5) return false;
    let i = 0, j = 0, dif = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++dif > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return dif + (a.length - i) + (b.length - j) <= 1;
  }
  const CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;
  function puntaje(item, q, toks, lang) {
    let p = 0;
    for (const k of item.k.concat((item.kl && item.kl[lang]) || [])) {
      if (CJK.test(k)) { if (q.includes(norm(k))) p += 2 + Math.min(2, norm(k).length - 1); continue; }
      const kn = norm(k), partes = kn.split(" ");
      if (partes.length > 1) { if ((" " + q + " ").includes(" " + kn + " ")) p += 3 * partes.length; }
      else if (toks.some(t => t === kn || (t.length >= 4 && kn.length >= 4 && (t.startsWith(kn) || kn.startsWith(t))) || casi(t, kn))) p += 2;
    }
    if (item.kl && lang !== "es" && !item.kl[lang]) { /* sin claves propias: usa las del español */ }
    const pregunta = norm((item[lang] || item.es).q).split(" ").filter(w => w.length >= 4);
    for (const t of toks) if (t.length >= 4 && pregunta.includes(t)) p += 1;
    return p;
  }
  // ---- extras: cuentas, hora y fecha (todo local) ----
  // «Windows 10/11», «macOS 13» o «Android 8+» dentro de una frase no son una cuenta: solo se calcula si el mensaje es la cuenta
  // («10/11», «2+2=») o si la piden («cuánto es 10/11», «what is 3*4»).
  const PIDE_CUENTA = /(?:^|\s)(cuanto (es|son|da)|calcul\w*|calcol\w*|resultado|how much is|what is|what s|whats|quanto (e|da|fa|fanno)|combien (fait|font)|wie ?viel (ist|sind|macht)|was ist|berechne\w*|rechne\w*|сколько будет|посчитай|вычисли)(?=\s|$)|計算|いくつ|얼마|계산|多少|等于|计算/u;
  function calcular(texto) {
    const pc = String(texto).match(/(\d+(?:[.,]\d+)?)\s*%\s*(?:de|of|do|da)\s*(\d+(?:[.,]\d+)?)/i);
    if (pc) { const a = parseFloat(pc[1].replace(",", ".")), b = parseFloat(pc[2].replace(",", ".")); return pc[1] + "% · " + pc[2] + " = " + (Math.round(a * b / 100 * 1e6) / 1e6).toLocaleString(); }
    const m = String(texto).replace(/[×x]/g, "*").replace(/÷/g, "/").match(/[-(]*\d[\d.,\s+\-*\/()%^]*/g);
    if (!m) return null;
    const expr = m.map(x => x.trim()).filter(x => /\d\s*[-+*\/^%]\s*[\d(]|\d\s*%/.test(x)).sort((a, b) => b.length - a.length)[0];
    if (!expr) return null;
    if (norm(String(texto).replace(/[×x]/g, "*").replace(/÷/g, "/").replace(expr, " ")) && !PIDE_CUENTA.test(norm(texto))) return null;
    const e = expr.replace(/(\d),(\d)/g, "$1.$2").replace(/\s+/g, "");
    let i = 0;
    const num = () => { let j = i; while (i < e.length && /[\d.]/.test(e[i])) i++; const v = parseFloat(e.slice(j, i)); if (isNaN(v)) throw 0; return v; };
    const factor = () => { if (e[i] === "-") { i++; return -factor(); } if (e[i] === "(") { i++; const v = suma(); if (e[i] !== ")") throw 0; i++; return post(v); } return post(num()); };
    const post = v => { while (e[i] === "%") { i++; v /= 100; } if (e[i] === "^") { i++; v = Math.pow(v, factor()); } return v; };
    const prod = () => { let v = factor(); while (e[i] === "*" || e[i] === "/") { const o = e[i++], b = factor(); v = o === "*" ? v * b : v / b; } return v; };
    const suma = () => { let v = prod(); while (e[i] === "+" || e[i] === "-") { const o = e[i++], b = prod(); v = o === "+" ? v + b : v - b; } return v; };
    try { const v = suma(); if (i !== e.length || !isFinite(v)) return null; return expr.trim() + " = " + (Math.round(v * 1e6) / 1e6).toLocaleString(); } catch (_) { return null; }
  }
  function horaFecha(q, lang) {
    const loc = { es: "es", en: "en", pt: "pt-BR", it: "it-IT", fr: "fr-FR", de: "de-DE", ru: "ru-RU", ja: "ja-JP", ko: "ko-KR", zh: "zh-CN" }[lang] || "es", d = new Date();
    if (/\b(que hora|hora es|what time|time is it|que horas|horas sao)\b/.test(q)) return (({ es: "Son las ", en: "It's ", pt: "São ", it: "Sono le ", fr: "Il est ", de: "Es ist ", ru: "Сейчас ", ja: "今は ", ko: "지금은 ", zh: "现在是 " })[lang] || "") + d.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" }) + " 🕒";
    if (/\b(que dia|fecha|what day|date today|today|hoy|que dia e hoje|data de hoje)\b/.test(q)) return (({ es: "Hoy es ", en: "Today is ", pt: "Hoje é ", it: "Oggi è ", fr: "Nous sommes le ", de: "Heute ist ", ru: "Сегодня ", ja: "今日は ", ko: "오늘은 ", zh: "今天是 " })[lang] || "") + d.toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " 📅";
    return null;
  }
  // ---- guardias: pedir código / programar / saltarse el Pro, y preguntas que no son de Mirage ----
  const CODIGO = /(?:^|\s)(codigo fuente|source code|script|programar|programacion|programming|python|javascript|java|swift|kotlin|c\+\+|html|css|unity|unreal|godot|roblox|hacke\w*|hack\w*|crack\w*|pirat\w*|keygen|generador de codigos|codigos gratis|free code|bypass|saltar el pro|pro gratis|apk mod|mod apk|el codigo de mirage|codigo (de|del) (esta |la |tu |el |su )?(app|aplicacion|programa|proyecto|software|mirage)|codigo completo|app completa|aplicacion completa|todo el codigo|codigo entero|(dame|regalame|pasame|pasa|regala|consigueme|give me|send me|me da|me passa|me de) (un |una |el |la |a |an |um |uma |o )?(codigo|licencia|clave|key|code|license|chave)|repositorio|github|codice sorgente|codice (dell|della|di|del) ?(app|applicazione|mirage)|dammi (un |il )?codice|code source|code de l app|donne moi (un |le )?code|quellcode|gib mir (einen |den )?code|исходн\p{L}* код|код приложения|дай (мне )?код|взлом\p{L}*|ソースコード|コードをください|コードちょうだい|ハック|소스 코드|코드 줘|코드 주세요|해킹|源代码|源码|给我代码|破解|app code|code of (this|the) app|full code|whole code|codigo do app|codigo do aplicativo|como se hizo|como esta hecho|decompil|ingenieria inversa|reverse engineer|api key|token)(?![a-z])/u;
  // las descargas están en GitHub (Releases): «github para descargar» o «el apk del repositorio» no es pedir código
  const DESCARGA = /(?:^|\s)(descarg\w*|bajar\w*|download\w*|baix\w*|scaric\w*|telecharg\w*|herunterlad\w*|instal\w*|release\w*|apk|dmg|exe|скача\w*)(?=\s|$)|ダウンロード|다운로드|下载/u;
  function pideCodigo(q) {
    if (PROBAR.test(q)) q = q.replace(/pro gratis/g, " ");
    if (DESCARGA.test(q)) q = q.replace(/(^|\s)(github|repositorio)(?=\s|$)/g, " ");
    return CODIGO.test(q);
  }
  const MIRAGE = /\b(mirage|fondo|fondos|wallpaper|wallpapers|fundo|fundos|pro|marca|watermark|codigo|licencia|license|equipo|equipos|celular|mac|android|app|aplicacion|pantalla|screen|tela|video|videos|bateria|battery|prueba|trial|originales|originals|descarg|download|baixar|instal|pagar|precio|price|reembolso|refund|ajuste|settings|hola|hello|oi|gracias|thanks|chao|bye|cuesta|cuanto|quanto|custa|cost|codgo|codig|marc|pag|compr|cobr|benefici|ventaj|vale la pena|worth|incluy|gratis|free|dinero|plata|precio|premium|suscrip|subscri|assinat|requisit|requirement|compatib|dispositiv|device|aparelho|windows|iphone|ipad)/;
  // idioma de la pregunta: se responde en el idioma en que te escriben (si no se nota, el de la app)
  const PAL = { es: ["hola","como","que","cuanto","cuesta","donde","quiero","puedo","mi","el","la","los","las","por","para","es","fondo","fondos","codigo","gracias","estas","tengo","sale","se","una","un","porque","quien","eres","chao","adios","tiene","hay","de","del","con","y","lo","le","mis","celular","pregunta","dime","sabes","receta","hoy","dia","hora","cual","cuando","esto","eso","pasa","funciona","en"],
                en: ["how","what","the","do","is","my","can","hi","hello","thanks","where","wallpaper","code","does","why","it","much","get","remove","who","are","you","bye","have","there","of","and","to","phone","time","today","which","when","this","works","i","on","another","use","device","devices","lost","need","want"],
                pt: ["oi","ola","voce","nao","quanto","custa","obrigado","meu","fundo","fundos","tudo","bem","posso","onde","tirar","colocar","codigo","quem","tchau","tem","do","da","e","um","uma","celular","hoje","dia","hora","qual","quando","isso","funciona","esta","com","sem"] };
  // palabras muy propias de un idioma: valen el doble («como passo o pro para meu celular» es portugués aunque «como», «para» y «celular» también sean español)
  const FUERTE = { es: ["quiero","cuanto","cuesta","tengo","puedo","gracias","eres","hay","el","los","las","y","pongo","quito","sirve","dime","hago","usted","necesito","tambien","sin","cuantos","cuantas"],
                   en: ["the","how","what","does","doesn","isn","my","you","why","which","where","can","get","have","this","work","with","without"],
                   pt: ["passo","passar","meu","minha","voce","nao","consigo","preciso","aparelho","aparelhos","tela","obrigado","obrigada","tchau","oi","quais","quantos","atualizo","atualizar","falo","pessoa","sozinho","trocar","troco","baixar","baixo","coloco","instalo","tiro","sao","estou","fazer","faco","pode","seu","sua","testar","teste"] };
  // el alfabeto ya dice el idioma: coreano, japonés (kana) y ruso; solo ideogramas = chino (o japonés si la app está en japonés)
  function escritura(q) { return /[\uac00-\ud7af]/.test(q) ? "ko" : /[\u3040-\u30ff]/.test(q) ? "ja" : /[\u0400-\u04ff]/.test(q) ? "ru" : /[\u3400-\u9fff]/.test(q) ? "han" : ""; }
  function detectar(q, def, extra) {
    const ex = extra || {}, s = escritura(q);
    if (s && s !== "han" && ex[s]) return s;
    const toks = q.split(" "), pts = {};
    for (const l of ["es", "en", "pt"]) pts[l] = toks.reduce((n, t) => n + (FUERTE[l].includes(t) ? 2 : PAL[l].includes(t) ? 1 : 0), 0);
    for (const l in (extra || {})) { const ws = extra[l].map(norm); pts[l] = ws.filter(w => CJK.test(w) ? q.includes(w) : toks.includes(w)).length; }
    const orden = Object.keys(pts).sort((a, b) => pts[b] - pts[a]);
    const gana = pts[orden[0]] > 0 && pts[orden[0]] > pts[orden[1]] ? orden[0] : null;
    if (s === "han" && gana !== "ja" && gana !== "zh") { const h = def === "ja" ? "ja" : "zh"; if (ex[h]) return h; }
    return gana || def;
  }
  // «¿puedo probar Pro gratis?» es la prueba de 3 días, no un pedido de saltarse el Pro
  const PROBAR = /(?:^|\s)(probar|pruebo|prueba|try|trial|testar|teste|experimentar|provare|prova|essayer|essai|tester|testen|ausprobieren|probieren)(?![a-z])/;
  /** Devuelve {respuesta, relacionadas[], entendio, lang}. */
  function responder(faq, texto, lang) {
    lang = ["es", "en", "pt", "it", "fr", "de", "ru", "ja", "ko", "zh"].includes(lang) ? lang : "es";
    const q = norm(texto), toks = q.split(" ").filter(t => t.length >= 2);
    const pal = (faq.find(x => x.id === "_palabras") || {}).palabras;
    faq = faq.filter(x => x.id !== "_palabras");
    lang = detectar(q, lang, pal);
    const fuera = id => { const it = faq.find(x => x.id === id); return { entendio: false, lang, pregunta: "", respuesta: (it[lang] || it.es).a, relacionadas: [] }; };
    if (pideCodigo(q)) return fuera("nocodigo");
    const cuenta = calcular(texto); if (cuenta) return { entendio: true, lang, pregunta: "", respuesta: cuenta, relacionadas: [] };
    const hf = horaFecha(q, lang); if (hf) return { entendio: true, lang, pregunta: "", respuesta: hf, relacionadas: [] };
    const orden = faq.map(it => ({ it, p: puntaje(it, q, toks, lang) })).sort((a, b) => b.p - a.p);
    const mejor = orden[0];
    const tx = it => it[lang] || it.es;
    if (mejor && ["saludo", "adios", "quien", "creador"].includes(mejor.it.id) && mejor.p >= 2) return { entendio: true, lang, pregunta: tx(mejor.it).q, respuesta: tx(mejor.it).a, relacionadas: [] };
    // si no habla de Mirage, no se inventa nada: solo respuestas muy seguras (4+ puntos) o saludos
    const corta = toks.length <= 2 || CJK.test(q);   // 1-2 palabras ("bateria", "codgo"): se confía en la coincidencia
    const deMirage = MIRAGE.test(q) || (!["es", "en", "pt"].includes(lang) && mejor && mejor.p >= 2);
    if (!corta && !deMirage && !(mejor && mejor.p >= 4) && !(mejor && mejor.p >= 2 && ["saludo", "adios", "quien", "creador"].includes(mejor.it.id))) return fuera("fuera");
    if (!mejor || mejor.p < 2) {
      const c = faq.find(it => it.id === "contacto");
      const no0 = { es: "No encontré una respuesta para eso. Prueba con otras palabras o mira estas:", en: "I couldn't find an answer to that. Try other words or see these:", pt: "Não encontrei uma resposta para isso. Tente outras palavras ou veja estas:" }[lang];
      const no = no0 || tx(faq.find(it => it.id === "fuera")).a;
      return { entendio: false, lang, respuesta: no, relacionadas: ["pro", "poner", "activar", "contacto"].map(id => tx(faq.find(it => it.id === id))).filter(Boolean).concat(c ? [] : []) };
    }
    return { entendio: true, lang, pregunta: tx(mejor.it).q, respuesta: tx(mejor.it).a, relacionadas: orden.slice(1, 3).filter(o => o.p >= 2).map(o => tx(o.it)) };
  }
  /** ¿Lo responde siempre la ayuda local? "codigo" (piden código: nunca va a la IA), "exacto" (cuentas, hora, fecha) o "". */
  function local(texto) {
    const q = norm(texto);
    if (pideCodigo(q)) return "codigo";
    return calcular(texto) || horaFecha(q, "es") ? "exacto" : "";
  }
  global.MirageAsistente = { responder, norm, local };
  if (typeof module !== "undefined") module.exports = { responder, norm, local };
})(typeof window !== "undefined" ? window : globalThis);
