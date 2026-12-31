// Escena i controls comuns dels motors 3D. Les dades de cada grup indiquen el moviment, la secció i l’especejament.
import * as T from './three.js';

/** Reflexos de caixes de llum. */
function estudi(renderer) {
  const s = new T.Scene(), caixaLlum = (w, h, p, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: 2 })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new T.Mesh(new T.BoxGeometry(24, 16, 24), new T.MeshBasicMaterial({ color: 0x747d83, side: T.BackSide })));
  caixaLlum(12, 6, [0, 7.5, 2], 5); caixaLlum(3, 9, [-10, 2, 5], 5); caixaLlum(5, 5, [9, 3, 7], 2.6); caixaLlum(16, 5, [0, 1, 11], 1.7); caixaLlum(12, 3, [0, 4, -11], 2.5);
  const g = new T.PMREMGenerator(renderer), t = g.fromScene(s, .025).texture; g.dispose(); return t;
}

export function munta(root, { crea, parts, amaga, terra: yTerra = -1.735, alçada = 4.5, alimentacio, id: nomSim, alt = 'Motor tridimensional' }) {
  root.textContent = 'Carregant el motor…';
  let renderer, model;
  try {
    renderer = new T.WebGLRenderer({antialias:true, alpha:true});
    model = crea();
  } catch {
    renderer?.dispose();
    root.innerHTML = 'No s’ha pogut obrir el model. Comprova que el navegador admet WebGL 2.';
    return;
  }
  root.innerHTML = `
  <div class="mot3">
    <div class="m-view"><span class="m-state"></span><button class="m-reset">Restableix la vista</button>
      <button type="button" class="m-full">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path/></svg>
      </button>
    </div>
    <div class="m-tools">
      <button class="m-run">▶ Engega</button>
      <label>Velocitat <select class="m-speed"><option value=".25">¼×</option><option value=".5">½×</option><option value="1" selected>1×</option><option value="2">2×</option></select></label>
      <button class="m-cut" aria-pressed="true">Vista en secció</button>
      <button class="m-hide" aria-pressed="false">${amaga.nom}</button>
      ${alimentacio ? `<label>Alimentació <select class="m-supply">${alimentacio.map(([n], i) => `<option value="${i}">${n}</option>`).join('')}</select></label>` : ''}
    </div>
    <label class="m-slide">Especejament <input type="range" min="0" max="100" value="0"><output>0 %</output></label>
    <div class="m-tools"><select class="m-select" aria-label="Selecciona una peça"><option value="">Tria una peça…</option></select><button class="m-quiz">Autoavaluació</button></div>
    <div class="m-info" role="status"></div>
    <small>Arrossega amb un dit per girar la vista i amb dos per desplaçar-la. Separa o ajunta els dits o fes servir la roda per ajustar el zoom. Gir a velocitat reduïda. <a href="../simuladors/${nomSim}.html" target="_blank" rel="noopener">Obre en una pestanya nova ↗</a></small>
  </div>`;
  const el = name => root.querySelector('.m-'+name);
  const view=el('view'), slide=root.querySelector('input'), select=el('select'), info=el('info');
  const sim=root.querySelector('.mot3'), full=el('full');
  function actualitzaPantalla() {
    const activa=document.fullscreenElement===sim || sim.classList.contains('m-expanded');
    full.title=activa?'Surt de la pantalla completa':'Pantalla completa';
    full.setAttribute('aria-label',full.title);
    full.querySelector('path').setAttribute('d',activa
      ? 'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5'
      : 'M8 3H3v5m18 0V3h-5M3 16v5h5m8 0h5v-5');
  }
  sim.addEventListener('fullscreenchange',actualitzaPantalla);
  actualitzaPantalla();
  full.onclick=async()=>{
    if(document.fullscreenElement===sim) return document.exitFullscreen();
    if(document.fullscreenEnabled && !sim.classList.contains('m-expanded')) {
      try { await sim.requestFullscreen(); return; }
      catch { /* Si el navegador ho impedeix, ocupem la finestra. */ }
    }
    sim.classList.toggle('m-expanded');
    actualitzaPantalla();
  };
  sim.addEventListener('keydown',e=>{
    if(e.key==='Escape' && sim.classList.contains('m-expanded')) {
      sim.classList.remove('m-expanded');
      actualitzaPantalla();
    }
  });
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(33,1,.05,180);
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-label',alt+'. També pots seleccionar peces amb el menú.');
  view.append(canvas);
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));
  const controls=new T.OrbitControls(camera,canvas);
  // OrbitControls: un dit gira la vista i dos permeten desplaçar-la i fer zoom.
  controls.minDistance=2; controls.maxDistance=220;
  // Il·luminació d’estudi: reflexos de caixes de llum, una llum principal amb ombra i una de contra
  renderer.toneMapping=T.NeutralToneMapping; renderer.toneMappingExposure=1.02;
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
  scene.environment=estudi(renderer); scene.environmentIntensity=.8;
  const key=new T.DirectionalLight(0xfff8f0,1.9), rim=new T.DirectionalLight(0xdcebff,.9);
  key.position.set(-5,9,8); rim.position.set(6,4,-7);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.radius=7; key.shadow.bias=-.0004; key.shadow.normalBias=.012;
  const terra=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({color:0x1b2a35,opacity:.24}));
  terra.rotation.x=-Math.PI/2; terra.position.y=yTerra; terra.receiveShadow=true;
  scene.add(model,key,rim,terra);
  const total=Object.keys(parts).length;
  const groups=model.children;
  let cut=true, hidden=false, running=false, exploded=0, angle=0, selected='', questions=null, score=0, tries=0;
  let sentit=1;
  let zoom=1, base=1, active=true, request=0, last=0;
  const draw=()=>renderer.render(scene,camera);
  controls.addEventListener('change',draw);
  function fit(reset=false) {
    zoom=reset ? 1 : controls.getDistance()/base;
    base=Math.max(alçada+exploded,(6.9+15.2*exploded)/camera.aspect)/.51;
    if(reset) {
      controls.target.set(0,0,0);
      camera.position.set(-.42,.24,1);
    } else camera.position.sub(controls.target);
    camera.position.setLength(Math.max(2,Math.min(220,base*zoom))).add(controls.target);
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
      mesh.visible=!(section && cut) && !(hidden && amaga.peces.includes(part));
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
    angle+=sentit*Math.min(.06,(now-last)/1000)*2.5*Number(el('speed').value);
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
    if(amaga.peces.includes(id))hidden=false; else if(id)cut=true;
    explain(id);
  };
  slide.oninput=()=>{
    exploded=slide.value/100;
    if(exploded)running=false;
    fit();update();
    if(!questions&&!selected)info.textContent=exploded?'Toca una peça. Torna al 0 % per engegar el motor.':'Toca una peça per descobrir-ne la funció.';
  };
  if(alimentacio)el('supply').onchange=()=>{
    const [,dir,text]=alimentacio[el('supply').value];
    sentit=dir;if(!questions){explain('');info.textContent=text}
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
    info.textContent=msg+' '+(total+1-questions.length)+'/'+total+' · Assenyala la peça «'+parts[questions[0]][0]+'».';
  }
  el('quiz').onclick=()=>quiz(!questions);
  const ray=new T.Raycaster();
  let point;
  canvas.addEventListener('pointerdown',e=>{point=e.isPrimary && e.button===0 ? e : null});
  canvas.addEventListener('pointercancel',()=>{point=null});
  canvas.addEventListener('pointerup',e=>{
    const start=point;
    point=null;
    if(start?.pointerId!==e.pointerId||Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>5)return;
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera);
    const id=ray.intersectObjects(groups.filter(m=>m.visible),true)[0]?.object.parent.userData.part;
    if(!questions)return explain(id||'');
    if(!id)return;
    if(id!==questions[0]){tries++;ask('Has triat «'+parts[id][0]+'». Torna-ho a provar.');return}
    if(!tries)score++;
    tries=0;questions.shift();
    if(questions.length)ask('Correcte!');
    else {quiz(false);info.textContent='Prova completada · '+score+' de '+total+' peces identificades al primer intent.'}
  });
  explain('');
}
