/* Ядро ИИ — то же, что в игре (сетка и точки на живой сфере), но на чистом WebGL и без библиотек.
   const orb = Orb(canvas, { points, lines }); orb.set({ tier 0..1, danger 0..1, bright }); orb.draw(время, взгляд x, y) */
window.Orb = function Orb(canvas, opt = {}) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const NOISE = `
vec3 m3(vec3 x){return x-floor(x*(1./289.))*289.;}vec4 m4(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 pm(vec4 x){return m4(((x*34.)+1.)*x);}
float sn(vec3 v){const vec2 C=vec2(1./6.,1./3.);vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;
vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-.5;i=m3(i);
vec4 p=pm(pm(pm(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
vec3 ns=.142857142857*vec3(2.,.5,1.)-vec3(0.,1.,0.);ns=vec3(.285714285714,-.928571428571,.142857142857);
vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
vec4 n=1.79284291400159-.85373472095314*vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3));p0*=n.x;p1*=n.y;p2*=n.z;p3*=n.w;
vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}`;
  const VS = `precision highp float;attribute vec4 a;uniform float T,A1,A2,PX,SZ,KIND,ASP,BR;uniform vec3 C1,C2,C3;uniform vec2 LK;varying vec4 c;varying float sp;
${NOISE}
void main(){vec3 n=a.xyz;float d=sn(n*1.15+vec3(T*.11,3.,T*.08))*A1+sn(n*2.7+vec3(1.,-T*.19,T*.05))*A2;
vec3 p=n*(1.+d);float cy=cos(T*.12+LK.x),sy=sin(T*.12+LK.x),cx=cos(.35+LK.y),sx=sin(.35+LK.y);
mat3 R=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy);mat3 X=mat3(1.,0.,0.,0.,cx,sx,0.,-sx,cx);p=X*(R*p);vec3 q=X*(R*n);
float rim=pow(1.-abs(q.z),1.7);float g=clamp(.5+.6*dot(q.xy,vec2(.6,-.8)),0.,1.);vec3 col=g<.5?mix(C1,C2,g*2.):mix(C2,C3,(g-.5)*2.);
float crest=smoothstep(.1,1.,d/(A1+A2+.0001));float back=q.z<0.?.35:1.;float al=((KIND<.5?.4:.13)+rim*.8+crest*.4)*back;
sp=KIND<.5?step(.94,a.w)*(.5+.5*sin(T*3.+a.w*900.)):0.;if(KIND<.5)al*=.75+.25*sin(T*2.1+a.w*600.);
c=vec4(mix(col,vec3(1.),crest*.15+sp*.7)*BR,al+sp*.6);float w=3.4-p.z;gl_Position=vec4(p.x*2.15/ASP,p.y*2.15,0.,w);gl_PointSize=max(1.2,SZ*(1.+sp)*PX/w);}`;
  const FS = `precision highp float;uniform float KIND;varying vec4 c;varying float sp;void main(){float k=1.;if(KIND<.5){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;k=exp(-r*3.5);}gl_FragColor=vec4(c.rgb*c.a*k,0.);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('orb:', gl.getProgramInfoLog(pr)); return null; }
  gl.useProgram(pr);
  const U = {}; for (const k of ['T', 'A1', 'A2', 'PX', 'SZ', 'KIND', 'ASP', 'BR', 'C1', 'C2', 'C3', 'LK']) U[k] = gl.getUniformLocation(pr, k);
  // точки — спираль Фибоначчи, линии — широты и долготы
  const N = opt.points ?? 5000, L = opt.lines ?? 26, dots = [], lines = [];
  for (let i = 0; i < N; i++) { const y = 1 - (i + 0.5) / N * 2, r = Math.sqrt(1 - y * y), f = i * 2.399963; dots.push(Math.cos(f) * r, y, Math.sin(f) * r, (i * 0.61803) % 1); }
  const P = (u, v) => [Math.cos(u) * Math.sin(v), Math.cos(v), Math.sin(u) * Math.sin(v), 0];
  const SEG = opt.seg ?? 72;
  for (let i = 1; i < L; i++) for (let k = 0; k < SEG; k++) lines.push(...P(k / SEG * 6.28319, i / L * Math.PI), ...P((k + 1) / SEG * 6.28319, i / L * Math.PI));
  for (let i = 0; i < L * 1.5; i++) for (let k = 0; k < SEG / 2; k++) lines.push(...P(i / (L * 1.5) * 6.28319, k / SEG * 6.28319), ...P(i / (L * 1.5) * 6.28319, (k + 1) / SEG * 6.28319));
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([...dots, ...lines]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 4, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  const s = { tier: 0.5, danger: 0, bright: 1 }, cur = { ...s };
  let lost = false; canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  return {
    set(p) { Object.assign(s, p); },
    draw(t, lx = 0, ly = 0) {
      if (lost) return;
      const dpr = Math.min(devicePixelRatio || 1, opt.dpr ?? 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      for (const k in cur) cur[k] += (s[k] - cur[k]) * 0.06;
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      const d = cur.danger, q = cur.tier;
      gl.uniform1f(U.T, t); gl.uniform1f(U.ASP, w / h); gl.uniform1f(U.PX, h / 500); gl.uniform1f(U.SZ, opt.size ?? 13); gl.uniform2f(U.LK, lx, ly);
      gl.uniform1f(U.A1, 0.05 + q * 0.13 + d * 0.1); gl.uniform1f(U.A2, 0.015 + q * 0.045 + d * 0.09); gl.uniform1f(U.BR, cur.bright);
      gl.uniform3fv(U.C1, mix([0.24, 0.9, 0.84], [1, 0.25, 0.35], d)); gl.uniform3fv(U.C2, mix([0.36, 0.5, 1], [1, 0.12, 0.3], d)); gl.uniform3fv(U.C3, mix([0.78, 0.35, 1], [1, 0.55, 0.2], d));
      gl.uniform1f(U.KIND, 0); gl.drawArrays(gl.POINTS, 0, Math.round(N * (0.25 + 0.75 * q)));
      if (q > 0.15) { gl.uniform1f(U.KIND, 1); gl.uniform1f(U.BR, cur.bright * 0.55 * Math.min(1, q * 1.4)); gl.drawArrays(gl.LINES, N, lines.length / 4); }
    },
  };
};
