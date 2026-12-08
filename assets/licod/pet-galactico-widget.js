import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/**
 * Mascote galáctico sem esfera, com cabeça limitada, olhar interativo, asas batendo e partículas 0/1.
 * Uma versão 2.5D/3D texturizada: a malha não contém olhos anatômicos nem blend shapes faciais reais.
 * @param {HTMLElement} stage Contêiner DOM com position:relative.
 * @param {{modelUrl?:string, onReady?:(controller:object)=>void}} options
 */
export function mountPetGalactico(stage, options = {}) {
  if (!stage) throw new Error('O contêiner do Pet Galáctico não foi encontrado.');
  const url = options.modelUrl ?? new URL('./pet_galactico_cabeca_corrigida.glb', import.meta.url).href;
  const view = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
  camera.position.set(0, 0, 6.8);
  camera.lookAt(0, 0, 0);
  const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.65;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'pet-3d-canvas';
  renderer.domElement.setAttribute('aria-hidden','true');
  renderer.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;';
  stage.appendChild(renderer.domElement);
  const binaryCanvas = document.createElement('canvas');
  binaryCanvas.setAttribute('aria-hidden','true');
  binaryCanvas.className = 'pet-binary-canvas';
  binaryCanvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
  stage.appendChild(binaryCanvas);
  const ctx = binaryCanvas.getContext('2d');
  view.add(new THREE.AmbientLight(0xffffff, 2.4));
  const key = new THREE.DirectionalLight(0xf4e8ff, 2.3);
  key.position.set(-3, 4, 5); view.add(key);
  const rim = new THREE.DirectionalLight(0x57dbff, 1.5);
  rim.position.set(4, 2, -4);view.add(rim);
  let head, leftWing, rightWing, mixer, model;
  let eyes = [];
  let particlesEnabled=true;
  let inViewport=true;
  let frameId;
  const visibilityObserver=new IntersectionObserver(entries=>{inViewport=entries[0].isIntersecting;});
  visibilityObserver.observe(stage);
  let isDestroyed=false;
  let emissionAccum=0;
  let width=0,height=0;
  const clock = new THREE.Clock();
  const gaze={x:0,y:0},target={x:0,y:0};
  const particles=[];
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  function resize(){
    if (isDestroyed) return;
    const rect=stage.getBoundingClientRect();
    width=Math.max(1,rect.width); height=Math.max(1,rect.height);
    camera.aspect=width/height;
    camera.position.z=width/height<.95?9.0:width/height<1.3?7.7:6.8;
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
    const dpr=Math.min(window.devicePixelRatio||1,2);
    binaryCanvas.width=Math.floor(width*dpr);binaryCanvas.height=Math.floor(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  const resizeObserver=new ResizeObserver(resize);
  resizeObserver.observe(stage);resize();
  // O avatar acompanha o cursor mesmo fora do quadrado em que está desenhado.
  function onPointer(e){
    const b=stage.getBoundingClientRect();
    const nx=(e.clientX-(b.left+b.width/2))/(b.width*.65);
    const ny=((b.top+b.height/2)-e.clientY)/(b.height*.65);
    target.x=THREE.MathUtils.clamp(nx,-1,1);
    target.y=THREE.MathUtils.clamp(ny,-1,1);
  }
  function onLeave(){ target.x=0;target.y=0; }
  window.addEventListener('pointermove',onPointer,{passive:true});
  window.addEventListener('pointerdown',onPointer,{passive:true});
  window.addEventListener('blur',onLeave);

  const controller={
    setBinaryParticles(value){ particlesEnabled=Boolean(value); },
    destroy(){
      if(isDestroyed) return;
      isDestroyed=true;
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove',onPointer);
      window.removeEventListener('pointerdown',onPointer);
      window.removeEventListener('blur',onLeave);
      renderer.domElement.remove();binaryCanvas.remove();renderer.dispose();
      const textures=new Set();
      view.traverse(node=>{
        node.geometry?.dispose();
        const materials=Array.isArray(node.material)?node.material:[node.material];
        for(const material of materials){
          if(!material) continue;
          for(const value of Object.values(material)) if(value?.isTexture) textures.add(value);
          material.dispose();
        }
      });
      textures.forEach(texture=>texture.dispose());
    }
  };
  new GLTFLoader().load(url, gltf=>{
    if(isDestroyed) return;
    model=gltf.scene;view.add(model);
    head=model.getObjectByName('HEAD_PIVOT');
    leftWing=model.getObjectByName('Wing_Pivot_L');
    rightWing=model.getObjectByName('Wing_Pivot_R');
    if(!head||!leftWing||!rightWing){
      stage.dispatchEvent(new CustomEvent('petgalactico:error')); return;
    }
    eyes=['L','R'].map(side=>{
      const pupil=model.getObjectByName('Eye_Tracker_'+side);
      const shine=model.getObjectByName('Eye_Glint_'+side);
      return {pupil,shine,pupilBase:pupil?.position.clone(),shineBase:shine?.position.clone()};
    });
    const mouthNode=model.getObjectByName('Mouth_Smile_Control');
    if(mouthNode) mouthNode.visible=false;
    if(gltf.animations.length){
      mixer=new THREE.AnimationMixer(model);
      mixer.clipAction(gltf.animations.find(a=>a.name==='Bater_Asas_Voo')??gltf.animations[0]).play();
    }
    if(typeof options.onReady==='function')options.onReady(controller);
  },undefined, e=>{
    console.error('Não foi possível carregar o arquivo GLB:',url,e);
    stage.dispatchEvent(new CustomEvent('petgalactico:error',{detail:e}));
  });

  function wingTip(wing,sign){
    if(!wing) return null;
    wing.updateWorldMatrix(true,false);
    const p=wing.localToWorld(new THREE.Vector3(sign*1.15,.92,.04)).project(camera);
    return {x:(p.x*.5+.5)*width, y:(.5-p.y*.5)*height};
  }
  function spawnBinary(){
    if(!particlesEnabled||!leftWing||!rightWing||reduceMotion)return;
    for(const [w,sign] of [[leftWing,-1],[rightWing,1]]){
      const point=wingTip(w,sign); if(!point) continue;
      for(let i=0;i<2;i++) particles.push({
        x:point.x+(Math.random()-.5)*10, y:point.y+(Math.random()-.5)*10,
        vx:sign*(10+Math.random()*32),vy:-16-Math.random()*33,
        life:1.0+Math.random()*.65,
        char:Math.random()>.5?'1':'0',
        size:11+Math.random()*7,
        fill:Math.random()>.5?'#69f9ff':'#fb8aff'
      });
    }
    if(particles.length>120)particles.splice(0,particles.length-120);
  }
  function drawBinary(dt){
    ctx.clearRect(0,0,width,height);
    emissionAccum+=dt;
    if(emissionAccum>.075){spawnBinary();emissionAccum=0;}
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
      if(p.life<=0){particles.splice(i,1);continue;}
      ctx.globalAlpha=Math.min(1,p.life/.45)*.85;
      ctx.fillStyle=p.fill;ctx.shadowColor=p.fill;ctx.shadowBlur=13;
      ctx.font=`600 ${p.size}px monospace`;
      ctx.fillText(p.char,p.x,p.y);
    }
    ctx.shadowBlur=0;ctx.globalAlpha=1;
  }
  function animate(){
    if(isDestroyed) return;
    frameId=requestAnimationFrame(animate);
    if(document.hidden||!inViewport){clock.getDelta();return;}
    const dt=Math.min(clock.getDelta(),.05);
    gaze.x=THREE.MathUtils.damp(gaze.x,reduceMotion?0:target.x,6.0,dt);
    gaze.y=THREE.MathUtils.damp(gaze.y,reduceMotion?0:target.y,6.0,dt);
    if(head){
      head.rotation.y=THREE.MathUtils.damp(head.rotation.y,THREE.MathUtils.clamp(gaze.x*.23,-.28,.28),6.5,dt);
      head.rotation.x=THREE.MathUtils.damp(head.rotation.x,THREE.MathUtils.clamp(-gaze.y*.17,-.20,.20),6.5,dt);
      // Não redefinir a posição absoluta: os olhos já têm posição inicial própria no GLB.
      for(const eye of eyes){
        if(eye.pupil&&eye.pupilBase){
          eye.pupil.position.x=THREE.MathUtils.damp(eye.pupil.position.x,eye.pupilBase.x+gaze.x*.078,8,dt);
          eye.pupil.position.y=THREE.MathUtils.damp(eye.pupil.position.y,eye.pupilBase.y+gaze.y*.05,8,dt);
        }
        if(eye.shine&&eye.shineBase){
          eye.shine.position.x=THREE.MathUtils.damp(eye.shine.position.x,eye.shineBase.x+gaze.x*.055,8,dt);
          eye.shine.position.y=THREE.MathUtils.damp(eye.shine.position.y,eye.shineBase.y+gaze.y*.045,8,dt);
        }
      }

    }
    if(mixer && !reduceMotion) mixer.update(dt);
    drawBinary(dt);
    renderer.render(view,camera);
  }
  animate();
  return controller;
}
