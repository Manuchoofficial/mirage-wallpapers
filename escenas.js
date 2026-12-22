/* Los fondos de Mirage dibujados en vivo (GLSL). Cada escena es la función  vec3 escena(vec2 p)  y la pinta fondos.js.
   p va de -0.5 a 0.5 de abajo hacia arriba, y de -A/2 a A/2 de lado a lado (A = ancho/alto).
   U achica las cosas en el celular (pantalla alta). L = 1 en pantallas anchas, 0 en celular: sirve para correr el dibujo a un lado.
   T = segundos, H = hora del día (0 a 24), M = dónde está el mouse (-1 a 1). */
window.MirageEscenas = (function () {
  'use strict';
  var BASE = [
    'float h11(float n){n=fract(n*.1031);n*=n+33.33;n*=n+n;return fract(n);}',
    'float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
    'vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}',
    'float fb3(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}',
    'mat2 gira(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}',
    /* estrellas: e = cuántas celdas, d = qué parte de las celdas tiene una */
    'float estrellas(vec2 p,float e,float d){vec2 g=p*e,i=floor(g),r=h22(i);if(h21(i+7.3)>d)return 0.;vec2 f=fract(g)-.5-(r-.5)*.7;',
    ' float a=max(1.1*e/R.y,.018+.05*r.y*r.y*r.y),t=.62+.38*sin(T*(.6+r.x*2.6)+r.y*40.);return S(a*1.7,a*.25,length(f))*t*(.3+.7*r.y);}',
    'float cielo3(vec2 p){return estrellas(p,16.,.55)+estrellas(p+3.7,30.,.5)*.7+estrellas(p+9.1,54.,.42)*.45;}',
    /* fila de pinos: base = altura del suelo, e = pinos por unidad, alto = 0 a 1 */
    'float pinos(vec2 p,float base,float e,float alto,float s){float m=0.,aa=1.6*e/R.y;for(int k=-1;k<=1;k++){float i=floor(p.x*e)+float(k),r=h11(i+s*17.3),q=h11(i*3.1+s*5.7);',
    ' float x=abs(p.x*e-i-.5-(q-.5)*.6),hh=alto*e*(.55+.45*r),y=(p.y-base)*e/hh;if(y>1.)continue;',
    ' float c=1.-fract(max(y,0.)*(6.+floor(r*3.)));float w=hh*.21*(1.-max(y,0.))*(.55+.6*c);m=max(m,S(aa,-aa,x-w));}return max(m,step(p.y,base));}'
  ].join('\n');

  var E = {};

  /* ---- La luna del ícono de Mirage saliendo del mar. Es la portada, no un fondo de la app. ---- */
  E.luna = [
    'float hz;vec2 lc;float lr;',
    'vec3 cie(vec2 p){float y=(p.y-hz)/(.5-hz);',
    ' vec2 q=(p-lc)/lr;float d=length(q);',
    ' vec3 c=mix(vec3(.085,.022,.115),vec3(.013,.007,.035),S(0.,.95,y));',
    ' c+=vec3(.95,.11,.17)*.34*exp(-max(d-1.,0.)*2.1)+vec3(1.,.30,.16)*.40*exp(-max(d-1.,0.)*8.);',
    ' c+=vec3(.75,.80,1.)*cielo3(p+M*.004)*S(1.15,1.9,d)*S(.05,.4,y)*.75;',
    ' if(d<1.02){vec3 n=vec3(q,sqrt(max(0.,1.-d*d)));vec2 u=q*(1.+.28*(1.-n.z))+vec2(T*.0022,0.);',
    '  float a=fbm(u*1.9+3.1),b=fbm(u*5.+8.);float mar=S(.47,.60,a+(b-.5)*.22);',
    '  float cr=0.;for(int e=0;e<2;e++){float es=e==0?2.6:6.5;vec2 g=u*es+float(e)*3.3,i=floor(g);for(int k=0;k<9;k++){vec2 o2=vec2(k%3-1,k/3-1),r=h22(i+o2+4.);if(r.y>.55)continue;float rr=.12+.26*r.x*r.x;vec2 v=(g-i-o2-.2-r*.6)/rr;float l=length(v);cr+=(S(1.35,.95,l)*S(.55,.95,l)*dot(v,vec2(-.55,-.70))*.16+S(1.,.2,l)*.035-S(.95,.5,l)*.055)*(e==0?1.:.7);}}',
    '  vec3 t=mix(vec3(.97,.13,.29),vec3(1.,.42,.22),S(-.75,.15,q.y));t=mix(t,vec3(1.,.77,.36),S(.05,1.05,q.y+q.x*.12));',
    '  t=mix(t,t*vec3(.78,.50,.55),mar*.80);t+=(b-.5)*.30*vec3(1.,.55,.35)+(fbm(u*11.)-.5)*.16*vec3(1.,.6,.4)+cr*vec3(1.,.62,.42)*1.1;t*=.80+.30*n.z;t+=vec3(1.,.5,.3)*pow(1.-n.z,3.)*.35;',
    '  c=mix(c,t,S(1.+1.5/(R.y*lr),1.-1.5/(R.y*lr),d));}',
    /* nubes: montones oscuros junto al horizonte, con el borde que mira a la luna encendido */
    ' for(int k=0;k<3;k++){float f=float(k),e=mix(3.,6.5,f/2.);vec2 u=vec2(p.x*e+f*7.7+T*(.010+.006*f)+M.x*.02*(f+1.),(p.y-hz)*e*2.3);',
    '  float lado=S(.25,1.15,abs(p.x-lc.x)/lr/1.3);float tope=(.05+.13*lado*(1.-f*.22))*U+.012;',
    '  float n1=fbm(u),y1=(p.y-hz)/tope;float m=S(.36,.56,n1+.42-y1*.62);',
    '  vec2 l=normalize(lc+vec2(0.,lr*.3)-p)*.09;float n2b=fbm(u+l*vec2(1.,2.3)*2.);float bo=clamp((n1-n2b)*3.2+.12,0.,1.);',
    '  vec3 nu=mix(vec3(.05,.014,.075),vec3(.10,.022,.10),f/2.);nu+=vec3(1.,.26,.22)*bo*exp(-max(d-.7,0.)*1.25)*(.95-.2*f);c=mix(c,nu,m*(.94-.16*f));}',
    ' c+=vec3(1.,.38,.20)*exp(-abs(p.y-hz)*80.)*exp(-abs(p.x-lc.x)*2.1/lr*.42)*.75;',
    ' return c;}',
    'vec3 escena(vec2 p){hz=mix(.105,-.045,L);lr=.275*U;float sube=1.-exp(-T*.55);lc=vec2(.37*L*min(A,1.8)/1.6,hz+lr*mix(.15,.80,sube))+M*vec2(.006,.004);',
    ' if(p.y>hz)return cie(p);',
    ' float d=hz-p.y,z=1./(d+.016);',
    ' vec2 w=vec2(p.x*z*.75,z*1.9);float a=vn(w*vec2(.8,1.)+vec2(T*.22,T*.75)),b=vn(w*vec2(2.1,2.3)+vec2(-T*.33,T*1.05)+5.),c2=vn(w*vec2(4.6,4.2)+vec2(T*.4,T*1.4)+9.);',
    ' float o1=(a-.5)+(b-.5)*.6+(c2-.5)*.3;',
    ' vec2 r=vec2(p.x+(b-.5)*d*.62+(c2-.5)*d*.25,hz+d*(.9+o1*1.9)+.004);r.y=max(r.y,hz+.001);',
    ' vec3 c=cie(r);float br=S(-.12,.34,o1);c*=mix(.16,1.05,br)*(1.-S(.0,.62,d)*.62);',
    ' c+=vec3(.022,.010,.05)*(1.-br);float cam=exp(-pow((p.x-lc.x)/(lr*(.55+d*.9)),2.));c+=vec3(1.,.36,.16)*cam*pow(S(.05,.5,o1),2.)*.55*exp(-d*2.4);',
    ' return c;}'
  ].join('\n');

  /* ---- Espacio y Planeta con anillos comparten el planeta ---- */
  var PLANETA = [
    /* c.rgb = color, c.a = cuánto tapa. q ya viene en radios del planeta */
    'vec4 planeta(vec2 q,vec2 luz,float inc,float ap,vec3 c1,vec3 c2,vec3 c3,float an1,float an2,vec3 can){',
    ' float d=length(q),px=1.6/(R.y*pr);vec4 o4=vec4(0.);vec2 e=gira(inc)*q;',
    ' if(d<1.+px){float z=sqrt(max(0.,1.-d*d));vec3 n=vec3(q,z);vec2 b=vec2(e.x,e.y+z*ap*.9);float lon=atan(b.x,z)+T*.035,lat=b.y;',
    '  float tb=fbm(vec2(lon*1.6,lat*7.))*.16+fb3(vec2(lon*3.6+T*.02,lat*18.))*.06;float v=lat+tb;',
    '  float ba=.5+.5*sin(v*17.+sin(v*7.)*1.7),bb=vn(vec2(v*26.,lon*.5));',
    '  vec3 t=mix(c2,c1,S(.15,.95,ba));t=mix(t,c3,S(.55,.95,bb)*.55);t*=1.+.10*(vn(vec2(lon*9.,v*70.))-.5);',
    '  vec2 mm=(vec2(lon-.9-floor((lon-.9)/3.4)*3.4-1.7,lat+.28))/vec2(.26,.10);float ma=length(mm);t=mix(t,c3*1.25,S(1.,.55,ma)*.8);t=mix(t,c1*1.1,S(.16,0.,abs(ma-1.))*.5);',
    '  float l=dot(n,normalize(vec3(luz,.62)));float som=S(-.28,.85,l);t*=mix(vec3(.10,.065,.15),vec3(1.20),som);t+=c1*pow(1.-z,3.2)*S(-.1,.8,l)*.65;',
    /* sombra del anillo sobre el planeta */
    '  vec2 sq=gira(inc)*(q+luz*.30);float sr=length(vec2(sq.x,sq.y/ap));t*=1.-.42*S(an1,an1+.08,sr)*S(an2+.05,an2-.05,sr)*S(.45,.2,e.y);',
    '  o4=vec4(t,S(1.+px,1.-px,d));}',
    ' float rr=length(vec2(e.x,e.y/ap));float pa=px/ap*1.4;',
    ' float an=S(an1-pa,an1+pa,rr)*S(an2+pa,an2-pa,rr);if(an>0.){float s=(rr-an1)/(an2-an1);',
    '  float den=.34+.66*vn(vec2(s*24.,1.))*(.6+.4*vn(vec2(s*90.,4.)));den*=1.-.85*S(.035,.012,abs(s-.62));den*=S(0.,.10,s)*S(1.,.93,s);',
    '  float gr=.85+.3*vn(vec2(atan(e.y/ap,e.x)*40.+T*.25,s*60.));vec3 ca=can*(.72+.5*vn(vec2(s*12.,8.)))*gr;',
    '  vec3 lz=normalize(vec3(gira(inc)*luz,.62)),pt=vec3(e.x,e.y,-e.y/ap*sqrt(1.-ap*ap));float al2=dot(pt,lz);float tras=S(1.03,.93,length(pt-al2*lz))*step(al2,0.);ca*=1.-.80*tras;',
    '  float al=an*den*.95;if(e.y<0.||d>1.){float k=e.y<0.?1.:S(1.-px,1.+px,d);al*=k;o4=vec4(mix(o4.rgb,ca,al/(al+o4.a*(1.-al)+1e-4)),al+o4.a*(1.-al));}}',
    ' return o4;}'
  ].join('\n');

  E.planeta = ['float pr;float hz;', PLANETA,
    'vec3 cie(vec2 p){vec2 pc=vec2(.34*L*min(A,1.8)/1.6,mix(.225,.115,L))+M*vec2(.012,.008);pr=.215*U;vec2 q=(p-pc)/pr;float y=(p.y-hz)/(.5-hz);',
    ' vec3 c=mix(vec3(.30,.13,.52),vec3(.115,.055,.31),S(0.,.28,y));c=mix(c,vec3(.022,.016,.085),S(.15,.85,y));',
    ' float n=fbm(p*2.1+vec2(T*.006,2.)),n2=fbm(p*4.3-vec2(T*.008,n*1.4));c+=vec3(.42,.13,.50)*pow(n*n2*2.6,2.)*.55*S(0.,.4,y);',
    ' c+=vec3(.85,.88,1.)*cielo3(p+M*.004)*S(.02,.3,y);',
    ' c+=vec3(1.,.50,.55)*.17*exp(-max(length(q)-1.,0.)*1.7);',
    /* dos lunas */
    ' vec2 a=p-pc-vec2(.40*U,.235*U)+M*.004;float la=length(a)/(.021*U);c+=vec3(.6,.75,1.)*.10*exp(-la*.5);if(la<1.1){float z=sqrt(max(0.,1.-la*la));vec3 m=vec3(.80,.90,1.)*S(-.1,.8,dot(vec3(a/(.021*U),z),normalize(vec3(.6,.55,.4))))*(.8+.3*vn(a*330.));c=mix(c,m,S(1.05,.95,la));}',
    ' vec2 b=p-pc-vec2(-.33*U,.262*U)+M*.003;float lb=length(b)/(.0105*U);if(lb<1.2){float z=sqrt(max(0.,1.-lb*lb));c=mix(c,vec3(1.,.72,.50)*S(-.1,.9,dot(vec3(b/(.0105*U),z),normalize(vec3(.6,.55,.4)))),S(1.1,.9,lb));}',
    /* estrella fugaz cada tanto */
    ' float t=T*.13,i=floor(t),f=fract(t);vec2 s0=vec2((h11(i+2.)-.6)*A*.8,.30+.18*h11(i+5.)),v=normalize(vec2(1.,-.42));vec2 s=p-s0-v*f*3.4;float al=dot(s,v),pe=abs(dot(s,vec2(-v.y,v.x)));c+=vec3(.9,.95,1.)*S(-.26,0.,al)*step(al,0.)*S(.0022,0.,pe)*S(0.,.02,f)*S(.32,.2,f);',
    ' vec4 pl=planeta(q,normalize(vec2(.78,.60)),.36,.27,vec3(1.,.76,.60),vec3(.86,.44,.56),vec3(.50,.26,.60),1.30,2.18,vec3(.93,.74,.68));c=mix(c,pl.rgb,pl.a);',
    ' c+=vec3(.55,.24,.75)*exp(-(p.y-hz)*17.)*.42;return c;}',
    'vec3 escena(vec2 p){hz=mix(-.02,-.20,L);vec2 q=p;float bri=1.,d=0.;if(p.y<hz){d=hz-p.y;float z=1./(d+.03);float a=vn(vec2(p.x*z*.9+T*.12,z*1.5+T*.5)),b=vn(vec2(p.x*z*2.4-T*.2,z*3.4+T*.8));q.x+=(a-.5)*d*.16+(b-.5)*d*.06;q.y=hz+d*(1.05+(b-.5)*.35);bri=mix(.62,.26,S(0.,.32,d));}',
    ' vec3 c=cie(q)*bri;if(d>0.){c=mix(c,vec3(.070,.030,.165),S(.0,.34,d)*.62);float z=1./(d+.03);c+=vec3(.75,.55,1.)*S(.80,.95,vn(vec2(p.x*z*1.3+T*.1,z*5.+T*.6)))*.07*S(.3,.02,d);}',
    /* agujas de roca a los lados y su reflejo */
    ' float ro=0.;vec2 g=vec2(p.x,abs(p.y-hz));for(int k=0;k<8;k++){float f=float(k),s=k<4?-1.:1.;float x=s*(A*.5-(.022+.052*mod(f,4.)*(.7+.6*h11(f+3.)))*mix(.7,1.35,L));float al=(.05+.12*h11(f*2.7+1.)*(1.-mod(f,4.)*.17));float w=al*.15*pow(1.-min(g.y/al,1.),.8);ro=max(ro,S(.0012,-.0012,abs(g.x-x+(vn(vec2(g.y*90.,f))-.5)*.0035*(1.+2.*w/al))-w)*step(g.y,al));}',
    ' c=mix(c,vec3(.030,.014,.085)*(p.y<hz?1.6:1.),ro*(p.y<hz?.62:1.));',
    /* destellos sobre el agua */
    ' if(p.y<hz){vec2 u=vec2(p.x*26.,(hz-p.y)*60.),i=floor(u);vec2 r=h22(i);float k=step(.955,h21(i+2.))*S(.32,.0,length((fract(u)-.5-(r-.5)*.5)*vec2(1.,.55)))*pow(.5+.5*sin(T*(1.+r.x*2.)+r.y*40.),3.);c+=vec3(.45,.95,1.)*k*.9;}',
    ' return c;}'].join('\n');

  E.espacio = ['float pr;', PLANETA,
    'vec3 escena(vec2 p){vec2 pc=vec2(.36*L*min(A,1.8)/1.6,mix(.215,.07,L))+M*vec2(.014,.010);pr=.20*U;vec2 q=(p-pc)/pr;',
    ' vec3 c=mix(vec3(.010,.012,.030),vec3(.045,.018,.105),S(-.5,.5,p.y-p.x*.35));',
    ' vec2 u=p*1.7+vec2(T*.006,-T*.003);float w=fbm(u+3.),n=fbm(u*1.5+w*1.7),m=fbm(u*3.1-w*2.+7.);',
    ' c+=vec3(.34,.09,.60)*pow(S(.38,.88,n),1.9)*.62;c+=vec3(.05,.30,.62)*pow(S(.44,.85,m)*S(.72,.3,n),1.5)*.75;c+=vec3(1.,.30,.42)*pow(S(.62,1.05,n*m*2.1),2.2)*.50;',
    ' c*=1.-.55*S(.52,.75,fbm(u*2.6+11.));',
    ' c+=vec3(.92,.94,1.)*(cielo3(p+M*.003)+estrellas(p*gira(.6)+M*.006,9.,.28)*1.3);',
    /* dos estrellas grandes con destello en cruz */
    ' for(int k=0;k<3;k++){float f=float(k);vec2 s=p-vec2((h11(f+1.3)-.55)*A*.86,(h11(f+7.7)-.35)*.8)-M*.008;float t=.75+.25*sin(T*1.4+f*2.);c+=vec3(.75,.85,1.)*t*(.0011/(length(s)+.0015)*.35+S(.045,0.,abs(s.x))*S(.0014,0.,abs(s.y))*.6+S(.045,0.,abs(s.y))*S(.0014,0.,abs(s.x))*.6);}',
    ' c+=vec3(1.,.30,.48)*.20*exp(-max(length(q)-1.,0.)*1.9);',
    ' vec4 pl=planeta(q,normalize(vec2(-.62,.66)),-.36,.20,vec3(1.,.62,.44),vec3(.92,.26,.48),vec3(.52,.12,.42),1.46,1.86,vec3(1.,.80,.72));return mix(c,pl.rgb,pl.a);}'].join('\n');

  E.synthwave = [
    'vec3 escena(vec2 p){float hz=mix(.035,-.13,L);vec2 sc=vec2(.30*L*min(A,1.8)/1.6,hz+mix(.135,.17,L));float sr=.215*U;vec2 q=(p-sc-M*vec2(.004,.002))/sr;float d=length(q),y=(p.y-hz)/(.5-hz),px=1.5/(R.y*sr);',
    ' if(p.y>hz){vec3 c=mix(vec3(.33,.10,.52),vec3(.70,.18,.55),S(.0,.34,y));c=mix(c,vec3(.25,.055,.42),S(.30,.72,y));c=mix(c,vec3(.055,.018,.16),S(.6,1.05,y));c+=vec3(1.,.32,.50)*.62*exp(-max(d-.95,0.)*1.75)*(1.-.35*y);',
    '  c+=vec3(1.,.85,1.)*cielo3(p+M*.003)*S(.32,.8,y)*.95;',
    '  vec2 cu=vec2(p.x*1.3+T*.007,p.y*9.);float nu=S(.54,.72,fbm(cu+vec2(0.,2.)));c=mix(c,c*.55+vec3(.95,.32,.50)*.42,nu*S(.06,.2,y)*S(.7,.35,y)*.65);',
    '  if(d<1.+px){vec3 s=mix(vec3(1.,.20,.50),vec3(1.,.55,.26),S(-.8,.1,q.y));s=mix(s,vec3(1.,.86,.36),S(-.05,.95,q.y));float yy=(-q.y+.05-T*.0*1.)*7.2,g=.0;float fr=fract((-q.y)*7.+T*.10),an=S(-.02,.85,-q.y)*.62;float co=S(an+px*8.,an-px*8.,fr)*step(q.y,.04);vec3 atras=mix(vec3(.45,.12,.52),vec3(.78,.20,.52),S(0.,.3,y));s=mix(s,atras,co);c=mix(c,s,S(1.+px,1.-px,d));}',
    /* montañas de alambre */
    '  for(int k=0;k<2;k++){float f=float(k),e=mix(4.,6.5,f);float x=p.x*e+f*9.+M.x*.03*(1.+f);float i=floor(x),fr=fract(x),ha=h11(i+f*31.),hb=h11(i+1.+f*31.);float libre=S(.9,1.7,abs(p.x-sc.x)/sr);float hh=mix(ha,hb,fr)*mix(.150,.085,f)*(.25+.75*libre)*mix(.75,1.,L);float yy=p.y-hz;if(yy<hh){vec3 m=mix(vec3(.17,.045,.32),vec3(.075,.018,.17),f);float ln=S(1.6*e/R.y,0.,min(fr,1.-fr));float ed=S(.0026,0.,abs(yy-hh)/(1.+abs(ha-hb)));float dg=S(.0022,0.,abs(fract(yy*mix(22.,30.,f)+fr*mix(ha-.5,hb-.5,.5))-.5)/22.);m+=mix(vec3(.95,.22,.72),vec3(.25,.85,1.),f)*(ed*.95+ln*.30+dg*.20)*(.35+.65*yy/hh);c=m;}}',
    '  c+=vec3(1.,.42,.75)*exp(-(p.y-hz)*46.)*.70;return c;}',
    ' float de=hz-p.y,z=.085/(de+.0006);vec2 g=vec2((p.x-sc.x*.55-M.x*.02)*z*8.5,z*8.+T*1.15);vec2 w=fwidth(g);vec2 l=1.-S(w*.7,w*1.9+.018,abs(fract(g-.5)-.5));l*=S(.9,.25,w);float li=max(l.x,l.y),ha=max(exp(-abs(fract(g.x-.5)-.5)*13.),exp(-abs(fract(g.y-.5)-.5)*11.))*S(.7,.1,max(w.x,w.y));',
    ' vec3 c=mix(vec3(.20,.045,.30),vec3(.016,.006,.045),S(0.,.17,de));',
    ' vec2 rq=vec2(p.x-sc.x,hz+de*1.15-sc.y)/sr;rq.x+=(vn(vec2(p.x*20.,z*9.+T*1.4))-.5)*.10;c+=mix(vec3(1.,.30,.45),vec3(1.,.70,.32),S(-.4,.8,rq.y))*S(1.06,.86,length(rq))*.30*S(.36,.0,de);',
    ' c+=vec3(1.,.25,.72)*(li*.95+ha*.13)*mix(1.,.62,S(0.,.4,de));c+=vec3(1.,.42,.75)*exp(-de*34.)*.55;return c;}'
  ].join('\n');

  E.aurora = [
    'float hz;',
    'vec3 cie(vec2 p){float y=(p.y-hz)/(.5-hz);vec3 c=mix(vec3(.020,.105,.125),vec3(.008,.022,.058),S(0.,.8,y));c+=vec3(.86,.95,1.)*cielo3(p+M*.003)*S(.04,.4,y)*.9;',
    ' vec3 au=vec3(0.);for(int k=0;k<4;k++){float f=float(k);float x=p.x*mix(1.15,1.7,L)+f*2.3+M.x*.02*(f+1.);float t=T*(.055+.014*f);',
    '  float ba=hz+(.10+.092*f)+.052*sin(x*2.1+t*3.+f)+.034*sin(x*4.6-t*4.2+f*2.)+.030*(fb3(vec2(x*2.6+t*2.,f*3.))-.5)*2.;',
    '  float dy=p.y-ba;float pl=x*5.+1.8*sin(x*2.7+t*3.);float ray=.35+.65*pow(vn(vec2(pl*3.2+dy*1.4,t*2.6+f*9.)),1.5)*1.55;ray*=.72+.5*vn(vec2(pl*13.,t*3.));',
    '  float al=.13+.12*vn(vec2(x*1.4-t,f*5.));float cu=S(-.012,.012,dy)*exp(-max(dy,0.)/al)*(1.-.55*S(.0,.55,dy));float bo=exp(-abs(dy)*70.)*.55;',
    '  float zo=S(.22,.62,vn(vec2(x*.9+t*1.4,f*4.+2.)));vec3 v=mix(vec3(.10,1.,.56),vec3(.10,.80,.86),S(0.,.17,dy));v=mix(v,vec3(.44,.26,.98),S(.07,.32,dy));v=mix(v,vec3(.95,.25,.70),S(.26,.5,dy)*.5);',
    '  au+=v*(cu*ray+bo*ray*S(-.03,0.,dy))*zo*(.80-.09*f);}',
    ' return c+au*.98;}',
    'float mon(float x,float s){float a=1.-abs(vn(vec2(x*2.1+s,s))*2.-1.);return a*.62+fbm(vec2(x*5.+s*3.,s))*.42;}',
    'vec3 escena(vec2 p){hz=mix(-.03,-.19,L);float d=0.;vec2 q=p;if(p.y<hz){d=hz-p.y;float z=1./(d+.04);q.x+=(vn(vec2(p.x*z*1.2+T*.1,z*2.+T*.35))-.5)*d*.13;q.y=hz+d*(1.02+(vn(vec2(p.x*z*2.+3.,z*4.+T*.5))-.5)*.22);}',
    ' vec3 c=cie(q);float yy=q.y-hz;',
    ' float h1=mon(q.x*1.05+M.x*.006,3.7)*.20*mix(.8,1.,L);float a1=S(.0014,-.0014,yy-h1);if(a1>0.){float ro=fbm(vec2(q.x*26.,q.y*34.)),de=mon(q.x*1.05+.012,3.7)*.20-h1;float nie=S(.02,.10,yy-h1*.30+(ro-.5)*.13);vec3 r=mix(vec3(.010,.030,.045),vec3(.20,.44,.47)*(.55+.45*S(-.004,.006,de+(ro-.5)*.014)),nie);c=mix(c,mix(r,vec3(.02,.14,.15),.25*S(.12,0.,yy)),a1);}',
    ' c+=vec3(.05,.34,.30)*exp(-yy*24.)*.30;',
    ' float pi1=pinos(vec2(q.x*1.+4.,yy),.0,26.,.052,2.);c=mix(c,vec3(.004,.020,.028),pi1*step(0.,yy)*.96);',
    ' if(d>0.){c*=mix(.72,.34,S(0.,.32,d));c+=vec3(.004,.02,.028);}',
    ' float pi2=pinos(vec2(p.x+M.x*.012,p.y),-.5+.035*sin(p.x*3.+1.)+.05*S(.1,.75,abs(p.x)/A*2.)*L,mix(11.,8.,L),mix(.13,.25,S(.35,1.,abs(p.x)/A*2.)*L),5.);c=mix(c,vec3(.002,.009,.015),pi2);',
    ' return c;}'
  ].join('\n');

  E.profundo = [
    /* medusa: q en tamaños de medusa; f = fase; k = color */
    'vec3 medusa(vec2 q,float f,vec3 k,vec3 k2){if(abs(q.x)>2.6||q.y>2.2||q.y<-5.)return vec3(0.);vec3 c=vec3(0.);float t=T*1.35+f*6.28;float pu=sin(t),ab=pow(.5+.5*pu,1.5);float w=1.+.13*pu,h=1.02-.12*pu;',
    ' q.x+=.05*sin(q.y*1.2+t*.5)*S(0.,-1.,q.y);vec2 b=vec2(q.x/w,q.y/h);float d=length(b);float falda=-.16-.09*cos(b.x*3.14159*3.)*S(1.1,.2,abs(b.x))-.10*ab;',
    ' float cu=S(1.02,.985,d)*S(falda-.02,falda+.03,b.y);float bo=S(.30,0.,1.-d)*cu;',
    ' float ri=.5+.5*cos(atan(b.x,b.y+.75)*17.);float in2=S(.95,.0,length((b-vec2(0.,.22))*vec2(1.35,1.7)));',
    ' c+=k*cu*(.20+.38*S(-.2,1.,b.y))+k2*bo*.95+k*ri*cu*.13*S(.2,.9,d)+k2*in2*cu*.55;',
    ' float ho=0.;for(int j=0;j<4;j++){float a=float(j)*1.5708+.6;vec2 g=b-vec2(cos(a)*.30,.32+sin(a)*.13);ho+=S(.05,.0,abs(length(g*vec2(1.,1.5))-.15));}c+=k2*ho*cu*.32;',
    ' c+=k2*S(.07,0.,abs(b.y-falda))*S(1.03,.95,abs(b.x))*.70;',
    /* tentáculos finos y brazos anchos */
    ' if(q.y<.05){for(int j=0;j<9;j++){float u=(float(j)-4.)/4.,la=2.4+1.5*h11(float(j)+f*9.);float y=-q.y;float x=u*.86*w*(1.-.10*y)+sin(y*1.9-t*1.05+u*2.4+f*5.)*.13*y*.62+sin(y*4.3-t*1.7+u*5.)*.028*y;float g=.012+.012*(1.-y/la);c+=k*S(g+4./(R.y*tam),0.,abs(q.x-x))*S(la,la*.25,y)*S(.0,.2,y)*.55;}',
    '  for(int j=0;j<3;j++){float u=float(j)-1.,y=-q.y;float x=u*.22+sin(y*1.6-t*.9+u)*.15*y*.7;float g=.10*(1.-y/2.1)*(.6+.5*sin(y*9.-t*2.+u*2.));c+=k2*S(g+.05,0.,abs(q.x-x))*S(2.1,.3,y)*S(.0,.25,y)*.34;}}',
    ' c+=k*.20*exp(-length(q*vec2(1.,.85)-vec2(0.,.2))*1.15)*(.7+.3*ab);return c;}'
  ].join('\n').replace(/^/, 'float tam;') + '\n' + [
    'vec3 escena(vec2 p){float y=p.y+.5;vec3 c=mix(vec3(.004,.022,.070),vec3(.010,.125,.235),S(0.,1.05,y));c+=vec3(.03,.26,.36)*exp(-length((p-vec2(.16*A,.62))*vec2(.9,1.))*2.5);',
    /* rayos de luz que bajan de la superficie */
    ' vec2 s=p-vec2(.12*A,.86);float an=atan(s.x,-s.y);float ra=pow(vn(vec2(an*8.+T*.05,T*.06)),2.2)*1.3+pow(vn(vec2(an*19.-T*.07,4.+T*.08)),2.)*.7;c+=vec3(.10,.46,.56)*ra*S(-.15,.75,p.y+.12)*.42*S(1.3,.2,abs(an));',
    ' float ca=1.-abs(vn(p*vec2(5.,16.)+vec2(T*.12,T*.2))*2.-1.);c+=vec3(.12,.50,.55)*pow(ca,5.)*S(.33,.52,p.y)*.35;',
    /* polvo y plancton */
    ' for(int k=0;k<3;k++){float f=float(k),e=mix(9.,24.,f/2.);vec2 g=(p+M*.006*(3.-f))*e+vec2(sin(T*.10+f*2.)*.8,-T*(.10+.05*f));vec2 i=floor(g),r=h22(i+f*13.);float a=length(fract(g)-.5-(r-.5)*.6);c+=mix(vec3(.45,.95,1.),vec3(1.,.60,.92),step(.8,r.x))*S(.075,.0,a)*step(.72,h21(i+f*5.))*(.35+.65*sin(T*(.5+r.x)+r.y*30.)*.5+.3)*.42;}',
    /* fondo: rocas y corales oscuros */
    ' float su=-.5+.055*fbm(vec2(p.x*3.,2.))+.05*S(.25,1.,abs(p.x)/A*2.);',
    ' for(int k=0;k<7;k++){float f=float(k);float z=h11(f*3.7+1.);z=mix(.32,1.,z*z);if(k==0)z=1.;tam=(k==0?.108:.082)*U*z;vec2 b=vec2((h11(f*5.1+2.)-.5)*A*.98,(h11(f*2.3+4.)-.40)*.72);if(k==0)b=vec2(.29*L*min(A,1.8)/1.6,mix(.225,.11,L));if(k==1)b=vec2(mix(-.13,.43*A,L),mix(.33,-.10,L));if(k==2)b=vec2(mix(.15,.40*A,L),mix(-.02,.30,L));if(k==3)b=vec2(mix(-.17,.07*A,L),mix(.06,-.16,L));if(k==4)b=vec2(mix(.02,-.10*A,L),mix(.40,.33,L));if(k==5)b=vec2(mix(-.05,-.36*A,L),mix(-.12,.12,L));if(k==6)b=vec2(mix(.18,-.24*A,L),mix(-.20,-.10,L));',
    '  float v=T*(.10+.05*z)+f*2.4;b+=vec2(sin(v*.7)*.035,sin(v)*.045+.012*sin(T*1.35+f*.31*6.28-.8))+M*.022*z;vec2 q=gira(.16*sin(v*.6+f)+(k==0?-.10:.0))*(p-b)/tam;bool ro=(k==1||k==4||k==6);',
    '  c+=medusa(q,f*.31,ro?vec3(1.,.30,.74):vec3(.22,.68,1.),ro?vec3(1.,.72,.92):vec3(.72,.95,1.))*mix(.28,1.,z*z);}',
    ' c=mix(c,vec3(.002,.012,.040),S(.003,-.003,p.y-su));return c;}'
  ].join('\n');

  E.volcan = [
    'float hz;vec2 cr;',
    'float cono(float x){float a=abs(x-cr.x)/U;return hz+(cr.y-hz)*1.10*exp(-pow(a*2.35,1.12))-.0;}',
    'vec3 escena(vec2 p){hz=mix(-.12,-.30,L);cr=vec2(.30*L*min(A,1.8)/1.6,mix(.205,.055,L));float y=p.y+.5;vec3 c=mix(vec3(.30,.045,.045),vec3(.050,.012,.030),S(.14,.62,y));c=mix(c,vec3(.012,.006,.018),S(.5,1.05,y));c+=vec3(1.,.9,.85)*cielo3(p+M*.003)*S(.5,.95,y)*.55;',
    ' vec2 k=p-cr;float pulso=.85+.15*sin(T*1.7)+.10*sin(T*4.3);c+=vec3(1.,.24,.06)*pulso*(.46*exp(-length(k)*4.6/U)+.42*exp(-length(k*vec2(1.5,1.))*13./U));',
    /* humo */
    ' float sy=k.y/U;if(sy>-.03){float an=.030+sy*.30;float cx=.10*sy+.26*sy*sy+.02*sin(sy*9.-T*.5);vec2 u=vec2((k.x/U-cx)/an,sy*3.4/(.35+sy*.8));float n=fbm(vec2(u.x*1.1,u.y*1.5-T*.42)),n2=fbm(vec2(u.x*2.4+n*2.2,u.y*3.-T*.62+4.));float de=S(1.25,.15,abs(u.x)+(.5-n)*1.3)*S(.18,.62,n*.6+n2*.6)*S(1.02,.25,sy);float lu=exp(-sy*5.2);vec3 hu=mix(vec3(.085,.040,.060),vec3(1.,.30,.09),lu*S(.32,.75,n2)*.95);hu+=vec3(.9,.18,.06)*S(.52,.8,n2)*exp(-sy*3.)*.42;c=mix(c,hu,de*.86);}',
    /* chispas que salen disparadas */
    ' vec3 ch=vec3(0.);for(int i=0;i<46;i++){float f=float(i),v=.42+.38*h11(f+3.),a=T*v+h11(f*1.7)*9.,t=fract(a),s=floor(a);float an=(h11(f*3.1+s*7.)-.5)*1.25,ve=(.34+.38*h11(f*5.3+s))*U;vec2 q=vec2(sin(an)*ve*t*.92+.05*t*t,cos(an)*ve*t*1.45-.72*U*t*t);vec2 dv=vec2(sin(an)*ve*.92+.10*t,cos(an)*ve*1.45-1.44*U*t);vec2 w=k-q;vec2 di=normalize(dv);float lo=dot(w,di),la=abs(dot(w,vec2(-di.y,di.x)));float g=(.0016+.0018*h11(f))*(1.-t*.5);float m=S(g*1.6+.8/R.y,0.,la)*S(.020*length(dv)+g,0.,abs(lo));ch+=mix(vec3(1.,.82,.42),vec3(1.,.26,.06),t)*(m*1.2+.000022/(dot(w,w)+.00006)*(1.-t))*S(1.,.7,t);}c+=ch*.95;',
    /* cordillera de atrás */
    ' float m1=hz+.055+.075*fbm(vec2(p.x*2.6+7.+M.x*.01,1.));if(p.y<m1)c=mix(vec3(.105,.022,.036),vec3(.055,.012,.026),S(m1,m1-.10,p.y));',
    ' float co=cono(p.x)+(fbm(vec2(p.x*17.,3.))-.5)*.022*S(.0,.10,abs(k.x));float crat=.016*U*S(.034*U,.012*U,abs(k.x));co=min(co-crat,cr.y+.004);if(p.y<co){float ba=(cr.y-p.y)/U;float ro=fbm(vec2(p.x*24.,p.y*15.)),su=1.-abs(vn(vec2(p.x*36.+ro*2.,p.y*7.))*2.-1.);vec3 r=mix(vec3(.040,.014,.026),vec3(.105,.026,.030),ro*S(.45,0.,ba)+su*.24);r+=vec3(.9,.16,.05)*S(.16,.0,ba)*(.18+.4*su*ro)*pulso;',
    /* ríos de lava: bajan ensanchándose y se ramifican */
    '  float la=0.,ha=0.;for(int j=0;j<5;j++){float f=float(j),d0=(f-2.)*.5;float x=cr.x+U*(d0*ba*(.80+.10*f)+sin(ba*(13.+f*2.)+f*4.)*.018*S(0.,.12,ba)+sin(ba*31.+f*7.)*.006);float an=(.0055+.010*ba*(j==2?1.3:.8))*U*(.75+.5*vn(vec2(ba*22.-T*.55,f)));float di=abs(p.x-x)-an;float lar=.27+.26*h11(f*3.3+2.);float fi=S(lar,lar*.55,ba);la=max(la,S(.0022,-.0022,di)*fi);ha=max(ha,exp(-max(di,0.)*58./U)*fi);}',
    '  float fl=fbm(vec2(p.x*46.,p.y*24.+T*.95)),co2=S(.24,.62,fl+.16*sin(T*.8+p.y*20.));r+=vec3(1.,.20,.04)*ha*.46*pulso;r=mix(r,mix(vec3(.78,.09,.02),mix(vec3(1.,.42,.06),vec3(1.,.90,.50),S(.55,.95,co2)*S(.50,.06,ba)),co2),la);c=r;}',
    ' c+=vec3(1.,.42,.12)*exp(-length(k*vec2(1.,2.4))*34./U)*1.05*pulso;',
    ' c+=vec3(.75,.12,.05)*exp(-abs(p.y-hz-.02)*15.)*.22;',
    /* loma y pinos de adelante */
    ' float l1=-.5+mix(.27,.10,L)+.05*sin(p.x*2.6+1.)+.02*fbm(vec2(p.x*9.,4.));float r1=pinos(vec2(p.x+M.x*.010,p.y-l1),0.,mix(24.,17.,L),.072,3.);c=mix(c,vec3(.030,.008,.016),r1);c+=vec3(.9,.16,.06)*r1*S(-.03,.05,p.y-l1)*.035;',
    /* ceniza encendida que cae cerca */
    ' for(int j=0;j<2;j++){float f=float(j),e=mix(7.,13.,f);vec2 g=(p+M*.014*(2.-f))*e+vec2(T*(.22+.1*f)+sin(T*.5+p.y*5.)*.25,T*(.30-.08*f));vec2 i=floor(g),r=h22(i+f*9.);float a=length(fract(g)-.5-(r-.5)*.6);c+=vec3(1.,.36,.10)*S(.055,0.,a)*step(.80,h21(i+f*3.))*(.4+.6*sin(T*2.+r.x*40.)*.5+.3)*.75;}',
    ' return c;}'
  ].join('\n');

  E.luciernagas = [
    'vec3 escena(vec2 p){float y=p.y+.5;vec2 lu=vec2(.27*L*min(A,1.8)/1.6,mix(.22,.20,L));vec3 c=mix(vec3(.055,.30,.24),vec3(.012,.075,.095),S(.20,1.,y));c+=vec3(.45,.85,.62)*.34*exp(-length((p-lu)*vec2(1.,1.2))*3.3);c+=vec3(.9,1.,.95)*cielo3(p+M*.002)*S(.62,1.,y)*.65;',
    ' float dl=length(p-lu)/(.058*U);c+=vec3(.75,1.,.80)*.20*exp(-max(dl-1.,0.)*.85);c=mix(c,vec3(.93,1.,.88)*(.80+.26*fbm((p-lu)*34.)),S(1.03,.97,dl));',
    ' for(int k=0;k<5;k++){float f=float(k),z=f/4.;float e=mix(17.,4.6,pow(z,.75))*mix(1.35,1.,L);float ba=mix(-.02,-.47,z)+.03*sin(p.x*3.+f*2.);float al=mix(.20,.62,z)*(.72+.42*S(.10,.85,abs(p.x-lu.x*.6)/A*1.7));',
    '  vec3 nie=mix(vec3(.050,.27,.22),vec3(.022,.12,.11),z);float nb=fb3(vec2(p.x*2.2-T*.025*(1.+f)+f*3.,p.y*5.+f));c=mix(c,nie,S(.32,-.10,p.y-ba-.10)*.40*nb*1.5);',
    '  float m=pinos(vec2(p.x+M.x*.006*(1.+f*1.6)+sin(T*.35+f)*.0012*(p.y-ba)*10.,p.y),ba,e,al,f+1.);vec3 co=mix(vec3(.026,.160,.140),vec3(.002,.016,.018),pow(z,.62));c=mix(c,co,m);',
    /* luciérnagas de esta capa: se acercan un poco al mouse */
    '  for(int j=0;j<11;j++){float g=f*11.+float(j);vec2 b=vec2((h11(g*1.3+1.)-.5)*A*1.02,mix(-.16,-.34,z)+h11(g*2.9+4.)*.42-.06);float t=T*(.16+.12*h11(g))+g;b+=vec2(sin(t*1.3)*.055+sin(t*2.7+g)*.022,cos(t*1.1+g)*.040+sin(t*2.3)*.020);vec2 mo=vec2(M.x*.5*A,M.y*.5);b+=(mo-b)*.42*exp(-dot(mo-b,mo-b)*9.)*V;float bl=pow(.5+.5*sin(T*(.7+.7*h11(g*7.))+g*2.4),1.8);float d2=dot(p-b,p-b),r=mix(.0020,.0042,z);c+=vec3(.94,1.,.38)*bl*1.25*(r*r*2.6/(d2+r*r*.55)*.62+.18*exp(-sqrt(d2)*mix(46.,24.,z)));}}',
    ' return c;}'
  ].join('\n');

  E.lago = [
    'float hz,sol,lun;vec4 k;vec2 ps,pl;',
    'vec3 mz(vec3 n,vec3 a,vec3 d,vec3 t){return n*k.x+a*k.y+d*k.z+t*k.w;}',
    'vec3 cie(vec2 p){float y=clamp((p.y-hz)/(.5-hz),0.,1.);vec3 ar=mz(vec3(.018,.026,.085),vec3(.24,.30,.60),vec3(.12,.40,.86),vec3(.17,.10,.36)),me=mz(vec3(.045,.075,.21),vec3(.86,.52,.62),vec3(.40,.70,.97),vec3(.84,.28,.42)),ab=mz(vec3(.11,.17,.40),vec3(1.,.76,.54),vec3(.80,.92,1.),vec3(1.,.60,.27));',
    ' vec3 c=mix(ab,me,S(0.,.42,y));c=mix(c,ar,S(.30,1.,y));c+=vec3(.86,.92,1.)*cielo3(p+M*.002)*k.x*S(.05,.35,y);',
    ' float ds=length(p-ps)/(.042*U);vec3 cs=mix(vec3(1.,.66,.30),vec3(1.,.97,.86),k.z);c+=cs*sol*(.42*exp(-max(ds-1.,0.)*.42)+.24*exp(-max(ds-1.,0.)*.10));c=mix(c,cs*1.15,S(1.06,.96,ds)*sol);',
    ' float dl=length(p-pl)/(.040*U);c+=vec3(.62,.72,1.)*lun*(.26*exp(-max(dl-1.,0.)*.40)+.13*exp(-max(dl-1.,0.)*.09));if(dl<1.1)c=mix(c,vec3(.90,.94,1.)*(.76+.34*S(.35,.62,fbm((p-pl)*30./U+2.))),S(1.05,.96,dl)*lun);',
    ' float n=fbm(vec2(p.x*2.1+T*.012,(p.y-hz)*7.)),n2=fbm(vec2(p.x*4.4+T*.018+4.,(p.y-hz)*13.));float nu=S(.50,.78,n*.68+n2*.38)*S(.18,.45,y)*S(1.05,.6,y);vec3 cn=mz(vec3(.13,.17,.34),vec3(1.,.74,.70),vec3(1.),vec3(1.,.52,.46));c=mix(c,cn,nu*mix(.72,.45,k.x));',
    ' return c;}',
    'vec3 pico(float x,float s,float e){float i=floor(x*e),f=fract(x*e),a=h11(i+s)*.55,b=h11(i+1.+s)*.55,m=.32+.36*h11(i*1.7+s),t=max(a,b)*.55+.34+.22*h11(i*2.3+s);bool iz=f<m;float h=iz?mix(a,t,f/m):mix(t,b,(f-m)/(1.-m));float w=iz?(m-f)/m:(f-m)/(1.-m);return vec3(h+(fbm(vec2(x*e*5.,s))-.5)*.16,f-m,1.-S(.35,1.,w));}',
    'vec3 escena(vec2 p){hz=mix(.01,-.16,L);k=vec4(1.-S(4.7,5.9,H)*(1.-S(18.4,19.7,H)),S(4.7,5.9,H)*(1.-S(6.5,8.6,H)),S(6.5,8.6,H)*(1.-S(15.8,17.5,H)),S(15.8,17.5,H)*(1.-S(18.4,19.7,H)));',
    ' float a=(H-6.)/12.;ps=vec2(mix(-.40,.40,a)*min(A,1.7),hz+sin(clamp(a,-.1,1.1)*3.14159)*.44-.02);sol=S(-.02,.02,a)*S(1.02,.98,a);float hn=H<12.?H+24.:H;float b=(hn-19.2)/9.6;pl=vec2(mix(-.36,.42,b)*min(A,1.7),hz+.10+sin(clamp(b,0.,1.)*3.14159)*.32);lun=S(0.,.08,b)*S(1.,.92,b);',
    ' float d=0.;vec2 q=p;if(p.y<hz){d=hz-p.y;float z=1./(d+.05);q.x+=(vn(vec2(p.x*z*1.3+T*.14,z*2.2+T*.45))-.5)*d*.12;q.y=hz+d*(1.02+(vn(vec2(p.x*z*2.2+3.,z*4.6+T*.7))-.5)*.28);}',
    ' vec3 c=cie(q);float yy=q.y-hz;vec3 br=mz(vec3(.13,.19,.42),vec3(.98,.74,.66),vec3(.72,.86,.98),vec3(.96,.50,.38));',
    ' for(int j=0;j<3;j++){float f=float(j);float e=mix(2.3,3.8,f/2.);float x=q.x+M.x*.004*(f+1.)+f*3.3;vec3 pk=pico(x,f*11.+4.,e);float h=pk.x*mix(.30,.135,f/2.)*mix(.72,1.,L);float m=S(.0015,-.0015,yy-h);if(m>0.){float ro=fbm(vec2(x*22.,yy*26.)),de=max(h-yy,0.)*e,la=S(-.018,.018,pk.y+de*(.50-1.5*ro)+de*.18*sin(yy*150.+f*3.));la=mix(la,1.-la,S(-.12,.12,sol>.4?ps.x:pl.x));la=mix(.55,la,pk.z*S(.0,.05,yy+.01));vec3 r=mix(mz(vec3(.045,.065,.17),vec3(.34,.25,.42),vec3(.24,.38,.55),vec3(.30,.13,.30)),mz(vec3(.09,.13,.29),vec3(.66,.42,.50),vec3(.42,.58,.70),vec3(.62,.25,.34)),1.-la);float ni=S(.70,.76,yy/max(h,.05)+(ro-.5)*.55)*S(.11,.17,h)*(1.-f*.5);r=mix(r,mz(vec3(.52,.60,.86),vec3(1.,.82,.80),vec3(.98),vec3(1.,.66,.56))*(.72+.28*(1.-la)),ni);r=mix(r,br,mix(.36,.10,f/2.)+.28*S(.09,0.,yy));c=mix(c,r,m);}}',
    ' c=mix(c,br,S(.045,0.,yy)*.34);',
    /* bosque en la orilla y la cabaña con luz */
    ' vec3 cp=mz(vec3(.010,.022,.062),vec3(.13,.085,.17),vec3(.060,.17,.17),vec3(.11,.040,.11));float li=mix(.16,.36,L)*min(A,1.8)/1.6;float pi1=max(pinos(vec2(q.x+7.,yy),.004,30.,.085,1.)*S(li-.03,li+.03,abs(q.x-.05)),pinos(vec2(q.x+2.,yy),.003,46.,.036,4.));c=mix(c,cp,pi1);',
    ' vec2 ca=(vec2(q.x,yy)-vec2(-.20*mix(.62,1.,L),.004))/mix(.030,.042,L);float cu=step(abs(ca.x),.62)*step(0.,ca.y)*step(ca.y,.62),te=step(abs(ca.x),.82*(1.22-ca.y)/.62)*step(.58,ca.y)*step(ca.y,1.22);float noc=clamp(k.x+k.w*.8+k.y*.5,0.,1.);c=mix(c,cp*.75,max(cu,te));float ve=step(abs(abs(ca.x)-.29),.13)*step(abs(ca.y-.33),.13);c=mix(c,vec3(1.,.76,.34),ve*mix(.25,1.,noc));c+=vec3(1.,.60,.22)*exp(-length(ca-vec2(0.,.35))*1.25)*.42*noc;',
    ' float hu=ca.y-1.1;if(hu>0.&&hu<5.){float x=ca.x-.40-hu*.22-sin(hu*1.7-T*.7)*.16*hu*.5;c=mix(c,br,S(.22+.13*hu,0.,abs(x))*S(5.,.5,hu)*.38*(.5+.5*fbm(vec2(x*3.,hu*2.-T*.7))));}',
    ' if(d>0.){vec3 ag=mz(vec3(.030,.050,.14),vec3(.42,.34,.52),vec3(.10,.36,.60),vec3(.34,.13,.30));c=mix(c*mix(.92,.66,k.x*.6),ag,mix(.10,.52,S(0.,.38,d)));float z=1./(d+.05);float gl=S(.60,.86,vn(vec2(p.x*z*1.8+T*.2,z*5.5+T*.9)));vec2 as=sol>.5?ps:pl;float ca2=exp(-pow((p.x-as.x)/(.055+d*.30),2.))*max(sol,lun);c+=mix(vec3(1.,.72,.42),vec3(.75,.82,1.),k.x)*gl*ca2*.55*S(.42,.02,d);}',
    ' float nb=fb3(vec2(p.x*2.4-T*.035,(p.y-hz)*17.));c=mix(c,br,S(.036,0.,abs(p.y-hz-.004))*nb*.75);return c;}'
  ].join('\n');

  E.ciudad = [
    'vec3 escena(vec2 p){float hz=mix(-.075,-.27,L);float d=0.;vec2 q=p;if(p.y<hz){d=hz-p.y;float z=1./(d+.05);float a=vn(vec2(p.x*z*2.4,z*5.+T*.25)),b=vn(vec2(p.x*z*6.+2.,z*11.-T*.4));q.x+=(a-.5)*d*.26+(b-.5)*d*.10;q.y=hz+d*(1.55+(b-.5)*.95);}',
    ' float y=(q.y-hz)/(.5-hz);vec3 c=mix(vec3(.40,.13,.33),vec3(.105,.045,.165),S(0.,.55,y));c=mix(c,vec3(.030,.018,.070),S(.4,1.05,y));float nu=fbm(vec2(q.x*1.7+T*.012,q.y*4.));c+=vec3(.42,.14,.34)*pow(nu,2.)*.42*S(1.1,.1,y);',
    /* relámpago lejano */
    ' float tr=floor(T*.23),fr=fract(T*.23)/.23;float re=step(.45,h11(tr+3.))*(exp(-fr*7.)+.7*exp(-abs(fr-.24)*30.));vec2 rp=vec2((h11(tr+8.)-.5)*A*.8,.38);c+=vec3(.62,.58,1.)*re*.50*exp(-length((q-rp)*vec2(1.,1.5))*2.3)*(.5+nu);',
    ' for(int k=0;k<4;k++){float f=float(k),z=f/3.;float n=mix(13.,5.2,z)*mix(1.45,1.,L);float x=(q.x+M.x*.005*(1.+f*2.))*n+f*21.7;float i=floor(x),u=fract(x);float r=h11(i+f*47.),r2=h11(i*2.3+f*11.);float lej=S(.0,.62,abs((i-f*21.7+.5)/n-.25*L)/A*1.3);float al=mix(.36,.27,z)*(.42+.72*r)*(.68+.42*lej);float mr=.05+.08*r2;float yy=q.y-hz;float cu=step(mr,u)*step(u,1.-mr*.6);',
    '  float to=al+(step(.6,r2)*step(abs(u-.5),.17)*.028)+(step(.82,r)*step(abs(u-.5),.010*n*.1)*.075);float px=1.2/R.y;float m=cu*S(px,-px,yy-to);if(m>0.){vec3 ed=mix(vec3(.145,.060,.170),vec3(.022,.013,.046),pow(z,.6));ed+=vec3(.34,.10,.24)*S(.15,0.,yy)*(1.-z)*.55;ed*=.82+.32*u;',
    '   float ho=mix(74.,40.,z)*mix(1.12,1.,L),co=mix(5.,8.,z);vec2 w=vec2((u-mr)/(1.-mr*1.6)*co,yy*ho);vec2 wi=floor(w),wf=fract(w);float s=h21(wi+i*7.+f*31.);float on=step(mix(.66,.56,r),s);float ca=floor(T*.11+s*30.);on*=step(.16,h21(vec2(ca,s*91.)));float v=S(.16,.24,wf.x)*S(.86,.78,wf.x)*S(.24,.32,wf.y)*S(.84,.74,wf.y);float ce=step(yy,to-.014);vec3 lu=mix(vec3(1.,.72,.36),mix(vec3(1.,.52,.42),vec3(.52,.86,1.),step(.93,s)),step(.80,fract(s*17.)));ed+=lu*on*v*ce*mix(.42,.92,z)*(.65+.5*fract(s*37.));ed+=lu*on*ce*.035;',
    '   if(k==3&&r2>.70){vec2 l=vec2((u-.5)*1.,(yy-al*.60)*n);float ma=S(.30,.27,abs(l.x))*S(.22,.19,abs(l.y));vec3 ne=mix(vec3(1.,.16,.52),vec3(.16,.88,1.),step(.86,r2));float ba=S(.5,.42,abs(fract((l.y+.22)*6.8)-.5)*2.)*step(abs(l.x+.05*sin(floor((l.y+.22)*6.8)*2.+i)),.19+.05*sin(floor((l.y+.22)*6.8)*3.+i));float bo=S(.022,0.,abs(max(abs(l.x)/.30,abs(l.y)/.22)-1.)*.26);ed=mix(ed,ne*(.18+.42*ba),ma);ed+=ne*bo*.95;}',
    '   if(r>.80){float an=length(vec2((u-.5)/n,yy-al-.074));ed+=vec3(1.,.12,.14)*.0;}',
    '   c=mix(c,ed,m);}c+=vec3(.40,.12,.30)*exp(-max(yy,0.)*mix(9.,17.,z))*mix(.17,.06,z);}',
    /* calle mojada: reflejos y luces de carros */
    ' if(d>0.){c*=mix(.80,.40,S(0.,.25,d));c+=vec3(.030,.014,.048);}',
    ' for(int j=0;j<2;j++){float f=float(j),s=f*2.-1.;float ay=hz-.014-.030*f;for(int g=0;g<5;g++){float h=float(g);float x=mod(h*.47+h11(h+f*9.)*.3+s*T*(.055+.014*f),2.35)-1.175;x*=A*.62;vec2 w=p-vec2(x,ay);vec3 co=j==0?vec3(1.,.16,.13):vec3(1.,.90,.70);for(int e=0;e<2;e++){vec2 v=w-vec2(float(e)*.020,0.);c+=co*(.0000135/(dot(v,v)+.0000095)*.55+.13*exp(-length(v)*70.));c+=co*exp(-abs(v.x)*220.)*S(0.,-.01,v.y)*exp(v.y*13.)*.20*(.5+.8*vn(vec2(v.x*200.,v.y*70.-T)));}}}',
    /* lluvia: tres capas */
    ' for(int k=0;k<3;k++){float f=float(k),e=mix(52.,20.,f/2.);vec2 g=gira(.10+M.x*.05)*p;g*=vec2(e,e*mix(.10,.055,f/2.));g.y+=T*mix(2.1,3.1,f/2.)+h11(floor(g.x)+f*7.)*17.;vec2 i=floor(g),r=h22(i+f*31.);float x=abs(fract(g.x)-.5-(r.x-.5)*.6),l=fract(g.y);c+=vec3(.70,.66,.92)*S(mix(.05,.032,f/2.)+e*.7/R.y,0.,x)*S(0.,.05,l)*S(.55,.05,l)*step(.52,r.y)*mix(.10,.19,f/2.);}',
    ' if(d>0.01){vec2 g=vec2(p.x*24./(1.+d*3.),d*46.);vec2 i=floor(g),r=h22(i);float t=fract(T*1.3+r.x*9.);vec2 l=(fract(g)-.5-(r-.5)*.4)*vec2(1.,1.9);c+=vec3(.80,.62,.90)*S(.05,0.,abs(length(l)-t*.42))*(1.-t)*step(.66,h21(i+floor(T*1.3+r.x*9.)))*.22;}',
    ' return c+vec3(.10,.09,.18)*re*.4;}'
  ].join('\n');

  return { BASE: BASE, E: E };
})();
