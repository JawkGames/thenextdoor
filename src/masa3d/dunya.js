import * as T from 'three';
import '../koy3d/sis.js';
import {zaman} from '../koy3d/gecmis/zaman.js';
import {isikHavuzu} from '../koy3d/isik.js';
import {dokuKutuphanesi,ortamHaritasiUret} from '../koy3d/dokular.js';
import {dokuYukleyici} from '../koy3d/yukleme/doku.js';
import {kademeKur} from '../koy3d/yukleme/kademe.js';
import {hazirlayiciKur} from '../koy3d/yukleme/hazirla.js';
import {renderSistemiKur} from '../koy3d/render.js';
import {ayarlariOku,ayarlariYaz,presetUygula} from '../koy3d/ayarlar.js';
import {kadroKur} from '../koy3d/gecmis/kisiler.js';
import {esyaAtolyesi} from '../koy3d/gecmis/esyalar.js';
import {azHareket} from '../platform/tercih.js';
import {goruntu} from '../platform/goruntu.js';
import {OX,MY,MGEN,MZ} from './olcu.js';
import {odaKur} from './oda.js';
import {nesneAtolyesi} from './nesneler.js';
import {masaUstuKur} from './masa.js';
import {kisiSahnesi} from './kisi.js';
import {olayYeriKur} from './olayYeri.js';
import {YAN_DURAK} from './yan/yanMasa.js';

// Masa bölümünün üç boyutlu dünyası: tek tuval, tek oda; menüden hüküm gecesine kadar açık kalır.
// Köy (koy3d) açılırken bütünüyle kapanır, dönünce yeniden kurulur: ekran kartında aynı anda tek dünya durur.
const V=T.Vector3,yumusak=u=>u*u*(3-2*u);

/** Kameranın durakları. p: göz, h: bakılan yer, fov: dikey açı, en: bakılan uzaklıkta sığması gereken yarı genişlik (m) */
const DURAK={
  ...YAN_DURAK, // soldaki masa: menü ve aletlerin yakını
  masa:{p:[0,MY+1.84,MZ+.46],h:[0,MY,MZ+.005],fov:39.5,en:MGEN/2+.01,oyna:.035},
  kagit:{p:[-.18,MY+1.02,MZ+.92],h:[-.12,MY,MZ-.12],fov:42,en:.7,oyna:.05},
  sorgu:{p:[.04,1.33,1.02],h:[0,1.055,-.64],fov:33,en:.50,oyna:.10},
  gece:{p:[-.35,1.42,.72],h:[-1.5,1.62,-3.05],fov:44,en:.7,oyna:.10}
};

const masaKalitesi=c=>({...c,
  golgeBoyut:c.kalite==='dusuk'?1024:2048,
  fenerGolge:c.kalite!=='dusuk'||c.fenerGolge,
  fenerGolgeBoyut:{dusuk:512,orta:1024,yuksek:1024,ultra:2048}[c.kalite]??1024});
const oku=()=>masaKalitesi(ayarlariOku()); // ay yalnız olay yerinde ve küçük bir alanda gölge düşürür
export async function dunyaKur({kap,ses,vitrin,ilerle=()=>{}}){
  let cfg=oku();zaman.dalga.set([0,0,0,2]);zaman.ayar.fill(0);zaman.yas[0]=0;zaman.kisiM.fill(0);zaman.kisiM[12]=9;zaman.kisiM[15]=1; // köyün gölge haritası burada yok
  const scene=new T.Scene();scene.background=new T.Color(0x030405);scene.fog=new T.FogExp2(0x0b0d10,.011);
  const camera=new T.PerspectiveCamera(45,1,.04,90);camera.rotation.order='YXZ';
  const uniforms={uTime:{value:0},uRain:{value:1},uMoonDir:{value:new V(-.32,.36,-.87).normalize()},uLampPos:{value:new V()},uLampOn:{value:1},uFlicker:{value:1},uWellLightPos:{value:new V(0,-50,0)}};
  const kademe=kademeKur(),{nefes}=kademe,loader=dokuYukleyici({yarim:cfg.kalite==='dusuk'}),lib=dokuKutuphanesi(loader,cfg.anisotropy);
  const spot=new T.SpotLight(0xffc27c,0,7.5,1.1,.6,1.55);spot.shadow.camera.near=.12;spot.shadow.bias=-.0005;spot.shadow.normalBias=.012;spot.shadow.radius=3;scene.add(spot,spot.target);
  const moon=new T.DirectionalLight(0x9ac6f5,0);moon.position.set(OX-6,14,-20);moon.target.position.set(OX,0,0);moon.castShadow=true;Object.assign(moon.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:50});moon.shadow.normalBias=.03;scene.add(moon,moon.target);
  const hemi=new T.HemisphereLight(0x8a94a0,0x3a2c20,.62);scene.add(hemi);
  const lamp={scene:new T.Scene(),camera:new T.PerspectiveCamera(),light:spot,golgeAcik:true},havuz=isikHavuzu(scene,9);
  const pipeline=renderSistemiKur({scene,camera,lamp,moon,dokuLib:lib,baslangicAyar:cfg}),{renderer,canvas}=pipeline;renderer.localClippingEnabled=true;canvas.className='masa3d';const kaliteBilgi=document.createElement('div');kaliteBilgi.className='kalite-gecis-bilgi';kaliteBilgi.setAttribute('role','status');kaliteBilgi.hidden=true;kap.append(canvas,kaliteBilgi);
  scene.environment=ortamHaritasiUret(renderer,.55);scene.environmentIntensity=.42;
  spot.shadow.autoUpdate=true;moon.shadow.autoUpdate=false;
  const hazirlayici=hazirlayiciKur({renderer,scene,camera,hedef:pipeline.hedef,kademe,dokular:loader}),{hazirla}=hazirlayici;

  // --- Kamera ---
  const goz=new V(),bak=new V(),g0=new V(),b0=new V(),g1=new V(),b1=new V(),ilgi=new V(),ilgiH=new V(),fare={x:0,y:0,X:0,Y:0},v=new V();
  let durak=null,gecis=1,gecisSure=1,f0=45,f1=45,fov=45,oyna0=0,oyna=0,ozelKamera=null;
  const yon0=new T.Quaternion(),yon1=new T.Quaternion(),yon=new T.Quaternion(),aim=new T.Matrix4(),up=new V(0,1,0),geciciGoz=new V();
  const sigdir=d=>{const u=Math.hypot(d.p[0]-d.h[0],d.p[1]-d.h[1],d.p[2]-d.h[2]);return Math.max(d.fov,2*Math.atan(d.en/u/camera.aspect)*180/Math.PI);};
  function git(ad,sure=1.25,o=null){
    const d=o??DURAK[ad];durak=ad;ozelKamera=null;g0.copy(goz);b0.copy(bak);if(camera.position.distanceTo(goz)>8)yon0.setFromRotationMatrix(aim.lookAt(g0,b0,up));else yon0.copy(camera.quaternion);f0=fov;g1.set(OX+d.p[0],d.p[1],d.p[2]);b1.set(OX+d.h[0],d.h[1],d.h[2]);f1=sigdir(d);yon1.setFromRotationMatrix(aim.lookAt(g1,b1,up));oyna0=d.oyna??0;gecisSure=azHareket?0:sure;gecis=gecisSure?0:1;etkinDurak=d;ilgiH.set(0,0,0);ilgi.set(0,0,0);fare.x=fare.X=0;fare.y=fare.Y=0;oda?.yanda(ad in YAN_DURAK,!gecisSure);oda?.masaIsigi(ad==='masa');
    if(gecis===1){goz.copy(g1);bak.copy(b1);fov=f1;}
  }
  let etkinDurak=null;
  let yuzTakip=null;const yuz=new V(),takip=new V();let takipAgirlik=0;
  function kameraGuncelle(t,dt){
    fare.x+=(fare.X-fare.x)*Math.min(1,dt*3.2);fare.y+=(fare.Y-fare.y)*Math.min(1,dt*3.2);oyna+=(oyna0-oyna)*Math.min(1,dt*2);
    if(ozelKamera){ozelKamera(camera,t,dt,fare);return;}
    if(gecis<1){gecis=Math.min(1,gecis+dt/gecisSure);const u=yumusak(gecis);goz.lerpVectors(g0,g1,u);yon.slerpQuaternions(yon0,yon1,u);const uzak=T.MathUtils.lerp(g0.distanceTo(b0),g1.distanceTo(b1),u);bak.set(0,0,-uzak).applyQuaternion(yon).add(goz);fov=f0+(f1-f0)*u;if(gecis===1)bak.copy(b1);}
    else if(etkinDurak){fov=sigdir(etkinDurak);}
    const hedefYuz=durak==='sorgu'&&yuzTakip?.(yuz);
    const hedefAgirlik=Number(hedefYuz)||0;takipAgirlik+=(hedefAgirlik-takipAgirlik)*Math.min(1,dt*5);
    if(hedefYuz){if(takipAgirlik<.12)takip.copy(yuz);else takip.lerp(yuz,Math.min(1,dt*7));}
    const sabit=durak in YAN_DURAK||durak==='masa';const k=azHareket||sabit?0:yumusak(gecis);camera.position.copy(goz);v.copy(bak).sub(goz);const yan=geciciGoz.set(-v.z,0,v.x).normalize();
    camera.position.addScaledVector(yan,oyna*fare.x*k);camera.position.y+=oyna*.45*-fare.y*k+.003*Math.sin(t*.9)*k;
    ilgi.lerp(ilgiH,Math.min(1,dt*2.6));if(ilgi.distanceToSquared(ilgiH)<1e-7)ilgi.copy(ilgiH);camera.position.addScaledVector(ilgi,.55);v.copy(bak).add(ilgi);
    if(durak==='sorgu'&&takipAgirlik>.004){v.lerp(takip,takipAgirlik*(azHareket?1:yumusak(gecis)));}
    camera.up.set(0,1,0);camera.lookAt(v);if(Math.abs(camera.fov-fov)>.001){camera.fov=fov;}camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }

  // --- Döngü ---
  let t=0,son=0,acik=true,ready=false,butce=4;const her=new Set();
  function adim(dt){t+=dt;uniforms.uTime.value=t;if(oda){oda.yan.ekranOrani(camera.aspect);oda.update(t,dt);}masa?.update(t,dt);for(const f of her)f(t,dt);kameraGuncelle(t,dt);havuz.guncelle(camera.position,dt);uniforms.uLampPos.value.copy(spot.position);}
  function kare(ms){const sure=son?ms-son:16,dt=Math.min(.20,sure*.001);son=ms;kademe.kare(ready?butce:18);if(!acik||!ready||butce>10)return;pipeline.sureBildir(sure);pipeline.kaliteAdim(sure);const g=pipeline.kaliteGecisi;kaliteBilgi.hidden=!g;if(g){const metin=g.ad+' · %'+Math.round(g.ilerleme*100);if(kaliteBilgi.textContent!==metin)kaliteBilgi.textContent=metin;}const n=Math.max(1,Math.ceil(dt/.05));for(let i=0;i<n;i++)adim(dt/n);pipeline.renderFrame(t);}
  renderer.setAnimationLoop(kare);
  const olay=new AbortController(),dinle=(h,ad,f)=>h.addEventListener(ad,f,{signal:olay.signal});
  const boyut=()=>pipeline.boyutlandir(kap.clientWidth||innerWidth,kap.clientHeight||innerHeight);boyut();dinle(window,'resize',boyut);
  let dokun=null;
  dinle(window,'pointermove',e=>{fare.X=e.clientX/innerWidth*2-1;fare.Y=e.clientY/innerHeight*2-1;});
  dinle(canvas,'pointerdown',e=>{if(!ozelKamera&&gecis<.98)return;try{canvas.setPointerCapture(e.pointerId);}catch{/* sahte olay */}dokun?.asagi?.(e);});dinle(canvas,'pointermove',e=>dokun?.hareket?.(e));dinle(canvas,'pointerup',e=>dokun?.yukari?.(e));
  dinle(canvas,'pointercancel',e=>dokun?.yukari?.(e,true));dinle(canvas,'wheel',e=>dokun?.teker?.(e));dinle(canvas,'contextmenu',e=>e.preventDefault());
  dinle(document,'visibilitychange',()=>{acik=!document.hidden;son=0;});
  dinle(canvas,'webglcontextlost',e=>{e.preventDefault();acik=false;D.kayip?.();});

  // --- Kuruluş: önce oda ve masa, gerisi istenince ---
  let oda=null,masa=null;
  await Promise.all(['700 40px "Courier Prime"','400 40px "Courier Prime"','40px "Marck Script"','40px Caveat'].map(f=>document.fonts.load(f,'ığşİĞŞçöüAa'))).catch(()=>{});
  await nefes();ilerle(.04);
  oda=await odaKur({scene,lib,uniforms,havuz,spot,nefes,ilerle:u=>ilerle(.04+.22*u)});
  const atolye=esyaAtolyesi(lib,{fener:null,saat:uniforms.uTime});await atolye.modelYukle();await nefes();
  const nesneler=nesneAtolyesi(lib,atolye),kadro=kadroKur({anisotropy:cfg.anisotropy});
  masa=masaUstuKur({kok:oda.kok,lib,nesneler,ses,az:azHareket});masa.bagla(camera,canvas);ilerle(.30);
  if(vitrin){masa.goster(vitrin);await masa.onYukle(vitrin.kisiler.map(k=>k.id));masa.kilitle();} // menüde masa boş durmaz; kart ve taş gölgelendiricileri de burada derlenir
  git('yan',0);oda.yanda(true,true);kameraGuncelle(0,0);
  await hazirla(oda.kok,{paralel:4,ilerle:u=>ilerle(.30+.70*u)});oda.kok.visible=true;ready=true;son=0;

  const ortak={scene,lib,uniforms,havuz,kadro,nesneler,atolye,spot,moon,hemi,nefes,hazirla,ses,camera,canvas,oda,her,
    dokunma(d){dokun=d;},fotografCek:pipeline.fotografCek,
    /** Perde kapalıyken hazırlık hızlanır: karede ayrılan süre (ms) */
    butce(v=4){butce=v;},kamera(f){ozelKamera=f;},get fare(){return fare;}};
  const kisi=kisiSahnesi(ortak),olayYeri=olayYeriKur(ortak);yuzTakip=kisi.yuzHedefi;

  const D={
    canvas,camera,oda,masa,kisi,olayYeri,kadro,kayip:null,
    /** Sola bakan masa: null genel görünüş, yoksa aletin dibi (radyo, goruntu, kontrol, kaynak) */
    yanda(ad=null,sure=1){oda.yan.yaklas({radyo:'ses'}[ad]??ad);git(ad??'yan',sure);},
    git,get durak(){return durak;},get geciste(){return gecis<.98;},
    /** Odadaki bir yerin ekrandaki yüzdesi (menü işaretleri için) */
    ekranda(x,y,z){v.set(OX+x,y,z).project(camera);return {x:(v.x+1)/2,y:(1-v.y)/2,on:v.z<1};},
    /** kip: masa dokunulabilir mi */
    masaAc(o){olayYeri.kapat();oda.isikAyar(1);git('masa',durak==='masa'?0:1.05);masa.goster(o);dokun=masa;},
    masaKilitle(){masa.kilitle();dokun=null;},
    /** Oda görünür, masa durur: kâğıt, hüküm, menü */
    odada(ad,{isik=1,sure=1.2}={}){olayYeri.kapat();D.masaKilitle();oda.isikAyar(isik);if(durak!==ad)git(ad,sure);},
    /** Göz durağından ayrılmadan bir noktaya hafifçe yönelir (menüde seçili alet) */
    ilgilen(n){if(n&&etkinDurak)ilgiH.set(OX+n[0],n[1],n[2]).sub(b1).multiplyScalar(.10);else ilgiH.set(0,0,0);},
    /** Oyun ortasında menü: masa kilitlenir, göz sola döner. Dönen işlev her şeyi bıraktığı yere koyar. */
    duraklat(sure=1.35){
      const eski={durak,dokun,isik:oda.isikDuzeyi};masa.kilitle();dokun=null;kisi.dondur(true);git('yan',sure);
      return ()=>{kisi.dondur(false);oda.isikAyar(eski.isik);git(eski.durak,1.15);if(eski.dokun===masa)masa.ac();dokun=eski.dokun;};
    },
    kalite(ad){ayarlariYaz(presetUygula(ad));pipeline.kaliteUygula(oku(),c=>{cfg=c;});},get kaliteAdi(){return pipeline.kaliteGecisi?.hedef??cfg.kalite;},get kaliteGecisi(){return pipeline.kaliteGecisi;},
    titremeOku(){oda.titreme=goruntu.titreme;},
    ses:null,adim,ciz:()=>pipeline.renderFrame(t),
    kaliteTestAdim:import.meta.env.DEV?ms=>{pipeline.sureBildir(ms);return pipeline.kaliteAdim(ms);}:undefined,durdur(v=true){acik=!v;son=0;},istatistik:()=>pipeline.getStats(),
    kapat(){
      acik=false;olay.abort();kademe.kapat();renderer.setAnimationLoop(null);kisi.temizle();olayYeri.temizle();
      const g=new Set();scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isSkinnedMesh)o.skeleton.dispose();if(o.geometry)g.add(o.geometry);o.shadow?.dispose?.();});for(const a of g)a.dispose();
      scene.environment?.dispose?.();hazirlayici.temizle();kadro.temizle();lib.temizle();pipeline.temizle();renderer.forceContextLoss();canvas.remove();kaliteBilgi.remove();
      zaman.dalga.fill(0);zaman.yas[0]=1;zaman.kisiM.fill(0);
    }
  };
  D.titremeOku();
  return D;
}
