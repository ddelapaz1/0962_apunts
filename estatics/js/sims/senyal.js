import { C, f, rang, tria, lectures, dues, controls, grafica, linia, txt, set } from './lib.js';
export const formes = {
  sin: { w: a => Math.sin(a), rms: 1 / Math.SQRT2, med: 2 / Math.PI },
  qua: { w: a => (a % (2 * Math.PI)) < Math.PI ? 1 : -1, rms: 1, med: 1 },
  tri: { w: a => 2 / Math.PI * Math.asin(Math.sin(a)), rms: 1 / Math.sqrt(3), med: .5 },
};
export default function (root) {
  const g = grafica({ x: [0, 40], y: [-420, 420], xt: [0, 10, 20, 30, 40], yt: [-400, -200, 0, 200, 400], xl: 't (ms)', yl: 'u (V)', label: 'Ona amb els valors màxim, eficaç i mitjà' });
  const ona = g.corba({ stroke: C.u }), ln = [['màxim', C.i], ['eficaç', C.pe], ['mitjà', C.suau]].map(([n, c]) => { const l = linia(g.X(0), 0, g.X(40), 0, { stroke: c, 'stroke-dasharray': '7 5' }), t = txt(g.X(40), 0, n, { 'text-anchor': 'end', 'font-weight': 600, style: `fill:${c}` }); g.sobre.append(l, t); return [l, t]; });
  const forma = tria('Forma d’ona', [['sin', 'Sinusoidal'], ['qua', 'Quadrada'], ['tri', 'Triangular']], 'sin', p), A = rang('Valor màxim', 50, 400, 5, 325, x => f(x, 0) + ' V', p), F = rang('Freqüència', 25, 100, 1, 50, x => f(x, 0) + ' Hz', p), D = rang('Fase inicial', -180, 180, 5, 0, x => f(x, 0) + '°', p);
  const L = lectures('Valor eficaç', 'Valor mitjà (semicicle)', 'Pic a pic', 'Període', 'Pulsació', 'Factor de forma', 'Factor de cresta');
  root.append(dues(g.v, controls(forma, A, F, D)), L.node);
  function p() {
    const k = formes[forma.v], a = A.v, w = 2 * Math.PI * F.v, ph = D.v * Math.PI / 180, tau = 2 * Math.PI;
    ona.d(t => a * k.w((((w * t / 1000 + ph) % tau) + tau) % tau), 1200);
    [a, a * k.rms, a * k.med].forEach((y, i) => { set(ln[i][0], { y1: g.Y(y), y2: g.Y(y) }); set(ln[i][1], { y: g.Y(y) + (i < 2 ? -6 : 16), x: i === 1 ? g.X(27) : g.X(40) }); });
    L.set(f(a * k.rms, 0) + ' V', f(a * k.med, 0) + ' V', f(2 * a, 0) + ' V', f(1000 / F.v) + ' ms', f(w, 0) + ' rad/s', f(k.rms / k.med, 2), f(1 / k.rms, 2));
  } p();
}
