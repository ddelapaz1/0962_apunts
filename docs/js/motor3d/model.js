// Model del motor asíncron de gàbia: geometria i materials generats per codi, sense fitxers externs.
// Eix de gir = X, Y amunt. Els angles es mesuren des de +Z (cap a l’observador) cap a +Y (amunt).
// La vista en secció treu el sector entre TALL[0] i TALL[1], que coincideix amb dos centres de ranura.
import * as T from './three.js';

const G = Math.PI / 180, { sin, cos, PI, max, min, hypot, abs, round, floor } = Math;
const TALL = [-40, 70], RANURES = 36, BARRES = 28, PAS = 8;
const fora = g => { const a = ((g + 180) % 360 + 360) % 360 - 180; return a > TALL[0] && a < TALL[1]; };
const pol = (x, r, a) => [x, r * sin(a), r * cos(a)];

/* ---------- Textures ---------- */
function llenç(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; }
function textura(c, rep, color) {
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
  t.colorSpace = color ? T.SRGBColorSpace : T.NoColorSpace; if (rep) t.repeat.set(...rep); return t;
}
/** Mapa de normals d’una funció d’alçada periòdica h(i, j). */
function normals(w, h, alt, força, rep) {
  const H = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) H[j * w + i] = alt(i, j);
  return textura(llenç(w, h, g => {
    const d = g.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = (H[j * w + (i + w - 1) % w] - H[j * w + (i + 1) % w]) * força, y = (H[(j + 1) % h * w + i] - H[(j + h - 1) % h * w + i]) * força, l = hypot(x, y, 1), k = (j * w + i) * 4;
      d.data[k] = 127.5 + 127.5 * x / l; d.data[k + 1] = 127.5 + 127.5 * y / l; d.data[k + 2] = 127.5 + 127.5 / l; d.data[k + 3] = 255;
    }
    g.putImageData(d, 0, 0);
  }), rep);
}
let llavor = 7; const atzar = () => (llavor = llavor * 16807 % 2147483647) / 2147483647;
function soroll(w, h, cx, cy) { // soroll suau i periòdic
  const q = Array.from({ length: cx * cy }, atzar), s = t => t * t * (3 - 2 * t);
  return (i, j) => { const x = i / w * cx, y = j / h * cy, a = floor(x), b = floor(y), u = s(x - a), v = s(y - b), Q = (m, n) => q[(n % cy) * cx + m % cx]; return (Q(a, b) * (1 - u) + Q(a + 1, b) * u) * (1 - v) + (Q(a, b + 1) * (1 - u) + Q(a + 1, b + 1) * u) * v; };
}
function placa() {
  return textura(llenç(1024, 512, (g, w, h) => {
    g.fillStyle = '#d5d9da'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#1d2529'; g.lineWidth = 5; g.strokeRect(20, 20, w - 40, h - 40);
    const t = (s, x, y, f = '600 46px Arial', al = 'left') => { g.font = f; g.textAlign = al; g.fillText(s, x, y); };
    t('MOTOR ASÍNCRON 3~', 62, 98, '700 58px Arial'); t('IP55', 962, 98, '700 50px Arial', 'right');
    g.lineWidth = 3; for (const y of [130, 222, 314, 406]) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20, y); g.stroke(); }
    [['7,5 kW', '1450 min⁻¹', '50 Hz'], ['Δ 400 V', '14,7 A', 'cos φ 0,82'], ['Y 690 V', '8,5 A', 'η 90 %'], ['Servei S1', 'Cl. F', '4 pols']].forEach((f, j) => f.forEach((s, i) => t(s, [62, 390, 690][i], 194 + 92 * j)));
  }), null, true);
}

/* ---------- Materials ---------- */
function materials() {
  const s1 = soroll(256, 256, 40, 40), s2 = soroll(256, 256, 90, 90), s3 = soroll(256, 256, 6, 128), to = Array.from({ length: 32 }, atzar);
  const gra = normals(256, 256, (i, j) => s1(i, j) + .6 * s2(i, j), 1.1, [2.2, 2.2]);
  const torn = normals(256, 256, (i, j) => s3(j, i), 1.2, [2.5, 1]);
  const fil = i => { const t = (i % 32) / 32 * 2 - 1; return Math.sqrt(max(0, 1 - t * t)) * 14; };
  const fils = normals(8, 128, (i, j) => fil(j), .5, [1, 11]);
  const filsColor = textura(llenç(8, 128, (g, w, h) => { for (let j = 0; j < h; j++) { const k = fil(j) / 14; g.fillStyle = `rgb(${90 + 165 * k},${80 + 175 * k},${75 + 180 * k})`; g.fillRect(0, j, w, 1); } }), [1, 11], true);
  const punts = textura(llenç(128, 128, g => {
    g.fillStyle = '#4a2413'; g.fillRect(0, 0, 128, 128);
    for (let j = -1; j < 5; j++) for (let i = -1; i < 5; i++) { const x = i * 32 + (j & 1) * 16 + 16, y = j * 32 + 16; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); }
  }), [11, 11], true);
  const xapes = textura(llenç(512, 8, g => { for (let i = 0; i < 32; i++) { const k = 205 + 45 * to[i] | 0; g.fillStyle = `rgb(${k},${k},${k})`; g.fillRect(i * 16, 0, 16, 8); g.fillStyle = '#7b8085'; g.fillRect(i * 16, 0, 3, 8); } }), [2, 1], true);
  const xapesN = normals(512, 4, i => min(1, min(i % 16, 15 - i % 16) / 3) * 3, .8, [2, 1]);
  const M = (color, metalness, roughness, o = {}) => ({ color, metalness, roughness, ...o });
  return {
    pintura: M(0x125a94, 0, .5, { normalMap: gra, ns: .2, clearcoat: .22, clearcoatRoughness: .4 }),
    seccio: M(0x9a9fa3, .12, .68, { normalMap: gra, ns: .16 }),
    acer: M(0xc3c7ca, 1, .27, { normalMap: torn, ns: .18 }),
    zinc: M(0xb9bec1, 1, .36),
    crom: M(0xe4e7e9, 1, .09),
    llauto: M(0xc79a4b, 1, .35),
    alumini: M(0xd3d6d8, .95, .4, { normalMap: gra, ns: .07 }),
    xapa: M(0xa3a8ad, .6, .5, { map: xapes, normalMap: xapesN, ns: .35 }),
    cara: M(0x8d9297, .6, .5, { normalMap: gra, ns: .12 }),
    coure: M(0xd46a2c, .62, .38, { map: filsColor, normalMap: fils, ns: 1, clearcoat: .5, clearcoatRoughness: .25 }),
    coureFosc: M(0x5a2712, .5, .6),
    coureTall: M(0xe08a55, .45, .5, { map: punts }),
    paper: M(0xe6dcb8, 0, .75),
    cordill: M(0xf0e8d2, 0, .85),
    plastic: M(0x3a4146, 0, .5, { normalMap: gra, ns: .1 }),
    goma: M(0x15181a, 0, .7),
    marca: M(0xf2b705, 0, .5),
    placa: M(0xffffff, .35, .42, { map: placa() }),
  };
}

/* ---------- Constructor de malles ---------- */
class Peces {
  constructor() { this.g = new Map(); }
  /** Selecciona el grup de destinació. */
  a(part, dx, o = {}) { this.k = { part, dx, dy: 0, spin: 0, cut: false, ...o }; return this; }
  buf(mat, cut) {
    const k = { ...this.k, cut: !!cut }, id = JSON.stringify(k); if (!this.g.has(id)) this.g.set(id, { k, m: {} });
    return this.g.get(id).m[mat] ??= { p: [], n: [], u: [], c: [], i: [] };
  }
  tri(b, i, j, k) { // orienta cada triangle segons les normals
    const { p, n } = b, P = (a, q) => p[3 * a + q], e = [0, 1, 2].map(q => P(j, q) - P(i, q)), f = [0, 1, 2].map(q => P(k, q) - P(i, q));
    const x = e[1] * f[2] - e[2] * f[1], y = e[2] * f[0] - e[0] * f[2], z = e[0] * f[1] - e[1] * f[0]; if (hypot(x, y, z) < 1e-10) return;
    const s = [0, 1, 2].map(q => n[3 * i + q] + n[3 * j + q] + n[3 * k + q]); x * s[0] + y * s[1] + z * s[2] < 0 ? b.i.push(i, k, j) : b.i.push(i, j, k);
  }
  /** Superfície paramètrica: fn(u, v) → { p, n, uv, c }. */
  malla(mat, nu, nv, fn, cut) {
    const b = this.buf(mat, cut), o = b.p.length / 3;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = fn(i / nu, j / nv), c = q.c ?? 1; b.p.push(...q.p); b.n.push(...q.n); b.u.push(...q.uv); b.c.push(c, c, c); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = o + i * (nv + 1) + j, d = a + nv + 1; this.tri(b, a, d, a + 1); this.tri(b, a + 1, d, d + 1); }
  }
  /** Polígon pla: punts 2D i una funció que els porta a l’espai. */
  pla(mat, pts, a3, n, cut, c = 1) {
    const b = this.buf(mat, cut), o = b.p.length / 3;
    for (const q of pts) { b.p.push(...a3(q)); b.n.push(...n); b.u.push(q[0], q[1]); b.c.push(c, c, c); }
    for (const t of T.ShapeUtils.triangulateShape(pts.map(q => new T.Vector2(q[0], q[1])), [])) this.tri(b, o + t[0], o + t[1], o + t[2]);
  }
  /** Afegeix una geometria de three.js, desplaçada i girada. */
  geo(mat, g, [x, y, z] = [0, 0, 0], rot, cut) {
    if (rot) for (const [e, v] of rot) g['rotate' + e](v); g.translate(x, y, z);
    const b = this.buf(mat, cut), o = b.p.length / 3, at = g.attributes; b.p.push(...at.position.array); b.n.push(...at.normal.array); b.u.push(...at.uv.array); for (let i = 0; i < at.position.count * 3; i++) b.c.push(1);
    if (g.index) for (const i of g.index.array) b.i.push(o + i); else for (let i = 0; i < at.position.count; i++) b.i.push(o + i); g.dispose();
  }
  /** Sòlid de revolució d’un perfil tancat [x, r]. Amb «cut» separa el sector que treu la secció. */
  torn(mat, perfil, { cut = false, seg = 96, c = 1, o = [0, 0], tapa = 'seccio', facetes = false } = {}) {
    const E = arestes(perfil), arcs = cut ? [[TALL[1], 360 + TALL[0], false], [TALL[0], TALL[1], true]] : [[0, 360, false]];
    for (const [g0, g1, tret] of arcs) {
      const n = max(3, round(seg * (g1 - g0) / 360)), D = (g1 - g0) * G;
      for (const e of E) {
        if (e.a[1] < 1e-6 && e.b[1] < 1e-6) continue; const R = max(e.a[1], e.b[1]);
        const punt = (u, a, na) => { const x = e.a[0] + (e.b[0] - e.a[0]) * u, r = e.a[1] + (e.b[1] - e.a[1]) * u, nx = e.na[0] + (e.nb[0] - e.na[0]) * u, nr = e.na[1] + (e.nb[1] - e.na[1]) * u, p = pol(x, r, a); return { p: [p[0], p[1] + o[0], p[2] + o[1]], n: [nx, nr * sin(na), nr * cos(na)], uv: abs(nr) > .5 ? [x, a * R] : [r, a * R], c }; };
        if (facetes) for (let k = 0; k < n; k++) this.malla(mat, 1, 1, (u, v) => punt(u, g0 * G + D * (k + v) / n, g0 * G + D * (k + .5) / n), tret);
        else this.malla(mat, 1, n, (u, v) => punt(u, g0 * G + D * v, g0 * G + D * v), tret);
      }
      if (cut && !tret) for (const [g, s] of [[g0, -1], [g1, 1]]) this.pla(tapa, perfil, q => pol(q[0], q[1], g * G), [0, s * cos(g * G), -s * sin(g * G)]);
    }
  }
  /** Prisma al llarg de X: secció [t, r] a l’angle g, amb extrems x0(r) i x1(r). */
  prisma(mat, sec, x0, x1, g, { cut, c = () => 1 } = {}) {
    const a = g * G, S = sin(a), K = cos(a), yz = (t, r) => [r * S + t * K, r * K - t * S];
    for (const e of arestes(sec)) this.malla(mat, 1, 1, (u, v) => { const t = e.a[0] + (e.b[0] - e.a[0]) * v, r = e.a[1] + (e.b[1] - e.a[1]) * v, n = v ? e.nb : e.na, x = u ? x1(r) : x0(r); return { p: [x, ...yz(t, r)], n: [0, ...yz(n[0], n[1])], uv: [x, t + r], c: c(r) }; }, cut);
    for (const [f, s] of [[x0, -1], [x1, 1]]) this.pla(mat, sec, q => [f(q[1]), ...yz(q[0], q[1])], [s, 0, 0], cut, .9);
  }
  /** Superfície lliure amb normals numèriques; «dins» és el centre de la secció. */
  lliure(mat, nu, nv, P, uv, dins, cut) {
    const h = 1e-3; this.malla(mat, nu, nv, (u, v) => {
      const p = P(u, v), A = P(min(1, u + h), v), B = P(max(0, u - h), v), C = P(u, v + h), D = P(u, v - h), e = A.map((q, i) => q - B[i]), f = C.map((q, i) => q - D[i]);
      let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const l = hypot(...n) || 1, d = dins(u), s = n.reduce((t, q, i) => t + q * (p[i] - d[i]), 0) < 0 ? -1 / l : 1 / l;
      return { p, n: n.map(q => q * s), uv: uv(u, v) };
    }, cut);
  }
  grups(mats) {
    const arrel = new T.Group(), perPeça = {};
    for (const { k, m } of this.g.values()) {
      const g = new T.Group(); g.userData = k; arrel.add(g);
      for (const [nom, b] of Object.entries(m)) {
        const q = new T.BufferGeometry(); for (const [n, v, d] of [['position', b.p, 3], ['normal', b.n, 3], ['uv', b.u, 2], ['color', b.c, 3]]) q.setAttribute(n, new T.Float32BufferAttribute(v, d)); q.setIndex(b.i);
        const { ns, ...def } = mats[nom], mat = perPeça[k.part + nom] ??= new T.MeshPhysicalMaterial({ ...def, vertexColors: true }); if (ns) mat.normalScale.set(ns, ns);
        const o = new T.Mesh(q, mat); o.castShadow = o.receiveShadow = true; g.add(o);
      }
    }
    return arrel;
  }
}
/** Arestes d’un polígon tancat amb normals exteriors suavitzades si l’angle és petit. */
function arestes(p) {
  const n = p.length; let A = 0; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } const s = A > 0 ? 1 : -1;
  const E = p.map((a, i) => { const b = p[(i + 1) % n], l = hypot(b[0] - a[0], b[1] - a[1]) || 1e-9; return { a, b, l, n: [s * (b[1] - a[1]) / l, -s * (b[0] - a[0]) / l] }; });
  const mig = (e, f) => { if (e.n[0] * f.n[0] + e.n[1] * f.n[1] < .76) return null; const x = e.n[0] * e.l + f.n[0] * f.l, y = e.n[1] * e.l + f.n[1] * f.l, l = hypot(x, y); return [x / l, y / l]; };
  E.forEach((e, i) => { e.na = mig(e, E[(i + n - 1) % n]) || e.n; e.nb = mig(e, E[(i + 1) % n]) || e.n; }); return E;
}
/** Arrodoneix els vèrtexs d’un polígon; cada punt pot portar el seu radi [x, y, radi]. */
function arrodoneix(p, R = .02, k = 4) {
  const n = p.length, out = [];
  p.forEach((v, i) => {
    const a = p[(i + n - 1) % n], b = p[(i + 1) % n], la = hypot(a[0] - v[0], a[1] - v[1]), lb = hypot(b[0] - v[0], b[1] - v[1]), r = min(v[2] ?? R, la * .48, lb * .48); if (r < 1e-4) return out.push([v[0], v[1]]);
    const P = [v[0] + (a[0] - v[0]) / la * r, v[1] + (a[1] - v[1]) / la * r], Q = [v[0] + (b[0] - v[0]) / lb * r, v[1] + (b[1] - v[1]) / lb * r];
    for (let j = 0; j <= k; j++) { const t = j / k, m = (1 - t) ** 2, q = 2 * t * (1 - t), w = t * t; out.push([m * P[0] + q * v[0] + w * Q[0], m * P[1] + q * v[1] + w * Q[1]]); }
  }); return out;
}
const mirall = p => p.map(([x, ...r]) => [-x, ...r]).reverse();
const cercle = (x, r, q, n = 8) => Array.from({ length: n }, (_, i) => [x + q * cos(i / n * 2 * PI), r + q * sin(i / n * 2 * PI)]);
/** Caixa de cantells arrodonits: contorn a×b al pla XZ i alçada h, amb la base a y = 0. */
function caixa(a, b, h, r, bis = .02, forat) {
  const s = new T.Shape(), x = a / 2 - bis, y = b / 2 - bis; r = min(r, x, y);
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, PI / 2, PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, 1.5 * PI);
  if (forat) { const f = new T.Path(); f.absarc(...forat, 0, 2 * PI, true); s.holes.push(f); }
  const g = new T.ExtrudeGeometry(s, { depth: h - 2 * bis, bevelThickness: bis, bevelSize: bis, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, bis); g.rotateX(-PI / 2); return T.toCreasedNormals(g, .7);
}

/* ---------- El motor ---------- */
export function creaMotor() {
  const M = new Peces();
  const cargol = (x, r, g, s, q = .062, cut = fora(g)) => { // cap hexagonal amb volandera
    const o = [r * sin(g * G), r * cos(g * G)], k = { seg: 24, o }, P = f => f.map(([a, b]) => [x + s * a, b]);
    const guarda = M.k; M.k = { ...guarda, cut }; const antic = M.buf; M.buf = (m, c) => antic.call(M, m, c || cut);
    M.torn('zinc', P([[0, 0], [0, q * 1.35], [.014, q * 1.35], [.014, 0]]), k);
    M.torn('zinc', P([[.014, 0], [.014, q], [.014 + q * .8, q], [.014 + q * .95, q * .82], [.014 + q * .95, 0]]), { ...k, seg: 6, facetes: true });
    M.buf = antic; M.k = guarda;
  };

  // Eix i xaveta
  M.a('shaft', -3.85, { spin: 1 });
  M.torn('acer', [[-2.99, 0], [-2.93, .045], [-2.99, .06], [-2.99, .185], [-2.965, .205], [-1.92, .205], [-1.915, .215], [-1.665, .215], [-1.66, .265], [-1.32, .265], [-1.31, .3], [1.31, .3], [1.32, .265], [1.66, .265], [1.665, .215], [1.915, .215], [1.92, .165], [2.36, .165], [2.375, .15], [2.375, 0]], { seg: 72 });
  M.geo('zinc', caixa(.86, .1, .09, .05, .008), [-2.45, .165, 0]);

  // Rotor: xapes, barres inclinades, anells de curtcircuit amb aletes
  M.a('rotor', -3.85, { spin: 1 });
  M.torn('xapa', [[-1.19, .29], [-1.19, .706], [1.19, .706], [1.19, .29]], { seg: 112, c: .8 });
  for (const s of [-1, 1]) {
    M.torn('cara', [[s * 1.185, .29], [s * 1.185, .69], [s * 1.194, .69], [s * 1.194, .29]], { seg: 72 });
    const anell = arrodoneix([[1.185, .43], [1.185, .712], [1.325, .712, .03], [1.325, .43, .03]]); M.torn('alumini', s > 0 ? anell : mirall(anell), { seg: 112 });
    for (let k = 0; k < 14; k++) { const S = arrodoneix([[-.022, .47], [.022, .47], [.016, .68], [-.016, .68]], .01, 2); M.prisma('alumini', S, () => s > 0 ? 1.31 : -1.45, () => s > 0 ? 1.45 : -1.31, k * 360 / 14 + 6); }
    for (let k = 0; k < 7; k++) { const a = (k * 360 / 7 + 18.8) * G; M.torn('alumini', [[s * 1.32, 0], [s * 1.32, .022], [s * 1.39, .019], [s * 1.395, 0]], { seg: 12, o: [.57 * sin(a), .57 * cos(a)] }); }
  }
  for (let k = 0; k < BARRES; k++) { // inclinació d’un pas de ranura
    const m = k === 3 ? 'marca' : 'alumini', w = .042, S = [[-w, .7], [-w, .7105], [-w * .8, .7135], [w * .8, .7135], [w, .7105], [w, .7]];
    for (const e of arestes(S).slice(0, 5)) M.malla(m, 14, 1, (u, v) => { const a = (k * 360 / BARRES + (u - .5) * 10) * G, t = (v ? e.b : e.a)[0], r = (v ? e.b : e.a)[1], b = a + t / .71, n = e.n; return { p: pol(-1.19 + 2.38 * u, r, b), n: [0, n[1] * sin(b) + n[0] * cos(b), n[1] * cos(b) - n[0] * sin(b)], uv: [2.38 * u, t] }; });
  }

  // Rodaments de boles
  for (const [s, dx] of [[-1, -5.97], [1, 4.8]]) {
    const P = p => p.map(([x, r]) => [s * 1.78 + x, r]), gorja = (r, q) => [-.06, -.045, -.022, 0, .022, .045, .06].map(x => [x, r + q * (Math.sqrt(.0062 - x * x) - .0512)]);
    M.a('bearing', dx, { spin: 1 }); M.torn('crom', P([[-.113, .222], [-.115, .285], ...gorja(.285, -1), [.115, .285], [.113, .222]]), { seg: 72 });
    M.a('bearing', dx); M.torn('crom', P([[.113, .478], [.115, .4], ...gorja(.4, 1).reverse(), [-.115, .4], [-.113, .478]]), { seg: 72, cut: true });
    M.a('bearing', dx, { spin: .38 });
    for (let k = 0; k < 9; k++) M.geo('crom', new T.SphereGeometry(.072, 24, 16), pol(s * 1.78, .3425, k * 40 * G));
    for (const z of [-1, 1]) M.torn('llauto', P([[z * .048, .322], [z * .048, .363], [z * .06, .363], [z * .06, .322]]), { seg: 60 });
  }

  // Escuts
  const escut = arrodoneix([[1.66, 1.42, .01], [1.66, 1.25, .01], [1.71, 1.21], [1.71, .68, .04], [1.62, .6], [1.62, .485, .008], [1.905, .485, .01], [1.905, .235, .006], [1.985, .235, .012], [1.985, .56, .04], [1.8, .68, .05], [1.785, 1.24, .05], [1.83, 1.3, .03], [1.83, 1.42, .03]]);
  for (const [s, dx] of [[-1, -7.15], [1, 5.32]]) {
    M.a('cap', dx); M.torn('pintura', s > 0 ? escut : mirall(escut), { cut: true, seg: 144 });
    for (let k = 0; k < 8; k++) {
      const g = k * 45, X = r => 1.78 + .17 * max(0, min(1, (1.28 - r) / .68)), S = arrodoneix([[-.035, .55], [.035, .55], [.026, 1.29], [-.026, 1.29]], .008, 2), T0 = () => s * 1.74, T1 = r => s * X(r);
      M.prisma('pintura', S, s > 0 ? T0 : T1, s > 0 ? T1 : T0, g, { cut: fora(g) }); cargol(s * 1.83, 1.36, g + 22.5, s, .05);
    }
  }

  // Carcassa: envolupant, aletes, potes i cáncam
  M.a('body', 4.15);
  M.torn('pintura', arrodoneix([[-1.66, 1.245, .006], [-1.66, 1.42], [-1.54, 1.42, .03], [-1.5, 1.335, .03], [1.5, 1.335, .03], [1.54, 1.42, .03], [1.66, 1.42], [1.66, 1.245, .006]]), { cut: true, seg: 180, c: .82 });
  for (let k = 0; k < 48; k++) {
    const g = k * 7.5 + 3.75, S = arrodoneix([[-.032, 1.31, 0], [.032, 1.31, 0], [.018, 1.57, .014], [-.018, 1.57, .014]], .014, 3), dalt = abs(g - 90) < 24, o = { cut: fora(g), c: r => r < 1.4 ? .5 : 1 };
    const L = r => 1.51 - .16 * max(0, (r - 1.33) / .24); if (dalt) { if (abs(g - 90) > 5) { M.prisma('pintura', S, r => -L(r), () => -.74, g, o); M.prisma('pintura', S, () => .74, L, g, o); } } else M.prisma('pintura', S, r => -L(r), L, g, o);
  }
  M.geo('pintura', caixa(1.16, .78, .19, .06), [0, 1.27, 0]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const w = new T.Shape(arrodoneix([[.93, -.97, 0], [1.1, -1.24, .12], [1.16, -1.62, 0], [.6, -1.62, 0], [.66, -1.2, 0]], .05).map(([a, b]) => new T.Vector2(a * sz, b)));
    M.geo('pintura', T.toCreasedNormals(new T.ExtrudeGeometry(w, { depth: .34, bevelThickness: .03, bevelSize: .03, bevelSegments: 3 }), .7), [sx * 1.05 + .17, 0, 0], [['Y', -PI / 2]]);
    M.geo('pintura', caixa(.62, .92, .14, .09, .025, [0, -sz * .24, .075]), [sx * 1.05, -1.73, sz * 1.06]);
  }
  M.geo('zinc', new T.TorusGeometry(.105, .03, 14, 40), [-1.12, 1.545, 0]); M.geo('zinc', new T.CylinderGeometry(.075, .09, .1, 28), [-1.12, 1.385, 0]);

  // Estator: 36 sectors (dent + jou) amb ranures semitancades
  M.a('stator', .35);
  const meitat = [[.055, 1.06], [.0385, .805], [.02, .785], [.02, .752]], W = 1.23, pas = 360 / RANURES;
  for (let k = 0; k < RANURES; k++) {
    const g = k * pas, tret = fora(g + pas / 2), yz = (g0, t, r) => [r * sin(g0 * G) + t * cos(g0 * G), r * cos(g0 * G) - t * sin(g0 * G)], p = [];
    const A = meitat.map(([t, r]) => yz(g, t, r)), B = meitat.map(([t, r]) => yz(g + pas, -t, r)).reverse(), arc = (r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const q = (a + (b - a) * i / n) * G; return [r * sin(q), r * cos(q)]; });
    const paret = (P, Q, n, m = 'xapa', c = 1) => M.malla(m, 1, 1, (u, v) => { const q = v ? Q : P; return { p: [(2 * u - 1) * W, ...q], n: [0, ...n], uv: [2 * W * u, v * .2], c }; }, tret);
    const cap = [...A, ...B, ...arc(1.239, g + pas, g, 4)], mig = (g + pas / 2) * G, cy = [sin(mig), cos(mig)];
    cap.splice(0, 0, yz(g, 0, 1.06)); cap.splice(9, 0, yz(g + pas, 0, 1.06));
    for (const [L, ref] of [[[yz(g, 0, 1.06), ...A], yz(g, 0, .9)], [[...B, yz(g + pas, 0, 1.06)], yz(g + pas, 0, .9)]]) for (let i = 0; i < L.length - 1; i++) { // parets de ranura, normals cap a la ranura
      const [P, Q] = [L[i], L[i + 1]], n = [Q[1] - P[1], P[0] - Q[0]], l = hypot(...n), c = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], s = n[0] * (ref[0] - c[0]) + n[1] * (ref[1] - c[1]) < 0 ? -1 : 1; paret(P, Q, [n[0] / l * s, n[1] / l * s], 'xapa', .55);
    }
    paret(A[3], B[0], [-cy[0], -cy[1]]);
    M.malla('xapa', 1, 4, (u, v) => { const a = (g + pas * v) * G; return { p: pol((2 * u - 1) * W, 1.239, a), n: [0, sin(a), cos(a)], uv: [2 * W * u, v * .2] }; }, tret);
    for (const s of [-1, 1]) M.pla('cara', cap, q => [s * W, q[0], q[1]], [s, 0, 0], tret);
    // Falca aïllant que tanca la ranura
    if (g !== TALL[1] && g !== TALL[0] + 360) M.malla('paper', 1, 1, (u, v) => ({ p: [(2 * u - 1) * (W + .03), ...yz(g, (v - .5) * .072, .8)], n: [0, -sin(g * G), -cos(g * G)], uv: [u, v] }), fora(g));
  }
  for (const [g, s] of [[TALL[1], -1], [TALL[0], 1]]) { // cares del tall, pel centre de la ranura
    const n = [0, s * cos(g * G), -s * sin(g * G)], banda = (part, m, r0, r1, w = W) => { M.a(part, .35); M.malla(m, 1, 1, (u, v) => ({ p: pol((2 * u - 1) * w, r0 + (r1 - r0) * v, g * G), n, uv: [2 * w * u, (r1 - r0) * v] })); };
    banda('stator', 'xapa', 1.06, 1.239); banda('stator', 'paper', 1.045, 1.06, W + .03); banda('stator', 'paper', .785, .812, W + .03); banda('coil', 'coure', .812, .925, W + .03); banda('stator', 'paper', .925, .935, W + .03); banda('coil', 'coure', .935, 1.045, W + .03);
  }

  // Bobinatge imbricat de doble capa: 36 bobines de pas 8 i lligades
  M.a('coil', .35);
  const suau = t => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); }, X0 = 1.3, DX = .235, ex = .036, er = .054;
  for (const s of [-1, 1]) {
    const llit = arrodoneix([[1.235, .84], [1.235, 1.04], [1.45, 1.04], [1.45, .84]], .04); M.torn('coureFosc', s > 0 ? llit : mirall(llit), { cut: true, seg: 108, tapa: 'coureTall' });
    for (let k = 0; k < RANURES; k++) {
      const g0 = k * pas, g1 = g0 + PAS * pas, cami = g => { const t = (g - g0) / (g1 - g0), d = abs(2 * t - 1), y = 1 - Math.sqrt(d * d + .012) + .006; return [s * (X0 + DX * y), .868 + .128 * suau((t - .4) / .2)]; };
      const talls = [g0, ...[TALL[1], 360 + TALL[0], 360 + TALL[1]].filter(g => g > g0 && g < g1), g1];
      for (let i = 0; i < talls.length - 1; i++) {
        const a = talls[i], b = talls[i + 1], tret = fora((a + b) / 2), P = (u, v) => { const g = a + (b - a) * u, [x, r] = cami(g), f = 2 * PI * v, c = cos(f), z = sin(f); return pol(x + ex * Math.sign(c) * abs(c) ** .8, r + er * Math.sign(z) * abs(z) ** .8, g * G); };
        M.lliure('coure', max(2, round((b - a) / 80 * 26)), 16, P, (u, v) => [(a + (b - a) * u) * G, v * .273], u => { const g = a + (b - a) * u, [x, r] = cami(g); return pol(x, r, g * G); }, tret);
        for (const [g, sn] of [[a, -1], [b, 1]]) if (g !== g0 && g !== g1 && !tret) { const [x, r] = cami(g); M.pla('coureTall', cercle(0, 0, 1, 16).map(([c, z]) => [x + ex * c, r + er * z]), q => pol(q[0], q[1], g * G + sn * .0015), [0, sn * cos(g * G), -sn * sin(g * G)]); }
      }
      for (const [g, r] of [[g0, .868], [g0, .99]]) { // sortida de la ranura
        const c = pol(0, r, g * G), tret = fora(g); if (g === (TALL[0] + 360) || g === TALL[1]) continue;
        M.lliure('coure', 3, 12, (u, v) => { const f = 2 * PI * v, t = .034 * cos(f), z = .05 * sin(f), q = pol(0, r + z, g * G); return [s * (1.2 + .12 * u), q[1] + t * cos(g * G), q[2] - t * sin(g * G)]; }, (u, v) => [u * .12, v * .273], u => [s * (1.2 + .12 * u), c[1], c[2]], tret);
      }
    }
    for (let k = 0; k < 24; k++) { // cordill de lligar
      const g = k * 15 + 7.5, L = arrodoneix([[1.272, .802], [1.272, 1.064], [1.572, 1.064], [1.572, .802]], .07, 5), n = L.length, C = u => { const q = u * n, i = floor(q) % n, f = q - floor(q), a = L[i], b = L[(i + 1) % n]; return [s * (a[0] + (b[0] - a[0]) * f), a[1] + (b[1] - a[1]) * f]; };
      M.lliure('cordill', n, 6, (u, v) => { const [x, r] = C(u % 1), f = 2 * PI * v, d = [(x * s - 1.422) / .15, (r - .933) / .13], l = hypot(...d); return pol(x + s * d[0] / l * .009 * cos(f), r + d[1] / l * .009 * cos(f), g * G + .013 * sin(f)); }, (u, v) => [u, v], u => pol(...C(u % 1), g * G), fora(g));
    }
  }

  // Ventilador radial de plàstic, apte per als dos sentits de gir
  M.a('fan', 6.4, { spin: 1 });
  M.torn('plastic', arrodoneix([[2.0, .168, .005], [2.0, .74, .01], [2.03, .74, .01], [2.06, .33, .05], [2.33, .27, .03], [2.33, .168, .005]]), { seg: 80 });
  for (let k = 0; k < 9; k++) { const S = arrodoneix([[-.02, .25], [.02, .25], [.013, 1.21], [-.013, 1.21]], .009, 2); M.prisma('plastic', S, r => 2.005 + .05 * max(0, (r - .7) / .5), r => 2.3 + .1 * suau((r - .28) / .5) - .1 * suau((r - .95) / .26), k * 40 + 8); }
  M.torn('zinc', [[2.335, .165], [2.335, .215], [2.35, .215], [2.35, .165]], { seg: 32 });

  // Coberta de xapa amb reixeta
  M.a('guard', 7.9);
  M.torn('pintura', arrodoneix([[1.8, 1.425, .004], [1.8, 1.452, .004], [2.6, 1.452, .12], [2.67, 1.2, .012], [2.64, 1.2, .012], [2.57, 1.425, .1]], .01, 6), { cut: true, seg: 144 });
  for (let r = .24; r < 1.2; r += .096) M.torn('pintura', cercle(2.655, r, .015), { cut: true, seg: 120 });
  M.torn('pintura', cercle(2.655, 1.2, .024), { cut: true, seg: 120 }); M.torn('pintura', arrodoneix([[2.64, 0], [2.64, .16], [2.675, .16, .015], [2.675, 0]], .006), { cut: true, seg: 48 });
  for (let k = 0; k < 12; k++) { const g = k * 30 + 15, a = g * G; M.lliure('pintura', 1, 8, (u, v) => { const f = 2 * PI * v, q = pol(2.672 + .015 * cos(f), .13 + 1.09 * u, a), t = .015 * sin(f); return [q[0], q[1] + t * cos(a), q[2] - t * sin(a)]; }, (u, v) => [u, v], u => pol(2.672, .13 + 1.09 * u, a), fora(g)); }

  // Caixa de borns
  M.a('term', 4.15, { dy: 1 });
  M.geo('pintura', caixa(1.24, .92, .43, .09, .025), [0, 1.455, 0]); M.geo('goma', caixa(1.27, .95, .03, .1, .006), [0, 1.878, 0]); M.geo('pintura', caixa(1.32, 1, .1, .12, .03), [0, 1.9, 0]);
  for (const x of [-.55, .55]) for (const z of [-.39, .39]) { M.geo('zinc', new T.CylinderGeometry(.042, .05, .035, 28), [x, 2.012, z]); M.geo('goma', new T.BoxGeometry(.066, .004, .012), [x, 2.03, z]); }
  for (const z of [-.2, .2]) {
    const P = p => p.map(([x, r]) => [-.61 - x, r]), o = [1.655, z];
    M.torn('goma', P([[0, 0], [0, .15], [.02, .155], [.075, .155], [.09, .145], [.09, 0]]), { seg: 6, facetes: true, o });
    M.torn('goma', P([[.09, 0], [.09, .118], [.13, .12], [.19, .108], [.215, .08], [.215, .055], [.17, .05], [.17, 0]]), { seg: 40, o });
  }
  M.geo('placa', new T.PlaneGeometry(.7, .32), [.04, 1.665, .4635]); for (const x of [-.29, .37]) for (const y of [1.525, 1.805]) M.geo('zinc', new T.SphereGeometry(.011, 10, 8), [x, y, .463]);

  return M.grups(materials());
}

/* ---------- Estudi: reflexos de caixes de llum ---------- */
export function estudi(renderer) {
  const s = new T.Scene(), caixaLlum = (w, h, p, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: 2 })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new T.Mesh(new T.BoxGeometry(24, 16, 24), new T.MeshBasicMaterial({ color: 0x747d83, side: T.BackSide })));
  caixaLlum(12, 6, [0, 7.5, 2], 5); caixaLlum(3, 9, [-10, 2, 5], 5); caixaLlum(5, 5, [9, 3, 7], 2.6); caixaLlum(16, 5, [0, 1, 11], 1.7); caixaLlum(12, 3, [0, 4, -11], 2.5);
  const g = new T.PMREMGenerator(renderer), t = g.fromScene(s, .025).texture; g.dispose(); return t;
}
