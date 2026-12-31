// Motor de corrent continu amb escombretes i imants permanents (dos pols).
import * as T from './three.js';
import { Peces, fora, arrodoneix, caixa, materials } from './eines.js';
import { induit, escombretes, escut } from './induit.js';

export function creaEscombretes() {
  const M = new Peces(), PI = Math.PI;
  induit(M, { dx: -3.6, x0: -.95, x1: .7, xc0: 1.03, xc1: 1.4 });
  M.rodament(-1.78, -5.7); M.rodament(1.78, 5.9);
  escut(M, -1, -7, 1.24); escut(M, 1, 7, 1.24);
  for (const [s, dx] of [[-1, -7], [1, 7]]) { M.a('cap', dx); for (const g of [0, 90, 180, 270]) M.cargol(s * 1.79, 1.13, g + 10, s, .05); }

  // Imants ceràmics enganxats a la culata: nord a dalt, sud a baix
  M.a('magnet', .3); M.banda('imanN', -1.08, .82, .875, 1.115, 24, 156, { cut: true, tapa: 'imanN' }); M.banda('imanS', -1.08, .82, .875, 1.115, 204, 336, { cut: true, tapa: 'imanS' });

  // Culata d’acer amb peu
  M.a('body', 3.7); M.torn('gris', arrodoneix([[-1.66, 1.12, .006], [-1.66, 1.24, .02], [1.66, 1.24, .02], [1.66, 1.12, .006]]), { cut: true, seg: 180 });
  for (const x of [-1, 1]) {
    const p = new T.Shape(arrodoneix([[.86, -.86, 0], [1.02, -1.1, .1], [1.06, -1.44, 0], [-1.06, -1.44, 0], [-1.02, -1.1, .1], [-.86, -.86, 0], [-.62, -1.05, 0], [-.33, -1.19, 0], [0, -1.235, 0], [.33, -1.19, 0], [.62, -1.05, 0]], .04).map(q => new T.Vector2(...q)));
    M.geo('gris', T.toCreasedNormals(new T.ExtrudeGeometry(p, { depth: .16, bevelThickness: .02, bevelSize: .015, bevelSegments: 3 }), .7), [x + .08, 0, 0], [['Y', -PI / 2]]);
    for (const z of [-1, 1]) M.geo('gris', caixa(.46, .62, .11, .08, .02, [0, -z * .13, .065]), [x, -1.545, z * 1.06]);
  }

  // Caixa de connexió de dos pols
  M.a('term', 3.7, { dy: 1 });
  M.geo('gris', caixa(.8, .62, .42, .07, .02), [.3, 1.2, 0]); M.geo('goma', caixa(.82, .64, .02, .08, .005), [.3, 1.615, 0]); M.geo('gris', caixa(.86, .68, .08, .09, .025), [.3, 1.63, 0]);
  for (const x of [-.06, .66]) for (const z of [-.26, .26]) M.geo('zinc', new T.CylinderGeometry(.034, .04, .03, 24), [x, 1.72, z]);
  const P = p => p.map(([x, r]) => [-.095 - x, r]), o = [1.44, 0];
  M.torn('goma', P([[0, 0], [0, .12], [.07, .12], [.08, .11], [.08, 0]]), { seg: 6, facetes: true, o }); M.torn('goma', P([[.08, 0], [.08, .095], [.15, .09], [.18, .065], [.18, 0]]), { seg: 36, o });
  M.geo('placa', new T.PlaneGeometry(.56, .27), [.3, 1.44, .3135]);

  escombretes(M, { dx: 5.3, x: 1.225, xa: 1.47 });
  return M.grups(materials(['MOTOR CC', 'IP44', ['1,1 kW', '3000 min⁻¹', 'CC'], ['180 V', '7,4 A', 'η 83 %'], ['Imants', 'permanents', '2 pols'], ['Servei S1', 'Cl. F', '']]));
}
