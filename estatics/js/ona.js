// Portada: tres tensions de fase amb un cursor que es pot arrossegar. La suma sempre és zero.
import { C, f, s, svg, txt, linia, el, set } from './sims/lib.js';
export default function (root) {
  const W = 860, H = 330, y0 = 165, A = 118, v = svg(W, H, 'Tres tensions sinusoidals desfasades 120 graus. Mou el cursor per llegir-ne el valor instantani.');
  const X = g => g / 540 * W, Y = (k, g) => y0 - A * Math.sin((g - 120 * k) * Math.PI / 180), cols = [C.l1, C.l2, C.l3];
  v.append(linia(0, y0, W, y0, { stroke: C.linia, 'stroke-width': 1.5 }));
  cols.forEach((c, k) => { let d = ''; for (let g = 0; g <= 540; g += 3) d += (g ? 'L' : 'M') + X(g).toFixed(1) + ' ' + Y(k, g).toFixed(1); v.append(s('path', { d, fill: 'none', stroke: c, 'stroke-width': 6 })); });
  const cur = linia(0, 26, 0, H - 26, { stroke: C.n, 'stroke-width': 2 }), ps = cols.map(c => s('circle', { r: 8, fill: '#fff', stroke: c, 'stroke-width': 4 })), t = txt(0, 16, '', { 'font-size': 19, 'font-weight': 600 }), b = txt(0, H - 6, '', { 'font-size': 17 });
  v.append(cur, ...ps, t, b); let g = 75;
  const pinta = () => { const x = X(g), u = [0, 1, 2].map(k => 325 * Math.sin((g - 120 * k) * Math.PI / 180)); set(cur, { x1: x, x2: x }); ps.forEach((p, k) => set(p, { cx: x, cy: Y(k, g) }));
    const dreta = x > W * .55, a = { x: dreta ? x + 6 : x - 6, 'text-anchor': dreta ? 'end' : 'start' }; set(t, a); set(b, a);
    t.textContent = `u1 ${f(u[0], 0)} V\u2003u2 ${f(u[1], 0)} V\u2003u3 ${f(u[2], 0)} V`; b.textContent = 'Arrossega el cursor: la suma és 0 V'; v.setAttribute('aria-valuenow', g); };
  const mou = e => { const r = v.getBoundingClientRect(); g = Math.max(4, Math.min(536, Math.round((e.clientX - r.left) / r.width * 540))); pinta(); };
  set(v, { tabindex: 0, role: 'slider', 'aria-valuemin': 0, 'aria-valuemax': 540, 'aria-label': 'Angle del cursor sobre les tres tensions, en graus' });
  v.addEventListener('pointerdown', e => { v.setPointerCapture(e.pointerId); mou(e); }); v.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'mouse') mou(e); });
  v.addEventListener('keydown', e => { const d = { ArrowRight: 5, ArrowLeft: -5 }[e.key]; if (d) { e.preventDefault(); g = Math.max(4, Math.min(536, g + d)); pinta(); } });
  root.append(v); pinta();
}
