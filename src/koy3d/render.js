import * as T from 'three';
import {goruntu} from '../platform/goruntu.js';
import {kaliteGecisiKur} from './kalite-gecis.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {OrtmePass} from './ortme.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';

const CinematicGradeShader={
  uniforms:{
    tDiffuse:{value:null},
    uTime:{value:0},
    uVignette:{value:0.21},
    uGrain:{value:0.008}
  },
  vertexShader:`
    varying vec2 vUv;
    void main(){
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uVignette;
    uniform float uGrain;
    varying vec2 vUv;

    float gHash(vec2 p){
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      float lum = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      // Hafif sinematik renk ayrımı: gölgelerde serin gece, aydınlıklarda sıcak kehribar
      vec3 coolShadow = vec3(0.95, 1.00, 1.035);
      vec3 warmHigh = vec3(1.035, 1.00, 0.96);
      c.rgb *= mix(coolShadow, warmHigh, smoothstep(0.15, 0.78, lum));

      float d = distance(vUv, vec2(0.5));
      float vig = mix(1.0, 1.0 - smoothstep(0.36, 0.92, d), uVignette);
      c.rgb = mix(vec3(lum),c.rgb,.94)*vig;

      float grain = (gHash(vUv * 960.0 + fract(uTime * 19.3) * 137.0) - 0.5) * uGrain;
      c.rgb = clamp(c.rgb + grain, 0.0, 1.0);
      gl_FragColor = c;
    }
  `
};

export function renderSistemiKur({scene,camera,lamp,moon,dokuLib,baslangicAyar}){
  // All quality levels use one stable shader/target topology. LOW still
  // skips every expensive effect; keeping the target format fixed avoids
  // recompiling every wall, prop and character when activating HDR.
  const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
  renderer.debug.checkShaderErrors=Boolean(import.meta.env?.DEV); // her programda ekran kartını bekletir
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=true;
  renderer.info.autoReset=false;

  let cfg={...baslangicAyar};
  let width=window.innerWidth||1280;
  let height=window.innerHeight||720;
  let composer=null;
  let hdrTarget=null;
  let bloomPass=null;
  let gradePass=null;
  let ortmePass=null;
  let activeSamples=-1;
  const fenerOto=lamp.light.shadow.autoUpdate;
  let kaliteDinle=()=>{};

  // Kare süresi uzarsa çözünürlük kademe kademe iner, rahatlayınca geri çıkar; ayrıntı ve ışık değişmez.
  let carpan=1,ort=16,bekle=2.5,sayac=0;
  const pikselOrani=()=>Math.min(cfg.olcek,Math.sqrt(3600000/(width*height)))*carpan;
  function sureBildir(ms){
    if(!Number.isFinite(ms)||ms<=0)return;
    ort+=(Math.min(ms,100)-ort)*.05;
    if(gecis.durum){
      // Honor the existing adaptive resolution budget while moving up. Change
      // the multiplier only here; the queued resolution stage does allocation.
      if(ort>35)carpan=Math.max(.6,carpan-.035);
      return;
    }
    if(ms>1000)return;bekle-=Math.min(ms,100)/1000;
    if(bekle>0)return;
    const y=ort>23?Math.max(.6,carpan-.12):ort<14.5&&carpan<1?Math.min(1,carpan+.08):carpan;
    if(y===carpan){bekle=2.2;return;}
    carpan=y;bekle=y<1?2.2:4;
    boyutlandir(width,height);
  }

  function desiredSamples(c){
    if(!renderer.capabilities.isWebGL2)return 0;
    // Four-sample HDR is expensive on 2K/4K displays; retain a full-size
    // image instead of allocating hundreds of MB of extra multisample buffers.
    if(!['ultra','yuksek'].includes(c.kalite))return 0;
    const pixels=width*height*renderer.getPixelRatio()**2;
    return Math.min(renderer.capabilities.maxSamples||0,pixels<1200000?4:pixels<2600000?2:0);
  }

  function rebuildComposer(samples){
    composerKapat();

    const dpr=pikselOrani();
    hdrTarget=new T.WebGLRenderTarget(
      Math.max(1,Math.floor(width*dpr)),
      Math.max(1,Math.floor(height*dpr)),
      {type:T.HalfFloatType,samples,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)}
    );

    composer=new EffectComposer(renderer,hdrTarget);
    composer.setSize(width,height);
    composer.setPixelRatio(dpr);

    const worldPass=new RenderPass(scene,camera);
    composer.addPass(worldPass);
    ortmePass=new OrtmePass(camera);
    composer.addPass(ortmePass);

    // İkinci sahne (el + fener) aynı HDR tamponda derinliği sıfırlayıp üzerine çizilir.
    const lampPass=new RenderPass(lamp.scene,lamp.camera);
    lampPass.clear=false;
    lampPass.clearDepth=false;
    const origRender=lampPass.render.bind(lampPass);
    lampPass.render=(r,writeBuf,readBuf,dt,mask)=>{
      r.setRenderTarget(lampPass.renderToScreen?null:readBuf);
      r.clearDepth();
      origRender(r,writeBuf,readBuf,dt,mask);
    };
    composer.addPass(lampPass);

    bloomPass=new UnrealBloomPass(new T.Vector2(width,height),0.214,0.245,1.16);
    composer.addPass(bloomPass);

    composer.addPass(new OutputPass());

    gradePass=new ShaderPass(CinematicGradeShader);
    composer.addPass(gradePass);
    activeSamples=samples;
  }

  function boyutlandir(w,h){
    width=Math.max(1,w);
    height=Math.max(1,h);
    const dpr=pikselOrani();
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
    const size=renderer.getSize(new T.Vector2());
    if(renderer.getPixelRatio()!==dpr)renderer.setPixelRatio(dpr);
    if(size.x!==width||size.y!==height)renderer.setSize(width,height);
    if(composer){
      composer.setPixelRatio(dpr);
      if(size.x!==width||size.y!==height)composer.setSize(width,height);
      bloomPass.resolution.set(width*dpr,height*dpr);
    }
  }

  function composerKapat(){
    if(!composer)return;
    for(const pass of composer.passes)pass.dispose?.();composer.dispose();
    composer=null;hdrTarget=null;activeSamples=-1;bloomPass=gradePass=ortmePass=null;
  }
  function golgeBoyutu(light,boyut){
    if(light.shadow.mapSize.x===boyut)return;
    light.shadow.mapSize.set(boyut,boyut);light.shadow.map?.dispose();light.shadow.map=null;
    light.shadow.needsUpdate=true;
  }
  function msaa(samples){
    if(!composer||samples===activeSamples)return;
    for(const hedef of [composer.renderTarget1,composer.renderTarget2]){
      hedef.dispose();hedef.samples=samples;
    }
    activeSamples=samples;
  }
  function uygula(k,v,son){
    cfg[k]=v;
    if(k==='golgeBoyut')golgeBoyutu(moon,v);
    else if(k==='fenerGolgeBoyut')golgeBoyutu(lamp.light,v);
    else if(k==='fenerGolge')fenerGolgeUygula(v);
    else if(k==='olcek')boyutlandir(width,height);
    else if(k==='post')ortmePass.enabled=v;
    else if(k==='postBloom')bloomPass.enabled=v;
    else if(k==='postGrade')gradePass.enabled=v;
    if(son){cfg={...son};msaa(desiredSamples(cfg));}
    kaliteDinle({...cfg},k);
  }
  function fenerGolgeUygula(v){
    // Keep the number of shadow-casting lights constant; the shadow shader
    // is compiled during the existing loading screen. LOW does not update or
    // contribute dynamic spot shadows.
    lamp.light.castShadow=true;
    lamp.light.shadow.intensity=v?1:0;
    lamp.light.shadow.autoUpdate=v&&fenerOto;
    lamp.light.shadow.needsUpdate=Boolean(v);
  }
  const gecis=kaliteGecisiKur({oku:()=>({...cfg}),uygula,
    doku:v=>dokuLib.anisotropyParca(v,renderer),bitir:()=>{bekle=2.5;ort=16;carpan=Math.min(1,renderer.getPixelRatio()/Math.min(cfg.olcek,Math.sqrt(3600000/(width*height))));}});
  function kaliteUygula(yeniCfg,dinle=()=>{}){
    kaliteDinle=dinle;
    gecis.basla(yeniCfg);
  }
  // Initial creation is behind the existing loading curtain. Later changes are phased.
  function ilkKalite(){
    renderer.setPixelRatio(pikselOrani());renderer.setSize(width,height);
    rebuildComposer(desiredSamples(cfg));
    ortmePass.enabled=bloomPass.enabled=gradePass.enabled=Boolean(cfg.post);
    golgeBoyutu(moon,cfg.golgeBoyut);golgeBoyutu(lamp.light,cfg.fenerGolgeBoyut);
    fenerGolgeUygula(cfg.fenerGolge);
    dokuLib.anisotropyUygula(cfg.anisotropy,renderer);
  }

  function renderFrame(t){
    renderer.info.reset();renderer.toneMappingExposure=1.08*goruntu.parlaklik;
    // Fener gölgesi bir kare arayla yenilenir: göz fark etmez, gölge çizimi yarıya iner
    if(cfg.fenerGolge&&lamp.light.shadow.autoUpdate===false&&lamp.golgeAcik)lamp.light.shadow.needsUpdate=(++sayac&1)===1;
    if(composer){
      gradePass.uniforms.uTime.value=t;
      composer.render();
    }else{
      renderer.autoClear=false;
      renderer.clear();
      renderer.render(scene,camera);
      renderer.clearDepth();
      renderer.render(lamp.scene,lamp.camera);
    }
  }

  // Delil fotoğrafı: aynı sahne, elde fener yokken, verilen açıdan tek kare. Oyun döngüsü üstüne çizer.
  const foto={p:new T.Vector3(),q:new T.Quaternion()};
  function fotografCek({konum,hedef,fov=38},w=1040,h=780){
    const v=camera.view?{...camera.view}:null,eski=camera.fov,el=lamp.scene.visible;
    foto.p.copy(camera.position);foto.q.copy(camera.quaternion);
    camera.position.copy(konum);camera.lookAt(hedef);camera.fov=fov;camera.view=null;camera.updateProjectionMatrix();
    lamp.scene.visible=false;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    try{
      sayac=0;renderFrame(1.7);
      const k=renderer.domElement,o=w/h,sw=Math.min(k.width,k.height*o),sh=sw/o;
      c.getContext('2d',{willReadFrequently:true}).drawImage(k,(k.width-sw)/2,(k.height-sh)/2,sw,sh,0,0,w,h);
    }finally{
      camera.position.copy(foto.p);camera.quaternion.copy(foto.q);camera.fov=eski;camera.view=v;camera.updateProjectionMatrix();camera.updateMatrixWorld();
      lamp.scene.visible=el;
    }
    return c;
  }

  function getStats(){
    const info=renderer.info;
    return {
      calls:info.render.calls,
      triangles:info.render.triangles,
      geometries:info.memory.geometries,
      textures:info.memory.textures,
      programs:info.programs?.length??0,
      dpr:renderer.getPixelRatio(),
      post:Boolean(cfg.post),
      quality:cfg.kalite,
      transition:gecis.durum,
      moonShadow:moon.shadow.mapSize.x,
      lanternShadow:cfg.fenerGolge?lamp.light.shadow.mapSize.x:0
    };
  }

  function temizle(){
    composerKapat();
    renderer.dispose();
  }

  ilkKalite();

  return {
    renderer,
    /** Dünyanın çizildiği hedef: gölgelendirici bu hedefin renk uzayına göre derlenir. */
    hedef:()=>hdrTarget,
    canvas:renderer.domElement,
    boyutlandir,
    kaliteUygula,
    kaliteAdim:ms=>gecis.kare(ms),
    get kaliteGecisi(){return gecis.durum;},
    renderFrame,
    sureBildir,
    fotografCek,
    getStats,
    temizle
  };
}
