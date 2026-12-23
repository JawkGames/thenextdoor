import {kaynaklariAc} from '../arayuz/kaynaklar.js';
import {saatSesi} from '../arayuz/ofisHava.js';
import {parcaIzleri} from './eskime.js';
import {hatiraKur} from './hatira.js';
import {tahtaTakibi} from './ahsap.js';
import * as T from 'three';
import {village} from './koy.js';
import {lantern} from './lamba.js';
import {dokuKutuphanesi,ortamHaritasiUret} from './dokular.js';
import {PRESETLER,ayarlariOku,ayarlariYaz,presetUygula} from './ayarlar.js';
import {atmosferKur} from './atmosfer.js';
import {renderSistemiKur} from './render.js';
import {etkilesimKur} from './etkilesim.js';
import {belgeUIOlustur} from './belgeUI.js';
import {ses3dKur,yuzeyBul} from './ses3d.js';
import {bolgeBul} from './yerlesim.js';
import './koy.css';

export function koySahnesi({cikis,dosya,baskaVaka,gecis,ortam=()=>{}}){
  let cfg=ayarlariOku();

  const root=document.createElement('section');
  root.className='gece3d';
  root.innerHTML=`
    <div class="nisan" aria-hidden="true"></div>
    <div class="kapi" hidden>E &ensp; Kapıyı aç</div>
    <div class="rehber">W A S D&ensp; Yürü&ensp; ·&ensp; Fare&ensp; Bak&ensp; ·&ensp; Shift&ensp; Yavaş yürü&ensp; ·&ensp; E&ensp; Etkileşim&ensp; ·&ensp; J / Tab&ensp; Defter&ensp; ·&ensp; F&ensp; Gaz lambası&ensp; ·&ensp; Q&ensp; Geçmişe tut&ensp; ·&ensp; Esc&ensp; Duraklat / Grafik</div>
    <div class="dur" hidden>
      <div class="dur-kart">
        <small>SARIKUYU&ensp; /&ensp; 1943</small>
        <h2>Gece yürüyüşü</h2>
        <div class="dur-eylemler">
          <button type="button" data-eylem="devam">Devam et</button>
          <button type="button" data-eylem="vaka">Başka vaka</button>
          <button type="button" data-eylem="menu">Ana menü</button>
          <button type="button" data-eylem="kaynaklar">Kaynaklar</button>
        </div>
        <div class="grafik-kutu">
          <div class="grafik-baslik">GÖRÜNTÜ KALİTESİ</div>
          <div class="preset-satir">
            ${Object.values(PRESETLER).map(p=>`<button type="button" class="preset-btn" data-preset="${p.kalite}">${p.ad}</button>`).join('')}
          </div>
          <div class="ayar-izgara">
            <label class="ayar-satir">
              <span>Dinamik Fener Gölgesi</span>
              <input type="checkbox" data-ayar="fenerGolge">
            </label>
            <label class="ayar-satir">
              <span>HDR Bloom &amp; Tonlama</span>
              <input type="checkbox" data-ayar="post">
            </label>
            <label class="ayar-satir">
              <span>Gece Yağmuru</span>
              <input type="checkbox" data-ayar="yagmur">
            </label>
            <label class="ayar-satir">
              <span>Çözünürlük Ölçeği</span>
              <select data-ayar="olcek">
                <option value="1">1.0x</option>
                <option value="1.25">1.25x</option>
                <option value="1.5">1.5x</option>
                <option value="2">2.0x</option>
              </select>
            </label>
          </div>
        </div>
      </div>
    </div>
    <div class="yukle">Sarıkuyu’ya giriliyor…</div>
  `;

  const reticle=root.querySelector('.nisan');
  const hint=root.querySelector('.kapi');
  const pause=root.querySelector('.dur');
  const help=root.querySelector('.rehber');
  const loading=root.querySelector('.yukle');
  const resume=root.querySelector('[data-eylem="devam"]');
  const exit=root.querySelector('[data-eylem="menu"]');
  const presetBtns=[...root.querySelectorAll('[data-preset]')];
  const chkShadow=root.querySelector('[data-ayar="fenerGolge"]');
  const chkPost=root.querySelector('[data-ayar="post"]');
  const chkRain=root.querySelector('[data-ayar="yagmur"]');
  const selScale=root.querySelector('[data-ayar="olcek"]');

  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(66,1,0.045,190);
  // Referans 1 açılışı: sol önde masa & bankacı lambası, ortada kapı & yağmurlu pencereler, sağda pano & el feneri
  camera.position.set(-1.92,1.92,19.39);
  camera.rotation.order='YXZ';
  camera.rotation.y=-.365;
  camera.rotation.x=-.301;

  const uniforms={
    uTime:{value:0},
    uRain:{value:cfg.yagmur?1:0},
    uMoonDir:{value:new T.Vector3(-0.32,0.36,-0.87).normalize()},
    uLampPos:{value:new T.Vector3()},
    uLampOn:{value:1},
    uFlicker:{value:1},
    uWellLightPos:{value:new T.Vector3(0.05,1.98,-0.86)}
  };

  const manager=new T.LoadingManager();
  let ilkKare=true,masada=true;
  if(gecis)manager.onProgress=(_,adet,toplam)=>gecis.ilerle(adet/toplam);
  const loader=new T.TextureLoader(manager);
  const dokuLib=dokuKutuphanesi(loader,cfg.anisotropy,cfg.kalite==='dusuk');

  const world=village(scene,loader,{
    mats:dokuLib.mats,
    uniforms,
    tabelaUret:dokuLib.tabelaUret,
    pbr:dokuLib.pbr,
    registerMat:dokuLib.registerMat,
    registerTex:dokuLib.registerTex
  });

  let worldEnv=null;
  let lampEnv=null;
  const events=new AbortController(),keys=new Set();
  const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:events.signal});

  let inside=true,modalOpen=false,currentZone='ofis';
  let active=true,ready=false,locked=false,on=true,t=0,last=0,distance=0,nextStep=0,motion=0,yawDeltaAccum=0;

  const lamp=lantern({
    mats:dokuLib.mats,
    uniforms,
    registerMat:dokuLib.registerMat,
    registerTex:dokuLib.registerTex
  });
  scene.add(lamp.light);

  const pipeline=renderSistemiKur({
    scene,
    camera,
    lamp,
    moon:world.moon,
    dokuLib,
    baslangicAyar:cfg
  });
  root.prepend(pipeline.canvas);

  worldEnv=ortamHaritasiUret(pipeline.renderer,0.0);
  lampEnv=ortamHaritasiUret(pipeline.renderer,0.85);
  scene.environment=worldEnv;
  scene.environmentIntensity=0.68;
  lamp.scene.environment=lampEnv;
  lamp.scene.environmentIntensity=0.72;

  const atmos=atmosferKur(scene,{
    moon:world.moon,
    hemi:world.hemi,
    lamp,
    uniforms,
    indoorBoxes:world.indoorBoxes,
    registerMat:dokuLib.registerMat,
    registerTex:dokuLib.registerTex
  });

  const ses3d=ses3dKur();
  const oyunSes=(tur,sec)=>ses3d.cal(tur,sec);
  const tahtayaBas=tahtaTakibi(oyunSes);

  const memory=hatiraKur({dosya,scene,camera,root,world,keys,ses:oyunSes,lib:dokuLib,lamp,uniforms,pipeline});
  scene.traverse(o=>{
    if(o.isMesh&&o.material.userData?.wood)
      parcaIzleri(o.geometry,o.material,o.position.x,o.position.y,o.position.z,true);
  });
  // Müfettişin fotoğraf makinesi: bakılan delile flaşla yakından bir kare
  const fk=new T.Vector3(),fh=new T.Vector3(),fy=new T.Vector3();
  function delilCek({uzak=1.1,yuk=.18,kay=[0,0,0],fov=40,guc=11}={}){
    const p=interact.hedef();
    if(!p)return null;
    fh.set(p.x+kay[0],p.y+kay[1],p.z+kay[2]);
    fy.copy(camera.position).sub(fh);
    if(fy.length()<.05)fy.set(0,0,1);
    fy.y=0;fy.normalize();
    fk.copy(fh).addScaledVector(fy,uzak);fk.y+=yuk+uzak*.22;
    const l=lamp.light,k=l.intensity,y=l.position.clone();
    l.position.copy(fk).addScaledVector(fy,.05);l.position.x+=.22*fy.z;l.position.z-=.22*fy.x;l.position.y+=.2;l.intensity=guc*Math.max(.5,uzak);
    try{return pipeline.fotografCek({konum:fk,hedef:fh,fov});}
    finally{l.intensity=k;l.position.copy(y);}
  }
  const ui=belgeUIOlustur(root,{
    memory,
    delilCek,
    ses:oyunSes,
    onModalChange:open=>{
      modalOpen=open;
      keys.clear();
      if(open){
        if(document.pointerLockElement===pipeline.canvas)document.exitPointerLock();
      }else if(active){
        pipeline.canvas.requestPointerLock?.()?.catch(()=>{});
      }
    }
  });

  const interact=etkilesimKur({
    camera,
    world,
    ses:oyunSes,
    ui,
    hintEl:hint,
    reticleEl:reticle
  });

  function syncSettingsUI(){
    for(const b of presetBtns){
      b.classList.toggle('secili',b.dataset.preset===cfg.kalite);
    }
    chkShadow.checked=Boolean(cfg.fenerGolge);
    chkPost.checked=Boolean(cfg.post);
    chkRain.checked=Boolean(cfg.yagmur);
    selScale.value=String(cfg.olcek);
  }

  function applyConfig(nextCfg){
    cfg=ayarlariYaz(nextCfg);
    pipeline.kaliteUygula(cfg);
    atmos.setLampLightUpdate(on,cfg);
    syncSettingsUI();
  }

  syncSettingsUI();

  let yukseklik=1.92,kot=0;
  function resize(){
    const w=window.innerWidth,h=window.innerHeight;
    pipeline.boyutlandir(w,h);
    // Aynı odak uzaklığı ve optik merkez, geniş ekran ve tablette de korunur.
    const rect=gecis?.kadraj();
    if(rect?.height){
      camera.fov=T.MathUtils.radToDeg(2*Math.atan(h/rect.height*Math.tan(T.MathUtils.degToRad(33))));
      camera.setViewOffset(w,h,0,h/2-rect.top-rect.height/2,w,h);
    }else{
      camera.fov=66;
      camera.clearViewOffset();
    }
  }

  const feneriYak=()=>{if(!on){on=true;atmos.setLampLightUpdate(on,cfg);}};
  function lock(){
    active=true;
    pause.hidden=true;
    if(!modalOpen)pipeline.canvas.requestPointerLock?.()?.catch(()=>{});
  }

  function stop(){
    if(!active||ilkKare)return;
    active=false;
    keys.clear();
    pause.hidden=false;
    syncSettingsUI();
    resume.focus();
    if(document.pointerLockElement===pipeline.canvas)document.exitPointerLock();
  }

  manager.onLoad=()=>{
    ready=true;
    loading.remove();
    world.moon.shadow.needsUpdate=true;
    atmos.setLampLightUpdate(on,cfg);
  };

  function stepSimulation(dt){
    t+=dt;
    uniforms.uTime.value=t;

    const p=camera.position,x=p.x,z=p.z;
    const slow=keys.has('ShiftLeft')||keys.has('ShiftRight');
    if(!modalOpen&&!memory.sinema){
      const down=k=>Number(keys.has(k));
      const keyYaw=(down('ArrowLeft')-down('ArrowRight'))*dt*1.8;
      camera.rotation.y+=keyYaw;
      yawDeltaAccum+=keyYaw;

      const dir=new T.Vector3(down('KeyD')-down('KeyA'),0,down('KeyS')-down('KeyW'));
      if(dir.lengthSq()>0)dir.normalize();
      const speed=slow?1.2:2.75;
      dir.applyAxisAngle(new T.Vector3(0,1,0),camera.rotation.y).multiplyScalar(dt*speed);

      if(world.free(x+dir.x,z))p.x+=dir.x;
      if(world.free(p.x,z+dir.z))p.z+=dir.z;
    }

    const zone=bolgeBul(p.x,p.z),inOffice=zone.id==='ofis';
    if(zone.id!==currentZone){
      currentZone=zone.id;
      ui.mekanGoster(zone.ad,zone.alt);
    }
    const indoors=world.indoorBoxes.some(b=>b.ic&&p.x>=b.minX&&p.x<=b.maxX&&p.z>=b.minZ&&p.z<=b.maxZ);
    inside=indoors;

    world.update(t,dt);

    const surface=yuzeyBul(p.x,p.z);
    const moved=Math.hypot(x-p.x,z-p.z);
    if(moved>0)tahtayaBas(p.x,p.z);
    distance+=moved;
    const stride=slow?0.86:0.94;
    if(distance>nextStep){
      oyunSes('adim',{yuzey:surface,yavas:slow});
      nextStep=distance+stride;
    }
    motion=T.MathUtils.damp(motion,moved>0?1:0,8,dt);
    const step=Math.sin(distance*3.74)*motion,bob=Math.cos(distance*7.48)*motion;
    const bobAmp=slow?0.011:0.021;
    if(moved>0)masada=false;
    if(!masada){
      yukseklik=T.MathUtils.damp(yukseklik,inside?1.69:1.64,7,dt);
      kot=T.MathUtils.damp(kot,world.zeminY(p.x,p.z),11,dt);
      p.y=kot+yukseklik+bobAmp*bob+.004*Math.sin(t*2);
      if(camera.view?.enabled){
        const v=camera.view;
        camera.fov=T.MathUtils.damp(camera.fov,66,5,dt);
        v.offsetY=T.MathUtils.damp(v.offsetY,0,5,dt);
        if(Math.abs(camera.fov-66)+Math.abs(v.offsetY)<.01){
          camera.fov=66;
          camera.clearViewOffset();
        }else camera.updateProjectionMatrix();
      }
    }
    if(inOffice&&!ilkKare)saatSesi(performance.now(),.94/(1+.14*((p.x+2.72)**2+(p.z-16.26)**2)));

    world.sky.position.copy(p);

    if(!modalOpen)memory.update(dt,t);
    const eye=p,room=memory.playing?world.indoorBoxes.some(b=>b.ic&&eye.x>=b.minX&&eye.x<=b.maxX&&eye.z>=b.minZ&&eye.z<=b.maxZ):inside;
    // 1936 gecesinde yağmur yok, kar var
    const gecmis=memory.gecmis,indoorFactor=atmos.guncelle(t,dt,eye,room,inOffice?world.door.rotation.y:.9,gecmis?{...cfg,yagmur:false}:cfg,memory.sinema,memory.isikDairesi);
    memory.hava();
    ses3d.guncelle({
      inside:room,
      inBakkal:zone.id==='bakkal'||zone.id==='kahve',
      fire:memory.heat,
      inYanik:zone.id==='yanik'&&!gecmis,
      inMezarlik:zone.id==='mezarlik',
      gecmis,
      film:memory.derinlik,
      tipi:memory.tipi,
      surface,
      rainEnabled:Boolean(cfg.yagmur)&&!gecmis,
      doorOpen:inOffice?world.door.rotation.y>0.25:true,
      indoorFactor,
      dt
    });
    const yawRate=yawDeltaAccum/Math.max(0.004,dt);
    yawDeltaAccum=0;

    const acilis=T.MathUtils.smoothstep(t,.58,1.52),kaldir=acilis*memory.el;
    lamp.update(t,dt,bob,step,yawRate*0.02,on,camera.aspect,indoorFactor,kaldir,acilis);
    lamp.light.position.set(0.28+0.06*step,-0.34,-0.38).applyQuaternion(camera.quaternion).add(p);
    memory.illuminate();
    world.havuz.guncelle(eye,dt);
    uniforms.uLampPos.value.copy(lamp.light.position);

    if(modalOpen||memory.playing){
      hint.hidden=true;
      reticle.classList.remove('aktif');
    }else{
      interact.guncelle();
    }
    help.style.opacity=t<6?1:0;
  }

  function frame(ms){
    const sure=last?ms-last:16,dt=Math.min(.05,sure*.001);
    last=ms;
    if(!active||!ready)return;
    if(!ilkKare&&last)pipeline.sureBildir(sure);
    stepSimulation(dt);
    memory.draw(()=>pipeline.renderFrame(t));
    if(ilkKare){
      ilkKare=false;
      ortam('yok',{gecis:.65});
      gecis?.goster();
    }
  }

  return {
    baslat(){
      document.body.append(root);
      resize();
      lock();
      if(!gecis)ortam('yok',{gecis:.4});
      ses3d.etkinlestir();

      listen(window,'resize',resize);
      listen(document,'pointerlockchange',()=>{
        const was=locked;
        locked=document.pointerLockElement===pipeline.canvas;
        if(was&&!locked&&!modalOpen)stop();
      });
      listen(pipeline.canvas,'pointerdown',e=>{ses3d.etkinlestir();if(e.button===2&&locked&&active&&!modalOpen&&memory.press('KeyQ'))feneriYak();});
      listen(pipeline.canvas,'contextmenu',e=>e.preventDefault());
      listen(pipeline.canvas,'click',()=>{
        ses3d.etkinlestir();
        if(!modalOpen)lock();
      });
      listen(resume,'click',()=>{
        ses3d.ayarYenile();
        lock();
      });
      const alternate=root.querySelector('[data-eylem="vaka"]');
      alternate.hidden=!baskaVaka;
      if(baskaVaka)listen(alternate,'click',()=>baskaVaka(memory.alternative()));
      listen(exit,'click',cikis);
      listen(root.querySelector('[data-eylem="kaynaklar"]'),'click',()=>kaynaklariAc(root));
      listen(window,'blur',stop);

      for(const b of presetBtns){
        listen(b,'click',()=>applyConfig(presetUygula(b.dataset.preset)));
      }
      listen(chkShadow,'change',()=>applyConfig({...cfg,kalite:'ozel',fenerGolge:chkShadow.checked}));
      listen(chkPost,'change',()=>applyConfig({...cfg,kalite:'ozel',post:chkPost.checked}));
      listen(chkRain,'change',()=>applyConfig({...cfg,kalite:'ozel',yagmur:chkRain.checked}));
      listen(selScale,'change',()=>applyConfig({...cfg,kalite:'ozel',olcek:Number(selScale.value)}));

      listen(window,'keydown',e=>{
        if(ilkKare)return;
        ses3d.etkinlestir();
        if(ui.isOpen()){
          if(e.code==='KeyB'&&!e.repeat&&!ui.isDocOpen()&&memory.press(e.code)){
            e.preventDefault();ui.kapat();return;
          }
          if(e.code==='Escape'||e.code==='KeyJ'||e.code==='Tab'||(e.code==='KeyE'&&ui.isDocOpen())){
            e.preventDefault();
            ui.kapat();
          }
          return;
        }
        if(active&&!e.repeat&&memory.press(e.code)){e.preventDefault();if(e.code==='KeyQ')feneriYak();return;}
        if(memory.playing&&['Tab','KeyJ','KeyE','KeyF','Space'].includes(e.code)){e.preventDefault();return;}
        if(e.code==='Escape'){
          if(active)stop();
          else lock();
          return;
        }
        if(!active)return;
        if(e.code==='Tab'){
          e.preventDefault();
          ui.defterAcKapa();
          return;
        }
        if(e.code==='KeyJ'&&!e.repeat){
          ui.defterAcKapa();
          return;
        }
        keys.add(e.code);
        if(e.code==='KeyE'&&!e.repeat)interact.tetikle();
        if(e.code==='KeyF'&&!e.repeat){
          on=!on;if(!on)memory.indir();
          oyunSes(on?'fener-ac':'fener-kapa');
          atmos.setLampLightUpdate(on,cfg);
        }
      });
      listen(window,'keyup',e=>keys.delete(e.code));
      listen(document,'mousemove',e=>{
        if(ilkKare||!active||modalOpen||(!locked&&!(e.buttons&1)))return;
        if(memory.sinema){memory.bakis(e.movementX,e.movementY);return;}
        const dy=-e.movementX*0.0022;
        camera.rotation.y+=dy;
        yawDeltaAccum+=dy;
        camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-e.movementY*0.0022,-1.35,1.35);
      });

      globalThis.__koy3dDebug={
        bos:(x,z)=>world.free(x,z),
        ani:memory,
        setView(pos,yaw=0,pitch=0){
          camera.position.set(pos[0],pos[1],pos[2]);
          camera.rotation.y=yaw;
          camera.rotation.x=pitch;
        },
        tus(kod,basili=true){
          if(basili)keys.add(kod);else keys.delete(kod);
        },
        openDoor(idOrBool='ofis',open=true){
          if(typeof idOrBool==='boolean'){
            world.setDoorOpen('ofis',idOrBool);
          }else{
            world.setDoorOpen(idOrBool,open);
          }
        },
        openDoc(id){
          ui.belgeAc(id);
        },
        closeDoc(){
          ui.kapat();
        },
        triggerInteract(){
          interact.guncelle();
          return interact.tetikle();
        },
        getClueCount(){
          return ui.getFoundCount();
        },
        setDrawer(v=true){
          world.officeCtrl.setDrawerOpen(v);
        },
        setLantern(state=true){
          on=Boolean(state);
          atmos.setLampLightUpdate(on,cfg);
        },
        setQuality(ad){
          if(typeof ad==='string')applyConfig(presetUygula(ad));
          else applyConfig({...cfg,...ad});
        },
        pause(show=true){
          active=!show;
          pause.hidden=!show;
          if(show){
            syncSettingsUI();
            if(document.pointerLockElement===pipeline.canvas)document.exitPointerLock();
          }
        },
        freeze(state=true){
          active=!state;
          if(state&&document.pointerLockElement===pipeline.canvas){
            document.exitPointerLock();
          }
        },
        renderOnce(steps=1){
          const n=Math.max(1,Number(steps)||1);
          const dt=n>1?0.05:0.016;
          for(let i=0;i<n;i++)stepSimulation(dt);
          memory.draw(()=>pipeline.renderFrame(t));
        },
        getMetrics(){
          return {
            ready,
            active,
            modalOpen,
            clues:ui.getFoundCount(),
            nearInteract:interact.getCurrentId(),
            pos:[camera.position.x,camera.position.y,camera.position.z],
            yaw:camera.rotation.y,
            pitch:camera.rotation.x,
            doorAngle:world.door.rotation.y,
            indoorFactor:atmos.getIndoorFactor(),
            ...pipeline.getStats()
          };
        },
        getAudioState(){
          return ses3d.getAudioState();
        },
        getCurrentZone(){
          return currentZone;
        },
        renderStepOffline(yuzey,yavas=false){
          return ses3d.renderStepOffline?.(yuzey,yavas)??null;
        }
      };

      pipeline.renderer.setAnimationLoop(frame);
    },

    durdur(){
      delete globalThis.__koy3dDebug;
      events.abort();
      memory.temizle();
      ui.temizle();
      ses3d.temizle();
      pipeline.renderer.setAnimationLoop(null);
      if(document.pointerLockElement===pipeline.canvas)document.exitPointerLock();
      gecis?.temizle();
      root.remove();

      const geometries=new Set();
      for(const s of [scene,lamp.scene]){
        s.traverse(o=>{
          if(o.isInstancedMesh)o.dispose();
          if(o.isSkinnedMesh&&o.material.depthWrite)o.skeleton.dispose();
          if(o.geometry)geometries.add(o.geometry);
          o.shadow?.dispose?.();
        });
      }
      for(const g of geometries)g.dispose();

      worldEnv?.dispose?.();
      lampEnv?.dispose?.();
      dokuLib.temizle();
      pipeline.temizle();
    }
  };
}
