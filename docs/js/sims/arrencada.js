import { C, f, rang, tria, lectures, missatge, dues, controls, grafica, el, txt } from './lib.js';
import { motor } from './motor.js';
const M50 = motor(2, 50); // 7,5 kW, 4 pols
const Irot = s => 7 * Math.sqrt(1.061 / (1 + (.247 / Math.max(s, 1e-4)) ** 2)), Ilin = (s, u) => Math.hypot(Irot(s) * u, .3 * u);
/** Integra l’arrencada. Retorna mostres [t, I/In, n]. */
export function simula(met, { J = 1, pc = 40, tipus = 'q', tr = 4 }, tf = 12) {
  let n = 0, out = [], pic = 0, ta = null, Ta = 0; const dt = .002;
  for (let t = 0, k = 0; t <= tf; t += dt, k++) {
    let u = 1, T, I; const s = Math.max(0, (1500 - n) / 1500);
    if (met === 'yd') u = t < tr ? 1 / Math.sqrt(3) : 1; if (met === 'suau') u = Math.min(1, .45 + .55 * t / tr);
    if (met === 'var') { const fr = Math.max(2, Math.min(50, 50 * t / tr)); T = Math.min(1.5 * M50.Tn, motor(2, fr).T(n)); I = Math.hypot(T / M50.Tn, .35) / 1.06; }
    else { T = u * u * M50.T(n); I = met === 'yd' && t < tr ? Ilin(s, 1) / 3 : Ilin(s, u); }
    const TL = pc / 100 * M50.Tn * (tipus === 'q' ? .08 + .92 * (n / M50.nn) ** 2 : 1); if (!k) Ta = T; n = Math.max(0, n + (T - TL) / J * dt * 30 / Math.PI); if (T <= TL && n === 0) n = 0; pic = Math.max(pic, I); if (ta === null && n > 1400) ta = t; if (k % 20 === 0) out.push([t, I, n]);
  } return { out, pic, ta, Ta: Ta / M50.Tn, nf: n };
}
export default function (root) {
  const a = grafica({ h: 260, x: [0, 12], y: [0, 8], xt: [0, 2, 4, 6, 8, 10, 12], yt: [0, 2, 4, 6, 8], xl: 't (s)', yl: 'I / In', label: 'Corrent de línia durant l’arrencada' }), b = grafica({ h: 230, x: [0, 12], y: [0, 1600], xt: [0, 2, 4, 6, 8, 10, 12], yt: [0, 500, 1000, 1500], fy: v => f(v, 0), xl: 't (s)', yl: 'n (rpm)', label: 'Velocitat durant l’arrencada' });
  const ra = a.corba({ stroke: C.l3, 'stroke-dasharray': '6 5' }), rb = b.corba({ stroke: C.l3, 'stroke-dasharray': '6 5' }), ca = a.corba({ stroke: C.i, 'stroke-width': 4 }), cb = b.corba({ stroke: C.n, 'stroke-width': 4 }); a.sobre.append(txt(a.X(12), 34, 'traç discontinu: arrencada directa', { 'text-anchor': 'end', 'font-size': 14, style: `fill:${C.suau}` }));
  const m = tria('Sistema', [['dir', 'Directa'], ['yd', 'Estrella-triangle'], ['suau', 'Arrencador suau'], ['var', 'Variador']], 'yd', p), T = tria('Tipus de càrrega', [['q', 'Ventilador'], ['c', 'Parell constant']], 'q', p), K = rang('Parell de càrrega', 0, 120, 5, 40, x => f(x, 0) + ' % de Tn', p), J = rang('Inèrcia total', .2, 3, .1, .5, x => f(x) + ' kg·m²', p), R = rang('Temps de rampa o de pas a triangle', 1, 10, .5, 4, x => f(x) + ' s', p), L = lectures('Punta de corrent', 'Parell inicial', 'Temps d’arrencada'), q = missatge();
  root.append(dues(el('div', {}, a.v, b.v), controls(m, T, K, J, R)), L.node, q.node, el('p', { class: 'retorn' }, 'Model simplificat d’un motor de 7,5 kW i 4 pols amb un corrent d’arrencada de 7 · In. Serveix per comparar, no per ajustar proteccions.'));
  function p() {
    const o = { J: J.v, pc: K.v, tipus: T.v, tr: R.v }, d = simula('dir', o), r = simula(m.v, o); [[ra, d, 1], [rb, d, 2], [ca, r, 1], [cb, r, 2]].forEach(([c, z, i]) => c.punts(z.out.map(x => [x[0], x[i]]))); L.set(f(r.pic) + ' · In', f(r.Ta * 100, 0) + ' % de Tn', r.ta === null ? 'no arriba' : f(r.ta) + ' s');
    if (r.ta === null) q.set(r.nf < 50 ? 'El parell inicial no supera el de la càrrega: el motor no arrenca.' : 'En 12 s el motor no arriba a la velocitat nominal: la protecció tèrmica dispararia.', 'mal'); else if (m.v === 'yd' && r.pic > 4) q.set('El pas a triangle arriba massa aviat, amb el motor encara lent, i la punta de corrent s’acosta a la d’una arrencada directa. Allarga el temps o redueix la càrrega.', 'mal'); else q.set({ dir: 'Arrencada ràpida, però amb la punta de corrent i l’esforç mecànic més grans.', yd: 'En estrella, el corrent de línia i el parell són un terç dels de triangle.', suau: 'El corrent baixa amb la tensió, però el parell baixa amb el quadrat de la tensió.', var: 'La freqüència puja en rampa: el motor sempre treballa amb poc lliscament i el corrent és baix.' }[m.v], m.v === 'dir' ? '' : 'be');
  } p();
}
