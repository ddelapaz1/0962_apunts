import { munta } from '../motor3d/escena.js';
import { creaUniversal } from '../motor3d/universal.js';

const parts = {
  stator: ['Nucli de l’estator', 'Dos pols sortints de xapa apilada. Ha de ser laminat perquè en corrent altern el flux varia i un nucli massís s’escalfaria.'],
  field: ['Bobines inductores', 'Creen el camp. Van en sèrie amb l’induït: hi circula el mateix corrent.'],
  cap: ['Ponts de suport', 'Sostenen els rodaments i deixen passar l’aire de refrigeració.'],
  bearing: ['Rodaments', 'Centren l’eix. Han de suportar velocitats molt altes, sovint de més de 10 000 rpm.'],
  shaft: ['Eix', 'Transmet el parell de l’induït a la càrrega, sovint a través d’un reductor o una corretja.'],
  rotor: ['Nucli de l’induït', 'Xapes ranurades que guien el flux i sostenen les bobines.'],
  coil: ['Bobinatge de l’induït', 'El seu corrent, dins del camp inductor, crea el parell.'],
  comm: ['Col·lector de delgues', 'Segments de coure aïllats que inverteixen el corrent de cada bobina mentre el rotor gira.'],
  brush: ['Escombretes i portaescombretes', 'Porten el corrent al col·lector. Causen desgast, soroll i guspires.'],
  fan: ['Ventilador', 'Gira amb l’eix i fa passar aire per dins del motor.']
};
export default root => munta(root, {
  id: 'universal3d', crea: creaUniversal, parts, terra: -1.37, alçada: 3.7, alt: 'Motor universal tridimensional',
  amaga: { nom: 'Amaga els ponts', peces: ['cap'] },
  alimentacio: [['Corrent altern', 1, 'Cada semiperíode s’inverteixen alhora el camp i el corrent de l’induït: el parell manté el sentit, encara que pulsa.'], ['CC directa (+ −)', 1, 'Amb corrent continu funciona com un motor de CC sèrie.'], ['CC invertida (− +)', 1, 'S’inverteixen alhora el camp i el corrent de l’induït: el motor gira en el mateix sentit. Per canviar-lo cal invertir només una de les dues bobines.']]
});
