// Motor asíncron trifàsic de gàbia. La secció passa per dos centres de ranura.
import * as T from './three.js';
import { TALL, fora, pol, Peces, arestes, arrodoneix, mirall, cercle, caixa, materials } from './eines.js';

const G = Math.PI / 180, { sin, cos, PI, max, min, hypot, abs, round, floor } = Math, RANURES = 36, BARRES = 28, PAS = 8;

export function creaAsincron() {
  const M = new Peces();
  const cargol = (...a) => M.cargol(...a);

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

  M.rodament(-1.78, -5.97); M.rodament(1.78, 4.8);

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

  return M.grups(materials(['MOTOR ASÍNCRON 3~', 'IP55', ['7,5 kW', '1450 min⁻¹', '50 Hz'], ['Δ 400 V', '14,7 A', 'cos φ 0,82'], ['Y 690 V', '8,5 A', 'η 90 %'], ['Servei S1', 'Cl. F', '4 pols']]));
}

