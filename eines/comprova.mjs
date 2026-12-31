// Comprova enllaços interns, àncores, imatges i restes de marcatge a docs/. Ús: npm run check
import fs from 'node:fs'; import path from 'node:path';
import { tests } from '../contingut/tests.mjs';
const D = path.resolve(import.meta.dirname, '../docs'), er = [], ids = {};
const fitxers = [...fs.readdirSync(D), ...fs.readdirSync(D + '/temes').map(f => 'temes/' + f), ...fs.readdirSync(D + '/simuladors').map(f => 'simuladors/' + f)].filter(f => f.endsWith('.html'));
const llegeix = f => fs.readFileSync(path.join(D, f), 'utf8'), id = f => ids[f] ??= new Set([...llegeix(f).matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
const propis = fitxers.filter(f => !/fasor-|trifasic_|triangle_/.test(f));
for (const f of propis) {
  const h = llegeix(f);
  for (const [, u] of h.matchAll(/(?:href|src|data-src)="([^"]+)"/g)) { if (/^(https?:|data:|mailto:)/.test(u)) continue; const [p, a] = u.split('#'), t = p ? path.normalize(p.startsWith('/0962_apunts/') ? p.slice(13) : path.join(path.dirname(f), p)) : f; if (!fs.existsSync(path.join(D, t))) er.push(`${f}: no existeix ${u}`); else if (a && t.endsWith('.html') && !id(t).has(a)) er.push(`${f}: àncora ${u}`); }
  const net = h.replace(/<script[\s\S]*?<\/script>|<annotation[\s\S]*?<\/annotation>/g, '').replace(/<[^>]+>/g, '');
  for (const r of [/\*\*/, /\{\{/, /:::/, /\\\w+\{/, /(^|\s)#{2,}\s/, /\bPDF\b/, /@@/]) { const m = net.match(r); if (m) er.push(`${f}: resta «${net.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ')}»`); }
}
let n = 0, llargues = 0;
for (const [t, qs] of Object.entries(tests)) for (const q of qs) { n++; if (q.o.length !== 5 || new Set(q.o).size !== 5 || q.r.some(x => !x)) er.push(`test ${t}: ${q.q}`); if (q.o.every((x, i) => i === q.ok || x.length < q.o[q.ok].length)) llargues++; }
if (llargues / n > .25) er.push(`La correcta és la més llarga en ${llargues} de ${n} preguntes`);
console.log(er.join('\n') || `Tot correcte: ${propis.length} pàgines, ${n} preguntes (la correcta és la més llarga en ${llargues}).`); process.exitCode = er.length ? 1 : 0;
