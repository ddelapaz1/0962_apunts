import { munta } from '../motor3d/escena.js';
import { creaAsincron } from '../motor3d/asincron.js';

const parts = {
  body: ['Carcassa amb aletes', 'Sosté l’estator. Les aletes augmenten la superfície que dissipa calor.'],
  term: ['Caixa de borns', 'Conté els terminals per connectar els bobinatges a l’alimentació.'],
  cap: ['Escuts', 'Tanquen els extrems i allotgen els rodaments que centren l’eix.'],
  bearing: ['Rodaments', 'L’anell exterior queda fix i l’interior gira amb l’eix. Les boles redueixen la fricció.'],
  shaft: ['Eix', 'Transmet el parell del rotor a la càrrega mitjançant l’acoblament.'],
  rotor: ['Rotor de gàbia', 'El camp giratori indueix corrents a les barres curtcircuitades pels anells. La interacció amb el camp produeix parell.'],
  stator: ['Nucli de l’estator', 'Les xapes fixes guien el flux magnètic. L’entreferro és l’espai estret entre el nucli i el rotor.'],
  coil: ['Bobinatge', 'El corrent trifàsic de les bobines crea un camp magnètic giratori, tot i que el coure resta fix.'],
  fan: ['Ventilador', 'Gira amb l’eix i impulsa aire sobre les aletes de la carcassa.'],
  guard: ['Coberta del ventilador', 'Protegeix les pales i canalitza l’aire de refrigeració.']
};
export default root => munta(root, { id: 'motor3d', crea: creaAsincron, parts, amaga: { nom: 'Amaga la carcassa', peces: ['body', 'term', 'guard', 'cap'] }, alt: 'Motor asíncron tridimensional' });
