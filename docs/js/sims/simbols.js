import { el, s } from './lib.js';
const NO = 'M40 0V25M40 55V80M40 55L27 26', NC = 'M40 0V25H54M40 55V80M40 55L53 21', T3 = d => [14, 40, 66].map(x => d(x)).join('');
// [nom, categoria, lletra, explicació, traç, textos [x,y,t]]
export const S = [
  ['Resistència', 'Passius', 'R', 'S’oposa al pas del corrent.', 'M40 0V18M40 62V80M29 18H51V62H29Z'],
  ['Inductància', 'Passius', 'L', 'Bobina o debanat.', 'M40 0V16a8 8 0 0 1 0 16a8 8 0 0 1 0 16a8 8 0 0 1 0 16V80'],
  ['Condensador', 'Passius', 'C', 'Emmagatzema energia en un camp elèctric.', 'M40 0V35M40 45V80M22 35H58M22 45H58'],
  ['Díode', 'Passius', 'R', 'Només deixa passar el corrent en un sentit.', 'M40 0V28M40 52V80M25 28H55L40 52ZM25 52H55'],
  ['Tiristor', 'Passius', 'Q', 'Díode que condueix quan rep un impuls a la porta.', 'M40 0V28M40 52V80M25 28H55L40 52ZM25 52H55M40 52L56 66H68'],
  ['Font de tensió alterna', 'Fonts i màquines', 'G', 'Generador de corrent altern.', 'M40 0V20M40 60V80M60 40a20 20 0 1 1-40 0a20 20 0 1 1 40 0M29 40q5.5-11 11 0t11 0'],
  ['Pila o bateria', 'Fonts i màquines', 'G', 'El traç llarg és el pol positiu.', 'M40 0V35M40 45V80M20 35H60M30 45H50'],
  ['Motor trifàsic', 'Fonts i màquines', 'M', 'Motor asíncron de gàbia alimentat amb tres fases.', T3(x => `M${x} 0V${x === 40 ? 18 : 8}`) + 'M14 8L26 25M66 8L54 25M66 44a26 26 0 1 1-52 0a26 26 0 1 1 52 0', [[40, 44, 'M'], [40, 60, '3~']]],
  ['Alternador trifàsic', 'Fonts i màquines', 'G', 'Transforma energia mecànica en elèctrica.', T3(x => `M${x} 0V${x === 40 ? 18 : 8}`) + 'M14 8L26 25M66 8L54 25M66 44a26 26 0 1 1-52 0a26 26 0 1 1 52 0', [[40, 44, 'G'], [40, 60, '3~']]],
  ['Transformador', 'Fonts i màquines', 'T', 'Dos debanats units pel flux magnètic.', 'M40 0V14M40 66V80M57 31a17 17 0 1 1-34 0a17 17 0 1 1 34 0M57 49a17 17 0 1 1-34 0a17 17 0 1 1 34 0'],
  ['Transformador d’intensitat', 'Fonts i màquines', 'T', 'Redueix el corrent per mesurar-lo.', 'M40 0V80M54 40a14 14 0 1 1-28 0a14 14 0 1 1 28 0M54 40H74M61 34L65 46M66 34L70 46'],
  ['Contacte normalment obert', 'Maniobra', 'K', 'Es tanca quan s’acciona. Borns 3-4.', NO],
  ['Contacte normalment tancat', 'Maniobra', 'K', 'S’obre quan s’acciona. Borns 1-2.', NC],
  ['Polsador de marxa', 'Maniobra', 'S', 'Contacte obert amb accionament per polsador.', NO + 'M34 41H12M12 33V49M12 33H18M12 49H18'],
  ['Polsador d’aturada', 'Maniobra', 'S', 'Contacte tancat amb accionament per polsador.', NC + 'M46 41H12M12 33V49M12 33H18M12 49H18'],
  ['Bobina de contactor', 'Maniobra', 'K', 'En rebre tensió, acciona els contactes. Borns A1-A2.', 'M40 0V26M40 54V80M16 26H64V54H16Z'],
  ['Contactes principals d’un contactor', 'Maniobra', 'K', 'Obren i tanquen el circuit de potència. Borns 1-2, 3-4 i 5-6.', T3(x => `M${x} 0V25M${x} 25a4.5 4.5 0 0 0 0-9M${x} 55V80M${x} 55L${x - 10} 28`) + 'M9 41H61'],
  ['Làmpada de senyalització', 'Maniobra', 'P', 'Indica un estat. El color va anotat al costat.', 'M40 0V22M40 58V80M58 40a18 18 0 1 1-36 0a18 18 0 1 1 36 0M27 27L53 53M53 27L27 53'],
  ['Fusible', 'Protecció', 'F', 'Es fon i obre el circuit amb una sobreintensitat.', 'M40 0V80M30 18H50V62H30Z'],
  ['Interruptor automàtic', 'Protecció', 'Q', 'La creu indica que pot tallar curtcircuits. Els requadres són el relé tèrmic i el magnètic.', 'M40 0V20M34 14L46 26M46 14L34 26M40 50V80M40 50L27 21M32 58H48V74H32ZM36 71V62H44V71'],
  ['Interruptor diferencial', 'Protecció', 'Q', 'Compara el corrent d’anada i el de tornada amb un toroide.', 'M28 0V16M52 0V16M28 42V80M52 42V80M28 42L18 18M52 42L42 18M62 62a22 7 0 1 1-44 0a22 7 0 1 1 44 0M62 62H72V30H23', [[70, 22, 'IΔ']]],
  ['Relé tèrmic', 'Protecció', 'F', 'Protegeix el motor de sobrecàrregues. Borns de contacte 95-96 i 97-98.', T3(x => `M${x} 0V24M${x} 56V80M${x} 24V34H${x + 7}V46H${x}V56`) + 'M4 24H76V56H4Z'],
  ['Seccionador', 'Protecció', 'Q', 'Aïlla el circuit de manera visible. No talla en càrrega.', NO + 'M31 25H49'],
  ['Terra', 'Connexions', '', 'Connexió a la presa de terra.', 'M40 0V40M18 40H62M25 50H55M33 60H47'],
  ['Conductor de protecció', 'Connexions', 'PE', 'Terra de protecció: uneix les masses a terra.', 'M40 0V34M24 34H56M29 43H51M35 52H45M66 42a26 26 0 1 1-52 0a26 26 0 1 1 52 0'],
  ['Massa', 'Connexions', '', 'Connexió al xassís o a l’estructura.', 'M40 0V44M18 44H62M22 44L14 58M36 44L28 58M50 44L42 58M62 44L54 58'],
  ['Voltímetre', 'Mesura', 'P', 'Es connecta en paral·lel.', 'M40 0V18M40 62V80M62 40a22 22 0 1 1-44 0a22 22 0 1 1 44 0', [[40, 47, 'V']]],
  ['Amperímetre', 'Mesura', 'P', 'Es connecta en sèrie.', 'M40 0V18M40 62V80M62 40a22 22 0 1 1-44 0a22 22 0 1 1 44 0', [[40, 47, 'A']]],
  ['Wattímetre', 'Mesura', 'P', 'Mesura la potència activa amb una entrada de tensió i una de corrent.', 'M40 0V18M40 62V80M0 40H18M62 40H80M62 40a22 22 0 1 1-44 0a22 22 0 1 1 44 0', [[40, 47, 'W']]],
];
const dib = x => { const v = s('svg', { viewBox: '-4 -2 88 84', role: 'img', 'aria-label': 'Símbol' }, s('path', { d: x[4], fill: 'none', stroke: '#22292d', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); for (const [a, b, t] of x[5] || []) v.append(s('text', { x: a, y: b, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 650 }, t)); return v; };
const barreja = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
export default function (root) {
  const cats = [...new Set(S.map(x => x[1]))], q = el('input', { class: 'camp', type: 'search', placeholder: 'Per exemple: contacte, relé, terra', 'aria-label': 'Cerca un símbol' }), c = el('select', { class: 'camp', 'aria-label': 'Grup' }, el('option', { value: '' }, 'Tots els grups'), ...cats.map(k => el('option', { value: k }, k))), b = el('button', { type: 'button', class: 'boto' }, 'Posa’t a prova'), ul = el('ul', { class: 'sim-simbols' }), joc = el('div', { class: 'test', hidden: '' });
  const net = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const pinta = () => { const r = S.filter(x => (!c.value || x[1] === c.value) && net(x.slice(0, 4).join(' ')).includes(net(q.value))); ul.replaceChildren(...r.map(x => el('li', {}, dib(x), el('b', {}, x[0]), el('small', {}, x[3] + (x[2] ? ` Lletra: ${x[2]}.` : ''))))); if (!r.length) ul.append(el('li', {}, 'Cap símbol amb aquest nom. Esborra la cerca per veure’ls tots.')); };
  let ok = 0, n = 0; const nova = () => { const x = S[Math.floor(Math.random() * S.length)], ops = barreja([x, ...barreja(S.filter(y => y !== x)).slice(0, 4)]), ret = el('p', { class: 'retorn', 'aria-live': 'polite' }), v = dib(x); v.style.cssText = 'height:9rem;width:9rem;margin-bottom:1rem'; const bs = ops.map(y => { const z = el('button', { type: 'button' }, y[0]); z.addEventListener('click', () => { n++; bs.forEach((w, i) => { w.disabled = true; if (ops[i] === x) w.classList.add('ok'); }); if (y === x) ok++; else z.classList.add('ko'); ret.textContent = `${y === x ? 'Correcte' : `Incorrecte, és: ${x[0].toLowerCase()}`}. ${x[3]} Portes ${ok} de ${n}.`; const m = el('button', { type: 'button', class: 'boto' }, 'Un altre símbol'); m.addEventListener('click', nova); seg.replaceChildren(m); m.focus(); }); return z; }), seg = el('p', { class: 'accions' }); joc.replaceChildren(v, el('fieldset', {}, el('legend', {}, 'Quin símbol és?'), ...bs, ret), seg); };
  b.addEventListener('click', () => { const j = joc.hidden; joc.hidden = !j; ul.hidden = f.hidden = j; b.textContent = j ? 'Torna a la biblioteca' : 'Posa’t a prova'; if (j) { ok = n = 0; nova(); } });
  const f = el('div', { class: 'controls fila' }, q, c); f.style.marginTop = 0; q.addEventListener('input', pinta); c.addEventListener('change', pinta); const p = el('p', {}, b); p.style.margin = '1rem 0 0'; root.append(f, p, joc, ul); pinta();
}
