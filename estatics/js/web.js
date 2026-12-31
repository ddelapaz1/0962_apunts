// Comportament comú: progrés, cerca, imatges ampliades, tests i càrrega de simuladors.
const up = document.body.dataset.up, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const desa = (k, v) => { try { localStorage.setItem('0962:' + k, JSON.stringify(v)); } catch {} };
const llegeix = (k, d) => { try { return JSON.parse(localStorage.getItem('0962:' + k)) ?? d; } catch { return d; } };

/* Progrés */
let fets = new Set(llegeix('fets', []));
function pinta() {
  $$('a[data-tema]').forEach(a => { a.classList.toggle('es-fet', fets.has(a.dataset.tema)); });
  const r = $('.recompte'), tots = $$('.modul').length;
  if (r && fets.size) r.textContent = `${$$('.modul.es-fet').length} de ${tots} temes fets`;
  const b = $('.fet'); if (b) { const f = fets.has($('main').dataset.tema); b.setAttribute('aria-pressed', f); b.textContent = f ? 'Tema fet' : 'Marca el tema com a fet'; }
}
$('.fet')?.addEventListener('click', () => { const t = $('main').dataset.tema; fets.has(t) ? fets.delete(t) : fets.add(t); desa('fets', [...fets]); pinta(); });
pinta();
addEventListener('pageshow', () => { fets = new Set(llegeix('fets', [])); pinta(); });

/* Navegació */
$('.obre-nav')?.addEventListener('click', e => { const o = $('.lateral').classList.toggle('obert'); e.currentTarget.setAttribute('aria-expanded', o); });
const enll = $$('.sumari a');
if (enll.length) {
  const caps = enll.map(a => document.getElementById(a.hash.slice(1)));
  const marca = () => { let k = 0; caps.forEach((c, i) => { if (c && c.getBoundingClientRect().top < 140) k = i; }); enll.forEach((a, i) => a.classList.toggle('ara', i === k)); };
  addEventListener('scroll', marca, { passive: true }); marca();
}

/* Cerca */
const cd = $('.cercador'), ci = $('input', cd), cl = $('ol', cd); let index;
const net = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, "'");
async function obreCerca() { cd.showModal(); ci.focus(); if (!index) { const r = await fetch(up + 'cerca.json'); index = (await r.json()).map(e => ({ ...e, n: net(e.h + ' ' + e.t), m: net(e.x) })); cerca(); } }
function cerca() {
  const q = net(ci.value.trim()).split(/\s+/).filter(Boolean); cl.replaceChildren(); if (!index || !q.length) return;
  const res = index.map(e => ({ e, p: q.every(w => (e.n + ' ' + e.m).includes(w)) ? q.reduce((s, w) => s + (e.n.includes(w) ? 5 : 1), 0) : 0 })).filter(r => r.p).sort((a, b) => b.p - a.p).slice(0, 20);
  if (!res.length) { const li = document.createElement('li'); li.textContent = 'No hi ha cap apartat amb aquestes paraules. Prova amb un terme més curt.'; cl.append(li); return; }
  for (const { e } of res) {
    const li = document.createElement('li'), a = document.createElement('a'), p = document.createElement('p');
    a.href = up + e.u; a.textContent = e.h ? `${e.h} (${e.t})` : e.t; a.addEventListener('click', () => cd.close());
    const i = Math.max(0, e.m.indexOf(q[0]) - 50), tros = e.x.slice(i, i + 170), k = net(tros).indexOf(q[0]);
    if (k >= 0 && net(tros).length === tros.length) { const m = document.createElement('mark'); m.textContent = tros.slice(k, k + q[0].length); p.append(tros.slice(0, k), m, tros.slice(k + q[0].length)); } else p.textContent = tros;
    li.append(a, p); cl.append(li);
  }
}
$('.cerca').addEventListener('click', obreCerca); ci.addEventListener('input', cerca);
$('form', cd).addEventListener('submit', e => { if (e.submitter !== $('button', cd) || document.activeElement === ci) { e.preventDefault(); $('a', cl)?.focus(); } });
addEventListener('keydown', e => { if ((e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) || (e.key === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); if (!cd.open) obreCerca(); } });
for (const d of $$('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* Imatges */
$$('.zoom').forEach(b => b.addEventListener('click', () => { const v = $('.visor'), i = $('img', b).cloneNode(); i.loading = 'eager'; $('div', v).replaceChildren(i); v.showModal(); }));

/* Simuladors externs i vídeos: només es carreguen quan es demanen */
$$('.extern .obre').forEach(b => b.addEventListener('click', () => {
  const s = b.closest('.extern'), f = document.createElement('iframe'); f.src = s.dataset.src; f.title = $('h3', s).textContent; f.style.height = s.dataset.alt + 'px';
  f.addEventListener('load', () => { try { const d = f.contentDocument, fit = () => { const h = d.body.scrollHeight; if (h > 300 && h < 3000 && Math.abs(h - f.offsetHeight) > 8) f.style.height = h + 4 + 'px'; const e = d.documentElement; if (e.scrollHeight > e.clientHeight + 2 && e.scrollHeight < 3000) f.style.height = e.scrollHeight + 4 + 'px'; }; setTimeout(fit, 300); } catch {} });
  s.append(f); b.remove();
}));
$$('.video button').forEach(b => b.addEventListener('click', () => { const v = b.closest('.video'), f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${v.dataset.id}?autoplay=1`; f.title = 'Vídeo'; f.allow = 'autoplay; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; b.replaceWith(f); }));

/* Tests: una sola correcta (+1), cada error resta 0,25 */
$$('.test').forEach(t => {
  const ps = $$('fieldset', t), n = $('.nota', t); let punts = 0, fetes = 0;
  ps.forEach(p => $$('button', p).forEach(b => b.addEventListener('click', () => {
    const ok = b.dataset.i === p.dataset.ok; $$('button', p).forEach(x => { x.disabled = true; if (x.dataset.i === p.dataset.ok) x.classList.add('ok'); });
    if (!ok) b.classList.add('ko'); punts += ok ? 1 : -.25; fetes++;
    $('.retorn', p).textContent = (ok ? 'Correcte. ' : 'Incorrecte. ') + b.dataset.r;
    if (fetes === ps.length) n.textContent = `Resultat: ${Math.max(0, punts).toLocaleString('ca-ES')} de ${ps.length}. Cada error resta 0,25.`;
  })));
});

/* Llista de símptomes */
$$('.llista').forEach(l => l.addEventListener('change', () => { const k = $$('input:checked', l).length; $('.resultat', l).textContent = k === 0 ? 'Cap símptoma marcat.' : k < 3 ? `${k} ${k > 1 ? 'símptomes' : 'símptoma'}. Mesura el THD per confirmar o descartar els harmònics.` : `${k} símptomes. És recomanable un registre complet amb l’analitzador de xarxes.`; }));

/* Simuladors propis: es carreguen quan s’acosten a la pantalla */
const munta = async s => { const m = await import(`./sims/${s.dataset.sim}.js`); const c = $('.sim-cos', s); c.replaceChildren(); m.default(c); s.dataset.llest = '1'; };
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); munta(e.target); } }), { rootMargin: '500px' });
$$('.sim').forEach(s => io.observe(s));
if ($('[data-ona]')) import('./ona.js').then(m => m.default($('[data-ona]')));
