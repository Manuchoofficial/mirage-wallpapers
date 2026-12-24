// Hace de mirage-pro: le pasa todo a falso.mjs
export default { fetch: (r) => fetch('http://localhost:8798/pro' + new URL(r.url).pathname, { method: r.method, headers: r.headers, body: r.body }) };
