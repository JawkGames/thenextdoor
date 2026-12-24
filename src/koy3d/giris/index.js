import * as T from 'three';
import {zaman} from '../gecmis/zaman.js';
import {evrakCiz} from '../evrak.js';
import {taksiKur} from './taksi.js';
import {ofisimizKur} from './ofisimiz.js';
import {SOHBET,SOFOR,okuma} from './sohbet.js';
import {sevincKur,sevincKadrosu} from './sevinc.js';
import {ofkeKur,ofkeKadrosu} from './ofke.js';
import './giris.css';

// Köyden önce: davanın kazanıldığı gece, iki yıl sonra yürüyerek gezdiğimiz kendi ofisimiz, mektup ve fener; sonra yağmurda taksi.
// Şoför köye girmez: ekran kararır, kalan yol karda yürünür ve köyün girişinde açılır. Fener yalnız köyde yakılır.
// Yalnız ilk sahne beklenir. Ofis o oynarken, köy de ofiste ve yolda arkadan yüklenir; köy hazır olmadan araba varmaz.
const V=T.Vector3,kis=(v,a,b)=>Math.min(b,Math.max(a,v)),yum=(a,b,t)=>{const u=kis((t-a)/(b-a),0,1);return u*u*(3-2*u);};
const GIRIS=[31.6,-.35],YURUYUS=[2.6,9.4]; // köyün doğu girişi; karanlıkta yürünen süre
const kac=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);

/** dava: {kazandi, neden, katil, secilen, adlar, olenler, gun}; ilk film ona göre sevinç ya da öfkedir. yalniz: film biter bitmez bitince() çağrılır, hikâyeye geçilmez. */
export function girisKur({scene,camera,root,world,lib,loader,lamp,uniforms,ses,memory,hikaye,hazirla,kademe,keys,dava,yalniz=false,bitince=()=>{}}){
  const k=document.createElement('div');k.className='gr';k.innerHTML=`
    <div class="grKara"><b></b><span></span><i></i></div>
    <div class="grMektup" hidden></div>
    <div class="grSoz"><b></b><p></p></div><div class="grSec" hidden></div><div class="grTus" hidden></div>`;
  root.append(k);
  const q=s=>k.querySelector(s),kara=q('.grKara'),[kb,ks,ki]=kara.children,mek=q('.grMektup'),soz=q('.grSoz'),sec=q('.grSec'),tusE=q('.grTus');
  const {nefes}=kademe,{spot}=world;let gece=null,ofis=null,taksi=null,yakin=0,gecilsin=false; // yakin: köyün yüklenen payı
  let durum='bekle',gecen=0,mektupAcik=false,okundu=false,karaG=1,karaHedef=1,karaHiz=1.2,yaw=0,pitch=-.2,bitti=false,etkin=null,sinaBak,yol=0,adimS=.6,salla=0,yurudu=0;
  const goz=new V(),e=new T.Euler(0,0,0,'YXZ'),yon=new V(),v=new V();
  const yazKara=(a,b,c='')=>{kb.textContent=a;ks.textContent=b;ki.textContent=c;};

  // --- Alt yazı ---
  let altS=0,altG=0;
  function soyle(kim,metin,sure=okuma(metin)){altS=sure;soz.firstChild.textContent=kim??'';soz.lastChild.textContent=metin;}
  const ic=(m,s)=>soyle('',m,s);

  // --- Ofis: bakılan şey, E ile yapılan iş ---
  const islerKur=()=>[
    {yer:ofis.hedef.mektup,ad:'Mektubu aç',olur:()=>!okundu&&!mektupAcik,yap(){ses('sayfa');mektupAcik=true;ofis.mektupAc();mek.hidden=false;if(!mek.firstChild)evrakCiz('mektup45').then(c=>{const t=document.createElement('canvas');t.width=c.width;t.height=c.height;t.getContext('2d',{willReadFrequently:true}).drawImage(c,0,0);mek.replaceChildren(t,Object.assign(document.createElement('span'),{innerHTML:'<kbd>E</kbd>Kapat'}));}).catch(()=>{});}},
    {yer:ofis.hedef.mektup,ad:'Mektubu yeniden oku',olur:()=>okundu&&!mektupAcik&&ofis.fenerAlindi,yap(){mektupAcik=true;mek.hidden=false;ses('sayfa');}},
    {yer:ofis.hedef.kutu,ad:'Kutuyu aç',olur:()=>okundu&&!ofis.kutuAcik,yap(){ofis.kutuAc();ses('tahta');ic('İçinde saman, bir de eski bir gaz feneri. Camı temizlenmiş, yağı dolu.');}},
    {yer:ofis.hedef.kutu,ad:'Feneri al',olur:()=>ofis.kutuAcik&&!ofis.fenerAlindi,yap(){ofis.fenerAl();ses('tahta');ic('Yanıma alayım. Şehirde işim yok bununla; köyde yakarım.');}},
    {yer:ofis.hedef.dosya,ad:'Kapanan dosya',olur:()=>true,yap(){ses('sayfa');ic('Dosya 43/7. Yedi gece, bir mahkûm. Mührü ben bastım.');}},
    {yer:ofis.hedef.pano,ad:'Panoya bak',olur:()=>true,yap(){ic('Ortadaki yüz iki yıldır demirlerin arkasında. İpin ucu ona çıkmıştı.');}},
    {yer:ofis.hedef.palto,ad:'Paltonu al, Sarıkuyu’ya git',olur:()=>okundu&&ofis.fenerAlindi,yap(){ses('kumas');ofis.paltoAl();gec('yola');}},
    {yer:ofis.hedef.palto,ad:'Palto',olur:()=>!(okundu&&ofis.fenerAlindi),yap(){ic(okundu?'Önce masadaki kutuya bakayım.':'Önce masadaki mektuba bakayım.');}}
  ];let isler=[];
  function gec(d){durum=d;gecen=0;etkin=null;}
  function oturt(poz,y,p){goz.copy(poz);yaw=y;pitch=p;}
  zaman.yas[0]=0; // şehirdeki oda, taksi ve 1943 gecesi eskimez; köye varınca bugünün pası, tozu gelir
  function ofiseGir(){ofis.kok.visible=true;oturt(ofis.goz,ofis.yon,-.10);camera.fov=62;camera.updateProjectionMatrix();}
  function takside(){
    ofis.kok.visible=false;taksi.kok.visible=true;zaman.dalga.set([0,0,0,2]); // kişiler ışık aranmadan görünür
    camera.fov=64;camera.updateProjectionMatrix();yaw=.10;pitch=-.03;
  }
  function ikiYil(){
    gece?.temizle();gece=null;world.sky.visible=false;soz.style.opacity=0;altS=0;
    if(yalniz){durum='son';bitti=true;bitince();return;}
    yazKara('2 YIL SONRA','Sarıkuyu dosyası kapandı. Katil hapiste.','');karaG=karaHedef=1;gec('yukle');
  }

  // --- Yükleme: her sahne bir öncekinin arkasında hazırlanır ---
  async function ilk(ilerle){
    await Promise.all([memory.kadro.yukle((dava.kazandi?sevincKadrosu:ofkeKadrosu)(dava),{nefes,ilerle:v=>ilerle(.3*v)}),memory.atolye.modelYukle()]);
    gece=await (dava.kazandi?sevincKur:ofkeKur)({nefes,scene,lib,uniforms,havuz:world.havuz,atolye:memory.atolye,kadro:memory.kadro,golge:memory.golge,camera,dava,ses,soyle});ilerle(.45);
    await hazirla(gece.kok,{paralel:4,ilerle:v=>ilerle(.45+.55*v)});gece.kok.visible=true;gec('gece');karaG=1;karaHedef=1;
  }
  async function arka(){
    if(yalniz)return;
    await nefes();ofis=ofisimizKur({scene,lib,uniforms,loader,spot,havuz:world.havuz,fenerModeli:()=>memory.atolye.ozel.fener(),mahkum:dava.katil??hikaye.mahkum});isler=islerKur();
    await hazirla(lamp.scene,{sahne:lamp.scene,bak:lamp.camera});await hazirla(ofis.kok);ofis.hazir=true;
    await memory.kadro.yukle(['aga2','karalti','ben'],{nefes});await nefes();
    taksi=taksiKur({scene,lib,uniforms,spot,havuz:world.havuz,tesbih:()=>memory.atolye.yap.tespih()});await nefes();taksi.surucuKoy(memory.kadro);await nefes();taksi.yolcuKoy(memory.kadro,()=>memory.atolye.ozel.fener());await nefes();taksi.golgeKoy(memory.kadro);
    await hazirla(taksi.kok);taksi.hazir=true;
  }

  // --- Yoldaki konuşma ---
  let sira=0,bekle=0,secim=null,kuyruk=[],hedefHiz=9.2,sonSoz=false,bize=0; // bize: şoför bize bakıyor
  function ilerlet(){
    bize=0;
    // Yıldızlı söz bize bakarak söylenir
    const sofor=s=>{bize=Number(s.startsWith('*'));soyle(SOFOR,s.replace('*',''));};
    if(kuyruk.length){sofor(kuyruk.shift());bekle=altS+.35;return;}
    const a=SOHBET[sira++];
    if(!a){sonSoz=true;return;}
    if(Array.isArray(a)){if(a[0]===SOFOR)sofor(a[1]);else soyle(a[0],a[1]);bekle=altS+.3;}
    else if(a.sec){secim=a.sec;sec.hidden=false;sec.innerHTML=secim.map(([m],i)=>`<button type="button" data-i="${i}"><kbd>${i+1}</kbd>${kac(m)}</button>`).join('');}
    else if(a.ol==='kisi'){taksi.kisiCikar(50);bekle=.1;}
    else if(a.ol==='yavasla'){hedefHiz=3.2;bekle=1.6;}
    else if(a.ol==='hizlan'){hedefHiz=9.2;bekle=.6;}
    else if(a.ol==='var'){hedefHiz=0;bekle=5;}
    else bekle=a.bekle;
  }
  function sectim(i){if(!secim?.[i])return;const [m,c]=secim[i];secim=null;sec.hidden=true;ses('dugme');soyle('Ben',m);bekle=altS*.8+.2;kuyruk=[...c];}
  sec.addEventListener('click',a=>{const b=a.target.closest('button');if(b)sectim(Number(b.dataset.i));});

  /** Köyün girişi: araba yok, buraya yürüyerek geldik. */
  function varis(){
    camera.position.set(GIRIS[0],world.zeminY(...GIRIS)+1.64,GIRIS[1]);camera.rotation.set(-.02,Math.PI/2-.02,0);camera.fov=66;camera.updateProjectionMatrix();
    world.sky.visible=true;scene.background.copy(koyGogu);world.kok.visible=true;world.moon.shadow.needsUpdate=true;zaman.dalga[3]=0;zaman.yas[0]=1;bitti=true;karaG=1;yazKara('','');soz.classList.remove('var');soz.style.opacity=0;
    for(const g of [ofis?.kok,taksi?.kok])if(g){g.visible=false;g.traverse(o=>o.geometry?.dispose());g.removeFromParent();}
    world.officeCtrl.spotAl();
  }
  const koyGogu=scene.background.clone();

  return {
    ilk,arka,
    get ofis(){return ofis;},get taksi(){return taksi;},get gece(){return gece;},
    set yakin(v){yakin=v;},
    get halk(){return gece?.halk??0;},get ofke(){return gece?.ofke??0;},
    /** Kareden önce: kişilerin ay gölgesi */
    onceCiz(renderer){gece?.golgeCiz(renderer);},
    get durum(){return durum;},get aktif(){return !bitti;},
    /** Perde köyde açılana dek sürer */
    get ugurla(){return bitti&&karaG>0;},
    get ic(){return durum==='taksi'||durum==='varis'?.62:1;},get kapali(){return !bitti&&!taksi?.kok.visible;},get arabada(){return !bitti&&Boolean(taksi?.kok.visible);},
    get motor(){return !bitti&&taksi?.kok.visible?.35+.065*taksi.hiz:0;},
    get el(){return 0;},get fener(){return 0;},
    press(kod){
      if(bitti)return false;
      if(kod==='Escape'){if(mektupAcik){kapatMektup();return true;}return false;}
      if(mektupAcik){if(['KeyE','Space','Enter'].includes(kod))kapatMektup();return true;}
      if(durum==='ofis'){
        if(kod==='KeyE'&&etkin)etkin.yap();
        if(kod==='KeyF'&&ofis.fenerAlindi)ic('Burada yakmanın anlamı yok. Köyde.');
        return true;
      }
      if(durum==='taksi'&&secim){const i=['Digit1','Digit2','Digit3'].indexOf(kod),n=['Numpad1','Numpad2','Numpad3'].indexOf(kod);if(Math.max(i,n)>=0)sectim(Math.max(i,n));}
      if(durum==='taksi'&&kod==='Enter')gecilsin=true;
      if(durum==='gece'&&kod==='Enter'&&gece.t>1)ikiYil();
      return true;
    },
    bakis(dx,dy){if(durum==='ofis'||durum==='taksi'){yaw-=dx*.0021;if(durum==='taksi')yaw=kis(yaw,-1.75,2.35);pitch=kis(pitch-dy*.0021,durum==='taksi'?-1.12:-1.3,durum==='taksi'?.24:1.2);}},
    /** Yüklemenin ilerleyişi kara ekranda ince bir çizgidir. */
    update(t,dt){
      gecen+=dt;
      if(bitti){k.style.setProperty('--kara',(karaG=Math.max(0,karaG-dt*.7)).toFixed(3));return;}
      if(durum==='gece'){
        gece.update(dt);karaG=karaHedef=gece.kara;
        if(gece.bitti)ikiYil();
        if(durum==='son')return;
      }
      if(durum==='yukle'&&gecen>3.6&&ofis?.hazir){ofiseGir();gec('ofis');karaHedef=0;}
      if(durum==='ofis'){
        ofis.update(t,dt);
        if(gecen>1.6&&gecen-dt<=1.6)ic('Bu sabah kapının önünde bulmuşlar. Bir zarf, bir kutu. Gönderen yok.');
        if(!mektupAcik)yuru(dt);
      }
      if(durum==='yola'){ofis.update(t,dt);karaHedef=1;karaHiz=1.1;if(gecen>.35)yazKara('','');if(gecen>1.6){yazKara('SARIKUYU YOLU','Ocak 1945');}if(gecen>4&&taksi?.hazir){takside();gec('taksi');karaHedef=0;karaHiz=.55;bekle=1;}}
      if(durum==='taksi'||durum==='varis'){
        taksi.bak(sinaBak??(taksi.hiz<1?.35+.65*bize:bize*yum(9.2,6,taksi.hiz)));taksi.update(t,dt,hedefHiz);
        if(durum==='taksi'&&!secim&&!sonSoz){bekle-=dt;if(bekle<=0)ilerlet();}
        // Köy hazır değilse yol uzar; araba durmaz, ekran takılmaz
        if(durum==='taksi'&&(gecilsin||sonSoz&&altS<=0)){if(world.hazir&&yakin>=1)gec('varis');else{hedefHiz=9.2;secim=null;sec.hidden=true;}}
        if(durum==='varis'){ // kapı kapanır, ekran kararır; bir süre yalnız kardaki adımlar duyulur
          sec.hidden=true;karaHedef=1;karaHiz=1;hedefHiz=0;const [y0,y1]=YURUYUS,o=u=>gecen>=u&&gecen-dt<u;
          if(o(.05))yazKara('','');if(o(1.3)){ses('kapi-kapa');taksi.kok.visible=false;zaman.dalga[3]=0;}
          if(o(y0+.9))yazKara('','Şoför köye girmedi. Kalan yolu yürüdüm.');
          for(let i=0;y0+i*.62<y1-.3;i++)if(o(y0+i*.62+.04*(i%2)))ses('adim',{yuzey:'kar',guc:.75+.25*(i%2)});
          if(gecen>y1)varis();
        }
      }
      // Göz
      if(!bitti&&(durum==='ofis'||durum==='yola'||durum==='taksi'||durum==='varis')){
        if(durum==='taksi'||durum==='varis'){if(taksi.kok.visible)taksi.goz(goz,yaw,pitch);e.set(pitch+.004*Math.sin(taksi.z*1.9),yaw+taksi.yon,.006*Math.sin(taksi.z*1.1));}
        else e.set(pitch+.003*Math.sin(t*.9),yaw+.003*Math.sin(t*.7),0);
        camera.position.copy(goz);if(durum==='ofis'||durum==='yola')camera.position.y+=.003*Math.sin(t*1.1)+.017*salla*Math.cos(yol*7.4);camera.rotation.copy(e);
      }
      // Yazılar
      karaG+=kis(karaHedef-karaG,-dt*karaHiz,dt*karaHiz);k.style.setProperty('--kara',karaG.toFixed(3));
      altS-=dt;altG=kis(altG+dt*(altS>0?5:-3.5),0,1);soz.style.opacity=altG.toFixed(3);
      etkin=null;
      if(durum==='ofis'&&!mektupAcik&&karaG<.4){
        camera.getWorldDirection(yon);let en=.90;for(const i of isler)if(i.olur()){v.copy(i.yer).sub(camera.position);const u=v.length();if(u>1.95)continue;const d=v.dot(yon)/u;if(d>en){en=d;etkin=i;}}
      }
      const f=durum==='ofis'&&!etkin&&!mektupAcik&&karaG<.4?(yurudu<.8?'<kbd>W A S D</kbd>Yürü &ensp; <kbd>Fare</kbd>Bak':okundu&&ofis.fenerAlindi?'Paltonu al, yola çık':''):'';
      const m=etkin?`<kbd>E</kbd>${kac(etkin.ad)}`:f||(durum==='taksi'&&(gecilsin||sonSoz&&altS<=0)&&yakin<1?`Köye yaklaşılıyor · %${Math.floor(yakin*100)}`:durum==='taksi'&&gecen<9?'<kbd>Fare</kbd>Etrafına bak &ensp; <kbd>1 2 3</kbd>Cevap ver &ensp; <kbd>Enter</kbd>Yolu geç':durum==='gece'&&gece.t>1.5&&gece.t<7?'<kbd>Enter</kbd>Geç':'');
      tusE.hidden=!m;if(m&&tusE.__m!==m){tusE.__m=m;tusE.innerHTML=m;}
    },
    /** Hava bu sahnelerde köyünkinden koyu ve kapalıdır. atmos.guncelle'den sonra çağrılır. */
    hava(moon,hemi){
      if(bitti)return;
      if(durum==='gece'){
        const ic=gece.ic;scene.fog.color.setHex(0x101c2a);scene.fog.density=.034;moon.intensity=ic?0:1.5;hemi.intensity=ic?.36:.62;scene.environmentIntensity=ic?.22:.5;world.sky.visible=true;scene.background.copy(koyGogu);return;
      }
      const araba=Boolean(taksi?.kok.visible);scene.fog.color.setHex(araba?0x2c3a48:0x07090c);scene.fog.density=araba?.046:.004;
      moon.intensity=araba?1.1:0;hemi.intensity=araba?.85:.20;scene.environmentIntensity=araba?.34:.16;world.sky.visible=false;scene.background.setHex(araba?0x2c3a48:0x050608);if(araba)scene.background.multiplyScalar(1.9); // sis ay yönünde parlar, gök de ona uyar
     
    },
    /** Fener köye varana dek yanmaz. */
    isik(){
      if(bitti)return;const l=lamp.light;
      if(durum==='gece'){gece.isik(l);return;}
      l.intensity=0;
    },
    get mektupta(){return mektupAcik;},
    ikiYil,
    sina(n=0){if(durum!=='taksi'){gece?.temizle();gece=null;takside();gec('taksi');}karaG=karaHedef=0;sira=n;bekle=.1;secim=null;sec.hidden=true;},
    /** Sınama ve tekrar oyun: doğrudan köye */
atla(){if(bitti||!taksi?.hazir||!world.hazir)return;gece?.temizle();gece=null;varis();},
    /** Sınama: bakış ve yürüyüş */
    yon(y,p,{fov,bak}={}){yaw=y;pitch=p;if(fov){camera.fov=fov;camera.updateProjectionMatrix();}if(bak!==undefined)sinaBak=bak;},yer(x,z){goz.x=ofis.OX+x;goz.z=z;},gec(d){gec(d);},
    temizle(){k.remove();zaman.yas[0]=1;}
  };
  /** Ofiste yürüyüş: duvarlar, masa ve dolap durdurur */
  function yuru(dt){
    const d=a=>Number(keys.has(a)),x=d('KeyD')+d('ArrowRight')-d('KeyA')-d('ArrowLeft'),z=d('KeyS')+d('ArrowDown')-d('KeyW')-d('ArrowUp'),u=Math.hypot(x,z);
    salla+=((u?1:0)-salla)*Math.min(1,dt*8);if(!u)return;
    const h=(d('ShiftLeft')+d('ShiftRight')?1.0:1.9)*dt/u,c=Math.cos(yaw),n=Math.sin(yaw),dx=(x*c+z*n)*h,dz=(z*c-x*n)*h,x0=goz.x,z0=goz.z;
    if(ofis.bos(goz.x+dx,goz.z))goz.x+=dx;if(ofis.bos(goz.x,goz.z+dz))goz.z+=dz;
    const m=Math.hypot(goz.x-x0,goz.z-z0);yol+=m;yurudu+=m;if((adimS-=m)<=0){adimS=.72;ses('adim',{yuzey:'ahsap'});}
  }
  function kapatMektup(){mektupAcik=false;mek.hidden=true;if(!okundu){okundu=true;ic('“O gece kapını çalan.” Kapımızı o gece Salih çalmıştı. Bir de… biri daha.',5);}ses('sayfa');}
}
