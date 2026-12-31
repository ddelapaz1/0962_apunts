// Eines compartides pels simuladors
export const C = { l1: '#8a4b22', l2: '#1c1c1c', l3: '#8c959b', n: '#1565b0', pe: '#2c8a3c', u: '#1565b0', i: '#c23a2b', suau: '#57636a', linia: '#ccd4d3', tinta: '#22292d' };
export const f = (x, d = 1) => Number(x).toLocaleString('ca-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: Math.abs(x) >= 10000 }).replace(/^-/, '−').replace(/^−(0(,0+)?)$/, '$1');
const NS = 'http://www.w3.org/2000/svg';
export function el(t, a = {}, ...k) { const e = document.createElement(t); for (const [n, v] of Object.entries(a)) n.startsWith('on') ? e.addEventListener(n.slice(2), v) : e.setAttribute(n, v); e.append(...k); return e; }
export function s(t, a = {}, ...k) { const e = document.createElementNS(NS, t); set(e, a); e.append(...k); return e; }
export const set = (e, a) => { for (const [n, v] of Object.entries(a)) v == null ? e.removeAttribute(n) : e.setAttribute(n, v); return e; };
export const svg = (w, h, label) => s('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': label });
export const txt = (x, y, t, a = {}) => s('text', { x, y, 'font-size': 15, ...a }, t);
export const linia = (x1, y1, x2, y2, a = {}) => s('line', { x1, y1, x2, y2, stroke: C.tinta, 'stroke-width': 2, ...a });
export function rang(label, min, max, step, value, fmt, fn) {
  const o = el('output', {}, fmt(value)), i = el('input', { type: 'range', min, max, step, value }), l = el('label', { class: 'ctl' }, el('span', { class: 'lin' }, el('span', {}, label), o), i);
  i.addEventListener('input', () => { o.textContent = fmt(+i.value); fn(); });
  return { node: l, get v() { return +i.value; }, set v(x) { i.value = x; o.textContent = fmt(+i.value); }, input: i };
}
let g = 0;
export function tria(label, ops, value, fn) {
  const n = 'g' + ++g, is = ops.map(([v, t]) => { const i = el('input', { type: 'radio', name: n, value: v }); i.checked = v === value; i.addEventListener('change', fn); return el('label', {}, i, el('span', {}, t)); });
  const node = el('fieldset', { class: 'tria' }, el('legend', {}, label), el('div', {}, ...is));
  return { node, get v() { return node.querySelector('input:checked').value; }, set v(x) { node.querySelector(`input[value="${x}"]`).checked = true; } };
}
export function lectures(...noms) { const d = noms.map(() => el('dd')), node = el('dl', { class: 'lectures' }, ...noms.map((n, i) => el('div', {}, el('dt', {}, n), d[i]))); return { node, set: (...v) => v.forEach((x, i) => { d[i].textContent = x; }) }; }
export function missatge() { const node = el('p', { class: 'diu', 'aria-live': 'polite' }); return { node, set(t, k = '') { if (node.textContent !== t) node.textContent = t; node.className = 'diu ' + k; } }; }
export const controls = (...c) => el('div', { class: 'controls' }, ...c.map(x => x.node || x));
export const fila = (...c) => el('div', { class: 'controls fila' }, ...c.map(x => x.node || x));
export const dues = (a, b) => el('div', { class: 'sim-dues' }, a, b);
/** Gràfica cartesiana. Retorna funcions d’escala i un mètode per dibuixar corbes. */
export function grafica({ w = 640, h = 360, x, y, xt = [], yt = [], xl = '', yl = '', label = '', fx = v => v, fy = v => v, m = [32, 18, 48, 58], base = y[0] <= 0 && y[1] >= 0 }) {
  const v = svg(w, h, label), X = a => m[3] + (a - x[0]) / (x[1] - x[0]) * (w - m[1] - m[3]), Y = b => h - m[2] - (b - y[0]) / (y[1] - y[0]) * (h - m[0] - m[2]);
  const gx = s('g'), id = 'c' + ++g; v.append(s('clipPath', { id }, s('rect', { x: m[3], y: m[0], width: w - m[1] - m[3], height: h - m[0] - m[2] })), gx);
  const eixos = () => { gx.replaceChildren(); for (const t of yt) gx.append(linia(m[3], Y(t), w - m[1], Y(t), { stroke: C.linia, 'stroke-width': 1 }), txt(m[3] - 8, Y(t) + 5, fy(t), { 'text-anchor': 'end', 'font-size': 14 }));
    for (const t of xt) gx.append(linia(X(t), h - m[2], X(t), h - m[2] + 6, { 'stroke-width': 1 }), txt(X(t), h - m[2] + 22, fx(t), { 'text-anchor': 'middle', 'font-size': 14 }));
    gx.append(linia(m[3], base ? Y(0) : h - m[2], w - m[1], base ? Y(0) : h - m[2], { 'stroke-width': 1.5 }), txt(w - m[1], h - 6, xl, { 'text-anchor': 'end', 'font-size': 14 }), txt(4, 13, yl, { 'font-size': 14 })); };
  eixos();
  const dades = s('g', { 'clip-path': `url(#${id})` }), sobre = s('g'); v.append(dades, sobre);
  const corba = (a = {}) => { const p = s('path', { fill: 'none', 'stroke-width': 3, 'stroke-linejoin': 'round', ...a }); dades.append(p); return { p, d(fn, n = 300, de = x[0], fins = x[1]) { let d = ''; for (let i = 0; i <= n; i++) { const xx = de + (fins - de) * i / n, yy = fn(xx); d += (d ? 'L' : 'M') + X(xx).toFixed(1) + ' ' + Y(yy).toFixed(1); } p.setAttribute('d', d); }, punts(ps) { p.setAttribute('d', ps.map((q, i) => (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1)).join('')); } }; };
  return { v, X, Y, corba, dades, sobre, eixos, x, y };
}
export function fletxa(color, a = {}) { const l = s('line', { stroke: color, 'stroke-width': 4, ...a }), p = s('path', { fill: color }), node = s('g', {}, l, p); return { node, set(x1, y1, x2, y2) { const L = Math.hypot(x2 - x1, y2 - y1); node.style.display = L < 3 ? 'none' : ''; if (L < 3) return; const ux = (x2 - x1) / L, uy = (y2 - y1) / L, k = Math.min(12, L * .6), bx = x2 - ux * k, by = y2 - uy * k; set(l, { x1, y1, x2: bx, y2: by }); p.setAttribute('d', `M${x2} ${y2}L${bx - uy * k * .5} ${by + ux * k * .5}L${bx + uy * k * .5} ${by - ux * k * .5}Z`); } }; }
/** Bucle d’animació que només corre quan el simulador és visible. */
export function anima(node, pas) {
  let vis = false, t0 = 0, id = 0, on = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tic = t => { id = 0; if (!vis || !on) return; pas(Math.min(.05, (t - (t0 || t)) / 1000)); t0 = t; id = requestAnimationFrame(tic); };
  const va = () => { t0 = 0; if (vis && on && !id) id = requestAnimationFrame(tic); };
  new IntersectionObserver(e => { vis = e.at(-1).isIntersecting; va(); }).observe(node);
  const b = el('button', { type: 'button', class: 'boto' }, on ? 'Atura' : 'Anima'); b.addEventListener('click', () => { on = !on; b.textContent = on ? 'Atura' : 'Anima'; va(); });
  return { boto: b, get on() { return on; } };
}
export const cx = { mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], add: (...z) => z.reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]), sub: (a, b) => [a[0] - b[0], a[1] - b[1]], div: (a, b) => { const m = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / m, (a[1] * b[0] - a[0] * b[1]) / m]; }, abs: a => Math.hypot(...a), pol: (r, g) => [r * Math.cos(g * Math.PI / 180), r * Math.sin(g * Math.PI / 180)] };
