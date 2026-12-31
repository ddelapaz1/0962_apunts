// Eines comunes dels motors 3D: textures, materials i constructor de malles. Tot es genera per codi.
// Eix de gir = X, Y amunt. Els angles es mesuren des de +Z (cap a l’observador) cap a +Y (amunt).
// La vista en secció treu el sector entre TALL[0] i TALL[1].
import * as T from './three.js';

const G = Math.PI / 180, { sin, cos, PI, max, min, hypot, abs, round, floor } = Math;
export const TALL = [-40, 70];
export const fora = g => { const a = ((g + 180) % 360 + 360) % 360 - 180; return a > TALL[0] && a < TALL[1]; };
export const pol = (x, r, a) => [x, r * sin(a), r * cos(a)];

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
/** Placa de característiques: títol, grau IP i files de tres textos. */
function placa([titol, ip, ...files]) {
  return textura(llenç(1024, 512, (g, w, h) => {
    g.fillStyle = '#d5d9da'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#1d2529'; g.lineWidth = 5; g.strokeRect(20, 20, w - 40, h - 40);
    const t = (s, x, y, f = '600 46px Arial', al = 'left') => { g.font = f; g.textAlign = al; g.fillText(s, x, y); };
    t(titol, 62, 98, '700 58px Arial'); t(ip, 962, 98, '700 50px Arial', 'right');
    g.lineWidth = 3; for (const y of [130, 222, 314, 406]) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20, y); g.stroke(); }
    files.forEach((f, j) => f.forEach((s, i) => t(s, [62, 390, 690][i], 194 + 92 * j)));
  }), null, true);
}

/* ---------- Materials ---------- */
export function materials(dades) {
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
    gris: M(0x47525a, 0, .5, { normalMap: gra, ns: .2, clearcoat: .2, clearcoatRoughness: .4 }),
    colector: M(0xe08a50, 1, .24, { normalMap: torn, ns: .12 }),
    mica: M(0x3a2a1c, 0, .8),
    carbo: M(0x26282a, .25, .55, { normalMap: gra, ns: .15 }),
    baquelita: M(0x5b2d1a, 0, .42),
    imanN: M(0x8e2f27, .1, .6, { normalMap: gra, ns: .15 }),
    imanS: M(0x1f4f86, .1, .6, { normalMap: gra, ns: .15 }),
    ...(dades && { placa: M(0xffffff, .35, .42, { map: placa(dades) }) }),
  };
}

/* ---------- Constructor de malles ---------- */
export class Peces {
  constructor() { this.g = new Map(); }
  /** Selecciona el grup de destinació. */
  a(part, dx, o = {}) { this.k = { part, dx, dy: 0, spin: 0, cut: false, ...o }; return this; }
  buf(mat, cut) {
    const k = { ...this.k, cut: !!cut || !!this.forçat }, id = JSON.stringify(k); if (!this.g.has(id)) this.g.set(id, { k, m: {} });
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
  /** Sector anular macís entre els angles g0 i g1, amb radis r0(g) i r1(g). Amb «cut» el parteix per la secció. */
  banda(mat, x0, x1, r0, r1, g0, g1, { cut = false, tapa = 'seccio', cara = mat, n = 0 } = {}) {
    const f0 = typeof r0 === 'function' ? r0 : () => r0, f1 = typeof r1 === 'function' ? r1 : () => r1;
    const talls = [g0, ...(cut ? [TALL[0], TALL[1], TALL[0] + 360, TALL[1] + 360].filter(g => g > g0 && g < g1) : []), g1];
    for (let i = 0; i < talls.length - 1; i++) {
      const a = talls[i], b = talls[i + 1], tret = cut && fora((a + b) / 2), N = n || max(1, round((b - a) / 3)), g = v => a + (b - a) * v;
      for (const [f, s] of [[f0, -1], [f1, 1]]) this.malla(mat, 1, N, (u, v) => { const q = g(v), h = .2, d = (f(q + h) - f(q - h)) / (2 * h * G), R = f(q), l = hypot(R, d), c = q * G; return { p: pol(x0 + (x1 - x0) * u, R, c), n: [0, s * (R * sin(c) - d * cos(c)) / l, s * (R * cos(c) + d * sin(c)) / l], uv: [x0 + (x1 - x0) * u, c * R] }; }, tret);
      for (const [x, s] of [[x0, -1], [x1, 1]]) this.malla(cara, 1, N, (u, v) => { const q = g(v), R = f0(q) + (f1(q) - f0(q)) * u, p = pol(x, R, q * G); return { p, n: [s, 0, 0], uv: [p[1], p[2]] }; }, tret);
      for (const [q, s, vora] of [[a, -1, i > 0], [b, 1, i < talls.length - 2]]) this.malla(vora ? tapa : mat, 1, 1, (u, v) => { const R = f0(q) + (f1(q) - f0(q)) * v; return { p: pol(x0 + (x1 - x0) * u, R, q * G), n: [0, s * cos(q * G), -s * sin(q * G)], uv: [x0 + (x1 - x0) * u, R] }; }, tret);
    }
  }
  /** Cargol hexagonal amb volandera, a la posició (x, r, g) i mirant cap a s. */
  cargol(x, r, g, s, q = .062, cut = fora(g)) {
    const o = [r * sin(g * G), r * cos(g * G)], k = { seg: 24, o }, P = f => f.map(([a, b]) => [x + s * a, b]), guarda = this.k; this.k = { ...guarda, cut }; this.forçat = cut;
    this.torn('zinc', P([[0, 0], [0, q * 1.35], [.014, q * 1.35], [.014, 0]]), k);
    this.torn('zinc', P([[.014, 0], [.014, q], [.014 + q * .8, q], [.014 + q * .95, q * .82], [.014 + q * .95, 0]]), { ...k, seg: 6, facetes: true });
    this.forçat = false; this.k = guarda;
  }
  /** Rodament de boles centrat a x. */
  rodament(x0, dx) {
    const P = p => p.map(([x, r]) => [x0 + x, r]), gorja = (r, q) => [-.06, -.045, -.022, 0, .022, .045, .06].map(x => [x, r + q * (Math.sqrt(.0062 - x * x) - .0512)]);
    this.a('bearing', dx, { spin: 1 }).torn('crom', P([[-.113, .222], [-.115, .285], ...gorja(.285, -1), [.115, .285], [.113, .222]]), { seg: 72 });
    this.a('bearing', dx).torn('crom', P([[.113, .478], [.115, .4], ...gorja(.4, 1).reverse(), [-.115, .4], [-.113, .478]]), { seg: 72, cut: true });
    this.a('bearing', dx, { spin: .38 });
    for (let k = 0; k < 9; k++) this.geo('crom', new T.SphereGeometry(.072, 24, 16), pol(x0, .3425, k * 40 * G));
    for (const z of [-1, 1]) this.torn('llauto', P([[z * .048, .322], [z * .048, .363], [z * .06, .363], [z * .06, .322]]), { seg: 60 });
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
export function arestes(p) {
  const n = p.length; let A = 0; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } const s = A > 0 ? 1 : -1;
  const E = p.map((a, i) => { const b = p[(i + 1) % n], l = hypot(b[0] - a[0], b[1] - a[1]) || 1e-9; return { a, b, l, n: [s * (b[1] - a[1]) / l, -s * (b[0] - a[0]) / l] }; });
  const mig = (e, f) => { if (e.n[0] * f.n[0] + e.n[1] * f.n[1] < .76) return null; const x = e.n[0] * e.l + f.n[0] * f.l, y = e.n[1] * e.l + f.n[1] * f.l, l = hypot(x, y); return [x / l, y / l]; };
  E.forEach((e, i) => { e.na = mig(e, E[(i + n - 1) % n]) || e.n; e.nb = mig(e, E[(i + 1) % n]) || e.n; }); return E;
}
/** Arrodoneix els vèrtexs d’un polígon; cada punt pot portar el seu radi [x, y, radi]. */
export function arrodoneix(p, R = .02, k = 4) {
  const n = p.length, out = [];
  p.forEach((v, i) => {
    const a = p[(i + n - 1) % n], b = p[(i + 1) % n], la = hypot(a[0] - v[0], a[1] - v[1]), lb = hypot(b[0] - v[0], b[1] - v[1]), r = min(v[2] ?? R, la * .48, lb * .48); if (r < 1e-4) return out.push([v[0], v[1]]);
    const P = [v[0] + (a[0] - v[0]) / la * r, v[1] + (a[1] - v[1]) / la * r], Q = [v[0] + (b[0] - v[0]) / lb * r, v[1] + (b[1] - v[1]) / lb * r];
    for (let j = 0; j <= k; j++) { const t = j / k, m = (1 - t) ** 2, q = 2 * t * (1 - t), w = t * t; out.push([m * P[0] + q * v[0] + w * Q[0], m * P[1] + q * v[1] + w * Q[1]]); }
  }); return out;
}
export const mirall = p => p.map(([x, ...r]) => [-x, ...r]).reverse();
export const cercle = (x, r, q, n = 8) => Array.from({ length: n }, (_, i) => [x + q * cos(i / n * 2 * PI), r + q * sin(i / n * 2 * PI)]);
/** Caixa de cantells arrodonits: contorn a×b al pla XZ i alçada h, amb la base a y = 0. */
export function caixa(a, b, h, r, bis = .02, forat) {
  const s = new T.Shape(), x = a / 2 - bis, y = b / 2 - bis; r = min(r, x, y);
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, PI / 2, PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, 1.5 * PI);
  if (forat) { const f = new T.Path(); f.absarc(...forat, 0, 2 * PI, true); s.holes.push(f); }
  const g = new T.ExtrudeGeometry(s, { depth: h - 2 * bis, bevelThickness: bis, bevelSize: bis, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, bis); g.rotateX(-PI / 2); return T.toCreasedNormals(g, .7);
}

