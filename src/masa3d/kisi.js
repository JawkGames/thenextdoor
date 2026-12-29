import * as T from 'three';
import {GOVDE,BOY} from '../koy3d/kadro.js';
import {Rol} from '../koy3d/gecmis/rol.js';
import {pozKur,ornekle,karistir} from '../koy3d/gecmis/hareket.js';
import {poz} from '../diyalog/poz.js';
import {sozGuncelle} from '../diyalog/konusma.js';
import {OX,KAPI,SANDALYE} from './olcu.js';
import {yuzKur} from './yuz.js';
import {sorguMizaci,KALK_SURE,cikisNoktalari,SANDALYE_POZ} from './sorgu-hareketi.js';

// Sorgu odasının köylüsü: kapı çalınır, açılır, içeri yürür, sandalyeye oturur, konuşur, kalkar. Yüzü, kart fotoğrafının ta kendisidir.
const V=T.Vector3,yum=(a,b,t)=>{const u=T.MathUtils.clamp((t-a)/(b-a),0,1);return u*u*(3-2*u);};

export function kisiSahnesi(o){
  const {kadro,scene,ses,hazirla,oda,her,camera}=o,bedenler=new Map();let S=null,donuk=false,sira=0,kapali=false;
  const cikisBekleyen=new Set();const cikisBitti=()=>{for(const f of cikisBekleyen)f();cikisBekleyen.clear();};
  const ayriliyor=()=>S&&['kalk','cikiyor','koridor'].includes(S.asama);
  async function hazir(id){
    if(!bedenler.has(id))bedenler.set(id,(async()=>{
      const [ad,ton]=GOVDE[id];await kadro.yukle([ad]);const b=kadro.kur(ad,{olcek:BOY[id]??1,ton});b.u.uKenar.value.setRGB(.10,.12,.15);b.u.uTon.value=.94;b.kok.visible=false;scene.add(b.kok);b.yuz=yuzKur(b);b.dizi=pozKur(kadro.h);b.dizi2=pozKur(kadro.h);
      await hazirla(b.kok);b.kok.visible=false;if(kapali)b.kok.removeFromParent();return b;
    })().catch(e=>{bedenler.delete(id);throw e;}));
    return bedenler.get(id);
  }
  const hedef=new V(),bas=new V();
  function guncelle(t0,dt){
    if(donuk)return;sozGuncelle(dt);if(!S)return;const s=S,{b,rol,h}=s;
    if(s.asama==='kapida'){ // kapı çalınır, sonra açılır
      s.t+=dt;if(!s.cal&&s.t>.25){s.cal=true;ses('kapi-cal');}if(!s.acildi&&s.t>1.55){s.acildi=true;oda.kapiyi(1);ses('kapi-ac');}
      if(s.t>1.95){s.asama='yuru';s.t=0;b.kok.visible=true;}
    }else if(s.asama==='yuru'){
      s.t+=dt;s.rt=s.t;while(s.adimNo<rol.izler.length&&rol.izler[s.adimNo].t<s.t){s.adimNo++;ses('adim',{siddet:.75});}
      if(!s.kapandi&&s.t>2.0){s.kapandi=true;oda.kapiyi(0);ses('kapi-ac',{siddet:.45});}
      if(s.t>s.varis){s.asama='otur';s.t=0;}
    }else if(s.asama==='otur'){s.t+=dt;if(!s.ses&&s.t>s.m.oturSure*.48){s.ses=true;ses('kart-birak',{siddet:.6});}if(s.t>s.m.oturSure){s.asama='oturuyor';s.t=0;s.hazir?.();}}
    else if(s.asama==='kalk'){
      s.t+=dt;if(s.t>=KALK_SURE){s.asama='cikiyor';s.t=0;s.rt=0;s.adimNo=0;const f=s.masaya;s.masaya=null;f?.();}
    }else if(s.asama==='cikiyor'){
      s.t+=dt;s.rt+=dt;while(s.adimNo<s.cikisRol.izler.length&&s.cikisRol.izler[s.adimNo].t<s.rt){s.adimNo++;ses('adim',{siddet:.62});}
      if(!s.cikisAcildi&&s.cikisRol.oku(s.rt).z<-1.85){s.cikisAcildi=true;oda.kapiyi(1);ses('kapi-ac',{siddet:.6});}
      if(s.rt>=s.cikisRol.an){s.asama='koridor';s.t=0;b.kok.visible=false;oda.kapiyi(0);ses('kapi-ac',{siddet:.45});}
    }else if(s.asama==='koridor'){
      s.t+=dt;if(s.t>.65){S=null;s.bitti?.();cikisBitti();}return;
    }
    s.oturma=s.asama==='kapida'||s.asama==='yuru'||s.asama==='cikiyor'||s.asama==='koridor'?0:s.asama==='otur'?yum(0,s.m.oturSure,s.t):s.asama==='kalk'?1-yum(0,KALK_SURE,s.t):1;
    if(s.oturma>0&&s.asama!=='kalk')s.rt+=dt;
    if(!b.kok.visible)return;
    // Ayaktaki ve oturan poz karışır; kalça arkaya, sandalyenin üstüne iner
    const aktif=s.asama==='cikiyor'?s.cikisRol:rol,y=aktif.oku(s.rt),p=aktif.p;let x=y.x,z=y.z,yon=y.yon;
    if(s.oturma>0){
      s.klipT+=dt*s.m.ritim;const konus=poz.agizAc>.05&&s.asama!=='kalk';s.konus+=((konus?1:0)-s.konus)*Math.min(1,dt*2.5);
      const ad=s.gergin>0?'oturTedirgin':s.durus;if(ad!==s.klip){s.klipE=s.klip;s.klipET=s.klipT;s.klip=ad;s.klipT=0;s.gec=0;}s.gec=Math.min(1,s.gec+dt/.7);s.gergin=Math.max(0,s.gergin-dt);
      ornekle(h,h.klip.get(s.klip),s.klipT,b.dizi);if(s.gec<1&&s.klipE){ornekle(h,h.klip.get(s.klipE),s.klipET+s.klipT,b.dizi2);karistir(b.dizi2,b.dizi,yum(0,1,s.gec));[b.dizi,b.dizi2]=[b.dizi2,b.dizi];}
      b.dizi.yon=0;karistir(p,b.dizi,s.oturma);x+=(OX+SANDALYE.x-x)*s.oturma;z+=(SANDALYE.z+.02-z)*s.oturma;yon*=1-s.oturma;
    }
    p.yon=0;b.kok.position.set(x,y.y,z);b.kok.rotation.set(0,yon,0);b.pozla(p);b.guncelle();
    const kon=s.konus,w=s.oturma*(1-.12*Math.sin(t0*.37)**8);
    if(s.oturma>.2){b.yasla(-.05*s.oturma+.035*Math.sin((t0*s.m.ritim*.8+s.e))*kon);b.guncelle();}
    hedef.copy(camera.position);hedef.y-=.06;hedef.x+=(.10*Math.sin(t0*.53*s.m.ritim+s.e)+.05*Math.sin(t0*1.7+s.e)*kon)*s.m.bakis;hedef.y+=.05*Math.sin(t0*1.9+s.e)*kon+.03*Math.sin(t0*3.3+s.e)*kon;
    if(s.asama==='yuru'||s.asama==='cikiyor')hedef.y-=.25;
    if(s.gergin>0)hedef.y-=.32*yum(0,.6,s.gergin)*(.5+.5*Math.sin(t0*1.3)); // korkan, gözünü masaya kaçırır
    if(s.asama!=='cikiyor')b.bak(hedef,s.oturma>.5?Math.min(1,w*s.m.bakis):.36);
    // Konuşurken bir el masanın kenarından kalkar
    if(kon>.02&&s.oturma>.95){b.basYeri(bas);const f=t0*1.9*s.m.ritim+s.e,yan=s.m.el==='R'?-1:1;hedef.set(bas.x+yan*(.19+.03*Math.sin(f)),bas.y-.40+.055*Math.sin(f*1.3+.5),bas.z+.33+.03*Math.cos(f*.9));b.uzan(s.m.el,hedef,kon*.70*s.m.jest*(.5+.5*Math.sin(t0*.41*s.m.ritim+s.e)),{kutup:new V(yan*.8,-.6,-.1)});}
    b.yuz.uygula(t0+s.e,dt,{agiz:s.asama==='oturuyor'?poz.agizAc:0,gen:poz.agizGen,cat:s.cat,bakX:.05*Math.sin(t0*.7+s.e),bakY:.02*Math.sin(t0*1.1+s.e)});b.guncelle();
  }
  her.add(guncelle);
  return {
    onHazirla:id=>hazir(id).catch(()=>{}),beden:hazir,
    async ac({kisi,mizac='sakin',hazir:cb}){
      const no=++sira,onceki=ayriliyor()?new Promise(coz=>cikisBekleyen.add(coz)):Promise.resolve();
      const [b]=await Promise.all([hazir(kisi),onceki]);if(kapali||no!==sira)return false;
      if(S)S.b.kok.visible=false;S=null;const m=sorguMizaci(kisi,mizac);
      const h=kadro.h,rol=new Rol(h,kisi,{x:OX+KAPI.x,z:KAPI.z-.72,yon:0,klip:'dur',olcek:BOY[kisi]??1});
      rol.git([[OX+KAPI.x-.04,-2.15],[OX+.74,-.98],[OX+.40,-.36],[OX+SANDALYE_POZ.x,-.33]],'yuru',{yon:0,hiz:m.hiz});const varis=rol.an;rol.dur(600,'dur',{gir:.4});
      const cikisRol=new Rol(h,kisi,{x:OX+SANDALYE_POZ.x,z:-.33,yon:0,klip:'dur',olcek:BOY[kisi]??1});cikisRol.git(cikisNoktalari(OX,KAPI),'yuru',{hiz:m.hiz*.94,yon:Math.PI});
      S={b,rol,cikisRol,h,m,varis,rt:0,asama:'kapida',t:0,adimNo:0,oturma:0,klip:m.durus,durus:m.durus,klipT:m.faz,gec:1,klipE:null,klipET:0,konus:0,gergin:0,cat:{ofkeli:.9,sert:.7,gururlu:.5,kurnaz:.35}[mizac]??.1,e:m.faz,hazir:cb};b.kok.visible=false;oda.kapiyi(0);return true;
    },
    /** Boşluk: giriş atlanırsa doğrudan sandalye; çıkış atlanırsa kapı kapanır. */
    atla(){
      if(!S||donuk)return false;const s=S;
      if(ayriliyor()){s.b.kok.visible=false;S=null;oda.kapiyi(0);const f=s.masaya;s.masaya=null;f?.();s.bitti?.();cikisBitti();return true;}
      if(!['kapida','yuru','otur'].includes(s.asama))return false;
      s.b.kok.visible=true;s.rt=s.varis+1;s.asama='oturuyor';s.t=0;oda.kapiyi(0);s.hazir?.();return true;
    },
    kork(sure=5){if(S)S.gergin=sure;},
    cikis(bitti,masaya){if(!S||S.asama!=='oturuyor'){masaya?.();bitti?.();return false;}S.asama='kalk';S.t=0;S.bitti=bitti;S.masaya=masaya;ses('kart-al',{siddet:.6});return true;},
    /** Menü açıkken köylü olduğu yerde bekler */
    dondur(v){donuk=v;},
    kapat(){sira++;donuk=false;if(S)S.b.kok.visible=false;S=null;oda.kapiyi(0);cikisBitti();},
    temizle(){kapali=true;this.kapat();her.delete(guncelle);},
    get acik(){return Boolean(S);},get asama(){return S?.asama;}
  };
}
