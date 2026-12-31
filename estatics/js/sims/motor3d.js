// Escena i controls del motor 3D. El model es genera a ../motor3d/model.js; les dades de cada grup indiquen el moviment i la secció.
import * as T from '../motor3d/three.js';
import { creaMotor, estudi } from '../motor3d/model.js';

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
export default async function mount(root) {
  root.textContent = 'Carregant el motor…';
  let renderer, model;
  try {
    renderer = new T.WebGLRenderer({antialias:true, alpha:true});
    model = creaMotor();
  } catch {
    renderer?.dispose();
    root.innerHTML = 'No s’ha pogut obrir el model. Comprova que el navegador admet WebGL 2. <a href="../img/motor-asincron-parts.webp">Veure la figura del motor</a>';
    return;
  }
  root.innerHTML = `
  <div class="mot3">
    <div class="m-view"><span class="m-state"></span><button class="m-reset">Restableix la vista</button></div>
    <div class="m-tools">
      <button class="m-run">▶ Engega</button>
      <label>Velocitat <select class="m-speed"><option value=".25">¼×</option><option value=".5">½×</option><option value="1" selected>1×</option><option value="2">2×</option></select></label>
      <button class="m-cut" aria-pressed="true">Vista en secció</button>
      <button class="m-hide" aria-pressed="false">Amaga la carcassa</button>
    </div>
    <label class="m-slide">Especejament <input type="range" min="0" max="100" value="0"><output>0 %</output></label>
    <div class="m-tools"><select class="m-select" aria-label="Selecciona una peça"><option value="">Tria una peça…</option></select><button class="m-quiz">Autoavaluació</button></div>
    <div class="m-info" role="status"></div>
    <small>Arrossega per girar i fes servir la roda o dos dits per apropar. Gir a velocitat reduïda. <a href="../simuladors/motor3d.html" target="_blank" rel="noopener">Obre en una pestanya nova ↗</a></small>
  </div>`;
  const el = name => root.querySelector('.m-'+name);
  const view=el('view'), slide=root.querySelector('input'), select=el('select'), info=el('info');
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(33,1,.05,180);
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-label','Motor tridimensional. També pots seleccionar peces amb el menú.');
  view.append(canvas);
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));
  const controls=new T.OrbitControls(camera,canvas);
  controls.enablePan=false;
  controls.minDistance=2; controls.maxDistance=220;
  // Il·luminació d’estudi: reflexos de caixes de llum, una llum principal amb ombra i una de contra
  renderer.toneMapping=T.NeutralToneMapping; renderer.toneMappingExposure=1.02;
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
  scene.environment=estudi(renderer); scene.environmentIntensity=.8;
  const key=new T.DirectionalLight(0xfff8f0,1.9), rim=new T.DirectionalLight(0xdcebff,.9);
  key.position.set(-5,9,8); rim.position.set(6,4,-7);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.radius=7; key.shadow.bias=-.0004; key.shadow.normalBias=.012;
  const terra=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({color:0x1b2a35,opacity:.24}));
  terra.rotation.x=-Math.PI/2; terra.position.y=-1.735; terra.receiveShadow=true;
  scene.add(model,key,rim,terra);
  const groups=model.children;
  let cut=true, hidden=false, running=false, exploded=0, angle=0, selected='', questions=null, score=0, tries=0;
  let zoom=1, base=1, active=true, request=0, last=0;
  const draw=()=>renderer.render(scene,camera);
  controls.addEventListener('change',draw);
  function fit(reset=false) {
    zoom=reset ? 1 : camera.position.length()/base;
    base=Math.max(4.5+exploded,(6.9+15.2*exploded)/camera.aspect)/.51;
    if(reset) camera.position.set(-.42,.24,1);
    camera.position.setLength(Math.max(2,Math.min(220,base*zoom)));
    controls.update(); draw();
  }
  function resize() {
    const w=view.clientWidth,h=view.clientHeight;
    if(!w||!h)return;
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();fit();
  }
  camera.position.set(-.42,.24,1).normalize();
  new ResizeObserver(resize).observe(view);
  resize();
  function update() {
    for(const mesh of groups) {
      const {part,dx,dy,cut:section,spin}=mesh.userData;
      mesh.visible=!(section && cut) && !(hidden && ['body','term','guard','cap'].includes(part));
      mesh.position.set(dx*exploded,dy*exploded,0);
      mesh.rotation.x=angle*spin;
      for(const {material:m} of mesh.children){ // la peça triada s’il·lumina i la resta s’enfosqueix
        m.userData.color??=m.color.clone();
        m.color.copy(m.userData.color).multiplyScalar(selected&&part!==selected?.42:1);
        m.emissive.setHex(0xff9a1f);m.emissiveIntensity=part===selected?.22:0;
      }
    }
    const ample=3.4+9*exploded, c=key.shadow.camera; // l’ombra cobreix també la vista especejada
    if(c.right!==ample){c.left=-ample;c.right=ample;c.top=ample*.75;c.bottom=-ample*.75;c.near=1;c.far=30;c.updateProjectionMatrix();}
    el('state').textContent=exploded ? 'Vista especejada' : running ? 'En marxa' : 'Aturat';
    el('run').textContent=running?'Ⅱ Atura':'▶ Engega';
    el('run').disabled=exploded>0;
    el('hide').setAttribute('aria-pressed',hidden);
    el('cut').setAttribute('aria-pressed',cut);
    slide.value=Math.round(exploded*100);
    root.querySelector('output').value=slide.value+' %';
    draw();
  }
  function tick(now) {
    request=0;
    if(!active||!running)return;
    angle+=Math.min(.06,(now-last)/1000)*2.5*Number(el('speed').value);
    last=now;update();request=requestAnimationFrame(tick);
  }
  function play() {
    if(request)cancelAnimationFrame(request);
    last=performance.now();request=requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;play()}).observe(view);
  function explain(id) {
    selected=id;select.value=id;
    info.textContent=id ? parts[id].join(' · ') : 'Toca una peça per descobrir-ne la funció.';
    update();
  }
  for(const [id,[name]] of Object.entries(parts))select.add(new Option(name,id));
  select.onchange=()=>{
    const id=select.value;
    if(['body','guard','term','cap'].includes(id))hidden=false;
    if(['rotor','stator','coil','fan','bearing'].includes(id))cut=true;
    explain(id);
  };
  slide.oninput=()=>{
    exploded=slide.value/100;
    if(exploded)running=false;
    fit();update();
    if(!questions&&!selected)info.textContent=exploded?'Toca una peça. Torna al 0 % per engegar el motor.':'Toca una peça per descobrir-ne la funció.';
  };
  el('cut').onclick=()=>{cut=!cut;explain('')};
  el('hide').onclick=()=>{hidden=!hidden;explain('')};
  el('run').onclick=()=>{running=!running;update();play()};
  el('reset').onclick=()=>fit(true);
  function quiz(on) {
    questions=on?Object.keys(parts):null;
    for(const c of [select,slide,el('cut'),el('hide')])c.disabled=on;
    el('quiz').textContent=on?'Acaba la prova':'Autoavaluació';
    selected='';select.value='';hidden=false;cut=!on;running=false;exploded=on?1:0;
    fit(true);update();
    if(!on){explain('');return}
    for(let i=questions.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [questions[i],questions[j]]=[questions[j],questions[i]];
    }
    score=tries=0;ask('');
  }
  function ask(msg) {
    info.textContent=msg+' '+(11-questions.length)+'/10 · Assenyala la peça «'+parts[questions[0]][0]+'».';
  }
  el('quiz').onclick=()=>quiz(!questions);
  const ray=new T.Raycaster();
  let point;
  canvas.addEventListener('pointerdown',e=>{point=[e.clientX,e.clientY]});
  canvas.addEventListener('pointerup',e=>{
    if(!point||Math.hypot(e.clientX-point[0],e.clientY-point[1])>5)return;
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera);
    const id=ray.intersectObjects(groups.filter(m=>m.visible),true)[0]?.object.parent.userData.part;
    if(!questions)return explain(id||'');
    if(!id)return;
    if(id!==questions[0]){tries++;ask('Has triat «'+parts[id][0]+'». Torna-ho a provar.');return}
    if(!tries)score++;
    tries=0;questions.shift();
    if(questions.length)ask('Correcte!');
    else {quiz(false);info.textContent='Prova completada · '+score+' de 10 peces identificades al primer intent.'}
  });
  explain('');
}
