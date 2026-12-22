/* Pinta los fondos de escenas.js en un lienzo (WebGL2) y pasa de uno a otro con un espejismo: el aire tiembla de abajo hacia arriba
   y detrás aparece el fondo nuevo. Cuida la batería: se detiene si no se ve y baja la nitidez si el equipo va lento.

   var F = MirageFondos(lienzo);   // null si el navegador no puede
   F.poner('volcan');  F.hora(18.5);  F.mover(false);  F.verse(false);  F.onda(x, y); */
window.MirageFondos = function (lienzo, op) {
  'use strict';
  op = op || {};
  var gl = null, D = window.MirageEscenas;
  try { gl = lienzo.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'default' }); } catch (_) {}
  if (!gl || !D) return null;
  var par = gl.getExtension('KHR_parallel_shader_compile');

  var VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var CAB = '#version 300 es\nprecision highp float;precision highp int;out vec4 o;\n#define S(a,b,x) smoothstep(a,b,x)\nuniform vec2 R,M;uniform float T,H,V,X;float A,U,L;\n';
  // el smoothstep de GLSL no está definido cuando a > b: aquí se escribe a mano para que se vea igual en todas las tarjetas
  CAB = CAB.replace('#define S(a,b,x) smoothstep(a,b,x)', 'float S(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}\nvec2 S(vec2 a,vec2 b,vec2 x){vec2 t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}\nvec2 S(float a,float b,vec2 x){return S(vec2(a),vec2(b),x);}');
  var FIN = '\nvoid main(){A=R.x/R.y;U=clamp(A/1.25,.54,1.);L=smoothstep(.8,1.3,A);vec2 p=(gl_FragCoord.xy-.5*R)/R.y;p.x-=X*L;vec3 c=max(escena(p),0.);float m=max(c.r,max(c.g,c.b));if(m>1.)c/=m;o=vec4(c+(h21(gl_FragCoord.xy+fract(T)*61.)-.5)/200.,1.);}';
  var MEZCLA = CAB + D.BASE + [
    'uniform sampler2D a,b;uniform float K;uniform vec4 W;uniform vec3 Z;',
    'void main(){vec2 u=gl_FragCoord.xy/R;float n=vn(vec2(u.x*2.2+T*.2,u.y*15.-T*2.2)),n2=vn(vec2(u.x*6.+9.,u.y*52.-T*5.)),n3=vn(vec2(u.x*3.-T*.3,u.y*4.));',
    ' vec2 q=u;float m=0.,ce=0.;if(K>=0.){float bo=K*1.75-.38,y=u.y*.9+(n3-.5)*.42+(n-.5)*.16;m=S(-.09,.09,bo-y);ce=exp(-pow((bo-y)/.17,2.))*S(0.,.1,K)*S(1.,.9,K);q+=vec2((n-.5)*.085+(n2-.5)*.030,(n2-.5)*.022)*ce;}',
    ' if(W.z>=0.){vec2 d=(u-W.xy)*vec2(R.x/R.y,1.);float r=length(d),f=W.z*.85;q+=normalize(d+1e-4)*sin((r-f)*52.)*exp(-pow((r-f)/.075,2.))*exp(-W.z*2.3)*.020;}',
    ' q=clamp(q,.001,.999);vec3 c=mix(texture(a,q).rgb,texture(b,q).rgb,m);o=vec4(c+Z*ce*.10,1.);}'
  ].join('\n');

  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  var P = {};
  function pedir(n) {   // empieza a compilar sin esperar
    if (P[n]) return P[n];
    var p = P[n] = { p: gl.createProgram(), u: null, mal: false };
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, n === '*' ? MEZCLA : CAB + D.BASE + '\n' + D.E[n] + FIN]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(p.p, s); if (x[0] === gl.FRAGMENT_SHADER) p.s = s; });
    gl.bindAttribLocation(p.p, 0, 'a'); gl.linkProgram(p.p);
    return p;
  }
  function listo(n) {
    var p = pedir(n); if (p.u) return p; if (p.mal) return null;
    if (par && !gl.getProgramParameter(p.p, par.COMPLETION_STATUS_KHR)) return null;
    if (!gl.getProgramParameter(p.p, gl.LINK_STATUS)) { p.mal = true; if (!gl.isContextLost()) console.warn('Fondo «' + n + '»: ' + (gl.getShaderInfoLog(p.s) || gl.getProgramInfoLog(p.p))); return null; }
    p.u = {}; ['R', 'M', 'T', 'H', 'V', 'X', 'a', 'b', 'K', 'W', 'Z'].forEach(function (k) { p.u[k] = gl.getUniformLocation(p.p, k); });
    return p;
  }

  var tex = [null, null], fbo = [null, null], tw = 0, th = 0;
  function capas() {
    if (tw === lienzo.width && th === lienzo.height && fbo[0]) return;
    tw = lienzo.width; th = lienzo.height;
    [0, 1].forEach(function (i) {
      if (!tex[i]) { tex[i] = gl.createTexture(); fbo[i] = gl.createFramebuffer(); }
      gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); });
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[i]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex[i], 0);
    });
  }

  var nit = 1, T = op.t || 0, hora = 18, ahora = null, antes = null, cola = null, k = 1, dura = 1.2, W = [0, 0, -1, 0], mx = 0, my = 0, tx = 0, ty = 0, cerca = 0, tc = 0, X = 0, tX = 0;
  var corre = true, seve = true, perdido = false, ciclo = 0, previo = 0, lentos = 0, cuenta = 0, F;
  function medir() {
    var w = lienzo.clientWidth || innerWidth, h = lienzo.clientHeight || innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2), tope = w < 760 ? 1.0e6 : 2.1e6;
    var e = Math.min(dpr, Math.sqrt(tope / (w * h))) * nit, W2 = Math.max(2, Math.round(w * e)), H2 = Math.max(2, Math.round(h * e));
    if (lienzo.width !== W2 || lienzo.height !== H2) { lienzo.width = W2; lienzo.height = H2; }
  }
  function pinta(n, t, destino) {
    var p = listo(n); gl.bindFramebuffer(gl.FRAMEBUFFER, destino); gl.viewport(0, 0, lienzo.width, lienzo.height);
    if (!p) { gl.clearColor(.02, .012, .045, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; }
    gl.useProgram(p.p); gl.uniform2f(p.u.R, lienzo.width, lienzo.height); gl.uniform2f(p.u.M, mx, my); gl.uniform1f(p.u.T, t); gl.uniform1f(p.u.H, hora); gl.uniform1f(p.u.V, cerca); gl.uniform1f(p.u.X, X);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function cuadro(dt) {
    if (cola && listo(cola.n) && listo('*')) { if (k >= 1) { antes = ahora; ahora = { n: cola.n, t0: T }; k = cola.ya ? 1 : 0; cola = null; if (F.alCambiar) F.alCambiar(ahora.n); } }
    if (k < 1) k = Math.min(1, k + dt / dura);
    if (W[2] >= 0) { W[2] += dt; if (W[2] > 1.7) W[2] = -1; }
    var s = 1 - Math.exp(-dt * 3.2); mx += (tx - mx) * s; my += (ty - my) * s; cerca += (tc - cerca) * s; X = corre ? X + (tX - X) * (1 - Math.exp(-dt * 2.2)) : tX;
    if (!ahora) return false;
    var t = T - ahora.t0 + (ahora.n === 'luna' ? 0 : 20), t1 = antes ? T - antes.t0 + 20 : 0, mez = k < 1 || W[2] >= 0;
    if (!corre) t = 26;
    if (!mez) { pinta(ahora.n, t, null); return true; }
    capas();
    if (k < 1) { if (antes) pinta(antes.n, t1, fbo[0]); else { gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[0]); gl.clearColor(.02, .012, .045, 1); gl.clear(gl.COLOR_BUFFER_BIT); } pinta(ahora.n, t, fbo[1]); }
    else pinta(ahora.n, t, fbo[0]);
    var p = listo('*'); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, lienzo.width, lienzo.height); gl.useProgram(p.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, k < 1 ? tex[1] : tex[0]);
    gl.uniform1i(p.u.a, 0); gl.uniform1i(p.u.b, 1); gl.uniform2f(p.u.R, lienzo.width, lienzo.height); gl.uniform1f(p.u.T, T); gl.uniform4f(p.u.W, W[0], W[1], W[2], 0);
    gl.uniform1f(p.u.K, k < 1 ? k : -1); gl.uniform3f(p.u.Z, F.luz[0], F.luz[1], F.luz[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }
  function paso(ts) {
    ciclo = 0; if (perdido || !seve || document.hidden) return;
    var dt = previo ? (ts - previo) / 1000 : 0;
    if (dt && dt < .0115) { ciclo = requestAnimationFrame(paso); return; }   // en pantallas de 120 Hz basta con 60
    previo = ts;
    // si varios cuadros seguidos van lentos, se baja la nitidez
    if (dt > 0 && dt < .5 && k >= 1) { cuenta++; if (dt > .0235) lentos++; if (cuenta >= 50) { if (lentos > 28 && nit > .5) { nit = Math.max(.5, nit * .8); medir(); } cuenta = lentos = 0; } }
    dt = Math.min(dt, .05); if (corre) T += dt;
    if (cuadro(dt) && F.alDibujar) F.alDibujar(T);
    if (corre || k < 1 || cola || W[2] >= 0) ciclo = requestAnimationFrame(paso);
  }
  function despertar() { if (!ciclo && !perdido && seve && !document.hidden) { previo = 0; ciclo = requestAnimationFrame(paso); } }

  F = {
    luz: [1, .6, .5], alCambiar: null, alDibujar: null,
    /** Pone un fondo. ya = sin espejismo. */
    poner: function (n, ya) { if (!D.E[n] || (cola ? cola.n : ahora && ahora.n) === n) return; pedir(n); pedir('*'); cola = { n: n, ya: ya || !corre }; despertar(); },
    preparar: function (n) { pedir(n); },
    actual: function () { return cola ? cola.n : ahora && ahora.n; },
    hora: function (h) { hora = h; if (!corre) despertar(); },
    mover: function (si) { corre = si; despertar(); },
    verse: function (si) { if (si === seve) return; seve = si; if (si) despertar(); },
    onda: function (x, y) { if (k < 1 || !corre) return; W = [x, 1 - y, 0, 0]; pedir('*'); },
    mirar: function (x, y, si) { tx = x; ty = y; tc = si ? 1 : 0; },
    /** Corre el dibujo hacia la derecha (en altos de pantalla) para dejarle sitio al texto. Solo en pantallas anchas. */
    correr: function (x, ya) { if (x === tX) return; tX = x; if (ya) X = x; if (!corre) despertar(); },
    medir: function () { medir(); despertar(); },
    foto: function (n, t, h) { hora = h == null ? hora : h; medir(); var p; do { p = listo(n); } while (!p && !P[n].mal); pinta(n, t, null); }   // para pruebas
  };
  medir();
  if ('ResizeObserver' in window) new ResizeObserver(function () { medir(); despertar(); }).observe(lienzo); else addEventListener('resize', function () { medir(); despertar(); });
  document.addEventListener('visibilitychange', despertar);
  lienzo.addEventListener('webglcontextlost', function (e) { e.preventDefault(); perdido = true; document.documentElement.classList.add('sin-gl'); });
  return F;
};
