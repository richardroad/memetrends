/*
 * ЛУЧ-3000 — Скульптор.
 * Сцена описывается деревом из фигур, групп и модификаторов (JSON). Из одного описания получаются:
 *   1) GLSL-стиль для живого рендера (3D и 2D-режимы, голограмма-пирамида с четырьмя ракурсами);
 *   2) JS-функция расстояния → сетка поверхности → STL (печать) и PLY (облако точек для гравировки в стекле);
 *   3) шейдер и скрипт сборки для TouchDesigner.
 */
(function () {
const SHAPES = ["sphere", "box", "torus", "octa", "capsule", "cylinder", "gyroid", "crystal", "ring"];
const GROUPS = ["union", "smooth", "subtract", "intersect"];
const MODS = ["twist", "bend", "repeat", "mirror", "kaleido", "wobble", "shell", "orbit", "pulse", "float"];
const BANDS = ["none", "bass", "mid", "high", "level", "beat"];
const MODES = ["Хром", "Стекло", "Неон", "Матовый", "Перламутр", "Мульт 2D", "Тушь 2D", "Контуры 2D", "Плакат 2D"];
const BGS = ["void", "gradient", "grid", "stars"];
const SHAPE_RU = { sphere: "сфера", box: "куб", torus: "тор", octa: "октаэдр", capsule: "капсула", cylinder: "цилиндр", gyroid: "гироид", crystal: "кристалл", ring: "кольцо" };
const MOD_RU = { twist: "скрутка", bend: "изгиб", repeat: "бесконечный повтор", mirror: "зеркало", kaleido: "калейдоскоп", wobble: "дрожь", shell: "оболочка", orbit: "орбита", pulse: "пульс", float: "парение" };

const num = (v, d = .5) => { v = +v; return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : d; };
const f = v => (Math.round(v * 1000) / 1000).toFixed(3);
const vec = a => { a = Array.isArray(a) ? a : [0, 0, 0]; return [0, 1, 2].map(i => Math.max(-1.2, Math.min(1.2, +a[i] || 0))); };

/** Validate and clamp a scene description. Returns null if unusable. */
function clean(scene) {
  let count = 0;
  const node = (n, depth) => {
    if (!n || typeof n !== "object" || depth > 5 || count > 10) return null;
    if (n.shape) {
      if (!SHAPES.includes(n.shape)) return null; count++;
      return { shape: n.shape, size: num(n.size, .5), pos: vec(n.pos), tilt: num(n.tilt, 0), spin: num(n.spin, 0), band: BANDS.includes(n.band) ? n.band : "none", react: num(n.react, .4) };
    }
    if (n.group) {
      const items = (Array.isArray(n.items) ? n.items : []).map(x => node(x, depth + 1)).filter(Boolean).slice(0, 6);
      if (!items.length) return null; if (items.length === 1) return items[0];
      return { group: GROUPS.includes(n.group) ? n.group : "union", k: num(n.k, .4), items };
    }
    if (n.mod) {
      const item = node(n.item, depth + 1); if (!item) return null;
      return { mod: MODS.includes(n.mod) ? n.mod : "orbit", amt: num(n.amt, .5), item };
    }
    return null;
  };
  const root = node(scene && scene.root, 0);
  if (!root) return null;
  return {
    name: String(scene.name || "Скульптура").slice(0, 40), root,
    render: Math.max(0, Math.min(8, Math.round(+scene.render || 0))),
    bg: BGS.includes(scene.bg) ? scene.bg : "void",
    orbit: num(scene.orbit, .4), tilt: num(scene.tilt, .45),
  };
}

/* ---------------- GLSL codegen ---------------- */
const LIB = `
float sdBox(vec3 p, vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
float sdTorus(vec3 p, vec2 t){ vec2 q=vec2(length(p.xz)-t.x,p.y); return length(q)-t.y; }
float sdOcta(vec3 p, float s){ p=abs(p); return (p.x+p.y+p.z-s)*.57735027; }
float sdCapsule(vec3 p, float h, float r){ p.y-=clamp(p.y,-h,h); return length(p)-r; }
float sdCyl(vec3 p, float h, float r){ vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float sdGyroid(vec3 p, float s){ float r=length(p)-s; vec3 q=p*(6./s); float g=(abs(dot(sin(q),cos(q.zxy)))-.25)/(6./s)/1.8; return max(g,r); }
float smin(float a, float b, float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
mat2 r2(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
`;
const BAND_GL = { none: "0.", bass: "uBass", mid: "uMid", high: "uHigh", level: "uLevel", beat: "uBeat" };
function glslScene(sc) {
  let id = 0; const lines = [];
  const prim = (n, pv) => {
    const i = id++, q = "q" + i, d = "d" + i;
    const s = `(${f(.12 + n.size * .55)}*(1.+${f(n.react)}*(.4+P1*1.6)*${BAND_GL[n.band]}*.5))`;
    lines.push(`vec3 ${q}=${pv}-vec3(${n.pos.map(v => f(v)).join(",")});`);
    if (n.spin > .01) lines.push(`${q}.xz*=r2(t*${f(n.spin * 2)});`);
    if (n.tilt > .01) lines.push(`${q}.xy*=r2(${f(n.tilt * 3.14159)});`);
    const S = {
      sphere: `length(${q})-${s}`, box: `sdBox(${q},vec3(${s}*.8))-.02`, torus: `sdTorus(${q},vec2(${s},${s}*.32))`,
      octa: `sdOcta(${q},${s}*1.3)`, capsule: `sdCapsule(${q},${s}*.9,${s}*.4)`, cylinder: `sdCyl(${q},${s}*.8,${s}*.55)`,
      gyroid: `sdGyroid(${q},${s}*1.2)`, crystal: `sdOcta(${q}*vec3(1.,.45,1.),${s}*.9)*.6`, ring: `sdTorus(${q},vec2(${s}*1.1,${s}*.08))`,
    }[n.shape];
    lines.push(`float ${d}=${S};`); return d;
  };
  const gen = (n, pv) => {
    if (n.shape) return prim(n, pv);
    if (n.group) {
      const ds = n.items.map(x => gen(x, pv)); const i = id++, d = "d" + i; const k = f(.05 + n.k * .4);
      let e = ds[0];
      for (let j = 1; j < ds.length; j++) e = n.group === "union" ? `min(${e},${ds[j]})` : n.group === "smooth" ? `smin(${e},${ds[j]},${k})` : n.group === "subtract" ? `max(${e},-${ds[j]})` : `max(${e},${ds[j]})`;
      lines.push(`float ${d}=${e};`); return d;
    }
    const i = id++, m = "m" + i, a = n.amt;
    lines.push(`vec3 ${m}=${pv};`);
    let post = null;
    switch (n.mod) {
      case "twist": lines.push(`${m}.xz*=r2(${m}.y*${f(a * 4)}*(1.+uMid*.5));`); break;
      case "bend": lines.push(`${m}.xy*=r2(${m}.x*${f(a * 2)});`); break;
      case "repeat": { const sp = f(2.6 - a * 1.8); lines.push(`${m}=mod(${m}+.5*${sp},${sp})-.5*${sp};`); break; }
      case "mirror": lines.push(`${m}=vec3(abs(${m}.x),${m}.y,abs(${m}.z));`); break;
      case "kaleido": { const nn = f(3 + Math.floor(a * 9)); lines.push(`{ float sg=6.28318/${nn}; float an=mod(atan(${m}.z,${m}.x),sg)-sg*.5; ${m}.xz=vec2(cos(an),sin(an))*length(${m}.xz); }`); break; }
      case "orbit": lines.push(`${m}.xz*=r2(t*${f(a * 2)});`); break;
      case "float": lines.push(`${m}.y-=sin(t*1.3)*${f(a * .2)};`); break;
      case "pulse": lines.push(`float sc${i}=1.+${f(a * .35)}*uBass+${f(a * .25)}*uBeat; ${m}/=sc${i};`); post = d => `${d}*sc${i}`; break;
      case "wobble": post = d => `${d}+sin(${pv}.x*7.+t*2.)*sin(${pv}.y*7.)*sin(${pv}.z*7.)*${f(a * .08)}*(1.+uBass)`; break;
      case "shell": post = d => `abs(${d})-${f(.015 + a * .05)}`; break;
    }
    const dc = gen(n.item, m), d = "d" + (id++);
    lines.push(`float ${d}=${post ? post(dc) : dc};`); return d;
  };
  const root = gen(sc.root, "p");
  const BG = { void: 0, gradient: 1, grid: 2, stars: 3 }[sc.bg];
  return `${LIB}
float scene(vec3 p){ float t=uTime*(.15+P0*.9);
  ${lines.join("\n  ")}
  return ${root};
}
vec3 sNormal(vec3 p){ vec2 e=vec2(.0015,-.0015); return normalize(e.xyy*scene(p+e.xyy)+e.yyx*scene(p+e.yyx)+e.yxy*scene(p+e.yxy)+e.xxx*scene(p+e.xxx)); }
float sAO(vec3 p, vec3 n){ float o=0., s=1.; for(int i=1;i<=4;i++){ float h=.05*float(i); o+=(h-scene(p+n*h))*s; s*=.6; } return clamp(1.-o*2.5,0.,1.); }
vec3 sEnv(vec3 r){ return ramp(.45+.5*r.y)*.75+ramp(1.)*(smoothstep(.55,.95,r.y)+smoothstep(.85,.99,abs(r.x))*.6); }
vec3 sBg(vec2 p){
  vec3 c=uPal[0]*.55*(1.-uHolo);
  ${BG === 1 ? "c=mix(uPal[0]*.5,uPal[1]*.45,clamp(p.y+.6,0.,1.))*(1.-uHolo);" : ""}
  ${BG === 2 ? "if(p.y<-.12){ float d=-.12-p.y; float z=.25/d; vec2 g=vec2(p.x*z*1.6,z*1.5+uTime*.8); vec2 gf=abs(fract(g)-.5); float ln=max(1.-smoothstep(0.,fwidth(g.x)*1.3,.5-gf.x),1.-smoothstep(0.,fwidth(g.y)*1.3,.5-gf.y)); c+=ramp(.8)*ln*exp(-z*.08)*.6*(1.-uHolo); }" : ""}
  ${BG === 3 ? "vec2 g=p*70.; c+=ramp(1.)*step(.975,hash(floor(g)))*smoothstep(.2,0.,length(fract(g)-.5))*(.4+uHigh)*(1.-uHolo*.5);" : ""}
  return c;
}
vec3 render(vec2 p){
  float t=uTime*(.15+P0*.9);
  float yaw=gYaw+t*${f(sc.orbit * .6)}+P3*6.2831;
  float tilt=${f(sc.tilt * .9 - .2)};
  float dist=2.4+P2*3.;
  vec3 ro=vec3(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt))*dist;
  vec3 ww=normalize(-ro), uu=normalize(cross(ww,vec3(0.,1.,0.))), vv=cross(uu,ww);
  vec3 rd=normalize(p.x*uu+p.y*vv+1.7*ww);
  float tt=0., hit=0., minD=1e3, glow=0.;
  for(int i=0;i<90;i++){ float d=scene(ro+rd*tt); minD=min(minD,d); glow+=.01/(.015+abs(d)); if(d<.0012*tt){ hit=1.; break; } tt+=d*.75; if(tt>14.) break; }
  int mode=int(floor(P4*8.99));
  vec3 bg=sBg(p);
  float sil=(1.-hit)*smoothstep(.03,.006,minD);
  if(mode==2) return bg+ramp(.75)*glow*.035*(.6+uLevel)+(hit>.5?ramp(.9)*.4:vec3(0.));
  if(hit<.5) return mode>=5 ? bg+ramp(1.)*sil*.9 : bg;
  vec3 pos=ro+rd*tt, n=sNormal(pos), r=reflect(rd,n), L=normalize(vec3(.5,.8,.4));
  float dif=max(dot(n,L),0.), fres=pow(1.-max(dot(n,-rd),0.),3.), ao=sAO(pos,n);
  float spc=pow(max(dot(r,L),0.),40.);
  vec3 c;
  if(mode==0) c=sEnv(r)*(.5+fres*.9)+ramp(1.)*spc*(1.+uHigh*2.);
  else if(mode==1) c=bg*.3+sEnv(refract(rd,n,.7))*.35+ramp(1.)*fres*1.3+(.5+.5*cos(6.2831*(dot(n,rd)*2.+vec3(0.,.33,.67))))*fres*.5+ramp(1.)*spc;
  else if(mode==3) c=ramp(.2+dif*.7)*ao+ramp(1.)*spc*.25;
  else if(mode==4) c=cyc(fres*1.5+n.y*.3+uTime*.05)*(.35+fres)*ao+sEnv(r)*.2+ramp(1.)*spc;
  else {
    float edge=smoothstep(.45,.8,fres);
    if(mode==5){ float band=floor(dif*3.)/3.; c=mix(ramp(.25+band*.6)*(.6+.4*ao),ramp(1.),edge); }
    else if(mode==6){ float h=step(.5,fract((p.x+p.y)*140.)); float h2=step(.5,fract((p.x-p.y)*140.)); float shade=1.-dif;
      c=bg+ramp(1.)*max(edge,max(h*step(.35,shade),h2*step(.7,shade))*.7); }
    else if(mode==7){ float w=abs(fract(pos.y*14.+uTime*.2)-.5); float w2=abs(fract(length(pos.xz)*10.)-.5);
      c=bg+ramp(.95)*(smoothstep(.08,0.,w-.0)*(.5+fres)+smoothstep(.06,0.,w2)*.35+edge); }
    else { vec3 an=abs(n); float k=an.x>an.y&&an.x>an.z?.45:(an.y>an.z?.95:.7); c=mix(ramp(k),uPal[0],edge*.9); }
  }
  return c;
}`;
}

/* ---------------- JS distance function (for meshes) ---------------- */
function jsScene(sc, audio, time) {
  const t = time, A = audio, band = b => ({ none: 0, bass: A.bass, mid: A.mid, high: A.high, level: A.level, beat: A.beat }[b] || 0);
  const P1 = .5;
  const rot = (a, b, ang) => { const c = Math.cos(ang), s = Math.sin(ang); return [a * c - b * s, a * s + b * c]; };
  const len = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
  const smin = (a, b, k) => { const h = Math.min(1, Math.max(0, .5 + .5 * (b - a) / k)); return b * (1 - h) + a * h - k * h * (1 - h); };
  const sdBox = (x, y, z, b) => { const qx = Math.abs(x) - b, qy = Math.abs(y) - b, qz = Math.abs(z) - b; return len(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, Math.max(qy, qz)), 0); };
  const sdTorus = (x, y, z, R, r) => { const qx = Math.hypot(x, z) - R; return Math.hypot(qx, y) - r; };
  const sdOcta = (x, y, z, s) => (Math.abs(x) + Math.abs(y) + Math.abs(z) - s) * .57735027;
  const build = n => {
    if (n.shape) {
      const s = (.12 + n.size * .55) * (1 + n.react * (.4 + P1 * 1.6) * band(n.band) * .5);
      return (x, y, z) => {
        x -= n.pos[0]; y -= n.pos[1]; z -= n.pos[2];
        if (n.spin > .01) [x, z] = rot(x, z, t * n.spin * 2);
        if (n.tilt > .01) [x, y] = rot(x, y, n.tilt * Math.PI);
        switch (n.shape) {
          case "sphere": return len(x, y, z) - s;
          case "box": return sdBox(x, y, z, s * .8) - .02;
          case "torus": return sdTorus(x, y, z, s, s * .32);
          case "octa": return sdOcta(x, y, z, s * 1.3);
          case "capsule": { const yy = y - Math.min(s * .9, Math.max(-s * .9, y)); return len(x, yy, z) - s * .4; }
          case "cylinder": { const dx = Math.hypot(x, z) - s * .55, dy = Math.abs(y) - s * .8; return Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0)); }
          case "gyroid": { const r = len(x, y, z) - s * 1.2, k = 6 / (s * 1.2); const qx = x * k, qy = y * k, qz = z * k;
            const g = (Math.abs(Math.sin(qx) * Math.cos(qz) + Math.sin(qy) * Math.cos(qx) + Math.sin(qz) * Math.cos(qy)) - .25) / k / 1.8; return Math.max(g, r); }
          case "crystal": return sdOcta(x, y * .45, z, s * .9) * .6;
          case "ring": return sdTorus(x, y, z, s * 1.1, s * .08);
        }
        return 1;
      };
    }
    if (n.group) {
      const fs = n.items.map(build), k = .05 + n.k * .4;
      return (x, y, z) => { let d = fs[0](x, y, z); for (let j = 1; j < fs.length; j++) { const e = fs[j](x, y, z);
        d = n.group === "union" ? Math.min(d, e) : n.group === "smooth" ? smin(d, e, k) : n.group === "subtract" ? Math.max(d, -e) : Math.max(d, e); } return d; };
    }
    const g = build(n.item), a = n.amt;
    return (x, y, z) => {
      const ox = x, oy = y, oz = z; let sc = 1;
      switch (n.mod) {
        case "twist": [x, z] = rot(x, z, y * a * 4 * (1 + A.mid * .5)); break;
        case "bend": [x, y] = rot(x, y, x * a * 2); break;
        case "repeat": { const sp = 2.6 - a * 1.8, m = v => ((v + .5 * sp) % sp + sp) % sp - .5 * sp; x = m(x); y = m(y); z = m(z); break; }
        case "mirror": x = Math.abs(x); z = Math.abs(z); break;
        case "kaleido": { const nn = 3 + Math.floor(a * 9), sg = Math.PI * 2 / nn; let an = Math.atan2(z, x); an = ((an % sg) + sg) % sg - sg * .5; const r = Math.hypot(x, z); x = Math.cos(an) * r; z = Math.sin(an) * r; break; }
        case "orbit": [x, z] = rot(x, z, t * a * 2); break;
        case "float": y -= Math.sin(t * 1.3) * a * .2; break;
        case "pulse": sc = 1 + a * .35 * A.bass + a * .25 * A.beat; x /= sc; y /= sc; z /= sc; break;
      }
      let d = g(x, y, z);
      if (n.mod === "pulse") d *= sc;
      if (n.mod === "wobble") d += Math.sin(ox * 7 + t * 2) * Math.sin(oy * 7) * Math.sin(oz * 7) * a * .08 * (1 + A.bass);
      if (n.mod === "shell") d = Math.abs(d) - (.015 + a * .05);
      return d;
    };
  };
  return build(sc.root);
}

/* ---------------- surface nets mesher ---------------- */
function mesh(fn, N = 96, B = 1.5) {
  const h = 2 * B / N, S = N + 1;
  const val = new Float32Array(S * S * S);
  for (let k = 0; k <= N; k++) for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) val[i + S * (j + S * k)] = fn(-B + i * h, -B + j * h, -B + k * h);
  const cell = new Int32Array(N * N * N).fill(-1), verts = [];
  const corners = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const v = new Float32Array(8);
  for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let mask = 0;
    for (let c = 0; c < 8; c++) { const [a, b, d] = corners[c]; v[c] = val[(i + a) + S * ((j + b) + S * (k + d))]; if (v[c] < 0) mask |= 1 << c; }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, cnt = 0;
    for (const [e0, e1] of edges) {
      const a = v[e0], b = v[e1]; if ((a < 0) === (b < 0)) continue;
      const tt = a / (a - b), c0 = corners[e0], c1 = corners[e1];
      sx += c0[0] + (c1[0] - c0[0]) * tt; sy += c0[1] + (c1[1] - c0[1]) * tt; sz += c0[2] + (c1[2] - c0[2]) * tt; cnt++;
    }
    cell[i + N * (j + N * k)] = verts.length / 3;
    verts.push(-B + (i + sx / cnt) * h, -B + (j + sy / cnt) * h, -B + (k + sz / cnt) * h);
  }
  const tris = [];
  const C = (i, j, k) => (i < 0 || j < 0 || k < 0 || i >= N || j >= N || k >= N) ? -1 : cell[i + N * (j + N * k)];
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) tris.push(a, c, b, a, d, c); else tris.push(a, b, c, a, c, d); };
  for (let k = 0; k <= N; k++) for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const v0 = val[i + S * (j + S * k)];
    if (i < N) { const v1 = val[i + 1 + S * (j + S * k)]; if ((v0 < 0) !== (v1 < 0)) quad(C(i, j - 1, k - 1), C(i, j, k - 1), C(i, j, k), C(i, j - 1, k), v0 < 0); }
    if (j < N) { const v1 = val[i + S * (j + 1 + S * k)]; if ((v0 < 0) !== (v1 < 0)) quad(C(i - 1, j, k - 1), C(i - 1, j, k), C(i, j, k), C(i, j, k - 1), v0 < 0); }
    if (k < N) { const v1 = val[i + S * (j + S * (k + 1))]; if ((v0 < 0) !== (v1 < 0)) quad(C(i - 1, j - 1, k), C(i, j - 1, k), C(i, j, k), C(i - 1, j, k), v0 < 0); }
  }
  return { verts, tris };
}
function toSTL({ verts, tris }, scaleMM = 60) {
  const n = tris.length / 3, buf = new ArrayBuffer(84 + n * 50), dv = new DataView(buf);
  const hdr = "LUCH-3000 sculpture"; for (let i = 0; i < hdr.length; i++) dv.setUint8(i, hdr.charCodeAt(i));
  dv.setUint32(80, n, true);
  const s = scaleMM / 3;
  for (let t = 0; t < n; t++) {
    const o = 84 + t * 50, ia = tris[t * 3] * 3, ib = tris[t * 3 + 1] * 3, ic = tris[t * 3 + 2] * 3;
    const ax = verts[ia], ay = verts[ia + 1], az = verts[ia + 2], bx = verts[ib], by = verts[ib + 1], bz = verts[ib + 2], cx = verts[ic], cy = verts[ic + 1], cz = verts[ic + 2];
    let nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay), ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az), nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    // y-up scene → z-up printer space
    const P = [nx, -nz, ny, ax * s, -az * s, ay * s, bx * s, -bz * s, by * s, cx * s, -cz * s, cy * s];
    P.forEach((v, i) => dv.setFloat32(o + i * 4, v, true));
  }
  return new Uint8Array(buf);
}
function toPLY({ verts }, scaleMM = 60) {
  const n = verts.length / 3, s = scaleMM / 3; let out = `ply\nformat ascii 1.0\ncomment LUCH-3000 point cloud for glass engraving, millimetres\nelement vertex ${n}\nproperty float x\nproperty float y\nproperty float z\nend_header\n`;
  const rows = []; for (let i = 0; i < n; i++) rows.push(`${(verts[i * 3] * s).toFixed(3)} ${(-verts[i * 3 + 2] * s).toFixed(3)} ${(verts[i * 3 + 1] * s).toFixed(3)}`);
  return new TextEncoder().encode(out + rows.join("\n") + "\n");
}

/* ---------------- zip (store) ---------------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = d => { let c = 0xffffffff; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(files) {
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  for (const fl of files) {
    const name = enc.encode(fl.name), data = typeof fl.data === "string" ? enc.encode(fl.data) : fl.data, crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint32(14, crc, true);
    lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true);
    parts.push(new Uint8Array(lh.buffer), name, data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint32(16, crc, true);
    ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true); ch.setUint32(42, off, true);
    central.push(new Uint8Array(ch.buffer), name);
    off += 30 + name.length + data.length;
  }
  const csize = central.reduce((a, b) => a + b.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, csize, true); end.setUint32(16, off, true);
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: "application/zip" });
}

/* ---------------- TouchDesigner export ---------------- */
const TD_HEAD = `// ЛУЧ-3000 → TouchDesigner, GLSL TOP (Pixel Shader)
// Входы GLSL TOP: 0 = спектр (Audio Spectrum CHOP → CHOP to TOP), 1 = волна (Audio Device In CHOP → CHOP to TOP), 2 = Feedback TOP.
uniform float uTime; uniform vec4 uPa; uniform vec4 uPb; uniform vec3 uPal0; uniform vec3 uPal1; uniform vec3 uPal2; uniform vec3 uPal3;
uniform vec3 uXf; uniform float uGain; uniform float uHolo; uniform float uSeed;
out vec4 fragColor;
#define P0 uPa.x
#define P1 uPa.y
#define P2 uPa.z
#define P3 uPa.w
#define P4 uPb.x
#define P5 uPb.y
#define P6 uPb.z
#define P7 uPb.w
#define uRes (uTDOutputInfo.res.zw)
#define vUv (vUV.st)
float gYaw=0.;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)+uSeed*.001); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x), u.y); }
float fbm(vec2 p){ float v=0., a=.5; mat2 m=mat2(1.6,1.2,-1.2,1.6); for(int i=0;i<5;i++){ v+=a*noise(p); p=m*p; a*=.5; } return v; }
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
vec3 ramp(float t){ t=clamp(t,0.,1.)*3.; if(t<1.) return mix(uPal0,uPal1,t); if(t<2.) return mix(uPal1,uPal2,t-1.); return mix(uPal2,uPal3,t-2.); }
vec3 cyc(float t){ t=fract(t)*4.; if(t<1.) return mix(uPal0,uPal1,t); if(t<2.) return mix(uPal1,uPal2,t-1.); if(t<3.) return mix(uPal2,uPal3,t-2.); return mix(uPal3,uPal0,t-3.); }
float spec(float x){ float u=30.*pow(533.,clamp(x,0.,1.))/22050.; return clamp(texture(sTD2DInputs[0],vec2(u,.5)).r*uGain,0.,1.); }
float wave(float x){ return texture(sTD2DInputs[1],vec2(fract(x),.5)).r; }
vec3 prev(vec2 uv){ return texture(sTD2DInputs[2],uv).rgb; }
float bandAvg(float a, float b){ float s=0.; for(int i=0;i<6;i++) s+=spec(mix(a,b,(float(i)+.5)/6.)); return s/6.; }
#define uBass bandAvg(0.,.14)
#define uMid bandAvg(.14,.57)
#define uHigh bandAvg(.57,1.)
#define uLevel ((uBass+uMid+uHigh)/3.)
#define uBeat smoothstep(.45,.85,uBass)
#define uPal uPalArrayNotSupported
`;
const TD_MAIN = `
vec2 holoMap(vec2 v, out float ok){ ok=1.; vec2 l; float ax=abs(v.x), ay=abs(v.y);
  if(ay>=ax){ if(v.y>0.){ l=v; gYaw=0.; } else { l=-v; gYaw=3.14159; } } else { if(v.x>0.){ l=vec2(-v.y,v.x); gYaw=1.5708; } else { l=vec2(v.y,-v.x); gYaw=-1.5708; } }
  if(ax>.5||length(v)<.05) ok=0.; l.y-=.27; return l/.42; }
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  if(uHolo>.5){ float ok; p=holoMap(p,ok); if(ok<.5){ fragColor=TDOutputSwizzle(vec4(0.,0.,0.,1.)); return; } }
  p=rot(uXf.y)*p/max(uXf.x,.05);
  vec3 c=render(p);
  fragColor=TDOutputSwizzle(vec4(clamp(c,0.,4.),1.));
}`;
function tdShader(style) {
  const body = style.glsl.replace(/uPal\[(\d)\]/g, "uPal$1");
  return TD_HEAD + "\n// стиль: " + style.name + "\n" + body + "\n" + TD_MAIN;
}
function tdBuilder(shader, preset, name) {
  const pal = preset.palette.map(h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map(v => +v.toFixed(4)); });
  const P = preset.params.map(v => +(+v).toFixed(4));
  const uni = [["uTime", ["absTime.seconds"]], ["uPa", P.slice(0, 4)], ["uPb", P.slice(4, 8)], ["uPal0", pal[0]], ["uPal1", pal[1]], ["uPal2", pal[2]], ["uPal3", pal[3]],
    ["uXf", [1, 0, 0]], ["uGain", [1.5]], ["uHolo", [0]], ["uSeed", [preset.seed || 0]]];
  return `# ЛУЧ-3000 → TouchDesigner: сборка сети «${name}».
# Запуск: в TouchDesigner открой Textport (Alt+T или Dialogs → Textport and DATs), вставь весь этот текст, нажми Enter.
# Скрипт создаёт в /project1: вход звука, спектр, текстуры спектра и волны, GLSL TOP с шейдером, обратную связь и выход.
# Проверено только на синтаксис: если какой-то параметр в твоей версии TD называется иначе, скрипт напишет об этом и продолжит.
SHADER = r'''${shader.replace(/'''/g, "'' '")}'''
UNIFORMS = ${JSON.stringify(uni)}
base = op('/project1')
def mk(kind, nm, x, y):
    old = base.op(nm)
    if old is not None:
        old.destroy()
    o = base.create(kind, nm)
    o.nodeX, o.nodeY = x, y
    return o
def setp(o, name, value):
    p = getattr(o.par, name, None)
    if p is None:
        print('ЛУЧ: нет параметра', o.name, name)
        return False
    try:
        p.val = value
        return True
    except Exception as e:
        print('ЛУЧ: не задал', o.name, name, e)
        return False
aud = mk(audiodeviceinCHOP, 'luch_audio', 0, 0)
spec = mk(audiospectrumCHOP, 'luch_spectrum', 200, 100)
spec.inputConnectors[0].connect(aud)
spec_t = mk(choptoTOP, 'luch_spec_tex', 400, 100)
setp(spec_t, 'chop', spec.path)
wave_t = mk(choptoTOP, 'luch_wave_tex', 400, -50)
setp(wave_t, 'chop', aud.path)
dat = mk(textDAT, 'luch_shader', 400, 250)
dat.text = SHADER
g = mk(glslTOP, 'luch_glsl', 650, 50)
setp(g, 'pixeldat', dat.path)
setp(g, 'outputresolution', 'custom')
setp(g, 'resolutionw', 1920)
setp(g, 'resolutionh', 1080)
setp(g, 'format', 'rgba16float')
black = mk(constantTOP, 'luch_black', 400, -200)
setp(black, 'colorr', 0); setp(black, 'colorg', 0); setp(black, 'colorb', 0)
fb = mk(feedbackTOP, 'luch_feedback', 500, -200)
fb.inputConnectors[0].connect(black)
setp(fb, 'top', g.path)
g.inputConnectors[0].connect(spec_t)
g.inputConnectors[1].connect(wave_t)
g.inputConnectors[2].connect(fb)
try:
    g.seq.vec.numBlocks = len(UNIFORMS)
except Exception:
    pass
for i, (uname, vals) in enumerate(UNIFORMS):
    ok = False
    for nkey, vkey in (('vec%dname' % i, 'vec%dvalue' % i), ('uniname%d' % i, 'value%d' % i)):
        pn = getattr(g.par, nkey, None)
        if pn is None:
            continue
        pn.val = uname
        for comp, v in zip('xyzw', vals):
            pv = getattr(g.par, vkey + comp, None)
            if pv is None:
                continue
            if isinstance(v, str):
                pv.expr = v
            else:
                pv.val = v
        ok = True
        break
    if not ok:
        print('ЛУЧ: не нашёл слот uniform для', uname, '- задай вручную на вкладке Vectors')
out = mk(nullTOP, 'luch_out', 850, 50)
out.inputConnectors[0].connect(g)
print('ЛУЧ-3000: сеть «${name}» собрана. Смотри luch_out. Громкость спектра: uniform uGain. Голограмма-пирамида: uHolo = 1.')
`;
}
function tdReadme(name) {
  return `ЛУЧ-3000 → TouchDesigner: «${name}»

Что в архиве
  luch_shader.glsl  шейдер для GLSL TOP (Pixel Shader)
  build_luch.py     скрипт, который сам собирает сеть в TouchDesigner
  README.txt        этот файл

Быстрый путь
  1. Открой TouchDesigner, новый проект.
  2. Textport: Alt+T (или меню Dialogs → Textport and DATs).
  3. Открой build_luch.py в любом текстовом редакторе, скопируй весь текст, вставь в Textport, Enter.
  4. Появятся операторы luch_*. Картинка в luch_out.
  5. Звук: luch_audio — Audio Device In CHOP. Выбери в нём свою звуковую карту или микрофон.
     Чтобы играть файл, замени его на Audio File In CHOP с тем же именем.

Ручной путь (если скрипт споткнулся)
  1. GLSL TOP, разрешение 1920×1080, формат 16-bit float.
  2. Text DAT с содержимым luch_shader.glsl → в параметр Pixel Shader у GLSL TOP.
  3. Вход 0: Audio Device In CHOP → Audio Spectrum CHOP → CHOP to TOP.
     Вход 1: Audio Device In CHOP → CHOP to TOP (форма волны).
     Вход 2: Feedback TOP, в его параметре Target TOP указать сам GLSL TOP.
  4. Вкладка Vectors у GLSL TOP: uniform-ы uTime (выражение absTime.seconds), uPa и uPb (параметры стиля),
     uPal0–uPal3 (палитра), uXf = 1 0 0, uGain = 1.5, uHolo = 0, uSeed = 0. Значения есть в build_luch.py.

Весь ЛУЧ-3000 целиком внутри TouchDesigner
  Web Render TOP умеет показывать веб-страницу как текстуру. Скачай папку luch3000 из репозитория,
  в Web Render TOP укажи путь к index.html. Так в TD попадает вся программа с фьюжном, линзами и пультом.

Голограммы
  uHolo = 1 раскладывает картинку на 4 стороны для голографической пирамиды (Pepper's ghost).
  У скульптур каждая сторона показывает объект со своего ракурса.
`;
}

window.LuchSculpt = { SHAPES, GROUPS, MODS, BANDS, MODES, BGS, SHAPE_RU, MOD_RU, clean, glslScene, jsScene, mesh, toSTL, toPLY, zip, tdShader, tdBuilder, tdReadme };
})();
