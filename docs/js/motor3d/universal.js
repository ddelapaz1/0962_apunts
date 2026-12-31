// Motor universal: inductor bobinat en sèrie amb l’induït i nucli de xapes també a l’estator.
import { Peces, TALL, fora, pol, arrodoneix, materials } from './eines.js';
import { induit, escombretes, escut } from './induit.js';

const G = Math.PI / 180, { sin, cos, PI, max, min, abs, sign, hypot } = Math;

export function creaUniversal() {
  const M = new Peces(), x0 = -.85, x1 = .75, xm = (x0 + x1) / 2;
  induit(M, { dx: -2.9, x0, x1, xc0: 1.1, xc1: 1.48 });
  M.rodament(-1.78, -6.3); M.rodament(1.78, 6.1);

  // Estator: jou quadrat i dos pols sortints, a dalt i a baix
  M.a('stator', 1);
  const fora1 = g => min(1.36 / max(abs(sin(g * G)), abs(cos(g * G))), 1.5), k = { cut: true, tapa: 'xapa', cara: 'cara' };
  M.banda('xapa', x0, x1, 1.16, fora1, 70, 430, { ...k, n: 0 });
  for (const c of [90, 270]) { M.banda('xapa', x0, x1, .9, 1.165, c - 30, c + 30, k); M.banda('xapa', x0, x1, .865, .925, c - 66, c + 66, k); }

  // Bobines inductores al voltant de cada pol. El camí és un rectangle arrodonit al pla (x, angle)
  M.a('field', 3.8);
  const R = 1.045, OB = 50, sx = (x1 - x0) / 2 + .15, sa = OB * G * R, ro = .22, w = .135, h = .1, lx = sx - ro, la = sa - ro, L = 4 * (lx + la) + 2 * PI * ro;
  const punt = t => { // punt i normal del camí a la distància t, començant al mig d’un costat recte
    let d = (t % 1) * L; const trams = [[lx, 0], [ro, 1], [2 * la, 0], [ro, 1], [2 * lx, 0], [ro, 1], [2 * la, 0], [ro, 1], [lx, 0]]; let p = [0, sa], q = 0;
    for (const [m, corba] of trams) {
      const l = corba ? m * PI / 2 : m, e = min(d, l), dir = [cos(q), -sin(q)], n = [sin(q), cos(q)];
      if (corba) { const f = e / ro, c = [p[0] - n[0] * ro, p[1] - n[1] * ro], q2 = q + f, n2 = [sin(q2), cos(q2)]; p = [c[0] + n2[0] * ro, c[1] + n2[1] * ro]; q = q2; } else p = [p[0] + dir[0] * e, p[1] + dir[1] * e];
      d -= e; if (d <= 1e-9) return [p, [sin(q), cos(q)]];
    } return [p, [sin(q), cos(q)]];
  };
  const se = (c, e) => sign(c) * abs(c) ** e;
  for (const c of [90, 270]) {
    const lim = c === 90 ? TALL[1] : TALL[0] + 360, dins = c === 90 ? g => g >= lim : g => g <= lim;
    const P = (t, v) => { const [p, n] = punt((t + 1) % 1), f = 2 * PI * v, a = w * se(cos(f), .45); return [xm + p[0] + n[0] * a, R + h * se(sin(f), .45), c + (p[1] + n[1] * a) / R / G]; };
    const NU = 160, NV = 24;
    for (const tret of [false, true]) {
      const b = M.buf('coure', tret), o = b.p.length / 3, brut = [], ret = g => tret !== dins(g) ? g : lim;
      for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
        const u = i / NU, v = j / NV, q = P(u, v), e = 2e-3, A = pol(...ang(P(u + e, v))), B = pol(...ang(P(u - e, v))), C = pol(...ang(P(u, v + e))), D = pol(...ang(P(u, v - e))), s = A.map((z, m) => z - B[m]), t = C.map((z, m) => z - D[m]);
        const [pc] = punt(u % 1), ce = pol(xm + pc[0], R, (c + pc[1] / R / G) * G), p0 = pol(...ang(q)); let n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]]; const l = hypot(...n) * (n.reduce((z, y, m) => z + y * (p0[m] - ce[m]), 0) < 0 ? -1 : 1) || 1;
        brut.push(tret !== dins(q[2])); b.p.push(...pol(q[0], q[1], ret(q[2]) * G)); b.n.push(...n.map(z => z / l)); b.u.push(u * L, v * .9); b.c.push(1, 1, 1);
      }
      for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, d = a + NV + 1; for (const t of [[a, d, a + 1], [a + 1, d, d + 1]]) if (t.some(z => brut[z])) M.tri(b, ...t.map(z => o + z)); }
    }
    // Cares del tall: seccions de coure
    const sn = c === 90 ? -1 : 1, nor = [0, sn * cos(lim * G), -sn * sin(lim * G)];
    if (c === 90) for (const s of [-1, 1]) M.pla('coureTall', Array.from({ length: 28 }, (_, i) => { const f = i / 28 * 2 * PI; return [xm + s * sx + w * se(cos(f), .45), R + h * se(sin(f), .45)]; }), q => pol(q[0], q[1], lim * G), nor);
    else { const e = lx + .24; M.malla('coure', 1, 1, (u, v) => ({ p: pol(xm + (2 * u - 1) * e, R + (2 * v - 1) * h, lim * G), n: nor, uv: [2 * e * u, 2 * h * v] })); }
  }

  // Ventilador al costat de l’acoblament
  M.a('fan', -5.2, { spin: 1 });
  M.torn('plastic', arrodoneix([[-1.26, .255, .005], [-1.26, 1.06, .008], [-1.285, 1.06, .008], [-1.31, .4, .04], [-1.56, .35, .02], [-1.56, .255, .005]]), { seg: 96 });
  for (let i = 0; i < 13; i++) M.prisma('plastic', arrodoneix([[-.017, .33], [.017, .33], [.012, 1.05], [-.012, 1.05]], .008, 2), r => -1.56 + .1 * max(0, (r - .5) / .55), () => -1.27, i * 360 / 13 + 5);

  // Ponts d’alumini units per quatre cargols passants
  for (const [s, dx] of [[-1, -7.4], [1, 7.2]]) {
    escut(M, s, dx, 1.35, true); const nucli = s < 0 ? x0 : x1, X = s < 0 ? [-1.72, nucli] : [nucli, 1.72];
    for (let q = 0; q < 4; q++) { const g = 45 + 90 * q; M.banda('alumini', ...X, 1.21, 1.345, g - 8, g + 8, { cut: true, n: 6 }); M.cargol(s * 1.82, 1.275, g, s, .055); }
  }
  escombretes(M, { dx: 5.3, x: 1.31, xa: 1.55 });
  return M.grups(materials());
}
const ang = ([x, r, g]) => [x, r, g * G];
