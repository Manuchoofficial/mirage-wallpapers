// Lo mínimo de la API de PayPal: pedir la orden, cobrarla, leerla y comprobar que un aviso de verdad viene de PayPal.
let pase = null; // el permiso de PayPal dura horas; se guarda en memoria para no pedirlo en cada compra

export const base = (env) => env.PAYPAL_API || (env.PAYPAL_MODO === 'real' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com');

async function permiso(env, nuevo) {
  const de = base(env) + env.PAYPAL_CLIENT_ID;
  if (!nuevo && pase && pase.de === de && Date.now() < pase.hasta) return pase.token;
  const r = await fetch(base(env) + '/v1/oauth2/token', {
    method: 'POST', body: 'grant_type=client_credentials', signal: AbortSignal.timeout(10000),
    headers: { Authorization: 'Basic ' + btoa(env.PAYPAL_CLIENT_ID + ':' + env.PAYPAL_SECRET), 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  if (!r.ok) throw new Error('PayPal no dio permiso: ' + r.status);
  const j = await r.json();
  pase = { de, token: j.access_token, hasta: Date.now() + (j.expires_in - 120) * 1000 };
  return pase.token;
}

/** Llama a PayPal. `id` hace que repetir el mismo pedido no cobre dos veces. Devuelve { ok, status, datos, problema }. */
export async function pedir(env, metodo, ruta, cuerpo, id) {
  for (let intento = 0; ; intento++) {
    const h = { Authorization: 'Bearer ' + (await permiso(env, intento > 0)), 'Content-Type': 'application/json', Prefer: 'return=representation' };
    if (id) h['PayPal-Request-Id'] = id;
    const r = await fetch(base(env) + ruta, { method: metodo, headers: h, body: cuerpo == null ? undefined : typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo), signal: AbortSignal.timeout(20000) });
    if (r.status === 401 && !intento) continue;
    const datos = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, datos, problema: (datos.details && datos.details[0] && datos.details[0].issue) || datos.name || '' };
  }
}

// Los idiomas que PayPal tiene en cada país (developer.paypal.com/api/codes/locale, noviembre de 2026)
const IDIOMAS = {
  'en es fr zh': 'AD AE AG AI AM AO AW AZ BB BF BH BI BJ BM BO BS BW BZ CD CG CK CL CO CR CV CZ DJ DM DO DZ EC EG ER ET FI FJ FK FO GA GD GE GF GI GL GM GN GP GR GT GW GY HN HU IE JM JO KE KG KI KM KN KW KY KZ LC LI LS MA MG MH ML MQ MR MS MU MW MZ NA NC NE NF NI NR NU NZ OM PA PE PF PG PM PN PW QA RE RO RS RW SA SB SC SH SI SJ SK SL SM SN SO SR ST SV SZ TC TD TG TJ TM TN TT TV TZ UG US UY VA VC VE VG VU WF YE YT ZA ZM',
  'en': 'AL AU BA BG BN BT BY CY DK FM GB HR ID IL IN IS KH LA LK MD ME MK MN MT MV MY NG NL NO NP PH PL SE SG TH TO VN WS ZW',
  'en es': 'AR ES MX PY',
  'de en': 'AT DE',
  'en fr': 'BE CA CI CM FR MC',
  'en pt': 'BR PT',
  'en es fr ru zh': 'EE LT LV UA',
  'en zh': 'CN HK TW',
  'en it': 'IT',
  'en ja': 'JP',
  'de en es fr zh': 'LU',
  'en ru': 'RU',
  'en ko': 'KR',
  'de en fr': 'CH',
};
const POR_PAIS = Object.fromEntries(Object.entries(IDIOMAS).flatMap(([l, paises]) => paises.split(' ').map((p) => [p, l.split(' ')])));
const SIN_PAIS = { es: 'es-US', en: 'en-US', pt: 'pt-BR', it: 'it-IT', fr: 'fr-FR', de: 'de-DE', ru: 'ru-RU', ja: 'ja-JP', ko: 'ko-KR', zh: 'zh-US' };

/** El idioma de la persona con SU país: PayPal usa ese país para el formulario de la tarjeta. */
export function localDe(idioma, pais) {
  const hay = Object.hasOwn(POR_PAIS, pais || '') ? POR_PAIS[pais] : null;
  return !hay ? SIN_PAIS[idioma] || 'en-US' : (hay.includes(idioma) ? idioma : hay.includes('en') ? 'en' : hay[0]) + '-' + pais;
}

export function crearOrden(env, { compra, monto, idioma, pais, origen }) {
  const valor = { currency_code: 'USD', value: monto };
  return pedir(env, 'POST', '/v2/checkout/orders', {
    intent: 'CAPTURE',
    purchase_units: [{
      custom_id: compra, description: 'Mirage Pro', amount: { ...valor, breakdown: { item_total: valor } },
      items: [{ name: 'Mirage Pro', quantity: '1', category: 'DIGITAL_GOODS', unit_amount: valor }],
    }],
    payment_source: { paypal: { experience_context: {
      brand_name: 'Mirage Wallpapers', locale: localDe(idioma, pais), shipping_preference: 'NO_SHIPPING', user_action: 'PAY_NOW', payment_method_preference: 'IMMEDIATE_PAYMENT_REQUIRED',
      return_url: origen + '/listo?c=' + compra, cancel_url: origen + '/?cancelado=1&l=' + idioma,
    } } },
  }, 'orden-' + compra);
}

/** Le pregunta a PayPal si el aviso es suyo. El cuerpo va tal cual llegó: si se vuelve a escribir, la firma ya no coincide. */
export async function avisoValido(env, cabeceras, crudo) {
  const c = (n) => cabeceras.get('paypal-' + n) || '';
  if (!env.PAYPAL_WEBHOOK_ID || !c('transmission-sig') || !c('transmission-id')) return false;
  if (!/^https:\/\/([a-z0-9-]+\.)*paypal\.com\//.test(c('cert-url'))) return false;
  const j = JSON.stringify({ auth_algo: c('auth-algo'), cert_url: c('cert-url'), transmission_id: c('transmission-id'), transmission_sig: c('transmission-sig'), transmission_time: c('transmission-time'), webhook_id: env.PAYPAL_WEBHOOK_ID });
  const r = await pedir(env, 'POST', '/v1/notifications/verify-webhook-signature', j.slice(0, -1) + ',"webhook_event":' + crudo + '}');
  if (r.status === 400 || r.status === 422) return false; // ni siquiera tiene forma de aviso de PayPal
  if (!r.ok) throw new Error('PayPal no pudo revisar el aviso: ' + r.status);
  return r.datos.verification_status === 'SUCCESS';
}
