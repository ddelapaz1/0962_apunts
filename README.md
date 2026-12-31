# 0962 Sistemes de potència

Apunts interactius del mòdul 0962 del CFGS d’Automatització i robòtica industrial.

**Web:** https://ddelapaz1.github.io/0962_apunts/

## Què hi ha

| Carpeta | Contingut |
| --- | --- |
| `contingut/` | Els apunts en Markdown, un fitxer per tema, i `tests.mjs`, `formulari.md` i `temes.mjs` (estructura de la web) |
| `estatics/` | Estils, imatges, esquemes i simuladors propis (`js/sims/`) |
| `eines/` | `build.mjs` genera la web, `comprova.mjs` la revisa, `figures.mjs` dibuixa els esquemes |
| `docs/` | La web generada, que publica GitHub Pages. **No s’edita a mà** |
| Arrel | `trifasic_animacio.html`, `triangle_potencies.html` i `fasor-sinusoide.html`, simuladors independents |

## Editar i publicar

1. Edita el fitxer del tema a `contingut/`.
2. La primera vegada, `npm install`. Després, `npm run build` i `npm run check`.
3. Fes commit de tot, també de `docs/`, i puja-ho. La web s’actualitza al cap d’un o dos minuts.

Per veure-la abans de publicar: `python3 -m http.server -d docs`.

### Codis dins dels apunts

| Codi | Resultat |
| --- | --- |
| `{{img nom\|descripció}}` | Imatge `estatics/img/nom.webp` |
| `{{fig nom\|descripció}}` | Esquema `estatics/fig/nom.svg` |
| `{{sim id}}` | Simulador propi |
| `{{ext id}}` | Simulador extern definit a `temes.mjs` |
| `{{yt id\|descripció}}` | Vídeo de YouTube |
| `:::ampliacio Títol` … `:::` | Requadre d’ampliació, amb la franja verda i groga |

Un apartat que comença per «Exemple» o «Exercici» surt emmarcat, i el que hi ha sota «Solució» queda plegat.

## Motors 3D (temes 2.2 i 2.7)

La geometria i els materials es generen per codi a `estatics/js/motor3d/`: `eines.js` (textures, materials i constructor de malles), `induit.js` (peces dels motors amb col·lector) i un fitxer per motor (`asincron.js`, `escombretes.js`, `universal.js`). `escena.js` té l’escena i els controls comuns; els textos de cada peça són a `estatics/js/sims/`. `three.js` és three.js r180 reduït amb `eines/three-motor3d.js` (l’ordre és al mateix fitxer).

## Models dels simuladors

Són models didàctics. El motor segueix la fórmula de Kloss amb un terme afegit per al parell d’arrencada; la banda tèrmica del magnetotèrmic està ajustada als punts d’1,13, 1,45 i 2,55 · In de la UNE-EN 60898-1. No substitueixen les corbes del fabricant ni la normativa.
