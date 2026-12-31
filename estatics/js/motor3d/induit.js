// Peces comunes dels motors amb col·lector: eix, induït bobinat, col·lector, escombretes i escuts.
import * as T from './three.js';
import { fora, pol, arrodoneix, mirall, caixa } from './eines.js';

const G = Math.PI / 180, { sin, cos, PI, max, min, hypot, abs, sign, sqrt, round } = Math, N = 12, PAS = 5, DELGUES = 24;
const suau = t => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); };
const yz = (g, t, r) => [r * sin(g * G) + t * cos(g * G), r * cos(g * G) - t * sin(g * G)];

/** Tub de radi q al llarg d’un camí C(u) → [x, y, z]. */
export function tub(M, mat, C, q, n = 24, cut) {
  M.lliure(mat, n, 8, (u, v) => {
    const h = 1e-3, a = C(max(0, u - h)), b = C(min(1, u + h)), d = b.map((k, i) => k - a[i]), l = hypot(...d), t = d.map(k => k / l), e = abs(t[0]) < .8 ? [1, 0, 0] : [0, 1, 0];
    let n1 = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]]; const m = hypot(...n1); n1 = n1.map(k => k / m);
    const n2 = [t[1] * n1[2] - t[2] * n1[1], t[2] * n1[0] - t[0] * n1[2], t[0] * n1[1] - t[1] * n1[0]], f = 2 * PI * v; return C(u).map((k, i) => k + q * (cos(f) * n1[i] + sin(f) * n2[i]));
  }, (u, v) => [u, v * .2], C, cut);
}

/** Eix, nucli ranurat, bobines i col·lector. x0 i x1 limiten el nucli; xc0 i xc1, les delgues. */
export function induit(M, { dx, x0, x1, xc0, xc1 }) {
  const gira = { spin: 1 };
  M.a('shaft', dx, gira);
  M.torn('acer', [[-2.9, 0], [-2.84, .04], [-2.9, .055], [-2.9, .185], [-2.875, .205], [-1.92, .205], [-1.915, .215], [-1.665, .215], [-1.66, .25], [1.66, .25], [1.665, .215], [1.915, .215], [1.935, .195], [1.935, 0]], { seg: 72 });
  M.geo('zinc', caixa(.72, .1, .09, .05, .008), [-2.42, .165, 0]);

  // Nucli: 12 sectors amb una dent cadascun
  M.a('rotor', dx, gira);
  const A0 = [[.1, .5], [.125, .74], [.05, .79], [.05, .84]], pas = 360 / N, X = u => x0 + (x1 - x0) * u;
  for (let k = 0; k < N; k++) {
    const g = k * pas, A = A0.map(([t, r]) => yz(g, t, r)), B = A0.map(([t, r]) => yz(g + pas, -t, r)).reverse(), e = Math.asin(.05 / .84) / G, arc = (r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => yz(a + (b - a) * i / n, 0, r));
    const I = yz(g, 0, .5), F = yz(g + pas, 0, .5), cap = [I, ...A.slice(0, 3), ...arc(.84, g + e, g + pas - e, 8), ...B.slice(1), F, ...arc(.24, g + pas, g, 6)];
    for (const s of [-1, 1]) M.pla('cara', cap, q => [s < 0 ? x0 : x1, q[0], q[1]], [s, 0, 0]);
    for (const [L, ref] of [[[I, ...A], yz(g, 0, .68)], [[...B, F], yz(g + pas, 0, .68)]]) for (let i = 0; i < L.length - 1; i++) {
      const [P, Q] = [L[i], L[i + 1]], n = [Q[1] - P[1], P[0] - Q[0]], l = hypot(...n) * (n[0] * (ref[0] - (P[0] + Q[0]) / 2) + n[1] * (ref[1] - (P[1] + Q[1]) / 2) < 0 ? -1 : 1);
      M.malla('xapa', 1, 1, (u, v) => ({ p: [X(u), ...(v ? Q : P)], n: [0, n[0] / l, n[1] / l], uv: [X(u), v * .2], c: .6 }));
    }
    M.malla('xapa', 1, 8, (u, v) => { const a = (g + e + (pas - 2 * e) * v) * G; return { p: pol(X(u), .84, a), n: [0, sin(a), cos(a)], uv: [X(u), v] }; });
  }
  M.banda('marca', x0 + .02, x1 - .02, .8, .8415, 11, 19); // referència per veure el gir

  // Bobinatge imbricat: pas de 5 ranures, dues capes
  M.a('coil', dx, gira);
  const rA = .665, rB = .545, ex = .062, er = .062, DX = .2;
  for (let k = 0; k < N; k++) { // conductors dins la ranura, visibles per l’obertura
    const g = k * pas; M.malla('coure', 1, 4, (u, v) => { const t = (v - .5) * .24; return { p: [X(u), ...yz(g, t, .755 - t * t)], n: [0, sin(g * G), cos(g * G)], uv: [X(u), v * .24] }; });
  }
  for (const s of [-1, 1]) {
    const cara = s < 0 ? x0 : x1, llit = arrodoneix([[.005, .44], [.005, .7], [.17, .7], [.17, .44]], .04).map(([a, r]) => [cara + s * a, r]); M.torn('coureFosc', s > 0 ? llit : llit.reverse(), { seg: 72 });
    for (let k = 0; k < N; k++) {
      const g0 = k * pas, g1 = g0 + PAS * pas, cami = u => { const d = abs(2 * u - 1), y = 1 - sqrt(d * d + .012) + .006; return [cara + s * (.075 + DX * y), rA + (rB - rA) * suau((u - .38) / .24), (g0 + (g1 - g0) * u) * G]; };
      M.lliure('coure', 36, 16, (u, v) => { const [x, r, a] = cami(u), f = 2 * PI * v, c = cos(f), z = sin(f); return pol(x + ex * sign(c) * abs(c) ** .8, r + er * sign(z) * abs(z) ** .8, a); }, (u, v) => [u * 1.6, v * .36], u => pol(...cami(u)));
      for (const r of [rA, rB]) { const c = yz(g0, 0, r); M.lliure('coure', 3, 14, (u, v) => { const f = 2 * PI * v; return [cara + s * (-.03 + .14 * u), ...yz(g0, .085 * cos(f), r + er * sin(f))]; }, (u, v) => [u * .14, v * .45], u => [cara + s * (-.03 + .14 * u), ...c]); }
    }
  }
  for (let k = 0; k < DELGUES; k++) { // sortides cap a les delgues
    const g = (k + .5) * 360 / DELGUES; tub(M, 'coure', u => pol(x1 + .16 + (xc0 + .025 - x1 - .16) * u, .6 - .115 * suau(u), (g - 7 * (1 - u)) * G), .021, 6);
  }

  // Col·lector: delgues de coure separades per mica
  M.a('comm', dx, gira);
  M.torn('mica', [[xc0 - .02, .24], [xc0 - .02, .4], [xc0 + .01, .413], [xc1 - .015, .413], [xc1 + .02, .385], [xc1 + .02, .24]], { seg: 96 });
  for (let k = 0; k < DELGUES; k++) { const g = k * 360 / DELGUES, a = g + .9, b = g + 360 / DELGUES - .9; M.banda('colector', xc0 + .045, xc1, .3, .425, a, b, { n: 4 }); M.banda('colector', xc0, xc0 + .05, .3, .5, a, b, { n: 4 }); }
  M.torn('zinc', [[xc1 + .02, .24], [xc1 + .02, .35], [xc1 + .045, .335], [xc1 + .045, .24]], { seg: 60 });
}

/** Dues escombretes diametrals (0° i 180°) amb portaescombretes, molla i trena, sobre un anell aïllant. */
export function escombretes(M, { dx, x, xa }) {
  M.a('brush', dx);
  M.torn('baquelita', arrodoneix([[xa, .66], [xa, 1.06], [xa + .06, 1.06], [xa + .06, .66]], .012), { seg: 96 });
  for (const s of [1, -1]) {
    const gir = [['X', s * PI / 2]], P = r => [x, 0, s * r];
    M.geo('carbo', caixa(.24, .15, .42, .012, .006), P(.415), gir);
    for (const y of [-.095, .095]) M.geo('llauto', caixa(.31, .035, .32, .01, .005), [x, y, s * .58], gir);
    for (const e of [-.14, .14]) M.geo('llauto', caixa(.035, .2, .32, .01, .005), [x + e, 0, s * .58], gir);
    M.geo('llauto', caixa(.31, .225, .03, .02, .006), P(1.0), gir);
    M.geo('baquelita', caixa(xa - x - .12, .2, .16, .02, .01), [(xa + x + .155) / 2, 0, s * .68], gir);
    tub(M, 'zinc', u => [x + .055 * cos(u * 12 * PI), .055 * sin(u * 12 * PI), s * (.835 + .165 * u)], .009, 120);
    tub(M, 'coureTall', u => [x + .1 + (xa - x - .1) * u, .06 + .22 * sin(u * PI * .8), s * (.56 + .28 * u)], .014, 20);
    M.cargol(xa, .86, s > 0 ? 17 : 163, -1, .04, false);
  }
}

/** Escut de fosa d’alumini per a s = ±1, amb el radi exterior R. */
export function escut(M, s, dx, R, obert = false) {
  M.a('cap', dx);
  const cub = [[1.62, .6], [1.62, .485, .008], [1.905, .485, .01], [1.905, .235, .006], [1.985, .235, .012], [1.985, .54, .04]], f = p => s > 0 ? p : mirall(p), k = { cut: true, seg: 144 };
  if (!obert) return M.torn('alumini', f(arrodoneix([[1.66, R, .01], [1.66, R - .125, .01], [1.72, R - .16], [1.72, .7, .04], ...cub, [1.83, .72, .08], [1.8, R - .14, .06], [1.79, R, .05]])), k);
  // Pont obert: cub, quatre braços i cèrcol, perquè hi passi l’aire
  M.torn('alumini', f(arrodoneix([...cub, [1.82, .66, .04], [1.72, .66, .03]])), k); M.torn('alumini', f(arrodoneix([[1.7, R - .15], [1.7, R], [1.82, R, .03], [1.82, R - .15, .03]])), k);
  for (let q = 0; q < 4; q++) { const g = 45 + 90 * q, a = s > 0 ? [1.71, 1.81] : [-1.81, -1.71]; M.banda('alumini', ...a, .62, R - .1, g - 11, g + 11, { cut: true, n: 6 }); }
}
