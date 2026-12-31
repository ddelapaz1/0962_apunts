import { C, f, tria, lectures, missatge, dues, controls, s, svg, txt, linia } from './lib.js';
export const calc = (placa, xarxa, con) => { const Un = +placa, Ub = con === 'Y' ? xarxa / Math.sqrt(3) : xarxa; return { Ub, r: Ub / Un, yd: Math.abs(xarxa / Un - 1) < .05 }; };
export default function (root) {
  const v = svg(640, 370, 'Caixa de borns amb els ponts i esquema dels bobinatges'), g = s('g'); v.append(g);
  const pl = tria('Placa del motor (Δ/Y)', [['230', '230/400 V'], ['400', '400/690 V']], '230', p), x = tria('Tensió de la xarxa entre fases', [['230', '230 V'], ['400', '400 V'], ['690', '690 V']], '400', p), c = tria('Ponts', [['Y', 'Estrella'], ['D', 'Triangle']], 'Y', p), L = lectures('Tensió a cada bobinatge', 'Tensió nominal del bobinatge', 'Relació'), m = missatge();
  root.append(dues(v, controls(pl, x, c)), L.node, m.node);
  function p() {
    const r = calc(pl.v, +x.v, c.v), Y = c.v === 'Y', X = [80, 160, 240], K = [C.l1, C.l2, C.l3], pont = { stroke: '#c79a3b', 'stroke-width': 15, 'stroke-linecap': 'round' }; g.replaceChildren(s('rect', { x: 26, y: 70, width: 268, height: 230, rx: 8, fill: '#dbe0df', stroke: '#97a1a0', 'stroke-width': 2 }));
    X.forEach((a, i) => g.append(linia(a, 20, a, 130, { stroke: K[i], 'stroke-width': 6 }), txt(a, 14, 'L' + (i + 1), { 'text-anchor': 'middle', 'font-weight': 700 }))); if (Y) g.append(linia(80, 235, 240, 235, pont)); else X.forEach(a => g.append(linia(a, 130, a, 235, pont)));
    X.forEach((a, i) => { for (const [y, n] of [[130, ['U1', 'V1', 'W1'][i]], [235, ['W2', 'U2', 'V2'][i]]]) g.append(s('circle', { cx: a, cy: y, r: 15, fill: '#f7f2e2', stroke: C.tinta, 'stroke-width': 2 }), s('circle', { cx: a, cy: y, r: 5, fill: C.tinta }), txt(a + 20, y + (y === 130 ? -14 : 30), n, { 'font-weight': 650 })); });
    g.append(txt(160, 330, Y ? 'Pont horitzontal: W2, U2 i V2 units' : 'Ponts verticals: U1-W2, V1-U2, W1-V2', { 'text-anchor': 'middle' }));
    const P = [[480, 60], [590, 270], [370, 270]], bob = (a, b, col, t) => { const dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy), an = Math.atan2(dy, dx) * 180 / Math.PI, n = 4, w = 14, st = (q - n * w) / 2; let d = `M0 0H${st}`; for (let i = 0; i < n; i++) d += `a7 9 0 0 1 14 0`; d += `H${q}`; g.append(s('path', { d, fill: 'none', stroke: col, 'stroke-width': 4, transform: `translate(${a}) rotate(${an})` })); g.append(txt((a[0] + b[0]) / 2 + t[1], (a[1] + b[1]) / 2 + t[2], t[0], { 'text-anchor': 'middle', 'font-weight': 700 })); };
    if (Y) { const O = [480, 195]; bob(P[0], O, K[0], [f(r.Ub, 0) + ' V', 48, 0]); bob(P[1], O, K[1], [f(r.Ub, 0) + ' V', 26, -20]); bob(P[2], O, K[2], [f(r.Ub, 0) + ' V', -26, -20]); g.append(s('circle', { cx: 480, cy: 195, r: 6, fill: C.tinta })); }
    else { bob(P[0], P[1], K[0], [f(r.Ub, 0) + ' V', 42, -8]); bob(P[1], P[2], K[1], [f(r.Ub, 0) + ' V', 0, -20]); bob(P[2], P[0], K[2], [f(r.Ub, 0) + ' V', -42, -8]); }
    P.forEach((a, i) => g.append(s('circle', { cx: a[0], cy: a[1], r: 8, fill: '#fff', stroke: K[i], 'stroke-width': 4 }), txt(a[0], a[1] + (i ? 30 : -16), 'L' + (i + 1), { 'text-anchor': 'middle', 'font-weight': 700 })));
    L.set(f(r.Ub, 0) + ' V', pl.v + ' V', f(r.r * 100, 0) + ' %'); const yd = r.yd ? ' En aquesta xarxa el motor admet l’arrencada estrella-triangle, perquè pot acabar en triangle.' : '';
    if (r.r > 1.06) m.set(`Sobretensió: cada bobinatge rep ${f(r.Ub, 0)} V i està fet per a ${pl.v} V. El motor se saturaria i es cremaria.${Y ? ' Cap de les dues connexions és vàlida en aquesta xarxa.' : +x.v / Math.sqrt(3) / +pl.v < 1.06 ? ' Posa’l en estrella.' : ' Tampoc no és vàlid en estrella.'}`, 'mal');
    else if (r.r < .94) m.set(`Tensió baixa: el bobinatge rep el ${f(r.r * 100, 0)} % de la nominal i el parell baixa al ${f(r.r ** 2 * 100, 0)} %.${yd || ' Connecta’l en triangle.'}`, 'mal'); else m.set('Connexió correcta: cada bobinatge treballa a la seva tensió nominal.' + yd, 'be');
  } p();
}
