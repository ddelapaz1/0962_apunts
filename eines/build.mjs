// Genera docs/ a partir de contingut/, estatics/ i els simuladors. Ús: npm run build
import fs from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import katex from 'katex';
import { blocs, pendents, sims, externs } from '../contingut/temes.mjs';
import { tests } from '../contingut/tests.mjs';

const R = path.resolve(import.meta.dirname, '..'), D = path.join(R, 'docs');
const read = f => fs.readFileSync(path.join(R, f), 'utf8');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/·/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const errors = [];

fs.rmSync(D, { recursive: true, force: true });
fs.mkdirSync(path.join(D, 'temes'), { recursive: true });
fs.mkdirSync(path.join(D, 'simuladors'), { recursive: true });
for (const d of ['js', 'img', 'fig']) fs.cpSync(path.join(R, 'estatics', d), path.join(D, d), { recursive: true });
fs.copyFileSync(path.join(R, 'estatics/estil.css'), path.join(D, 'estil.css'));
fs.mkdirSync(path.join(D, 'fonts'));
for (const [p, f] of [['archivo', 'archivo-latin-wdth-normal'], ['atkinson-hyperlegible-next', 'atkinson-hyperlegible-next-latin-wght-normal'], ['atkinson-hyperlegible-next', 'atkinson-hyperlegible-next-latin-wght-italic']])
  fs.copyFileSync(path.join(R, `node_modules/@fontsource-variable/${p}/files/${f}.woff2`), path.join(D, `fonts/${f}.woff2`));
fs.mkdirSync(path.join(D, 'katex/fonts'), { recursive: true });
fs.copyFileSync(path.join(R, 'node_modules/katex/dist/katex.min.css'), path.join(D, 'katex/katex.min.css'));
for (const f of fs.readdirSync(path.join(R, 'node_modules/katex/dist/fonts'))) if (f.endsWith('.woff2')) fs.copyFileSync(path.join(R, 'node_modules/katex/dist/fonts', f), path.join(D, 'katex/fonts', f));
for (const e of Object.values(externs)) if (e.local) fs.copyFileSync(path.join(R, e.local), path.join(D, 'simuladors', e.local));
fs.writeFileSync(path.join(D, '.nojekyll'), '');

/* ---------- Markdown ---------- */
let maths = [];
function tex(src, display) {
  let t = src.trim().replace(/(\d),(\d)/g, '$1{,}$2').replace(/·/g, '\\cdot ').replace(/−/g, '-').replace(/²/g, '^2').replace(/([\d}])\\ (Hz|ms|s|V|A|kW|W)\b/g, '$1\\ \\text{$2}');
  if (display && /\\\\/.test(t) && !/\\begin/.test(t)) t = `\\begin{gathered}${t}\\end{gathered}`;
  try { return katex.renderToString(t, { displayMode: display, throwOnError: true, strict: false }); }
  catch (e) { errors.push(`KaTeX: ${src.trim()} → ${e.message}`); return esc(src); }
}
const extract = md => md
  .replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => `@@D${maths.push(tex(m, true)) - 1}@@`)
  .replace(/\$([^$\n]+?)\$/g, (_, m) => `@@I${maths.push(tex(m, false)) - 1}@@`);
const inject = h => h.replace(/<p>@@D(\d+)@@<\/p>/g, (_, i) => `<div class="eq">${maths[i]}</div>`).replace(/@@[DI](\d+)@@/g, (_, i) => maths[i]);

const dims = f => { // mida d’un webp per reservar l’espai
  const b = fs.readFileSync(f), t = b.toString('ascii', 12, 16);
  if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (t === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
};
function extern(id, up) {
  const e = externs[id]; if (!e) { errors.push('extern desconegut ' + id); return ''; }
  const u = e.local ? `${up}simuladors/${e.local}` : e.url;
  return `<section class="extern" data-src="${u}" data-alt="${e.alt}"><div><h3>${e.nom}</h3><p>${e.text}</p></div><p class="accions"><button type="button" class="boto obre">Obre el simulador aquí</button> <a href="${u}" target="_blank" rel="noopener">Obre’l en una pestanya nova</a></p></section>`;
}
function sim(id, nivell = 3) {
  const s = sims[id]; if (!s || !fs.existsSync(path.join(R, `estatics/js/sims/${id}.js`))) errors.push('sim desconegut ' + id);
  return `<section class="sim" data-sim="${id}"><header><h${nivell}>${s[0]}</h${nivell}><p>${s[1]}</p></header><div class="sim-cos"><noscript>Cal JavaScript per fer servir el simulador.</noscript></div></section>`;
}
function short(raw) {
  const [, k, rest] = raw.match(/^(\w+)\s*([\s\S]*)$/), [a, b = '', c = ''] = rest.split('|');
  const need = f => { if (!fs.existsSync(path.join(R, 'estatics', f))) errors.push('falta ' + f); };
  if (k === 'img') { need(`img/${a}.webp`); const [w, h] = dims(path.join(R, `estatics/img/${a}.webp`)); return `<figure class="imatge ${c} ${h > w * 1.2 ? 'alta' : ''}"><button type="button" class="zoom" aria-label="Amplia la imatge"><img src="../img/${a}.webp" width="${w}" height="${h}" loading="lazy" alt="${esc(b)}"></button></figure>`; }
  if (k === 'imgsvg') { need(`img/${a}.svg`); return `<figure class="imatge alta"><button type="button" class="zoom" aria-label="Amplia la imatge"><img src="../img/${a}.svg" width="1024" height="1536" loading="lazy" alt="${esc(b)}"></button></figure>`; }
  if (k === 'fig') { need(`fig/${a}.svg`); const vb = read(`estatics/fig/${a}.svg`).match(/viewBox="0 0 (\d+) (\d+)"/); return `<figure class="imatge esquema"><button type="button" class="zoom" aria-label="Amplia la figura"><img src="../fig/${a}.svg" width="${vb[1]}" height="${vb[2]}" loading="lazy" alt="${esc(b)}"></button></figure>`; }
  if (k === 'sim') return sim(a);
  if (k === 'ext') return extern(a, '../');
  if (k === 'yt') return `<div class="video" data-id="${a}"><button type="button" class="boto">Reprodueix el vídeo</button><p>${esc(b)}. <a href="https://www.youtube.com/watch?v=${a}" target="_blank" rel="noopener">Mira’l a YouTube</a></p></div>`;
  if (k === 'llista') return `<fieldset class="llista" data-llista="${a}"><legend>${esc(b)}</legend>${c.split(';').map((x, i) => `<label><input type="checkbox" value="${i}"> ${esc(x.trim())}</label>`).join('')}<p class="resultat" aria-live="polite">Cap símptoma marcat.</p></fieldset>`;
  errors.push('codi desconegut ' + raw); return '';
}
const NOMS = { idea: '', ampliacio: 'Ampliació' };
const marked = new Marked({ extensions: [
  { name: 'short', level: 'block', start: s => s.match(/^\{\{/m)?.index, tokenizer(s) { const m = /^\{\{([\s\S]+?)\}\}\n*/.exec(s); if (m) return { type: 'short', raw: m[0], code: m[1] }; }, renderer: t => short(t.code) + '\n' },
  { name: 'caixa', level: 'block', start: s => s.match(/^:::/m)?.index, tokenizer(s) { const m = /^:::(\w+) ?(.*)\n([\s\S]+?)\n:::(?:\n+|$)/.exec(s); if (m) return { type: 'caixa', raw: m[0], kind: m[1], title: m[2], tokens: this.lexer.blockTokens(m[3], []) }; },
    renderer(t) { return `<aside class="caixa ${t.kind}">${t.title ? `<p class="caixa-titol">${NOMS[t.kind] ? `<span>${NOMS[t.kind]}</span> ` : ''}${esc(t.title)}</p>` : ''}${this.parser.parse(t.tokens)}</aside>\n`; } },
] });
const plain = h => h.replace(/@@[DI]\d+@@/g, ' ').replace(/<annotation[\s\S]*?<\/annotation>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, '’').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

function render(md, id, title) {
  maths = [];
  const toks = marked.lexer(extract(md)), out = [], toc = [], idx = [], ids = new Set(), stack = [];
  let cur = { h: '', a: '', x: '' };
  const close = d => { while (stack.length && stack.at(-1).d >= d) out.push(stack.pop().end); };
  for (const t of toks) {
    if (t.type === 'heading') {
      close(t.depth);
      const inner = marked.parseInline(t.text), txt = plain(inner);
      if (/^Solució$/.test(txt)) { out.push('<details class="solucio"><summary>Mostra la solució</summary>'); stack.push({ d: t.depth, end: '</details>' }); continue; }
      if (/^(Exemple|Exercici)\b(?!s)/.test(txt)) { out.push('<section class="exemple">'); stack.push({ d: t.depth, end: '</section>' }); }
      let a = slug(txt); while (ids.has(a)) a += '-b'; ids.add(a);
      out.push(`<h${t.depth} id="${a}">${inner}<a class="ancora" href="#${a}" aria-label="Enllaç a aquest apartat">#</a></h${t.depth}>`);
      if (t.depth === 2) toc.push([a, inner]);
      idx.push(cur); cur = { h: txt, a, x: '' }; continue;
    }
    let h = marked.parser([t]);
    if (t.type === 'paragraph' && /^<p><strong>Solució\.<\/strong>/.test(h) && stack.length) { out.push('<details class="solucio"><summary>Mostra la solució</summary>'); stack.push({ d: 7, end: '</details>' }); h = h.replace(/<strong>Solució\.<\/strong>\s*/, '').replace('<p></p>', ''); }
    if (t.type === 'paragraph' && /^<p><strong>[^<]*=[^<]*<\/strong><\/p>\s*$/.test(h)) h = h.replace('<p>', '<p class="formula">');
    if (t.type === 'table') h = `<div class="taula">${h}</div>`;
    if (t.type !== 'short') cur.x += ' ' + plain(h); else if (/^(sim|ext)/.test(t.code)) cur.x += ' simulador ' + plain(h);
    out.push(h);
  }
  close(0); idx.push(cur);
  let html = inject(out.join('\n')).replace(/<a href="(https?:[^"]+)">/g, '<a href="$1" target="_blank" rel="noopener">').replace(/<table>/g, '<table>').replace(/<div class="taula"><div class="taula">/g, '<div class="taula">');
  if (/@@/.test(html)) errors.push('marcador sense resoldre a ' + id);
  return { html, toc: toc.map(([a, i]) => [a, inject(i)]), idx: idx.filter(s => s.x || s.h).map(s => ({ t: `${id} ${title}`, h: s.h, u: `temes/${id}.html${s.a ? '#' + s.a : ''}`, x: s.x.trim().slice(0, 700) })) };
}

/* ---------- Plantilla ---------- */
const temes = blocs.flatMap(b => b.temes.map(([id, nom]) => ({ id, nom, bloc: b })));
const icona = { cerca: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>', menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>' };
function pagina({ up = '', title, desc, cos, actiu = '', classe = '' }) {
  const nav = [['index.html', 'Quadre', 'inici'], ['simuladors.html', 'Simuladors', 'sims'], ['formulari.html', 'Formulari', 'form']];
  return `<!doctype html>
<html lang="ca"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="icon" href="${up}fig/icona.svg" type="image/svg+xml">
<link rel="preload" href="${up}fonts/archivo-latin-wdth-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}katex/katex.min.css"><link rel="stylesheet" href="${up}estil.css">
<script>document.documentElement.classList.add('js')</script>
<script type="module" src="${up}js/web.js"></script></head>
<body class="${classe}" data-up="${up}"><a class="salta" href="#contingut">Ves al contingut</a>
<header class="capcalera"><a class="marca" href="${up}index.html"><b>0962</b> Sistemes de potència</a>
<nav aria-label="Principal">${nav.map(([h, n, k]) => `<a href="${up}${h}"${k === actiu ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
<button type="button" class="cerca" aria-haspopup="dialog">${icona.cerca}<span>Cerca</span></button></header>
<div class="barres" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
${cos}
<footer class="peu"><p>Apunts del mòdul 0962 Sistemes de potència, CFGS d’Automatització i robòtica industrial.</p><p>Material didàctic. Cap simulador substitueix la normativa vigent ni les dades del fabricant.</p></footer>
<dialog class="cercador" aria-label="Cerca als apunts"><form method="dialog"><input type="search" placeholder="Per exemple: neutre, lliscament, THD" aria-label="Text a cercar" autocomplete="off"><button class="boto">Tanca</button></form><ol></ol></dialog>
<dialog class="visor" aria-label="Imatge ampliada"><form method="dialog"><button class="boto">Tanca</button></form><div></div></dialog>
</body></html>`;
}
const modul = (t, up = '') => `<a class="modul" data-tema="${t.id}" href="${up}temes/${t.id}.html"><span class="num">${t.id}</span><span class="nom">${t.nom}</span><span class="palanca" aria-hidden="true"><i></i></span><span class="estat"></span></a>`;

/* ---------- Temes ---------- */
let index = [];
temes.forEach((t, i) => {
  const r = render(read(`contingut/${t.id}.md`), t.id, t.nom); index.push(...r.idx);
  const q = tests[t.id];
  if (q) r.toc.push(['comprova-t', 'Comprova què en saps']);
  const test = q ? `<section class="test" id="comprova-t"><h2>Comprova què en saps</h2>${q.map((p, k) => `<fieldset data-ok="${p.ok}"><legend>${k + 1}. ${inject(p.q)}</legend>${p.o.map((o, j) => `<button type="button" data-i="${j}" data-r="${esc(p.r[j])}">${o}</button>`).join('')}<p class="retorn" aria-live="polite"></p></fieldset>`).join('')}<p class="nota" aria-live="polite"></p></section>` : '';
  const a = temes[i - 1], s = temes[i + 1];
  const nav = blocs.map(b => `<details${b === t.bloc ? ' open' : ''}><summary>${b.id === '0' ? '' : 'RA' + b.id + '. '}${b.nom}</summary><ul>${b.temes.map(([id, n]) => `<li><a href="${id}.html" data-tema="${id}"${id === t.id ? ' aria-current="page"' : ''}><b>${id}</b> ${n}</a></li>`).join('')}</ul></details>`).join('');
  fs.writeFileSync(path.join(D, `temes/${t.id}.html`), pagina({ up: '../', title: `${t.id} ${t.nom} | 0962 Sistemes de potència`, desc: `Apunts, figures i simuladors: ${t.nom}.`, classe: 'tema', cos: `
<div class="tres"><nav class="lateral" aria-label="Temes"><button type="button" class="boto obre-nav" aria-expanded="false">${icona.menu} Tots els temes</button><div class="arbre">${nav}</div></nav>
<main id="contingut" data-tema="${t.id}"><header class="titol"><p class="num">${t.id}</p><h1>${t.nom}</h1></header><article>${r.html}</article>${test}
<section class="tanca"><button type="button" class="boto fet" aria-pressed="false">Marca el tema com a fet</button><p>Si el marques, el seu interruptor queda pujat al quadre.</p></section>
<nav class="veins" aria-label="Tema anterior i següent">${a ? `<a href="${a.id}.html" rel="prev"><small>Anterior</small>${a.id} ${a.nom}</a>` : '<span></span>'}${s ? `<a href="${s.id}.html" rel="next"><small>Següent</small>${s.id} ${s.nom}</a>` : '<span></span>'}</nav></main>
${r.toc.length > 1 ? `<nav class="sumari" aria-label="En aquest tema"><p>En aquest tema</p><ol>${r.toc.map(([x, n]) => `<li><a href="#${x}">${n}</a></li>`).join('')}</ol></nav>` : ''}</div>` }));
});

/* ---------- Inici ---------- */
fs.writeFileSync(path.join(D, 'index.html'), pagina({ title: '0962 Sistemes de potència', desc: 'Apunts interactius de Sistemes de potència: corrent altern, trifàsica, proteccions i màquines elèctriques.', actiu: 'inici', classe: 'inici', cos: `
<main id="contingut"><section class="obertura"><div class="lema"><h1>Sistemes de potència</h1><p>Del corrent altern a la variació de velocitat d’un motor, amb figures, exemples resolts i simuladors per provar-ho tot sense risc.</p></div><div class="ona" data-ona></div></section>
<section class="quadre" aria-labelledby="q"><header><h2 id="q">Quadre de temes</h2><p class="recompte" aria-live="polite">Quan acabis un tema, puja’n l’interruptor.</p></header>
${blocs.map(b => `<div class="carril"><h3>${b.id === '0' ? '' : `RA${b.id}. `}${b.nom}</h3><div class="moduls">${b.temes.map(([id, nom]) => modul({ id, nom })).join('')}</div></div>`).join('')}
<div class="carril reserva"><h3>Espai de reserva</h3><p>Aquests resultats d’aprenentatge encara no tenen apunts. Pots veure’n els continguts oficials.</p><div class="tapes">${pendents.map(p => `<details class="tapa"><summary><b>RA${p.id}</b> ${p.nom}</summary><ul>${p.continguts.map(c => `<li>${c}</li>`).join('')}</ul></details>`).join('')}</div></div></section></main>` }));

/* ---------- Simuladors ---------- */
const fila = (h, nom, text, tema, nova) => `<li><a href="${h}"${nova ? ' target="_blank" rel="noopener"' : ''}>${nom}</a><p>${text}</p><a class="deu" href="temes/${tema}.html">Tema ${tema}</a></li>`;
fs.writeFileSync(path.join(D, 'simuladors.html'), pagina({ title: 'Simuladors | 0962 Sistemes de potència', desc: 'Tots els simuladors del mòdul.', actiu: 'sims', cos: `<main id="contingut" class="solta"><h1>Simuladors</h1><p class="entrada">Cada simulador també surt dins del seu tema. Des d’aquí els pots obrir sols, per projectar-los a classe.</p>
<h2>D’aquesta web</h2><ul class="inventari">${Object.entries(sims).map(([k, s]) => fila(`simuladors/${k}.html`, s[0], s[1], s[2])).join('')}</ul>
<h2>Publicats abans</h2><ul class="inventari">${Object.entries(externs).map(([, e]) => fila(e.local ? `simuladors/${e.local}` : e.url, e.nom, e.text, e.tema, true)).join('')}</ul>
<h2>D’altres webs</h2><ul class="inventari"><li><a href="https://salamoisan.uva.es/fasores/" target="_blank" rel="noopener">Fasors, Universidad de Valladolid</a><p>Representació fasorial de tensions i corrents.</p><a class="deu" href="temes/1.3.html">Tema 1.3</a></li></ul></main>` }));
for (const [k, s] of Object.entries(sims)) fs.writeFileSync(path.join(D, `simuladors/${k}.html`), pagina({ up: '../', title: `${s[0]} | 0962 Sistemes de potència`, desc: s[1], actiu: 'sims', cos: `<main id="contingut" class="solta">${sim(k, 1)}<p><a href="../temes/${s[2]}.html">Ves als apunts del tema ${s[2]}</a></p></main>` }));

/* ---------- Formulari ---------- */
const f = render(read('contingut/formulari.md'), 'F', 'Formulari');
index.push(...f.idx.map(x => ({ ...x, t: 'Formulari', u: x.u.replace('temes/F.html', 'formulari.html') })));
fs.writeFileSync(path.join(D, 'formulari.html'), pagina({ title: 'Formulari | 0962 Sistemes de potència', desc: 'Fórmules del RA1 i del RA2.', actiu: 'form', cos: `<main id="contingut" class="solta formulari"><h1>Formulari</h1>${f.html}</main>` }));

fs.writeFileSync(path.join(D, 'cerca.json'), JSON.stringify(index));
fs.writeFileSync(path.join(D, '404.html'), pagina({ up: '/0962_apunts/', title: 'Pàgina no trobada', desc: 'Pàgina no trobada', cos: '<main id="contingut" class="solta"><h1>Aquesta pàgina no existeix</h1><p><a href="/0962_apunts/index.html">Torna al quadre de temes</a> o fes servir la cerca.</p></main>' }));
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
console.log(`${temes.length} temes, ${Object.keys(sims).length} simuladors, ${index.length} entrades de cerca, ${errors.length} errors`);
