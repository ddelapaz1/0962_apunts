import { C, f, rang, lectures, missatge, dues, controls, grafica, s, txt, linia, set, svg, fletxa, el } from './lib.js';
export const calc = (R, L, Cc, fr, V = 230) => { const w = 2 * Math.PI * fr, XL = w * L, XC = 1 / (w * Cc), Z = Math.hypot(R, XL - XC), I = V / Z; return { XL, XC, Z, I, phi: Math.atan2(XL - XC, R) * 180 / Math.PI, VL: I * XL, VC: I * XC, VR: I * R, f0: 1 / (2 * Math.PI * Math.sqrt(L * Cc)) }; };
export default function (root) {
  const g = grafica({ h: 330, x: [10, 150], y: [0, 24], xt: [25, 50, 75, 100, 125, 150], yt: [0, 6, 12, 18, 24], xl: 'f (Hz)', yl: 'I (A)', label: 'Corrent en funció de la freqüència' });
  const c = g.corba({ stroke: C.i }), l0 = linia(0, g.Y(0), 0, g.Y(24), { stroke: C.pe, 'stroke-dasharray': '6 5' }), t0 = txt(0, g.Y(24) + 12, '', { 'font-weight': 600 }), pt = s('circle', { r: 8, fill: '#fff', stroke: C.i, 'stroke-width': 4 }); g.sobre.append(l0, t0, pt);
  const R = rang('Resistència', 10, 60, 1, 10, x => f(x, 0) + ' Ω', p), L = rang('Inductància', 20, 300, 5, 100, x => f(x, 0) + ' mH', p), K = rang('Capacitat', 20, 300, 1, 101, x => f(x, 0) + ' µF', p), F = rang('Freqüència', 10, 150, 1, 30, x => f(x, 0) + ' Hz', p);
  const ph = svg(640, 300, 'Fasors de tensió a la resistència, la bobina i el condensador'), fs = [C.pe, '#7a3fa0', '#d07a00', C.u].map(x => fletxa(x)), ts = ['V_R', 'V_L', 'V_C', 'V'].map(t => txt(0, 0, t.replace('_', ' '), { 'font-weight': 650 })); ph.append(linia(40, 150, 620, 150, { stroke: C.linia }), ...fs.map(x => x.node), ...ts);
  const o = lectures('X L', 'X C', 'Impedància', 'Corrent', 'Desfasament φ', 'Tensió a L', 'Tensió a C'), m = missatge(), b = el('button', { type: 'button', class: 'boto' }, 'Ves a la ressonància'); b.addEventListener('click', () => { F.v = calc(R.v, L.v / 1e3, K.v / 1e6, 50).f0; p(); });
  root.append(dues(el('div', {}, g.v, ph), controls(R, L, K, F, b)), o.node, m.node);
  function p() {
    const q = x => calc(R.v, L.v / 1e3, K.v / 1e6, x), r = q(F.v); c.d(x => q(x).I);
    set(pt, { cx: g.X(F.v), cy: g.Y(r.I) }); const vis = r.f0 <= 150; l0.style.display = t0.style.display = vis ? '' : 'none'; set(l0, { x1: g.X(r.f0), x2: g.X(r.f0) }); set(t0, { x: g.X(r.f0) + (r.f0 > 110 ? -7 : 7), 'text-anchor': r.f0 > 110 ? 'end' : 'start' }); t0.textContent = 'f₀ = ' + f(r.f0) + ' Hz';
    const k = Math.min(138 / Math.max(r.VL, r.VC, 1), 480 / Math.max(r.VR, 230)), x0 = 60, y0 = 150, xr = x0 + r.VR * k, yl = y0 - r.VL * k, yt = y0 - (r.VL - r.VC) * k;
    fs[0].set(x0, y0, xr, y0); fs[1].set(xr + 26, y0, xr + 26, yl); fs[2].set(xr + 58, y0, xr + 58, y0 + r.VC * k); fs[3].set(x0, y0, xr, yt);
    set(ts[0], { x: (x0 + xr) / 2 - 10, y: y0 + (yt <= y0 ? 20 : -9) }); set(ts[1], { x: xr + 34, y: Math.max(16, yl + 10) }); set(ts[2], { x: xr + 66, y: Math.min(294, y0 + r.VC * k) }); set(ts[3], { x: (x0 + xr) / 2 - 10, y: (y0 + yt) / 2 + (yt <= y0 ? -10 : 22) });
    o.set(f(r.XL) + ' Ω', f(r.XC) + ' Ω', f(r.Z) + ' Ω', f(r.I) + ' A', f(r.phi) + '°', f(r.VL, 0) + ' V', f(r.VC, 0) + ' V');
    const prop = Math.abs(F.v - r.f0) <= .8, alt = Math.max(r.VL, r.VC); m.set(prop ? `Ressonància: Z ≈ R i el corrent és màxim. La font dona 230 V, però la bobina i el condensador suporten ${f(alt, 0)} V.` : r.phi < 0 ? 'X C és més gran que X L: el circuit és capacitiu i el corrent avança la tensió.' : 'X L és més gran que X C: el circuit és inductiu i el corrent endarrereix.', prop ? 'mal' : '');
  } p();
}
