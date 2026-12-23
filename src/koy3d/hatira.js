import * as T from 'three';
import {vakaSec,delil} from './izler.js';
import {arayuzKur} from './gecmis/arayuz.js';
import {zaman,gokHaritasi,kisiGolgesi} from './gecmis/zaman.js';
import {karYagisi,bulutlar,ayakIzleri,lekeler} from './gecmis/parcacik.js';
import {kadroYukle} from './gecmis/kisiler.js';
import {esyaAtolyesi} from './gecmis/esyalar.js';
import {ev1936Kur} from './gecmis/ev1936.js';
import {sahneKur,Halka} from './gecmis/sahne.js';
import {kameraKur,gokYuk} from './gecmis/kamera.js';
import {HALKALAR} from './gecmis/senaryo.js';
import {tabanY} from './gecmis/rol.js';

// Eşyaların hafızası. Bulunan her eşya 1936 gecesinin bir halkasını açar; film, sonraki eşyanın düştüğü yerde kesilir.
const V=T.Vector3,kis=(v,a,b)=>Math.min(b,Math.max(a,v)),yum=(a,b,t)=>{const u=kis((t-a)/(b-a),0,1);return u*u*(3-2*u);};
const GIRIS=1.7,CIKIS=1.9;

export function hatiraKur({dosya,scene,camera,root,world,keys,ses,lib,lamp,uniforms,pipeline}){
  const vaka=vakaSec(dosya),liste=HALKALAR.map(h=>h.vakaya?{...h,...h.vakaya(vaka)}:h),N=liste.length,anahtar='sarikuyu.hatira.v3.'+vaka.key;
  let bulunan=0; // kaç halka açıldı
  try{bulunan=kis(Number(localStorage.getItem(anahtar))||0,0,N);}catch{/* oturumluk */}
  const yaz=()=>{try{localStorage.setItem(anahtar,String(bulunan));}catch{/* oturumluk */}};
  const ui=arayuzKur(root,N),filmSaati={value:0},atolye=esyaAtolyesi(lib,{fener:lamp.govde,saat:filmSaati});

  // --- Yerdeki eşyalar: yalnız sıradaki görünür ---
  const parilti=(()=>{
    const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
    for(const [a,b] of [[0,.95],[.05,.55],[.16,.18],[.5,.04],[1,0]])g.addColorStop(a,`rgba(255,214,150,${b})`);x.fillStyle=g;x.fillRect(0,0,128,128);
    x.globalCompositeOperation='lighter';for(const [w,h] of [[126,2.2],[2.2,126]]){const l=x.createRadialGradient(64,64,0,64,64,63);l.addColorStop(0,'rgba(255,236,200,.9)');l.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=l;x.fillRect(64-w/2,64-h/2,w,h);}
    return lib.registerTex(new T.CanvasTexture(c),true);
  })();
  const yerlestir=(k,i)=>{k.o.position.copy(k.p);k.o.rotation.set(liste[i].yat??0,liste[i].don??0,0,'YXZ');};
  const kayit=liste.map((h,i)=>{
    const o=h.tur==='vaka'?delil(vaka.id,lib.mats):atolye.yap[h.tur](),p=new V(...h.yer);o.scale.setScalar(h.boy??1.9);yerlestir({o,p},i);scene.add(o);
    const s=new T.Sprite(lib.registerMat(new T.SpriteMaterial({map:parilti,blending:T.AdditiveBlending,transparent:true,depthWrite:false})));
    s.position.copy(p).y+=.05;s.renderOrder=7;scene.add(s);
    world.interactables.push({id:'hatira-'+i,pos:p,maxDist:3,minDot:.74,enabled:()=>i===bulunan&&!mod&&(gercekMi(i)||isik.g>.6&&Math.hypot(p.x-isik.x,p.z-isik.z)<isik.R),
      getLabel:()=>'E &ensp; '+h.ad+' · Al',onUse:()=>al(i)});
    return {p,o,s};
  });
  // Filmde de, bir önceki halkada düştüğü yerde durur; düdük hariç: o eşiğe gecenin sonunda gelir
  // Düdük ile vakanın eşyası 1943'te de yerindedir; ötekiler yalnız geçmişin ışığında
  const gercekMi=i=>i===0||Boolean(liste[i]?.tarih);
  const isik={acik:false,g:0,h:null,x:0,z:0,R:0,kisi:0};
  const isaret=new T.Sprite(kayit[0].s.material.clone());lib.registerMat(isaret.material);isaret.renderOrder=7;isaret.visible=false;scene.add(isaret);
  const dizilim=()=>kayit.forEach((k,i)=>{const f=mod==='film'||mod==='giris';const s=!f&&i===bulunan&&(gercekMi(i)||isik.g>.35);k.s.visible=s;k.o.visible=s||f&&i===no&&i>0;if(!f)yerlestir(k,i);});

  // --- 1936 sahnesi: köy açıldıktan sonra arkadan yüklenir ---
  const grup=new T.Group();scene.add(grup);
  const kar=karYagisi(lib.registerMat,uniforms),bulut=bulutlar(lib.registerMat,uniforms,lib.mats.akis),iz=ayakIzleri(lib.registerMat,lib.registerTex),leke=lekeler(lib.registerMat,lib.registerTex);
  grup.add(kar.o,bulut.o,iz.o,leke.o);
  let hazir=null,oran=0,bekleyen=null,kapali=false;
  let sahne=null,kamera=null,ev=null,golge=null,film=null,kadro=null;
  function yukle(){
    return hazir??=(async()=>{
      golge=kisiGolgesi(world.moonDir);
      [kadro]=await Promise.all([kadroYukle({anisotropy:Math.min(8,pipeline.renderer.capabilities.getMaxAnisotropy()),ilerle:v=>{oran=v*.86;}}),atolye.modelYukle()]);
      if(kapali)return;
      ev=ev1936Kur({scene,lib,litMat:world.litMat,uniforms});world.havuz.ekle(ev.isik);world.havuz.ekle(ev.icIsik);oran=.9;
      await nefesAl();gokHaritasi(pipeline.renderer,scene,[ev.grup,grup]);
      sahne=sahneKur({grup,kadro,atolye,golge});Object.assign(sahne,{ev,harlat:world.demirci.harlat,bakkal:world.bakkalIsigi,zaman});
      kamera=kameraKur({bos:world.free});
      film=[];for(const [i,h] of liste.entries()){const k=new Halka(sahne,h.id);h.kur(k,film[i-1],vaka);film.push(k);await nefesAl();}
      for(const k of film)sahne.hazirla(k);
      oran=.96;grup.visible=true;ev.grup.visible=true;
      await pipeline.renderer.compileAsync?.(scene,camera).catch(()=>{});
      ev.grup.visible=false;sahne.kapat();oran=1;
    })().catch(e=>{hazir=null;bekleyen=null;ui.yukleme(null);console.error(e);});
  }
  const nefesAl=()=>new Promise(r=>setTimeout(r,0));

  // --- Oynatım ---
  let mod='',no=0,saat=0,gercek=0,oncekiSaat=0,tumu=false,durdu=false,serbest=false,hizi=1,perde=0,soz='',sozGuc=0,evGolge=null;
  const bas={p:new V(),q:new T.Quaternion(),fov:66},son={p:new V(),q:new T.Quaternion()},K=new T.PerspectiveCamera(),kayitliKapi=new Map(),odak=new V(),hedefP=new V();
  const simdi=()=>film?.[no];
  function al(i){
    ses('ipucu');
    if(oran<1){bekleyen=i;yukle();ui.yukleme(oran);return;}
    baslat(i,true);
  }
  function kapilar(ac){
    if(ac){for(const [ad,l] of Object.entries(world.kapilar))if(!kayitliKapi.has(ad))kayitliKapi.set(ad,l.map(k=>k.rotation.y));}
    else{for(const [ad,l] of Object.entries(world.kapilar))l.forEach((k,i)=>{if(kayitliKapi.has(ad))k.rotation.y=kayitliKapi.get(ad)[i];});kayitliKapi.clear();}
  }
  function baslat(i,ilk=false,hepsi=false){
    const r0=isik.g>0?[isik.x,isik.z,isik.R]:null;if(r0)isikSon();
    no=i;saat=0;oncekiSaat=-1;durdu=serbest=false;tumu=hepsi;mod=ilk?'giris':'film';gercek=0;perde=0;soz='';sozGuc=0;
    bas.p.copy(camera.position);bas.q.copy(camera.quaternion);bas.fov=camera.fov;
    // Fener zaten havadaysa dalga onun dairesinden büyür
    zaman.dalga.set(r0&&ilk?[...r0,1]:[kayit[i].p.x,kayit[i].p.z,ilk?0:120,1]);cekirdek=r0&&ilk?r0[2]:.2;
    hazirlaHalka();kapilar(true);world.demirci.cekic.visible=false;keys.clear();
    grup.visible=kar.o.visible=true;lamp.scene.visible=false;lamp.light.shadow.bias=-.008;lamp.light.shadow.normalBias=.11;ui.ac(true);ui.not('',false);dizilim();
    if(ilk)ses('dalga');
  }
  const eskiler=n=>film[n].kar===0?[]:film.slice(0,n).filter(f=>f.kar!==0);
  function hazirlaHalka(n=no,evli=true){
    const h=film[n],b=liste[n];sahne.sec(h);zaman.ayar[0]=h.kar??1;zaman.ayar[1]=h.kar===0?0:1;
    // Aynı gecenin önceki izleri de karda durur
    const eski=eskiler(n).flatMap(f=>f.izler.map(x=>({...x,t:-1})));
    iz.yaz([...eski,...h.izler].filter(x=>!x.ic).slice(-900),tabanY);bulut.yaz(h.bulut);
    leke.yaz([...eskiler(n).flatMap(f=>f.lekeler.map(x=>({...x,t:-9}))),...h.lekeler],tabanY);
    ui.baslik(b.saat+'  ·  '+b.baslik,b.tarih??'22 Ocak 1936');ui.isaretler(h.devirler,h.sure);ui.zincir(bulunan,n);
    if(evli)evGorun(h.kar!==0);
  }
  // Evin gölgesi ayın durağan haritasına yalnız anı açılıp kapanırken işlenir
  function evGolgesi(v){if(evGolge===v)return;evGolge=v;world.moon.shadow.needsUpdate=true;}
  /** kalsin: film bitti ama fener havada; donmuş kare ışığın içinde kalır */
  function kapat(kalsin=false){
    mod='';isaret.visible=false;tipi=0;world.sky.visible=true;scene.background.copy(geceRengi);sahne?.kapat();zaman.dalga[3]=0;zaman.ayar[2]=0;zaman.pencere.fill(0);kapilar(false);world.demirci.cekic.visible=true;world.bakkalIsigi(null);
    grup.visible=false;ev.grup.visible=false;evGolgesi(false);evGolge=null;lamp.scene.visible=true;elde_=0;ui.ac(false);if(kalsin)isikBasla(1);camera.fov=66;camera.updateProjectionMatrix();camera.rotation.z=0;lamp.light.distance=19;lamp.light.color.setHex(0xffa862);lamp.light.shadow.bias=-.0045;lamp.light.shadow.normalBias=.075;dizilim();
  }
  /** Film biter ya da bırakılırsa oyuncunun duracağı yer: eşyanın iki adım gerisi, önü açık. */
  function durakBul(p,bakis){
    let en=null,puan=1e9;const a0=Math.atan2(bakis.x-p.x,bakis.z-p.z);
    for(let a=0;a<32;a++)for(const r of [1.7,2.05,2.5]){
      const y=a*Math.PI/16,x=p.x+Math.sin(y)*r,z=p.z+Math.cos(y)*r;if(!world.free(x,z))continue;
      let kapali_=0;for(let i=1;i<6;i++)if(!world.free(p.x+(x-p.x)*i/6,p.z+(z-p.z)*i/6))kapali_++;
      const s=Math.abs(Math.atan2(Math.sin(y-a0),Math.cos(y-a0)))*.6+kapali_*.8+Math.abs(r-1.9)*.4;if(s<puan){puan=s;en=[x,z];}
    }
    return en;
  }
  function bitir(yarida=false){
    const varis=yarida?null:liste[no].varis,sira=yarida?no:Math.min(N-1,no+1),p=varis?hedefP.set(...varis.bak).clone():kayit[sira].p,yer=varis?.yer??(yarida?bosYer(camera.position):durakBul(p,camera.position)??[camera.position.x,camera.position.z]);
    if(!yarida&&no===bulunan){bulunan=no+1;yaz();}
    mod='cikis';gercek=0;serbest=false;isaret.visible=false;ui.ac(false);ses('dalga-geri');
    bas.p.copy(camera.position);bas.q.copy(camera.quaternion);bas.fov=camera.fov;
    son.p.set(yer[0],world.zeminY(yer[0],yer[1])+1.64,yer[1]);K.position.copy(son.p);
    if(yarida){K.rotation.set(0,camera.rotation.y,0,'YXZ');}else{K.up.set(0,1,0);const h=hedefP.copy(p);h.y+=.55;K.lookAt(h);K.rotation.reorder('YXZ');const a=K.rotation.y+Math.PI;K.rotation.set(Math.max(-.62,Math.atan2(p.y+.05-son.p.y,Math.hypot(p.x-son.p.x,p.z-son.p.z))),a,0,'YXZ');
      // PerspectiveCamera -z'ye bakar
      K.rotation.y=Math.atan2(son.p.x-p.x,son.p.z-p.z);}
    K.updateMatrixWorld();son.q.setFromEuler(K.rotation);
    // Sonraki eşya da o geceninse dalga sönmez, oyuncunun fenerine toplanır
    kalan=!yarida&&!varis&&!gercekMi(sira);zaman.dalga[0]=kalan?son.p.x:p.x;zaman.dalga[1]=kalan?son.p.z:p.z;dizilim();
  }
  function bosYer(p){
    if(world.free(p.x,p.z))return [p.x,p.z];
    for(let r=.3;r<9;r+=.3)for(let a=0;a<24;a++){const x=p.x+Math.sin(a*Math.PI/12)*r,z=p.z+Math.cos(a*Math.PI/12)*r;if(world.free(x,z))return [x,z];}
    return [0,10];
  }
  function birak(){ // filmi bırakıp geçmişin içinde kendi ayağınla yürü
    if(mod!=='film'||serbest||tumu)return;
    serbest=true;const [x,z]=bosYer(camera.position),yon=camera.rotation.y,egim=camera.rotation.x;
    camera.position.set(x,world.zeminY(x,z)+1.64,z);camera.rotation.set(kis(egim,-.6,.5),yon,0);camera.fov=66;camera.updateProjectionMatrix();
  }

  function press(kod){
    if(mod==='giris'||mod==='cikis')return true;
    if(mod==='film'){
      if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(kod)){birak();return false;}
      if(kod==='KeyR'||kod==='Escape'){tumu=false;bitir(true);return true;}
      if(kod==='Space'){durdu=!durdu;return true;}
      if(kod==='KeyC'&&serbest){serbest=false;return true;}
      return ['KeyJ','Tab','KeyE','KeyF','KeyB'].includes(kod);
    }
    if(kod==='KeyQ'){
      if(isik.acik)indir();
      else if(oran<1){bekleyen='isik';yukle();ui.yukleme(oran);}
      else{isikBasla(isik.g);ses('dalga',{guc:.5});}
      return true;
    }
    if(kod==='KeyB'&&bulunan===N){if(oran<1){bekleyen='tumu';yukle();ui.yukleme(oran);}else baslat(0,true,true);return true;}
    if(kod==='KeyR'){const i=yakindaki();if(i>=0){if(oran<1){bekleyen=i;yukle();ui.yukleme(oran);}else baslat(i,true);return true;}}
    return false;
  }
  function yakindaki(){let en=-1,u=4.2;for(let i=0;i<bulunan;i++){const p=kayit[i].p,d=Math.hypot(camera.position.x-p.x,camera.position.z-p.z);if(d<u){u=d;en=i;}}return en;}

  // Film oynarken fare başı hafifçe çevirir, bırakınca kadraj yerine döner
  const bk={x:0,y:0,son:0};
  function bakis(dx,dy){if(mod!=='film')return;bk.x=kis(bk.x-dx*.0018,-1.1,1.1);bk.y=kis(bk.y-dy*.0018,-.6,.6);bk.son=0;}

  let gecen=0;
  function update(dt,t){
    gecen+=dt;if(!hazir&&gecen>3)yukle();
    const k=kayit[Math.min(N-1,bulunan)];if(k.s.visible){k.s.material.opacity=.5+.32*Math.sin(t*2.4)**2;k.s.scale.setScalar(.34+.09*Math.sin(t*2.4)+.10*yum(4,14,camera.position.distanceTo(k.p)));k.s.material.rotation=t*.22;}
    if(bekleyen!==null){ui.yukleme(oran);if(oran>=1){const b=bekleyen;bekleyen=null;ui.yukleme(null);if(b==='tumu')baslat(0,true,true);else if(b==='isik')press('KeyQ');else baslat(b,true);}}
    if(!mod){
      elde_=Math.min(1,elde_+dt*1.35);isikGuncelle(dt,t);
      const y=yakindaki(),b=liste[bulunan];
      ui.not(`<b>${bulunan} / ${N}</b>  ${b?`<i>Sıradaki iz:</i> ${b.nerede}`:'<kbd>B</kbd>Geceyi baştan izle'}<br><kbd>Q</kbd>${isik.acik?'Feneri indir':'Feneri geçmişe tut'}${y>=0?`&ensp;<kbd>R</kbd>${liste[y].saat} · ${liste[y].baslik}`:''}`);
      return;
    }
    gercek+=dt;const h=simdi();
    if(mod==='cikis'){
      const u=kis(gercek/CIKIS,0,1),w=u*u*(3-2*u);zaman.dalga[2]=Math.max(.001,72*(1-w)**2.2+(kalan?YARI*w:0));
      sahne.oyna(h,Math.min(saat,h.sure));camera.position.lerpVectors(bas.p,son.p,yum(.15,1,u));camera.quaternion.slerpQuaternions(bas.q,son.q,yum(.1,1,u));camera.fov=T.MathUtils.lerp(bas.fov,66,w);camera.updateProjectionMatrix();
      ortam(h,saat);if(u>=1){kapat(kalan);camera.rotation.z=0;}
      return;
    }
    // Zaman: T geri, Y ileri, boşluk durdurur. El değiştirme anında yavaşlar; oyuncu geride kalırsa bekler.
    const devir=h.devirler.find(d=>saat>d.t-.55&&saat<d.t+.75);
    let hiz=keys.has('KeyT')?-3:keys.has('KeyY')?3.2:durdu?0:devir?.42:1;
    if(serbest&&hiz===1){const b=kamera.odak(h.bas??h.roller[0],saat),u=Math.hypot(b[0]-camera.position.x,b[2]-camera.position.z);if(u>15)hiz=Math.max(0,1-(u-15)/4);}
    if(mod==='giris'){hiz=gercek>GIRIS*.55?1:0;zaman.dalga[2]=cekirdek+92*yum(0,GIRIS*1.25,gercek)**1.8;if(gercek>GIRIS*1.3){mod='film';zaman.dalga[2]=120;dizilim();}}
    hizi+=(hiz-hizi)*Math.min(1,dt*(Math.abs(hiz)>1.5?14:7));if(Math.abs(hiz-hizi)<.01)hizi=hiz;
    saat=kis(saat+dt*hizi,0,h.sure);
    if(hizi>.2&&hizi<1.6)for(const s of h.sesler)if(s.t>oncekiSaat&&s.t<=saat)cal(s);
    oncekiSaat=saat;
    sahne.oyna(h,saat);ortam(h,saat);
    // Kapılar anıya aittir; bitince eski hâline döner
    for(const [ad,l] of Object.entries(world.kapilar)){const f=h.kapilar[ad];l.forEach((k,i)=>{const a=f?f(saat,i):0;k.rotation.y=a;});}
    if(!serbest){
      const c=kamera.oku(h,saat);
      K.position.copy(c.p);K.up.set(0,1,0);K.lookAt(c.h);if(c.yat)K.rotateZ(c.yat);
      if(mod==='giris'){const w=yum(GIRIS*.35,GIRIS*1.3,gercek);camera.position.lerpVectors(bas.p,c.p,w);camera.quaternion.slerpQuaternions(bas.q,K.quaternion,w);camera.fov=T.MathUtils.lerp(bas.fov,c.fov,w);}
      else{camera.position.copy(c.p);camera.quaternion.copy(K.quaternion);camera.fov=c.fov;}
      bk.son+=dt;if(bk.son>1.1){const g=Math.exp(-dt*2.2);bk.x*=g;bk.y*=g;}
      if(Math.abs(bk.x)+Math.abs(bk.y)>.002){camera.rotation.reorder('YXZ');camera.rotation.y+=bk.x;camera.rotation.x=kis(camera.rotation.x+bk.y,-1.4,1.4);}
      camera.updateProjectionMatrix();
    }
    const sk=kayit[no+1];if(sk&&!tumu){const g=yum(h.sure-1.5,h.sure-.2,saat);sk.s.visible=g>0;sk.s.material.opacity=.85*g;sk.s.scale.setScalar(.14+.10*g);}
    const vu=h.vurgular.find(v=>saat>=v.t0&&saat<=v.t1);isaret.visible=Boolean(vu);
    if(vu){const g=yum(vu.t0,vu.t0+.25,saat)*(1-yum(vu.t1-.35,vu.t1,saat));isaret.position.copy(Array.isArray(vu.yer)?hedefP.set(...vu.yer):vu.yer(saat,sahne));isaret.material.opacity=.9*g;isaret.material.rotation=saat*.25;isaret.scale.setScalar(vu.boy*(.85+.25*Math.sin(saat*7)**2));}
    arayuz(h,devir,dt);
    if(saat>=h.sure&&hizi>=0){
      durdu=false;gecSay+=dt;
      if(tumu){if(gecSay>.25){gecSay=0;if(no<N-1){no++;saat=0;oncekiSaat=-1;hazirlaHalka();}else{const [x,z]=liste[N-1].varis.yer;camera.position.set(x,world.zeminY(x,z)+1.64,z);camera.rotation.set(0,0,0);kapat();}}}
      else if(gecSay>1.15){gecSay=0;bitir();}
    }else gecSay=0;
  }
  // --- Geçmişe tutulan fener: ışığın düştüğü yer 1936'dır. Son açılan halkanın donmuş karesi orada durur. ---
  const YARI=5.6;let kalan=false,cekirdek=.2,elde_=1;
  function isikBasla(g){
    isik.acik=true;isik.g=g;isik.h=film[bulunan-1]??null;if(isik.h&&(isik.h.kar===0||isik.h.sonEsya))isik.h=null;
    const h=isik.h,i=film.indexOf(h);grup.visible=kar.o.visible=true;zaman.ayar[0]=1;
    if(h){
      hazirlaHalka(i,false);sahne.oyna(h,h.sure);sahne.dondur();world.bakkalIsigi(null);
      const [ag,ai,ak]=h.ates?.(h.sure)??[0,0],k=h.evKapi?.(h.sure)??[0,0];isik.ates=[ag,ai,ak];ev.kapi(k[0],k[1]);isik.saat=h.sure;
    }else{
      sahne.sec(null);isik.ates=[0,0,1];isik.saat=40;const eski=film.slice(0,bulunan).filter(f=>f.kar!==0&&!f.sonEsya);
      iz.yaz(eski.flatMap(f=>f.izler).map(x=>({...x,t:-1})).filter(x=>!x.ic).slice(-900),tabanY);bulut.yaz([]);leke.yaz(eski.flatMap(f=>f.lekeler).map(x=>({...x,t:-9})),tabanY);ev.kapi(0,0);
    }
    iz.guncelle(isik.saat);leke.guncelle(isik.saat);filmSaati.value=kar.u.uT.value=bulut.u.uT.value=isik.saat;bulut.u.uGuc.value=1;kar.u.uSiddet.value=1;dizilim();
  }
  function indir(){if(isik.acik){isik.acik=false;ses('dalga-geri',{guc:.45});}}
  function isikSon(){isik.acik=false;isik.g=0;isaret.visible=false;sahne?.kapat();zaman.dalga[3]=0;zaman.ayar[2]=0;grup.visible=false;ev.grup.visible=false;lamp.light.color.setHex(0xffa862);dizilim();}
  function isikGuncelle(dt,t){
    if(!isik.acik&&isik.g<=0)return;
    isik.g=kis(isik.g+dt*(isik.acik?1.25:-1.9),0,1);if(isik.g<=0){isikSon();return;}
    const g=isik.g*isik.g*(3-2*isik.g),a=camera.rotation.y;
    isik.x=camera.position.x-Math.sin(a)*1.5*g;isik.z=camera.position.z-Math.cos(a)*1.5*g;isik.R=YARI*g*(1+.012*Math.sin(t*5.1)+.008*Math.sin(t*17));
    zaman.dalga.set([isik.x,isik.z,isik.R,.8]);kar.u.uGoz.value.copy(camera.position);
    const e=Math.hypot(isik.x+16.4,isik.z+9.2)<isik.R+6;ev.grup.visible=e;zaman.ayar[1]=1;ev.yan(e?isik.ates[0]:0,isik.saat,isik.ates[1],isik.ates[2]);
    isik.kisi=isik.h?sahne.sinirla(isik.x,isik.z,isik.R):0;
    const k=kayit[bulunan];if(k&&!gercekMi(bulunan)){
      const u=Math.hypot(k.p.x-isik.x,k.p.z-isik.z);k.o.visible=isik.g>.35;k.s.visible=isik.g>.35&&u<isik.R-.2;
      // Köz: fenerden kopar, sıradaki izin yönüne süzülür
      const f=(t%2.8)/2.8,yol=Math.min(u,YARI+3.2);isaret.visible=isik.g>.9&&u>isik.R-.2;
      if(isaret.visible){const w=f*f*(3-2*f),dx=(k.p.x-camera.position.x)/Math.max(.1,u),dz=(k.p.z-camera.position.z)/Math.max(.1,u);
        isaret.position.set(camera.position.x+dx*(.9+yol*w)+.16*Math.sin(f*9),camera.position.y-.42+.34*Math.sin(f*Math.PI)-.25*w,camera.position.z+dz*(.9+yol*w)+.16*Math.cos(f*7));
        isaret.material.opacity=.95*yum(0,.12,f)*(1-yum(.75,1,f));isaret.material.rotation=t;isaret.scale.setScalar(.10+.03*Math.sin(t*9));}
    }else isaret.visible=false;
  }
  let gecSay=0,tipi=0;const geceRengi=scene.background.clone();
  const dinle=new V(),yanV=new V(),elYer=new V();
  function cal(s){
    const e={yuzey:s.yuzey,guc:s.guc??1};
    if(s.yer){dinle.set(...s.yer).sub(camera.position);const u=dinle.length();if(u>34)return;yanV.setFromMatrixColumn(camera.matrixWorld,0);e.guc*=1/(1+(u/5.5)**1.6);e.yan=u>.5?kis(dinle.dot(yanV)/u,-1,1)*.75:0;}
    ses(s.tur,e);
  }
  const L=new T.Color();
  function evGorun(v){if(ev.grup.visible!==v)ev.grup.visible=v;evGolgesi(v);}
  function ortam(h,t){
    filmSaati.value=kar.u.uT.value=t;tipi=h.tipi?.(t)??0;zaman.ayar[3]=tipi;kar.u.uGoz.value.copy(camera.position);kar.u.uSiddet.value=1+tipi;kar.o.visible=h.kar!==0;
    perde=h.perde?.(t)??0;ui.foto(h.foto?.(t)??0);ui.kapanis(h.kapanis?.satir??[],t,h.kapanis?.guc(t)??0);
    // Vakaya özgü eşya filmde de gerçek yerine düşer
    if(h.sonEsya){const e=kayit[no+1],u=(t-h.sonEsya.t)/.42,k=u<1?1-u*u:0;e.o.visible=u>0;e.o.position.copy(e.p);e.o.position.y+=.86*Math.max(0,k);e.o.rotation.set(2.6*k,(liste[no+1].don??0)+3*k,1.7*k,'YXZ');}
    const pc=h.pencere?.(t);zaman.pencere[0]=pc?.[0]??0;zaman.pencere[1]=pc?.[1]??0;
    // Yedi yıl: dalga evin üstüne kapanır, kar yağmura döner
    if(mod==='film'&&h.kar!==0){const y=h.yaricap?.(t)??[0,0,120,1];const yk=Boolean(h.yikik?.(t));zaman.dalga.set(y);zaman.ayar[1]=yk?0:1;evGorun(y[2]>.6&&!yk);}
    bulut.u.uT.value=t;bulut.u.uGuc.value=h.duman?.(t)??1;iz.guncelle(t);leke.guncelle(t);
    const [ag,ai,ak]=h.ates?.(t)??[0,0],k=h.evKapi?.(t)??[0,0];ev.yan(ag,t+no*37,ai,ak);ev.kapi(k[0],k[1]);
    const o=h.roller[0],p=(h.odak?.(t,sahne))??(sahne.yer(o));odak.set(p.x,0,p.z);
  }
  /** Fener, kibrit ya da yangın: köyün tek gölge düşüren ışığı anıdaki kaynağa geçer. */
  const KAR_PAYI=.2; // kar ışığı toprağın beş katı geri verir: fener karda beşte birine iner
  function illuminate(){
    if(!mod){
      if(isik.g>0){const y=lamp.light;y.color.setHex(0xffa862).lerp(L.setHex(0xffd9a4),isik.g);y.intensity*=1-isik.g*(gokYuk(camera.position.x,camera.position.z)>camera.position.y+.4?.12:1-KAR_PAYI);
        L.copy(y.color).multiplyScalar(1.1*isik.g);kar.u.uIsikR.value.copy(L);bulut.u.uIsikR.value.copy(L).multiplyScalar(.7);}
      return;
    }
    const h=simdi(),i=h?.isik?.(saat,sahne),n=1+.05*Math.sin(saat*17)+.04*Math.sin(saat*29.4)+.05*Math.sin(saat*5.3);
    // Çıkarken ışık filmdeki kaynaktan oyuncunun fenerine geçer
    const el=mod==='cikis'?yum(.35,1,gercek/CIKIS):0,elG=lamp.light.intensity*(kalan?KAR_PAYI:1);elYer.copy(lamp.light.position);
    if(i){lamp.light.position.copy(i.p);lamp.light.intensity=9.5*i.guc*n*yum(0,8,zaman.dalga[2]);lamp.light.color.setHex(i.renk??0xffa862);lamp.light.distance=i.erim??19;L.copy(lamp.light.color).multiplyScalar(1.2*i.guc*n);}
    else{lamp.light.intensity=0;L.setRGB(0,0,0);}
    if(el>0){lamp.light.position.lerpVectors(i?.p??elYer,elYer,el);lamp.light.intensity+=(elG-lamp.light.intensity)*el;lamp.light.distance+=(19-lamp.light.distance)*el;}
    kar.u.uIsikR.value.copy(L);bulut.u.uIsikR.value.copy(L).multiplyScalar(.8);
    const y=ev?.isik.intensity??0;bulut.u.uAtesY.value.copy(ev.isik.position);bulut.u.uAtesR.value.setRGB(1,.42,.12).multiplyScalar(y*.03);
  }
  /** Havayı geçmişe çevir: kar aydınlığı, soğuk ay, dinen yağmur. */
  function hava(){
    if(!mod)return;
    const w=kis(zaman.dalga[2]/26,0,1),h=simdi();if(h?.kar===0){world.sky.visible=true;return;}
    scene.fog.color.lerp(L.setHex(0x1b2c44),w*.8);scene.fog.density*=1+.12*w;
    if(tipi>0){scene.fog.color.lerp(L.setHex(0x55698a),tipi*.92);scene.fog.density+=.105*tipi;}
    world.sky.visible=tipi<.5;scene.background.copy(tipi<.5?geceRengi:scene.fog.color);
    world.hemi.intensity*=1+.22*w;world.moon.intensity*=1+.08*w;scene.environmentIntensity*=1-.12*w;
  }
  const adYer=[0,1,2,3,4,5,6,7].map(()=>new V());
  function arayuz(h,devir,dt){
    let m='';for(const s of h.sozler)if(saat>=s.t&&saat<s.t+s.sure)m=s.metin;
    if(m!==soz){sozGuc=Math.max(0,sozGuc-dt*5);if(sozGuc<=0||!soz)soz=m;}else sozGuc=Math.min(1,sozGuc+dt*3.2);
    const l=h.etiketler.map((e,i)=>{const g=yum(e.t0,e.t0+.5,saat)*(1-yum(e.t1-.5,e.t1,saat));if(g<=0)return null;const y=sahne.beden(e.rol).basYeri(adYer[i%8]);y.y+=.14;return {ad:e.ad,alt:e.alt,yer:y,guc:g};}).filter(Boolean);
    ui.adlar(l,camera,root.clientWidth,root.clientHeight);
    const d=h.devirler.find(d=>saat>d.t-.35&&saat<d.t+2.4);if(d)ui.devir(d,yum(d.t-.35,d.t+.15,saat)*(1-yum(d.t+1.9,d.t+2.4,saat)));else ui.devir({},0);
    const tus=(a,b)=>`<span><kbd>${a}</kbd>${b}</span>`;
    ui.kare({oran:saat/h.sure,metin:soz,sozGuc,perde,serbest,mod:hizi<-.5?'geri':hizi>1.5?'ileri':durdu?'dur':'normal',
      kumandaMetni:tus('T','Geri sar')+tus('Boşluk',durdu?'Oynat':'Durdur')+tus('Y','İleri sar')+(tumu?'':serbest?tus('C','Kameraya dön'):tus('W A S D','İçinde yürü'))+tus('R','Bırak')});
  }

  function draw(render){
    if((mod||isik.kisi>0)&&golge){
      if(!mod)odak.set(isik.x,0,isik.z);
      // Kişiler ayın durağan gölgesine karışmasın
      if(world.moon.shadow.needsUpdate)grup.traverse(o=>{if(o.castShadow){o.castShadow=false;o.userData.gol=true;}});
      golge.ciz(pipeline.renderer,odak);
      world.sky.position.copy(camera.position);
    }
    try{render();}finally{if(mod||isik.g>0)grup.traverse(o=>{if(o.userData.gol){o.castShadow=true;o.userData.gol=false;}});}
  }

  const cizim={duduk:'M14 22h24v10H14zM26 22v-5h8v5M10 27a4 4 0 1 1 4 0M10 31q-4 8 4 9t10-6',dugme:'M8 24a18 18 0 1 0 36 0a18 18 0 1 0-36 0M12 24a14 14 0 1 0 28 0a14 14 0 1 0-28 0M29 16a9 9 0 1 0 0 16a8 8 0 0 1 0-16M32 21l1 3h3l-2 2 1 3-3-2-3 2 1-3-2-2h3z',
    kapak:'M10 20h32v12H10zM10 20q16-8 32 0M15 20v12M21 20v12M27 20v12M33 20v12M38 20v12',kibrit:'M8 36L38 16l3 3L11 39zM38 16q3-10 8-8t-5 11',anahtar:'M12 24a8 8 0 1 0 16 0a8 8 0 1 0-16 0M28 22h14v4H28zM36 26v7h5v-7',bebek:'M20 14a6 6 0 1 0 12 0a6 6 0 1 0-12 0M20 22h12l5 14H15zM20 24l-7 5M32 24l7 5M22 36v7M30 36v7',
    mendil:'M12 14l14-4 14 5-3 12 4 10-15 4-14-5 3-11zM18 20q8 6 16 0',ip:'M10 34q6-16 14-8t10-4 8-10M10 34l-4 5M42 12l4-4',vaka:'M26 8a16 16 0 1 0 .1 0M26 16v10l7 5'};
  function journal(panel,close){
    panel.innerHTML=`<div class="izBaslik">1936 gecesi  ·  ${bulunan} / ${N} halka</div>`;
    const sira=document.createElement('div');sira.className='izDizi';
    for(const [i,h] of liste.entries()){
      const e=document.createElement('div'),b=i<bulunan;if(b)e.className='alinmis';
      e.innerHTML=`<svg aria-hidden="true" viewBox="0 0 52 48"><path d="${cizim[h.tur]??cizim.vaka}"/></svg><b>${b?h.ad:i===bulunan?'Sıradaki iz':'?'}</b><span>${b?`${h.kimden} → ${h.kime}<br>${h.ne}`:i===bulunan?h.nerede:''}</span>`;
      sira.append(e);
    }
    panel.append(sira);
    if(bulunan===N){
      const o=document.createElement('button');o.type='button';o.className='defter-kapat';o.textContent='B   ·   Geceyi baştan izle';o.onclick=()=>{close();press('KeyB');};panel.append(o);
    }else{const p=document.createElement('p');p.textContent='Eşyayı E ile al. Film, sonraki eşyanın düştüğü yerde kesilir. Bulduğun yerde R ile yeniden izle.';panel.append(p);}
  }
  dizilim();

  return {
    journal,press,update,draw,illuminate,hava,bakis,alternative:vaka.alternative,
    viewpoint:()=>camera.position,
    get playing(){return Boolean(mod);},
    get sinema(){return Boolean(mod)&&!serbest;},
    get full(){return false;},
    /** Geçmişin ne kadar içindeyiz: film 1, kaldırılmış fener .45 */
    get derinlik(){return mod?1:.45*isik.g;},
    get tipi(){return tipi;},
    /** Film bitince fener aşağıdan yeniden kalkar */
    get el(){return elde_*elde_*(3-2*elde_);},
    indir,
    /** Fenerin geçmişe çevirdiği daire; içine yağmur düşmez */
    get isikDairesi(){return !mod&&isik.g>0?[isik.x,isik.z,isik.R]:null;},
    get gecmis(){return Boolean(mod)&&simdi()?.kar!==0&&zaman.dalga[2]>9;},
    get heat(){return mod?kis((ev?.isik.intensity??0)/40,0,1)*Math.exp(-camera.position.distanceTo(ev.isik.position)*.07):0;},
    // Sınama: n. halkanın t anına git
    async git(n,t,{serbestce=false,yer=null}={}){await yukle();if(oran<1)await hazir;if(mod!=='film'||no!==n){if(mod)kapat();baslat(n);}mod='film';zaman.dalga[2]=120;saat=t;oncekiSaat=t;durdu=true;hizi=0;serbest=serbestce;if(yer){camera.position.set(yer[0],yer[1],yer[2]);}return {sure:film[n].sure,kare:film[n].kameralar.map(k=>k.t)};},
    kapat(){if(mod)kapat();if(isik.g>0)isikSon();},
    sina(n){bulunan=n;dizilim();},
    get film(){return film;},
    temizle(){kapali=true;kadro?.temizle();sahne?.temizle();golge?.temizle();}
  };
}
