import {kaynaklariAc} from '../arayuz/kaynaklar.js';
import {saatSesi} from '../arayuz/ofisHava.js';
import {parcaIzleri} from './eskime.js';
import {hatiraKur} from './hatira.js';
import {mahkumYap} from './gecmis/mahkum.js';
import {girisKur} from './giris/index.js';
import {yasam} from './donem.js';
import {tahtaTakibi} from './ahsap.js';
import * as T from 'three';
import {temelKur,koyuKur} from './koy.js';
import {kademeKur} from './yukleme/kademe.js';
import {dokuYukleyici} from './yukleme/doku.js';
import {hazirlayiciKur} from './yukleme/hazirla.js';
import kisiler from '../dil/tr/kisiler.js';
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

/**
 * hikaye: hikayeYukle'nin döndürdüğü nesne. bastan: kayıt silinir, girişten başlanır.
 * dava: masadaki oyunun sonucu {kazandi, neden, katil, secilen, olenler, gun}; verilmezse hikâyenin suçlusu yedinci gün bulunmuştur.
 * bitti: son karar filmi bitince çağrılır.
 * yalnizGece: yalnız davanın kapandığı gece oynar (sevinç ya da öfke), geceBitti() çağrılır; köy yüklenmez.
 */
export function koySahnesi({cikis,hikaye,bastan=false,bitti=()=>{},gecis,dava={kazandi:true,katil:hikaye.mahkum},yalnizGece=false,geceBitti=()=>{},ortam=()=>{}}){
  let cfg=ayarlariOku();
  yasam.sifirla();

  const root=document.createElement('section');
  root.className='gece3d';
  root.innerHTML=`
    <div class="nisan" aria-hidden="true"></div>
    <div class="kapi" hidden>E &ensp; Kapıyı aç</div>
    <div class="rehber">W A S D&ensp; Yürü&ensp; ·&ensp; Fare&ensp; Bak&ensp; ·&ensp; Tıkla / E&ensp; Etkileşim&ensp; ·&ensp; F&ensp; Işığı büyüt / küçült&ensp; ·&ensp; R&ensp; Hikâyeyi sürdür&ensp; ·&ensp; J&ensp; Defter</div>
    <div class="dur" hidden>
      <div class="dur-kart">
        <small>SARIKUYU&ensp; /&ensp; 1945</small>
        <h2>${hikaye.ad}</h2>
        <div class="dur-eylemler">
          <button type="button" data-eylem="devam">Devam et</button>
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
          <button type="button" data-eylem="uygula">Uygula</button>
        </div>
      </div>
    </div>
    <div class="kalite-gecis-bilgi" role="status" hidden></div>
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
  const uygula=root.querySelector('[data-eylem="uygula"]'),kaliteBilgi=root.querySelector('.kalite-gecis-bilgi');
  const chkShadow=root.querySelector('[data-ayar="fenerGolge"]');
  const chkPost=root.querySelector('[data-ayar="post"]');
  const chkRain=root.querySelector('[data-ayar="yagmur"]');
  const selScale=root.querySelector('[data-ayar="olcek"]');

  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(66,1,0.045,190);
  camera.position.set(0,1.64,12.6);
  camera.rotation.order='YXZ';

  const uniforms={
    uTime:{value:0},
    uRain:{value:cfg.yagmur?1:0},
    uMoonDir:{value:new T.Vector3(-0.32,0.36,-0.87).normalize()},
    uLampPos:{value:new T.Vector3()},
    uLampOn:{value:1},
    uFlicker:{value:1},
    uWellLightPos:{value:new T.Vector3(0.05,1.98,-0.86)}
  };

  // --- Kademeli yükleme: her iş kare süresini aşmayan dilimlerle ilerler ---
  const kademe=kademeKur(),{nefes}=kademe;
  let ilkKare=true;
  const loader=dokuYukleyici({yarim:cfg.kalite==='dusuk'});
  const dokuLib=dokuKutuphanesi(loader,cfg.anisotropy);
  const world=temelKur(scene,{mats:dokuLib.mats,uniforms,registerMat:dokuLib.registerMat});

  let worldEnv=null;
  let lampEnv=null;
  const events=new AbortController(),keys=new Set();
  const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:events.signal});

  let inside=true,modalOpen=false,currentZone='ofis';
  let active=true,ready=false,locked=false,t=0,last=0,distance=0,nextStep=0,motion=0,yawDeltaAccum=0;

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

  const memory=hatiraKur({hikaye,bastan,mahkum:mahkumYap(dava.katil,dava.olenler),bitti(){bitti();ui.gozlemGoster('Hikâye bitti. Köyde kalabilir, K ile kararı yeniden verebilir ya da Esc ile menüye dönebilirsin.');},scene,camera,root,world,keys,ses:oyunSes,lib:dokuLib,lamp,uniforms,pipeline});
  const hazirlayici=hazirlayiciKur({renderer:pipeline.renderer,scene,camera,hedef:pipeline.hedef,kademe,dokular:loader}),{hazirla}=hazirlayici;
  // Hiçbir iz bulunmadıysa hikâye kazanılan geceyle başlar; yarım kaldıysa doğrudan köyde
  const adi=id=>kisiler[id]?.lakap||kisiler[id]?.ad||'';
  let giris=yalnizGece||memory.bulunan===0?girisKur({scene,camera,root,world,lib:dokuLib,loader,lamp,uniforms,ses:oyunSes,memory,hikaye,hazirla,kademe,keys,dava:{olenler:[],gun:7,...dava,adlar:{katil:adi(dava.katil),secilen:adi(dava.secilen)}},yalniz:yalnizGece,bitince:()=>geceBitti()}):null;
  if(giris){world.indoorBoxes.push({ic:true,yuk:4,minX:295,maxX:305,minZ:-4,maxZ:4});giris.kutu={yuk:1.7,minX:0,maxX:0,minZ:0,maxZ:0};world.indoorBoxes.push(giris.kutu);}

  async function koyuYukle(ilerle){
    await koyuKur(world,{mats:dokuLib.mats,uniforms,tabelaUret:dokuLib.tabelaUret,pbr:dokuLib.pbr,registerMat:dokuLib.registerMat,registerTex:dokuLib.registerTex,nefes,ilerle:v=>ilerle(.25*v)});
    await memory.kur({nefes,ilerle:v=>ilerle(.25+.15*v)});
    const ahsap=[];world.kok.traverse(o=>{if(o.isMesh&&o.material.userData?.wood)ahsap.push(o);});
    for(const [i,o] of ahsap.entries()){if((i&7)===0)await nefes();parcaIzleri(o.geometry,o.material,o.position.x,o.position.y,o.position.z,true);}
    await hazirla(world.kok,{ilerle:v=>ilerle(.4+.55*v)});
    await memory.tamamla({nefes});ilerle(1);
  }
  /** Önce yalnız ilk görünen sahne; gerisi oyuncu oynarken arkada. */
  async function yukle(){
    if(giris){
      await giris.ilk(v=>gecis?.ilerle(v));hazirOl();
      if(yalnizGece)return;
      await giris.arka();await koyuYukle(v=>{if(giris)giris.yakin=v;});
    }else{
      await hazirla(lamp.scene,{sahne:lamp.scene,bak:lamp.camera,paralel:4});
      await koyuYukle(v=>gecis?.ilerle(v));world.officeCtrl.spotAl();world.kok.visible=true;hazirOl();
    }
  }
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

  let secim={...cfg},onayli={...cfg};
  function syncSettingsUI(){
    for(const b of presetBtns)b.classList.toggle('secili',b.dataset.preset===secim.kalite);
    chkShadow.checked=Boolean(secim.fenerGolge);
    chkPost.checked=Boolean(secim.post);
    chkRain.checked=Boolean(secim.yagmur);
    selScale.value=String(secim.olcek);
    uygula.disabled=JSON.stringify(secim)===JSON.stringify(onayli);
  }
  function sec(nextCfg){secim={...nextCfg};syncSettingsUI();}
  function applyConfig(nextCfg){
    onayli=ayarlariYaz(nextCfg);secim={...onayli};
    pipeline.kaliteUygula(onayli,c=>{cfg=c;atmos.setLampLightUpdate(true,cfg);});
    syncSettingsUI();
  }
  function kaliteBilgiYaz(){
    const g=pipeline.kaliteGecisi;kaliteBilgi.hidden=!g;
    if(g){const metin=g.ad+' · %'+Math.round(g.ilerleme*100);if(kaliteBilgi.textContent!==metin)kaliteBilgi.textContent=metin;}
  }
  syncSettingsUI();

  let yukseklik=1.64,kot=0;
  function resize(){
    const w=window.innerWidth,h=window.innerHeight;
    pipeline.boyutlandir(w,h);
  }

  function lock(){
    active=true;
    secim={...onayli};syncSettingsUI();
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

  function hazirOl(){
    ready=true;last=0;
    loading.remove();
    world.moon.shadow.needsUpdate=true;
    atmos.setLampLightUpdate(true,cfg);
  }

  let koyde=0;
  function stepSimulation(dt){
    t+=dt;
    uniforms.uTime.value=t;

    const p=camera.position,x=p.x,z=p.z;
    const slow=keys.has('ShiftLeft')||keys.has('ShiftRight'),oturan=Boolean(giris?.aktif);
    if(!modalOpen&&!memory.sinema&&!oturan){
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
    if(zone.id!==currentZone&&!oturan){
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
    if(!oturan){
      yukseklik=T.MathUtils.damp(yukseklik,inside?1.69:1.64,7,dt);
      kot=T.MathUtils.damp(kot,world.zeminY(p.x,p.z),11,dt);
      p.y=kot+yukseklik+bobAmp*bob+.004*Math.sin(t*2);
    }
    if(inOffice&&yasam.v>.5)saatSesi(performance.now(),.94/(1+.14*((p.x+2.72)**2+(p.z-16.26)**2)));

    world.sky.position.copy(p);

    giris?.update(t,dt);
    if(!modalOpen&&!oturan)memory.update(dt,t);
    const eye=p,room=memory.playing?world.indoorBoxes.some(b=>b.ic&&eye.x>=b.minX&&eye.x<=b.maxX&&eye.z>=b.minZ&&eye.z<=b.maxZ):inside;
    // 1936 gecesinde yağmur yok, kar var
    const gecmis=memory.gecmis,kuru=gecmis||memory.icMekan||giris?.kapali;
    if(giris?.arabada){const a=giris.taksi.araba.position;Object.assign(giris.kutu,{minX:a.x-1.05,maxX:a.x+.35,minZ:a.z-.9,maxZ:a.z+1.8});}
    const indoorFactor=atmos.guncelle(t,dt,eye,room,inOffice?world.door.rotation.y:.9,kuru?{...cfg,yagmur:false}:cfg,memory.sinema||oturan,memory.isikDairesi);
    memory.hava();giris?.hava(world.moon,world.hemi);
    ses3d.guncelle({
      inside:room||oturan||memory.icMekan,
      motor:giris?.motor??0,
      halk:giris?.halk??0,
      ofke:giris?.ofke??0,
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

    const kaldir=oturan?giris.el:memory.el,buyuk=oturan?giris.fener:memory.fener;
    if(oturan)lamp.scene.visible=giris.el>.01;else if(!memory.sinema&&!memory.playing)lamp.scene.visible=true;
    lamp.update(t,dt,bob,step,yawRate*0.02,true,camera.aspect,indoorFactor,kaldir,1,buyuk);
    lamp.light.position.set(0.28+0.06*step,-0.34,-0.38).applyQuaternion(camera.quaternion).add(p);
    memory.illuminate();giris?.isik();
    if(giris&&!giris.aktif&&!giris.ugurla){world.indoorBoxes.splice(-2,2);giris.temizle();giris=null;}
    world.havuz.guncelle(eye,dt);
    uniforms.uLampPos.value.copy(lamp.light.position);

    if(modalOpen||memory.playing||oturan){
      hint.hidden=true;
      reticle.classList.remove('aktif');
    }else{
      interact.guncelle();
    }
    if(!oturan)koyde+=dt;help.style.opacity=!oturan&&koyde>1&&koyde<11?1:0;root.classList.toggle('oturan',oturan);
  }

  // Karede hazırlığa ayrılan süre (ms): yükleme perdesinde bol, oyun oynanırken göze batmayacak kadar
  const butce=()=>!ready?16:giris?.durum==='taksi'||giris?.durum==='yukle'?5:3.5;
  function frame(ms){
    const sure=last?ms-last:16,dt=Math.min(.20,sure*.001);
    last=ms;
    kademe.kare(butce());
    if(!active||!ready)return;
    if(!ilkKare&&last)pipeline.sureBildir(sure);
    pipeline.kaliteAdim(sure);kaliteBilgiYaz();
    const adim=Math.max(1,Math.ceil(dt/.05));for(let i=0;i<adim;i++)stepSimulation(dt/adim);
    giris?.onceCiz(pipeline.renderer);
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
      // Sürücü sıfırlanırsa çizim geri gelmez; ilerleme kayıtlıdır, sayfayı yenilemek yeter
      listen(pipeline.canvas,'webglcontextlost',()=>{active=false;loading.innerHTML='Ekran kartı yanıt vermedi. <button type="button">Yeniden aç</button>';loading.querySelector('button').onclick=()=>location.reload();root.append(loading);});
      listen(document,'pointerlockchange',()=>{
        const was=locked;
        locked=document.pointerLockElement===pipeline.canvas;
        if(was&&!locked&&!modalOpen)stop();
      });
      listen(pipeline.canvas,'pointerdown',e=>{ses3d.etkinlestir();if(e.button===2&&locked&&active&&!modalOpen)(giris?.aktif?giris:memory).press('KeyF');});
      listen(pipeline.canvas,'contextmenu',e=>e.preventDefault());
      listen(pipeline.canvas,'click',e=>{
        ses3d.etkinlestir();if(modalOpen||ilkKare||e.button!==0)return;
        // İlk tıklama fareyi yakalar; sonraki tıklama baktığımız gerçek nesneyi kullanır.
        if(!locked||!active){lock();return;}
        if(giris?.aktif){if(giris.durum==='ofis')giris.press('KeyE');return;}
        if(!memory.press('KeyE'))interact.tetikle();
      });
      listen(resume,'click',()=>{
        ses3d.ayarYenile();
        lock();
      });
      listen(exit,'click',cikis);
      listen(root.querySelector('[data-eylem="kaynaklar"]'),'click',()=>kaynaklariAc(root));
      listen(window,'blur',stop);

      for(const b of presetBtns){
        listen(b,'click',()=>sec(presetUygula(b.dataset.preset)));
      }
      listen(chkShadow,'change',()=>sec({...secim,kalite:'ozel',fenerGolge:chkShadow.checked}));
      listen(chkPost,'change',()=>sec({...secim,kalite:'ozel',post:chkPost.checked}));
      listen(chkRain,'change',()=>sec({...secim,kalite:'ozel',yagmur:chkRain.checked}));
      listen(selScale,'change',()=>sec({...secim,kalite:'ozel',olcek:Number(selScale.value)}));
      listen(uygula,'click',()=>applyConfig(secim));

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
        if(active&&giris?.aktif){if(e.code!=='Escape'||giris.mektupta){keys.add(e.code);if(!e.repeat)giris.press(e.code);if(e.code==='Tab'||e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();return;}}
        else if(active&&!e.repeat&&memory.press(e.code)){e.preventDefault();return;}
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
      });
      listen(window,'keyup',e=>keys.delete(e.code));
      listen(document,'mousemove',e=>{
        if(ilkKare||!active||modalOpen||(!locked&&!(e.buttons&1)))return;
        if(giris?.aktif){giris.bakis(e.movementX,e.movementY);return;}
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
        get giris(){return giris;},girisGec(){giris?.atla();},kademe,get koyHazir(){return world.hazir&&memory.hazirlik>=1;},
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
          giris?.onceCiz(pipeline.renderer);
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
      yukle().catch(e=>{console.error(e);loading.textContent='Köy yüklenemedi. Sayfayı yenile.';});
    },

    durdur(){
      delete globalThis.__koy3dDebug;
      kademe.kapat();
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
      hazirlayici.temizle();
      dokuLib.temizle();
      pipeline.temizle();
    }
  };
}
