import { C, f, rang, tria, lectures, missatge, dues, controls, s, svg, txt, linia, set, cx, fletxa } from './lib.js';
/** Càrregues resistives fase-neutre donades per la potència a 230 V. */
export function calc(P, neutre) {
  const E = [0, -120, -240].map(a => cx.pol(230, a)), G = P.map(p => p / 230 ** 2), S = G[0] + G[1] + G[2];
  const N = neutre || !S ? [0, 0] : cx.div(cx.add(...E.map((e, k) => [e[0] * G[k], e[1] * G[k]])), [S, 0]);
  const V = E.map(e => cx.sub(e, N)), I = V.map((v, k) => [v[0] * G[k], v[1] * G[k]]); return { E, N, V: V.map(cx.abs), I: I.map(cx.abs), IN: neutre ? cx.abs(cx.add(...I)) : 0 };
}
export default function (root) {
  const v = svg(640, 400, 'Diagrama de les tensions i tensió que rep cada càrrega'), K = [C.l1, C.l2, C.l3], x0 = 190, y0 = 215, k = .72, pos = z => [x0 + z[1] * k * -1, y0 - z[0] * k];
  const tri = s('path', { fill: 'none', stroke: C.linia, 'stroke-width': 2 }), fl = K.map(c => fletxa(c)), cn = s('circle', { r: 6, fill: C.n }), cp = s('circle', { r: 7, fill: '#fff', stroke: C.i, 'stroke-width': 4 }), tn = txt(0, 0, 'N', { 'font-weight': 700 }), tp = txt(0, 0, 'N′', { 'font-weight': 700, style: `fill:${C.i}` });
  v.append(tri, ...fl.map(x => x.node), cn, cp, tn, tp, txt(x0, 18, 'Punt comú de les càrregues', { 'text-anchor': 'middle', 'font-weight': 600 }), txt(515, 18, 'Tensió a cada càrrega', { 'text-anchor': 'middle', 'font-weight': 600 }));
  const by = u => 350 - u * .72, bars = K.map((c, i) => { const r = s('rect', { x: 415 + i * 75, width: 48, fill: c }), t = txt(439 + i * 75, 0, '', { 'text-anchor': 'middle', 'font-weight': 700 }); v.append(r, t, txt(439 + i * 75, 372, 'L' + (i + 1), { 'text-anchor': 'middle', 'font-weight': 650 })); return [r, t]; });
  v.append(linia(400, 350, 632, 350), linia(400, by(230), 632, by(230), { stroke: C.pe, 'stroke-dasharray': '7 5' }), txt(632, by(230) - 6, '230 V', { 'text-anchor': 'end', 'font-size': 13, style: `fill:${C.pe}` }));
  const ps = [2, 1, 0].map((p, i) => rang(`Càrrega a L${i + 1}`, 0, 3000, 50, [1150, 575, 0][i], x => x ? f(x, 0) + ' W' : 'cap', p_)), n = tria('Neutre', [['1', 'Connectat'], ['0', 'Tallat']], '1', p_), L = lectures('I L1', 'I L2', 'I L3', 'Corrent pel neutre', 'Desplaçament de N′'), m = missatge();
  root.append(dues(v, controls(...ps, n)), L.node, m.node);
  function p_() {
    const P = ps.map(x => x.v), ok = n.v === '1', r = calc(P, ok), pe = r.E.map(pos), pn = pos(r.N); tri.setAttribute('d', `M${pe[0]}L${pe[1]}L${pe[2]}Z`);
    pe.forEach((e, i) => fl[i].set(...pn, ...e)); const pz = pos([0, 0]); set(cn, { cx: pz[0], cy: pz[1] }); set(cp, { cx: pn[0], cy: pn[1] }); cp.style.display = tp.style.display = ok ? 'none' : ''; set(tn, { x: pz[0] + 11, y: pz[1] + 20 }); set(tp, { x: pn[0] - 28, y: pn[1] - 8 });
    r.V.forEach((u, i) => { const u2 = P[i] ? u : 0; set(bars[i][0], { y: by(u2), height: 350 - by(u2) }); set(bars[i][1], { y: by(u2) - 9 }); bars[i][1].textContent = P[i] ? f(u, 0) + ' V' : 'sense'; });
    L.set(...r.I.map(x => f(x, 2) + ' A'), f(r.IN, 2) + ' A', f(cx.abs(r.N), 0) + ' V'); const act = r.V.filter((_, i) => P[i]), mx = Math.max(0, ...act), qui = r.V.map((u, i) => P[i] && u > 253 ? 'L' + (i + 1) : 0).filter(Boolean);
    if (act.length < 2 && !ok) m.set(act.length ? 'Amb una sola càrrega i el neutre tallat, el circuit queda obert: no hi circula corrent.' : 'No hi ha cap càrrega connectada.'); else if (ok) m.set(`Amb el neutre connectat, cada càrrega rep 230 V. El neutre porta ${f(r.IN, 2)} A.`, 'be'); else if (qui.length) m.set(`Neutre tallat: ${qui.join(' i ')} ${qui.length > 1 ? 'reben' : 'rep'} fins a ${f(mx, 0)} V. Els receptors de 230 V es poden espatllar.`, 'mal'); else m.set('Neutre tallat, però les càrregues són prou iguals: les tensions gairebé no canvien.', 'be');
  } p_();
}
