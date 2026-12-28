import * as T from 'three';
import {goruntu} from '../platform/goruntu.js';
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
  const renderer=new T.WebGLRenderer({antialias:!baslangicAyar.post,powerPreference:'high-performance'});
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

  // Kare süresi uzarsa çözünürlük kademe kademe iner, rahatlayınca geri çıkar; ayrıntı ve ışık değişmez.
  let carpan=1,ort=16,bekle=2.5,sayac=0;
  const pikselOrani=()=>Math.min(window.devicePixelRatio||1,cfg.olcek)*carpan;
  function sureBildir(ms){
    if(!Number.isFinite(ms)||ms>1000||ms<=0)return;
    ort+=(Math.min(ms,100)-ort)*.05;bekle-=Math.min(ms,100)/1000;
    if(bekle>0)return;
    const y=ort>23?Math.max(.6,carpan-.12):ort<14.5&&carpan<1?Math.min(1,carpan+.08):carpan;
    if(y===carpan){bekle=2.2;return;}
    carpan=y;bekle=y<1?2.2:4;
    boyutlandir(width,height);
  }

  function desiredSamples(c){
    if(!renderer.capabilities.isWebGL2)return 0;
    return (c.kalite==='ultra'||c.kalite==='yuksek')?4:0;
  }

  function rebuildComposer(samples){
    if(composer){
      bloomPass?.dispose?.();
      gradePass?.dispose?.();
      ortmePass?.dispose();
      ortmePass=null;
      composer.dispose();
    }
    hdrTarget?.dispose();

    const dpr=pikselOrani();
    hdrTarget=new T.WebGLRenderTarget(
      Math.max(1,Math.floor(width*dpr)),
      Math.max(1,Math.floor(height*dpr)),
      {type:T.HalfFloatType,samples,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)}
    );

    composer=new EffectComposer(renderer,hdrTarget);
    composer.setPixelRatio(dpr);
    composer.setSize(width,height);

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
    renderer.setPixelRatio(dpr);
    renderer.setSize(width,height);
    if(composer){
      composer.setPixelRatio(dpr);
      composer.setSize(width,height);
      bloomPass.resolution.set(width,height);
    }
  }

  function kaliteUygula(yeniCfg){
    cfg={...yeniCfg};
    const dpr=pikselOrani();
    renderer.setPixelRatio(dpr);
    renderer.setSize(width,height);

    const samples=desiredSamples(cfg);
    if(!cfg.post){
      if(composer){bloomPass?.dispose();gradePass?.dispose();ortmePass?.dispose();composer.dispose();composer=null;hdrTarget=null;activeSamples=-1;bloomPass=gradePass=ortmePass=null;}
    }else if(!composer||samples!==activeSamples){
      rebuildComposer(samples);
    }else{
      composer.setPixelRatio(dpr);
      composer.setSize(width,height);
      bloomPass.resolution.set(width,height);
    }

    // Ay gölge çözünürlüğü değiştiyse güncelle
    if(moon.shadow.mapSize.x!==cfg.golgeBoyut){
      moon.shadow.mapSize.set(cfg.golgeBoyut,cfg.golgeBoyut);
      if(moon.shadow.map){
        moon.shadow.map.dispose();
        moon.shadow.map=null;
      }
      moon.shadow.needsUpdate=true;
    }

    // El feneri gölgesi ayarı
    const lampShadowChanged=lamp.light.castShadow!==cfg.fenerGolge||lamp.light.shadow.mapSize.x!==cfg.fenerGolgeBoyut;
    lamp.light.castShadow=cfg.fenerGolge;
    if(lamp.light.shadow.mapSize.x!==cfg.fenerGolgeBoyut){
      lamp.light.shadow.mapSize.set(cfg.fenerGolgeBoyut,cfg.fenerGolgeBoyut);
      if(lamp.light.shadow.map){
        lamp.light.shadow.map.dispose();
        lamp.light.shadow.map=null;
      }
    }
    if(lampShadowChanged&&cfg.fenerGolge){
      lamp.light.shadow.needsUpdate=true;
    }

    dokuLib.anisotropyUygula(cfg.anisotropy,renderer);
  }

  function renderFrame(t){
    renderer.info.reset();renderer.toneMappingExposure=1.08*goruntu.parlaklik;
    // Fener gölgesi bir kare arayla yenilenir: göz fark etmez, gölge çizimi yarıya iner
    if(lamp.light.shadow.autoUpdate===false&&lamp.golgeAcik)lamp.light.shadow.needsUpdate=(++sayac&1)===1;
    if(cfg.post&&composer){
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
      moonShadow:moon.shadow.mapSize.x,
      lanternShadow:lamp.light.castShadow?lamp.light.shadow.mapSize.x:0
    };
  }

  function temizle(){
    bloomPass?.dispose?.();
    gradePass?.dispose?.();
    ortmePass?.dispose();
    composer?.dispose();
    hdrTarget?.dispose();
    renderer.dispose();
  }

  kaliteUygula(cfg);

  return {
    renderer,
    /** Dünyanın çizildiği hedef: gölgelendirici bu hedefin renk uzayına göre derlenir. */
    hedef:()=>cfg.post?hdrTarget:null,
    canvas:renderer.domElement,
    boyutlandir,
    kaliteUygula,
    renderFrame,
    sureBildir,
    fotografCek,
    getStats,
    temizle
  };
}
