// Estructura de la web: blocs, temes i simuladors.
export const blocs = [
  { id: '0', nom: 'Punt de partida', temes: [['0', 'Corrent continu']] },
  { id: '1', nom: 'Paràmetres característics dels sistemes elèctrics', temes: [
    ['1.1', 'Corrent altern'], ['1.2', 'Simbologia elèctrica'], ['1.3', 'Comportament dels receptors en corrent altern'],
    ['1.4', 'Paràmetres d’un circuit de corrent altern'], ['1.5', 'Distribució a tres i quatre fils'], ['1.6', 'Connexió de receptors trifàsics'],
    ['1.7', 'Mesures en circuits de corrent altern'], ['1.8', 'Harmònics: causes i efectes'], ['1.9', 'Càlcul de seccions'], ['1.10', 'Proteccions elèctriques']] },
  { id: '2', nom: 'Funcionament de les màquines elèctriques', temes: [
    ['2.0', 'Fonaments d’electromagnetisme'], ['2.1', 'Classificació de les màquines elèctriques'], ['2.2', 'Elements mecànics i elèctrics'], ['2.3', 'Magnituds elèctriques i mecàniques'],
    ['2.4', 'Alternador elèctric'], ['2.5', 'Transformador elèctric'], ['2.6', 'Motors elèctrics'], ['2.7', 'Tipus de motors'],
    ['2.8', 'Criteris de selecció de màquines'], ['2.9', 'Esquemes de connexió'], ['2.10', 'Sistemes d’arrencada'], ['2.11', 'Variació de velocitat'], ['2.12', 'Resum i autoavaluació']] },
];
export const pendents = [
  { id: '3', nom: 'Accionaments elèctrics i electrònics de potència', continguts: ['Marc normatiu de seguretat de màquines', 'Aparells i tècniques de mesura', 'Accionaments elèctrics', 'Accionaments electrònics: arrencador i variador de freqüència'] },
  { id: '4', nom: 'Instal·lació i connexió de motors elèctrics', continguts: ['Especificacions tècniques de la instal·lació', 'Selecció de components', 'Esquemes de connexió i simbologia', 'Muntatge i connexió', 'Paràmetres dels accionaments electrònics', 'Configuració d’arrencades', 'Sistemes de control de velocitat', 'Compatibilitat electromagnètica', 'Reglamentació'] },
  { id: '5', nom: 'Verificació i posada en marxa', continguts: ['Tècniques de verificació', 'Instruments de mesura', 'Diagnòstic i localització d’avaries', 'Tècniques d’actuació', 'Registres d’avaries', 'Reglamentació'] },
  { id: '6', nom: 'Manteniment de màquines elèctriques', continguts: ['Tipus de manteniment', 'Operacions de manteniment', 'Pla de manteniment', 'Procediments d’actuació', 'Ajust d’elements i sistemes'] },
  { id: '7', nom: 'Prevenció, seguretat i medi ambient', continguts: ['Normativa de prevenció', 'Riscos en el muntatge i el manteniment', 'Equips de protecció individual', 'Protecció col·lectiva', 'Gestió de residus'] },
];
// Simuladors propis d’aquesta web (estatics/js/sims/<id>.js)
export const sims = {
  senyal: ['Valors d’una ona', 'Canvia la forma, l’amplitud i la freqüència i compara el valor màxim, l’eficaç i el mitjà.', '1.1'],
  simbols: ['Biblioteca de símbols', 'Busca un símbol, mira què vol dir i posa’t a prova.', '1.2'],
  ressonancia: ['Circuit RLC i ressonància', 'Mou la freqüència fins que les dues reactàncies es compensin i mira què passa amb el corrent.', '1.4'],
  neutre: ['Interrupció del neutre', 'Reparteix càrregues entre les tres fases i talla el neutre.', '1.5'],
  borns: ['Caixa de borns: estrella o triangle', 'Posa els ponts segons la placa del motor i la tensió de la xarxa.', '1.6'],
  corbes: ['Corbes B, C i D', 'Tria calibre i corba, puja el corrent i mira quan dispara el magnetotèrmic.', '1.10'],
  defecte: ['Defecte a terra en un esquema TT', 'Provoca un defecte, varia les terres i comprova si el diferencial protegeix.', '1.10'],
  induccio: ['Imant i bobina', 'Mou un imant davant d’una bobina i mira quan s’hi indueix tensió i en quin sentit.', '2.0'],
  espira: ['Espira dins d’un camp', 'Canvia el camp, el corrent i l’angle, i prova què passa amb col·lector i sense.', '2.0'],
  camp: ['Camp giratori', 'Tres corrents desfasats 120° creen un camp que gira. Inverteix dues fases o canvia els pols.', '2.3'],
  trafo: ['Transformador', 'Ajusta les espires i la càrrega i segueix tensions, corrents i rendiment.', '2.5'],
  motor3d: ['Motor asíncron trifàsic en 3D', 'Gira el model, separa les peces i observa què es mou quan el motor funciona.', '2.2'],
  motor: ['Corba parell-velocitat', 'Canvia la freqüència, els pols i la càrrega i troba el punt de treball.', '2.6'],
  escombretes3d: ['Motor de CC amb escombretes en 3D', 'Observa el col·lector i les escombretes, separa les peces i inverteix la polaritat.', '2.7'],
  universal3d: ['Motor universal en 3D', 'Mira com és per dins i comprova per què gira igual amb corrent continu i amb corrent altern.', '2.7'],
  termic: ['Escalfament d’un motor', 'Compara servei continu i intermitent amb la constant de temps.', '2.8'],
  arrencada: ['Comparació d’arrencades', 'Directa, estrella-triangle, arrencador suau i variador amb la mateixa càrrega.', '2.10'],
};
// Simuladors del professorat ja publicats. «local» = fitxer d’aquest repositori.
const pages = 'https://ddelapaz1.github.io/';
export const externs = {
  fasor: { nom: 'Mòdul i fase', text: 'Relaciona el fasor amb la seva sinusoide.', local: 'fasor-sinusoide.html', tema: '1.1', alt: 720 },
  trifasic: { nom: 'Sistema trifàsic animat', text: 'Fasors i ones de les tres fases.', local: 'trifasic_animacio.html', tema: '1.5', alt: 760 },
  triangle: { nom: 'Triangle de potències', text: 'Compensa la reactiva i mira com canvia el triangle.', local: 'triangle_potencies.html', tema: '1.4', alt: 760 },
  circuits_cc_1: { nom: 'Circuits de corrent continu', text: 'Practica amb circuits sèrie, paral·lel i mixtos.', url: pages + 'circuits_cc_1/', tema: '0', alt: 860 },
  CADwebSimu: { nom: 'Editor i simulador d’esquemes', text: 'Dibuixa esquemes de potència i maniobra i fes-los funcionar.', url: pages + 'CADwebSimu/', tema: '1.2', alt: 820 },
  receptors_ac: { nom: 'Receptors en corrent altern', text: 'Resistència, bobina i condensador davant d’una tensió alterna.', url: pages + 'receptors_ac/', tema: '1.3', alt: 860 },
  circuits_ac_1: { nom: 'Circuits de corrent altern', text: 'Resol circuits RLC pas a pas.', url: pages + 'circuits_ac_1/', tema: '1.3', alt: 860 },
  correccio_pf: { nom: 'Correcció del factor de potència', text: 'Calcula el condensador per arribar al cos φ que vols.', url: pages + 'correccio_pf/', tema: '1.4', alt: 860 },
  mesures_alterna: { nom: 'Mesures en corrent altern', text: 'Practica la connexió i la lectura dels instruments.', url: pages + 'mesures_alterna/', tema: '1.7', alt: 860 },
  harmonics_v2: { nom: 'Harmònics', text: 'Suma harmònics, mira l’espectre i el corrent pel neutre.', url: pages + 'harmonics_v2/', tema: '1.8', alt: 900 },
  'calcul-seccions-2': { nom: 'Càlcul de seccions', text: 'Aplica els dos criteris i tria la secció normalitzada.', url: pages + 'calcul-seccions-2/', tema: '1.9', alt: 900 },
};
