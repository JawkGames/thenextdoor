import * as T from 'three';
import {zaman} from '../gecmis/zaman.js';
import {evrakCiz} from '../evrak.js';
import {taksiKur} from './taksi.js';
import {ofisimizKur} from './ofisimiz.js';
import {SOHBET,SOFOR,okuma} from './sohbet.js';
import {sevincKur,sevincKadrosu} from './sevinc.js';
import {ofkeKur,ofkeKadrosu} from './ofke.js';
import './giris.css';

// Köyden önce: davanın kazanıldığı gece, iki yıl sonra kendi ofisimiz, mektup ve fener; sonra yağmurda taksi.
// Yalnız ilk sahne beklenir. Ofis o oynarken, köy de ofiste ve yolda arkadan yüklenir; köy hazır olmadan araba varmaz.
const V=T.Vector3,kis=(v,a,b)=>Math.min(b,Math.max(a,v)),yum=(a,b,t)=>{const u=kis((t-a)/(b-a),0,1);return u*u*(3-2*u);};
const INIS=[21.6,-.75],VARIS_ARABA=[25.4,.62]; // köyün doğu yolunda indiğimiz yer
const kac=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);

/** dava: {kazandi, neden, katil, secilen, adlar, olenler, gun}; ilk film ona göre sevinç ya da öfkedir. yalniz: film biter bitmez bitince() çağrılır, hikâyeye geçilmez. */
export function girisKur({scene,camera,root,world,lib,loader,lamp,uniforms,ses,memory,hikaye,hazirla,kademe,dava,yalniz=false,bitince=()=>{}}){
  const k=document.createElement('div');k.className='gr';k.innerHTML=`
    <div class="grKara"><b></b><span></span><i></i></div>
    <div class="grMektup" hidden></div>
    <div class="grSoz"><b></b><p></p></div><div class="grSec" hidden></div><div class="grTus" hidden></div>`;
  root.append(k);
  const q=s=>k.querySelector(s),kara=q('.grKara'),[kb,ks,ki]=kara.children,mek=q('.grMektup'),soz=q('.grSoz'),sec=q('.grSec'),tusE=q('.grTus');
  const {nefes}=kademe,{spot}=world;let gece=null,ofis=null,taksi=null,yakin=0,gecilsin=false; // yakin: köyün yüklenen payı
  let durum='bekle',gecen=0,mektupAcik=false,okundu=false,karaG=1,karaHedef=1,karaHiz=1.2,yaw=0,pitch=-.2,el=0,fenerG=0,fenerHedef=0,buyudu=0,bitti=false,etkin=null;
  const bas={yaw:0,pitch:-.36},goz=new V(),e=new T.Euler(0,0,0,'YXZ'),yon=new V(),v=new V();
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
    {yer:ofis.hedef.kutu,ad:'Feneri al',olur:()=>ofis.kutuAcik&&!ofis.fenerAlindi,yap(){ofis.fenerAl();ses('fener-ac');}},
    {yer:ofis.hedef.dosya,ad:'Kapanan dosya',olur:()=>true,yap(){ses('sayfa');ic('Dosya 43/7. Yedi gece, bir mahkûm. Mührü ben bastım.');}},
    {yer:ofis.hedef.pano,ad:'Panoya bak',olur:()=>true,yap(){ic('Ortadaki yüz iki yıldır demirlerin arkasında. İpin ucu ona çıkmıştı.');}},
    {yer:ofis.hedef.palto,ad:'Paltonu al, Sarıkuyu’ya git',olur:()=>buyudu>1&&fenerHedef===0,uzak:true,yap(){ses('kumas');gec('yola');}}
  ];let isler=[];
  function gec(d){durum=d;gecen=0;etkin=null;}
  function oturt(poz,y,p){goz.copy(poz);yaw=y;pitch=p;}
  function ofiseGir(){ofis.kok.visible=true;oturt(ofis.goz,0,-.44);bas.yaw=0;camera.fov=58;camera.updateProjectionMatrix();}
  function takside(){
    ofis.kok.visible=false;taksi.kok.visible=true;zaman.dalga.set([0,0,0,2]); // kişiler ışık aranmadan görünür
    camera.fov=64;camera.updateProjectionMatrix();yaw=.10;pitch=-.03;el=0;fenerG=fenerHedef=0;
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
    await nefes();ofis=ofisimizKur({scene,lib,uniforms,loader,spot,havuz:world.havuz,fenerModeli:()=>memory.atolye.ozel.fener(),mahkum:hikaye.mahkum});isler=islerKur();
    await hazirla(lamp.scene,{sahne:lamp.scene,bak:lamp.camera});await hazirla(ofis.kok);ofis.hazir=true;
    await memory.kadro.yukle(['aga2','karalti'],{nefes});await nefes();
    taksi=taksiKur({scene,lib,uniforms,spot,havuz:world.havuz,tesbih:()=>memory.atolye.yap.tespih()});await nefes();taksi.surucuKoy(memory.kadro);taksi.golgeKoy(memory.kadro);
    await hazirla(taksi.kok);taksi.hazir=true;
  }

  // --- Yoldaki konuşma ---
  let sira=0,bekle=0,secim=null,kuyruk=[],konus=0,konusH=0,hedefHiz=9.2,sonSoz=false;
  function ilerlet(){
    if(kuyruk.length){const s=kuyruk.shift();soyle(SOFOR,s);bekle=altS+.35;konusH=1;return;}
    konusH=0;
    const a=SOHBET[sira++];
    if(!a){sonSoz=true;return;}
    if(Array.isArray(a)){soyle(a[0],a[1]);bekle=altS+.3;konusH=a[0]===SOFOR?1:0;}
    else if(a.sec){secim=a.sec;sec.hidden=false;sec.innerHTML=secim.map(([m],i)=>`<button type="button" data-i="${i}"><kbd>${i+1}</kbd>${kac(m)}</button>`).join('');}
    else if(a.ol==='kisi'){taksi.kisiCikar(50);bekle=.1;}
    else if(a.ol==='var'){hedefHiz=0;bekle=5;}
    else bekle=a.bekle;
  }
  function sectim(i){if(!secim?.[i])return;const [m,c]=secim[i];secim=null;sec.hidden=true;ses('dugme');soyle('Ben',m);bekle=altS*.8+.2;kuyruk=[...c];}
  sec.addEventListener('click',a=>{const b=a.target.closest('button');if(b)sectim(Number(b.dataset.i));});

  function varis(){ // köyün doğu yolu: araba arkamızda, köy önümüzde
    camera.position.set(INIS[0],world.zeminY(...INIS)+1.64,INIS[1]);camera.rotation.set(-.02,Math.PI/2-.10,0);camera.fov=66;camera.updateProjectionMatrix();
    world.sky.visible=true;scene.background.copy(koyGogu);world.kok.visible=true;world.moon.shadow.needsUpdate=true;taksi.koyde=true;taksi.araba.position.set(VARIS_ARABA[0]-.36,0,VARIS_ARABA[1]);taksi.araba.rotation.set(0,-Math.PI/2,0);giden=0;
  }
  let giden=-1;const koyGogu=scene.background.clone();
  function temizle(){
    k.remove();for(const g of [ofis.kok,taksi.kok]){g.visible=false;g.traverse(o=>o.geometry?.dispose());g.removeFromParent();}
world.officeCtrl.spotAl();
  }

  return {
    ilk,arka,
    get ofis(){return ofis;},get taksi(){return taksi;},get gece(){return gece;},
    set yakin(v){yakin=v;},
    get halk(){return gece?.halk??0;},get ofke(){return gece?.ofke??0;},
    /** Kareden önce: kişilerin ay gölgesi */
    onceCiz(renderer){gece?.golgeCiz(renderer);},
    get durum(){return durum;},get aktif(){return !bitti;},
    /** Oyuncu köyde yürüyor ama araba henüz uzaklaşıyor */
    get ugurla(){return giden>=0;},
    get ic(){return durum==='taksi'||durum==='varis'?.62:1;},get kapali(){return !bitti&&!taksi?.kok.visible;},get arabada(){return Boolean(taksi?.kok.visible)&&!taksi.koyde;},
    get motor(){return taksi?.kok.visible?taksi.koyde?.8*Math.exp(-giden*.35):.35+.065*taksi.hiz:0;},
    get el(){return el;},get fener(){return fenerG;},
    press(kod){
      if(bitti)return false;
      if(kod==='Escape'){if(mektupAcik){kapatMektup();return true;}return false;}
      if(mektupAcik){if(['KeyE','Space','Enter'].includes(kod))kapatMektup();return true;}
      if(durum==='ofis'){
        if(kod==='KeyE'&&etkin)etkin.yap();
        if(kod==='KeyF'&&ofis.fenerAlindi&&el>.9){fenerHedef=fenerHedef?0:1;ses(fenerHedef?'dalga':'dalga-geri',{guc:.5});if(fenerHedef&&!buyudu)ic('Işık büyüdü, duvarlar titredi. Sanki arkalarında başka bir gece vardı.');}
        return true;
      }
      if(durum==='taksi'&&secim){const i=['Digit1','Digit2','Digit3'].indexOf(kod),n=['Numpad1','Numpad2','Numpad3'].indexOf(kod);if(Math.max(i,n)>=0)sectim(Math.max(i,n));}
      if(durum==='taksi'&&kod==='Enter')gecilsin=true;
      if(durum==='gece'&&kod==='Enter'&&gece.t>1)ikiYil();
      return true;
    },
    bakis(dx,dy){if(durum==='ofis'||durum==='taksi'){yaw=kis(yaw-dx*.0021,durum==='taksi'?-1.75:-1.55,durum==='taksi'?2.35:1.55);pitch=kis(pitch-dy*.0021,-.95,.62);}},
    /** Yüklemenin ilerleyişi kara ekranda ince bir çizgidir. */
    update(t,dt){
      gecen+=dt;
      if(giden>=0){
        giden+=dt;const u=Math.max(0,giden-1.4);taksi.araba.position.x=VARIS_ARABA[0]-.36+.9*u*u;taksi.araba.position.z=VARIS_ARABA[1]-.004*u;taksi.update(t,dt,6);
        if(giden>7){giden=-1;temizle();}
      }
      if(bitti){k.style.setProperty('--kara',(karaG=Math.max(0,karaG-dt*.7)).toFixed(3));return;}
      if(durum==='gece'){
        gece.update(dt);karaG=karaHedef=gece.kara;
        if(gece.bitti)ikiYil();
        if(durum==='son')return;
      }
      if(durum==='yukle'&&gecen>3.6&&ofis?.hazir){ofiseGir();gec('ofis');karaHedef=0;}
      if(durum==='ofis'){
        ofis.update(t,dt);
        if(ofis.fenerAlindi)el=Math.min(1,el+dt*1.1);
        if(gecen>1.6&&gecen-dt<=1.6)ic('Bu sabah kapının önünde bulmuşlar. Bir zarf, bir kutu. Gönderen yok.');
        fenerG=kis(fenerG+dt*(fenerHedef?1.1:-1.6),0,1);if(fenerHedef)buyudu+=dt;
        const g=yum(0,1,fenerG);zaman.dalga.set(g>.001?[ofis.OX,.1,2.9*g,.8]:[0,0,0,0]);
      }
      if(durum==='yola'){ofis.update(t,dt);karaHedef=1;karaHiz=1.1;if(gecen>.35)yazKara('','');if(gecen>1.6){yazKara('SARIKUYU YOLU','Ocak 1945');}if(gecen>4&&taksi?.hazir){takside();gec('taksi');karaHedef=0;karaHiz=.55;bekle=1;}}
      if(durum==='taksi'||durum==='varis'){
        taksi.update(t,dt,hedefHiz);konus+=(konusH-konus)*Math.min(1,dt*3);taksi.konustur(konus);taksi.bak(konus*yum(.2,.9,Math.sin(t*.7)*.5+.5));
        if(durum==='taksi'&&!secim&&!sonSoz){bekle-=dt;if(bekle<=0)ilerlet();}
        // Köy hazır değilse yol uzar; araba durmaz, ekran takılmaz
        if(durum==='taksi'&&(gecilsin||sonSoz&&altS<=0)){if(world.hazir&&yakin>=1)gec('varis');else{hedefHiz=9.2;secim=null;sec.hidden=true;}}
        if(durum==='varis'){sec.hidden=true;karaHedef=1;karaHiz=1;hedefHiz=0;yazKara('','');if(gecen>1.5){zaman.dalga[3]=0;varis();bitti=true;karaG=1;soz.classList.remove('var');ses('kapi-kapa');}}
      }
      // Göz
      if(!bitti&&(durum==='ofis'||durum==='yola'||durum==='taksi'||durum==='varis')){
        if(taksi?.kok.visible){taksi.goz(goz);e.set(pitch+.004*Math.sin(taksi.z*1.9),yaw+taksi.yon,.006*Math.sin(taksi.z*1.1));}
        else e.set(pitch+.003*Math.sin(t*.9),yaw+.003*Math.sin(t*.7),0);
        if(!taksi?.kok.visible){goz.copy(ofis.goz);goz.x+=-Math.sin(yaw)*.10;goz.y+=.004*Math.sin(t*1.1);}
        camera.position.copy(goz);camera.rotation.copy(e);
      }
      // Yazılar
      karaG+=kis(karaHedef-karaG,-dt*karaHiz,dt*karaHiz);k.style.setProperty('--kara',karaG.toFixed(3));
      altS-=dt;altG=kis(altG+dt*(altS>0?5:-3.5),0,1);soz.style.opacity=altG.toFixed(3);
      etkin=null;
      if(durum==='ofis'&&!mektupAcik&&karaG<.4){
        camera.getWorldDirection(yon);let en=.90;for(const i of isler)if(i.olur()){v.copy(i.yer).sub(camera.position).normalize();const d=v.dot(yon)+(i.uzak?0:.0);if(d>en){en=d;etkin=i;}}
      }
      const f=durum==='ofis'&&!etkin&&ofis.fenerAlindi&&el>.9&&!mektupAcik?(fenerHedef?'<kbd>F</kbd>Işığı küçült':buyudu>1?'<kbd>E</kbd>Palto kapının yanında':'<kbd>F</kbd>Işığı büyüt'):'';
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
    /** Elde fener ofiste kalkar; köyde kendi yerini alır. */
    isik(){
      if(bitti)return;const l=lamp.light;
      if(durum==='gece'){gece.isik(l);return;}
      if(taksi?.kok.visible||durum!=='ofis'&&durum!=='yola'){l.intensity=0;return;}
      l.intensity*=el*(.05+.10*fenerG);
    },
    get mektupta(){return mektupAcik;},
    ikiYil,
    sina(n=0){if(durum!=='taksi'){gece?.temizle();gece=null;takside();gec('taksi');}karaG=karaHedef=0;sira=n;bekle=.1;secim=null;sec.hidden=true;},
    /** Sınama ve tekrar oyun: doğrudan köye */
atla(){if(bitti||!taksi?.hazir||!world.hazir)return;gece?.temizle();gece=null;ofis.kok.visible=false;taksi.kok.visible=true;zaman.dalga[3]=0;varis();bitti=true;karaG=1;},
    temizle(){k.remove();}
  };
  function kapatMektup(){mektupAcik=false;mek.hidden=true;if(!okundu){okundu=true;ic('“O gece kapını çalan.” Kapımızı o gece Salih çalmıştı. Bir de… biri daha.',5);}ses('sayfa');}
}
