import { C, f, rang, tria, lectures, missatge, dues, controls, grafica, linia, txt, s, set } from './lib.js';
// Motor de 7,5 kW: fórmula de Kloss (Tmàx = 2,8·Tn) i un terme que representa l’efecte pel·licular a l’arrencada.
export function motor(p, fr) {
  const ns50 = 3000 / p, nn = ns50 * (1 - 1 / 30), Tn = 9550 * 7.5 / nn, ns = 60 * fr / p, dk = .1805 * ns50, a = fr > 50 ? (50 / fr) ** 2 : 1;
  return { ns50, nn, Tn, ns, T: n => { const d = ns - n; if (d <= 0) return 0; return a * Tn * (5.6 / (d / dk + dk / d) + 1.1 * (d / ns50) ** 2); } };
}
export const carrega = (M, tipus, pc) => n => pc / 100 * M.Tn * (tipus === 'q' ? .08 + .92 * (n / M.nn) ** 2 : 1);
export function punt(M, TL) { if (M.T(0) <= TL(0)) return 0; for (let n = 0; n < M.ns; n += .5) if (M.T(n) <= TL(n)) return n; return M.ns; }
export default function (root) {
  const cos = document.createElement('div'); let g, cm, cb, cl, pt; const nota = missatge();
  const F = rang('Freqüència del variador', 5, 70, 1, 50, x => f(x, 0) + ' Hz', p), P = tria('Pols', [['1', '2'], ['2', '4'], ['3', '6'], ['4', '8']], '2', () => { munta(); p(); }), T = tria('Tipus de càrrega', [['c', 'Parell constant (cinta)'], ['q', 'Quadràtica (ventilador)']], 'c', p), K = rang('Parell de càrrega', 0, 250, 5, 100, x => f(x, 0) + ' % de Tn', p), L = lectures('Sincronisme', 'Velocitat', 'Lliscament', 'Parell', 'Potència útil', 'Tensió del variador');
  root.append(dues(cos, controls(F, P, T, K)), L.node, nota.node);
  function munta() {
    const p = +P.v, mx = 4200 / p, M = motor(p, 50), pas = mx / 6, my = Math.ceil(M.Tn * 3.2 / 20) * 20;
    g = grafica({ h: 390, x: [0, mx], y: [0, my], xt: [0, 1, 2, 3, 4, 5, 6].map(i => i * pas), yt: [0, 1, 2, 3, 4].map(i => i * my / 4), fx: v => f(v, 0), fy: v => f(v, 0), xl: 'n (rpm)', yl: 'T (N·m)', label: 'Corba parell-velocitat del motor i de la càrrega' });
    cb = g.corba({ stroke: C.linia, 'stroke-dasharray': '6 5' }); cb.d(M.T, 400, 0, M.ns); cm = g.corba({ stroke: C.n, 'stroke-width': 4 }); cl = g.corba({ stroke: C.i }); pt = s('circle', { r: 9, fill: '#fff', stroke: C.tinta, 'stroke-width': 4 }); g.sobre.append(pt, txt(g.X(0) + 12, g.Y(my) + 16, 'motor', { 'font-weight': 700, style: `fill:${C.n}` }), txt(g.X(0) + 72, g.Y(my) + 16, 'càrrega', { 'font-weight': 700, style: `fill:${C.i}` }), txt(g.X(0) + 144, g.Y(my) + 16, 'motor a 50 Hz', { style: `fill:${C.suau}` })); cos.replaceChildren(g.v);
  }
  function p() {
    const M = motor(+P.v, F.v), TL = carrega(M, T.v, K.v), n = punt(M, TL), t = n ? M.T(n) : M.T(0), Pu = t * n * 2 * Math.PI / 60; cm.d(M.T, 400, 0, M.ns); cl.d(TL, 200); set(pt, { cx: g.X(n), cy: g.Y(n ? t : TL(0)) });
    L.set(f(M.ns, 0) + ' rpm', f(n, 0) + ' rpm', f((M.ns - n) / M.ns * 100) + ' %', n ? f(TL(n)) + ' N·m' : '—', f(Pu / 1000, 2) + ' kW', f(Math.min(400, 8 * F.v), 0) + ' V');
    if (!n) nota.set('El parell d’arrencada és més petit que el de la càrrega: el motor no arrenca i queda bloquejat, amb un corrent molt alt.', 'mal'); else if (n < M.ns - .1805 * M.ns50) nota.set('El motor es queda en una velocitat baixa, abans del parell màxim. No pot acabar d’accelerar la càrrega i s’escalfaria.', 'mal'); else if (t > M.Tn * 1.03) nota.set('Funciona, però per sobre del parell nominal: en servei continu s’escalfaria massa.', 'mal'); else if (F.v > 50) nota.set('Per sobre de 50 Hz la tensió ja no puja: el flux i el parell màxim baixen (afebliment de camp).'); else nota.set(F.v < 50 ? 'Amb U/f constant la corba es desplaça i conserva el parell màxim. A molt baixa freqüència, un motor real en perd per la resistència de l’estator.' : 'El punt de treball és on el parell del motor iguala el de la càrrega.', 'be');
  } munta(); p();
}
