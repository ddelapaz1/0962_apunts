import { munta } from '../motor3d/escena.js';
import { creaEscombretes } from '../motor3d/escombretes.js';

const parts = {
  body: ['Carcassa (culata)', 'Tub d’acer que sosté els imants i tanca el circuit magnètic entre els dos pols.'],
  term: ['Caixa de connexió', 'Rep els dos conductors de corrent continu que alimenten les escombretes.'],
  cap: ['Escuts', 'Tanquen els extrems i allotgen els rodaments que centren l’eix.'],
  bearing: ['Rodaments', 'L’anell exterior queda fix i l’interior gira amb l’eix. Les boles redueixen la fricció.'],
  shaft: ['Eix', 'Transmet el parell de l’induït a la càrrega.'],
  magnet: ['Imants permanents (inductor)', 'Creen el camp fix, amb el nord (vermell) i el sud (blau) enfrontats. No necessiten corrent d’excitació.'],
  rotor: ['Nucli de l’induït', 'Xapes ranurades que guien el flux i sostenen les bobines. En girar dins del camp el seu flux s’inverteix; per això és laminat.'],
  coil: ['Bobinatge de l’induït', 'El corrent que hi circula, dins del camp dels imants, crea les forces que fan girar el rotor.'],
  comm: ['Col·lector de delgues', 'Segments de coure aïllats amb mica. Inverteix el corrent de cada bobina en el moment just perquè el parell mantingui el sentit.'],
  brush: ['Escombretes i portaescombretes', 'Blocs de grafit que una molla prem contra el col·lector. Es desgasten i cal revisar-los.']
};
export default root => munta(root, {
  id: 'escombretes3d', crea: creaEscombretes, parts, terra: -1.55, alçada: 4, alt: 'Motor de corrent continu amb escombretes, tridimensional',
  amaga: { nom: 'Amaga la carcassa', peces: ['body', 'term', 'cap'] },
  alimentacio: [['CC directa (+ −)', 1, 'El corrent de l’induït i el camp dels imants fixen el sentit de gir.'], ['CC invertida (− +)', -1, 'El corrent de l’induït s’inverteix, però el camp dels imants no: el motor gira al revés. Per això, amb corrent altern no giraria.']]
});
