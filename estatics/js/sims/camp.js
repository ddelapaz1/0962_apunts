import { C, f, rang, tria, lectures, missatge, dues, controls, s, svg, txt, linia, set, fletxa, anima } from './lib.js';
export default function (root) {
  const v = svg(640, 390, 'Estator amb tres fases i camp magnètic giratori'), K = [C.l1, C.l2, C.l3], cx = 185, cy = 200, est = s('g'), fl = s('g'), tot = [0, 1, 2, 3, 4, 5].map(i => fletxa(i % 2 ? C.n : C.i, { 'stroke-width': 9 })), comp = K.map(c => fletxa(c, { 'stroke-width': 4 }));
  v.append(est, fl); fl.append(...tot.map(x => x.node), ...comp.map(x => x.node)); const cor = K.map(c => { const p = s('path', { fill: 'none', stroke: c, 'stroke-width': 3 }); v.append(p); return p; }), cur = linia(0, 90, 0, 290, { stroke: C.i }), ps = K.map(c => s('circle', { r: 5, fill: c })); v.append(linia(400, 190, 630, 190, { stroke: C.linia }), cur, ...ps, txt(515, 70, 'Corrents de l’estator', { 'text-anchor': 'middle', 'font-weight': 600 }));
  const F = rang('Freqüència de la xarxa', 10, 60, 1, 50, x => f(x, 0) + ' Hz', p), P = tria('Pols de la màquina', [['1', '2 pols'], ['2', '4 pols'], ['3', '6 pols']], '1', p), S = tria('Seqüència de fases', [['1', 'L1 L2 L3'], ['-1', 'L1 L3 L2']], '1', p), L = lectures('Parells de pols', 'Velocitat del camp', 'Angle elèctric', 'Angle mecànic'), m = missatge(); let th = 40;
  const an = anima(root, dt => { th = (th + dt * F.v * 360 / 50 * .35) % 1080; pas(); }), A = rang('Angle elèctric', 0, 360, 5, 40, x => f(x, 0) + '°', () => { th = A.v; pas(); });
  root.append(dues(v, controls(F, P, S, A, an.boto)), L.node, m.node);
  const i = k => Math.cos((th - 120 * k * +S.v) * Math.PI / 180);
  function pas() {
    const p = +P.v, sg = +S.v, r = 86, pt = (a, R) => [cx + R * Math.cos(a), cy - R * Math.sin(a)];
    comp.forEach((c, k) => { c.node.style.opacity = p === 1 ? 1 : 0; const a = k * 2 * Math.PI / 3, z = i(k) * 62; c.set(cx, cy, cx + z * Math.cos(a), cy - z * Math.sin(a)); });
    const m0 = sg * th * Math.PI / 180 / p; tot.forEach((t, j) => { if (j >= 2 * p) { t.node.style.display = 'none'; return; } const a = m0 + j * Math.PI / p, [x, y] = pt(a, r); if (j % 2) t.set(x, y, ...pt(a, 8)); else t.set(...pt(a, 8), x, y); });
    set(cur, { x1: 400 + (th % 360) / 360 * 230, x2: 400 + (th % 360) / 360 * 230 }); ps.forEach((c, k) => set(c, { cx: 400 + (th % 360) / 360 * 230, cy: 190 - i(k) * 80 })); L.set(p, f(60 * F.v / p, 0) + ' rpm', f(th % 360, 0) + '°', f((th / p) % 360, 0) + '°'); if (an.on) A.v = th % 360;
  }
  function p() {
    const pp = +P.v; est.replaceChildren(s('circle', { cx, cy, r: 158, fill: '#dbe0df', stroke: '#97a1a0', 'stroke-width': 2 }), s('circle', { cx, cy, r: 108, fill: '#fff', stroke: '#97a1a0', 'stroke-width': 2 }));
    for (let k = 0; k < 6 * pp; k++) { const a = (k * 60 / pp + 90 / pp) * Math.PI / 180, ph = [0, 2, 1][k % 3], x = cx + 128 * Math.cos(a), y = cy - 128 * Math.sin(a); est.append(s('circle', { cx: x, cy: y, r: pp > 2 ? 12 : 15, fill: K[ph], stroke: '#fff', 'stroke-width': 2 }), k % 2 ? s('path', { d: `M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10`, stroke: '#fff', 'stroke-width': 2.5 }) : s('circle', { cx: x, cy: y, r: 4, fill: '#fff' })); }
    cor.forEach((c, k) => { let d = ''; for (let a = 0; a <= 360; a += 6) d += (a ? 'L' : 'M') + (400 + a / 360 * 230).toFixed(1) + ' ' + (190 - 80 * Math.cos((a - 120 * k * +S.v) * Math.PI / 180)).toFixed(1); c.setAttribute('d', d); }); pas();
    m.set(`${+S.v > 0 ? 'El camp gira en sentit antihorari.' : 'Amb dues fases intercanviades, el camp gira al revés: així s’inverteix el gir d’un motor.'} Cada cicle elèctric el fa avançar ${f(360 / pp, 0)}° mecànics. L’animació va alentida.`);
  } p();
}
