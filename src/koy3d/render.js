import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';

const CinematicGradeShader={
  uniforms:{
    tDiffuse:{value:null},
    uTime:{value:0},
    uVignette:{value:0.28},
    uGrain:{value:0.014}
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
      float lum = dot(c.rgb, vec3(0.299, 0.587, 0.114));
      // Hafif sinematik renk ayrımı: gölgelerde serin gece, aydınlıklarda sıcak kehribar
      vec3 coolShadow = vec3(0.94, 0.99, 1.05);
      vec3 warmHigh = vec3(1.04, 1.00, 0.94);
      c.rgb *= mix(coolShadow, warmHigh, smoothstep(0.15, 0.78, lum));

      float d = distance(vUv, vec2(0.5));
      float vig = mix(1.0, smoothstep(0.92, 0.36, d), uVignette);
      c.rgb *= vig;

      float grain = (gHash(vUv * 960.0 + fract(uTime * 19.3) * 137.0) - 0.5) * uGrain;
      c.rgb = clamp(c.rgb + grain, 0.0, 1.0);
      gl_FragColor = c;
    }
  `
};

export function renderSistemiKur({scene,camera,lamp,moon,dokuLib,baslangicAyar}){
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.08;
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
  let activeSamples=-1;

  function desiredSamples(c){
    if(!renderer.capabilities.isWebGL2)return 0;
    return (c.kalite==='ultra'||c.kalite==='yuksek')?4:0;
  }

  function rebuildComposer(samples){
    if(composer){
      bloomPass?.dispose?.();
      gradePass?.dispose?.();
      composer.dispose();
    }
    hdrTarget?.dispose();

    const dpr=Math.min(window.devicePixelRatio||1,cfg.olcek);
    hdrTarget=new T.WebGLRenderTarget(
      Math.max(1,Math.floor(width*dpr)),
      Math.max(1,Math.floor(height*dpr)),
      {type:T.HalfFloatType,samples}
    );

    composer=new EffectComposer(renderer,hdrTarget);
    composer.setPixelRatio(dpr);
    composer.setSize(width,height);

    const worldPass=new RenderPass(scene,camera);
    composer.addPass(worldPass);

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

    bloomPass=new UnrealBloomPass(new T.Vector2(width,height),0.32,0.28,1.08);
    composer.addPass(bloomPass);

    composer.addPass(new OutputPass());

    gradePass=new ShaderPass(CinematicGradeShader);
    composer.addPass(gradePass);
    activeSamples=samples;
  }

  let total=0,frames=0;
  function boyutlandir(w,h){
    total=frames=0;
    width=Math.max(1,w);
    height=Math.max(1,h);
    const dpr=Math.min(window.devicePixelRatio||1,cfg.olcek);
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
    total=frames=0;
    cfg={...yeniCfg};
    const dpr=Math.min(window.devicePixelRatio||1,cfg.olcek);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width,height);

    const samples=desiredSamples(cfg);
    if(!composer||samples!==activeSamples){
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
      lamp.light.shadow.autoUpdate=true;
      lamp.light.shadow.needsUpdate=true;
    }

    dokuLib.anisotropyUygula(cfg.anisotropy);
  }

  function renderFrame(t,dt=0){
    if(cfg.dinamik&&dt>0){
      total+=dt;
      frames++;
      if(total>=2.5){
        const fps=frames/total,prev=renderer.getPixelRatio();
        const limit=Math.min(window.devicePixelRatio||1,cfg.olcek);
        const next=Math.min(limit,Math.max(.75,prev+(fps<42?-.125:fps>56?.125:0)));
        if(next!==prev){
          renderer.setPixelRatio(next);
          composer?.setPixelRatio(next);
        }
        frames=total=0;
      }
    }
    renderer.info.reset();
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
    composer?.dispose();
    hdrTarget?.dispose();
    renderer.dispose();
  }

  kaliteUygula(cfg);

  return {
    renderer,
    canvas:renderer.domElement,
    boyutlandir,
    kaliteUygula,
    renderFrame,
    getStats,
    temizle
  };
}
