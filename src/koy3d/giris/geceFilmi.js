import * as T from 'three';
import {Halka,sahneKur,elde,yanimda,yum} from '../gecmis/sahne.js';
import {kameraKur} from '../gecmis/kamera.js';
import {zaman} from '../gecmis/zaman.js';
import {koy} from '../../icerik/index.js';
import {SX,geceMeydaniKur} from './geceMeydani.js';

// Davanın kapandığı gecenin iki filmi (sevinç, öfke) buradaki kadroyu, kalabalığı ve oynatıcıyı paylaşır.
const V=T.Vector3;

/** Masadaki oyunun köylüleri: hangi gövde, hangi kumaş. Listede olmayan, cinsiyetine göre ortak gövdeyi giyer. */
const GOVDE={naciye:['naciye'],arif:['arif'],bekir:['bekir'],abdullah:['imam'],dursun:['dursun'],hatice:['nine'],kadir:['aga1'],kazim:['aga3'],mahmut:['aga4'],
  elif:['naciye',0x9fb0c8],emine:['naciye',0xb79a86],fadime:['naciye',0x9db59a]};
export const govde=id=>GOVDE[id]??(koy.kisiler[id]?.cinsiyet==='K'?['naciye',0xb0a08c]:['aga2',0x9c9488]);
const HALK=['arif','bekir','imam','nine','dursun','aga1','aga2','aga3','aga4','hacer'];
/** O gece ölmüş olan meydanda duramaz. */
const olmayan=olenler=>new Set(olenler.map(govde).filter(([,ton])=>!ton).map(([a])=>a));
/** Filmin beklediği gövdeler. ozel: kalabalığın dışında rolü olanlar */
export const geceKadrosu=(ozel,olenler=[])=>{const y=olmayan(olenler);return [...new Set([...ozel,'aga2',...HALK.filter(a=>!y.has(a))])];};

// Kalabalıktakinin iki kolu. t0'da başlar, son'da iner. f: tempo, e: kişinin payı, y: 'L'/'R' yanı
const iki=(o,yan,t0,son,yer,{gir=.6,kutup,guc=.4,ac=true})=>{for(const y of ['L','R'])o.el(y,yan(y,yer),t0,son,{gir,cik:.9,kutup:[y==='L'?kutup[0]:-kutup[0],kutup[1],kutup[2]]}).kavra(y,t0,son,{guc,ac});};
const tek=(o,yan,t0,son,yer,{gir=.5,kutup=[-.8,-.3,0],guc=1,ac=false}={})=>o.el('R',yan('R',yer),t0,son,{gir,cik:.9,kutup}).kavra('R',t0,son,{guc,ac});
const kalk=(t0,t)=>yum(t0,t0+.7,t);
const IS={
  alkis:(o,{yan,t0,son,f,e})=>iki(o,yan,t0,son,t=>[.40,.030+.11*Math.abs(Math.sin(t*f+e)),1.40+.03*Math.sin(t*1.3+e)],{gir:.5,kutup:[.35,-1,-.2],guc:.35}),
  kol:(o,{yan,t0,son,e})=>iki(o,yan,t0,son,t=>[.12+.05*Math.sin(t*3.7+e),.30+.05*Math.sin(t*4.4+e),1.96+.07*Math.sin(t*5.1+e)],{kutup:[.8,-.2,0]}),
  dua:(o,{yan,t0,son,e})=>iki(o,yan,t0+.4,son,t=>[.27,.13,1.33+.02*Math.sin(t*1.6+e)],{gir:1.1,kutup:[.7,-.7,0],guc:.25}),
  yumruk:(o,{yan,t0,son,e})=>tek(o,yan,t0,son,t=>[.16,.26,1.90+.13*Math.sin(t*5.6+e)]),
  /** Pencereyi gösterir: kol uzanır, her bağırışta ileri atılır */
  isaret:(o,{yan,t0,son,e})=>tek(o,yan,t0,son,t=>[.52+.06*Math.sin(t*4.3+e),.16,1.62+.05*Math.sin(t*4.3+e+.6)],{kutup:[-.7,-.6,0],guc:.55}),
  mesale:(o,{yan,t0,son,e})=>tek(o,yan,-5,son,t=>[.24,.27,1.42+.42*kalk(t0,t)+.05*Math.sin(t*3.2+e)*kalk(t0,t)],{gir:.1,kutup:[-.7,-.6,0]}),
  sopa:(o,{yan,t0,son,e})=>tek(o,yan,-5,son,t=>{const w=kalk(t0,t),s=Math.sin(t*4.6+e);return [.26+.10*w*s,.27,1.02+.72*w+.11*w*s];},{gir:.1,kutup:[-.8,-.4,0]}),
  dirgen:(o,{yan,t0,son,e})=>tek(o,yan,-5,son,t=>{const w=kalk(t0,t),s=Math.abs(Math.sin(t*2.6+e));return [.30,.26,1.16+.30*w*s];},{gir:.1,kutup:[-.8,-.5,0]}),
  sus(){}
};
const ELDEKI={mesale:'mesale',sopa:'sopa',dirgen:'dirgen'};
const ZIPLA={dua:0,sus:0,dirgen:.25,mesale:.4};
/**
 * liste: [gövde,x,z,iş,kumaş]. haric: kalabalığın dışında rolü olan [gövde,kumaş]'lar. baslar: ilk hareketin anı, son: ellerin indiği an.
 * odak: x'te duran kimin nereye döndüğü (set içi x). Dönen: roller ve meşalelerin eşya adları.
 */
export function kalabalikKur(h,{liste,olenler=[],haric=[],baslar,son=1e9,odak,durus=['dur2','dur','dur2'],coskun=.028,kur}){
  const disi=new Set(haric.filter(([,ton])=>!ton).map(([a])=>a)),yok=olmayan(olenler),mesale=[],roller=[],sira={};
  liste.filter(([a])=>!disi.has(a)).map(k=>yok.has(k[0])?['aga2',k[1],k[2],k[3],0x8f8a7c]:k).forEach(([kim,x,z,is,ton],i)=>{
    const o=h.rol(kim,{ad:'h'+i,x:SX+x,z,yon:Math.atan2(odak(x)-x,-z),klip:['dur2','dinle','dur2','tedirgin'][i%4],ton,olcek:.97+.05*((i*37%10)/10)}),f=5.6+(i*13%7)*.33,e=i*1.7,t0=baslar+.25+(i*29%11)*.09;
    o.dur(90,durus[i%durus.length],{bas:i*1.3%8});
    const yan=(y,fn)=>(t,q)=>{const a=fn(t);return yanimda(o,{ileri:a[0],yan:y==='L'?a[1]:-a[1],yuk:a[2]})(t,q);};
    o.kayY=t=>coskun*yum(t0,t0+.8,t)*(1-yum(son,son+.6,t))*(ZIPLA[is]??1)*Math.abs(Math.sin(t*4.1+e));
    IS[is](o,{yan,t0,son,f,e});
    if(ELDEKI[is]){const n=sira[is]=(sira[is]??-1)+1,ad=ELDEKI[is]+'#'+n;h.esya(ad,[[-1,elde(o,'R',{dik:true,kay:[0,-.01,0]})]]);if(is==='mesale')mesale.push(ad);}
    roller.push(o);kur?.(o,i,is);
  });
  return {roller,mesale};
}

/** Kalabalıkta bekleyen birini t anında yerinden kaldırır: ardından yazılan adımlar o andan başlar. */
export const kalkar=(o,t)=>{o.an=t;return o;};

/**
 * Seti kurar, senaryoyu yazdırır, oynatır. yaz(h,meydan) filmi doldurur ve bu geceye özgü davranışı döndürür:
 * mesale: ışık veren üç meşale; her(t,s): kapı, cam, ışık; halk(t), ofke(t): kalabalığın sesi; ic(t); kara(t); bak(t): ay gölgesinin ortası; fener(t,l,s): gölge düşüren ışık
 */
export async function geceFilmiKur({nefes,scene,lib,uniforms,havuz,atolye,kadro,golge,camera,ses,soyle,ad,yaz}){
  const meydan=await geceMeydaniKur({nefes,scene,lib,uniforms,havuz,ad}),{kok}=meydan,grup=new T.Group();kok.add(grup);
  const s=sahneKur({grup,kadro,atolye,golge}),h=new Halka(s,ad),kamera=kameraKur({bos:()=>true}),F=yaz(h,meydan);
  for(const o of h.roller){await nefes();s.beden(o);}for(const o of h.esyalar)o.nesne=s.esya(o.tur);
  let t=0,once=-1,sesNo=0,sozN=null;const K=new T.PerspectiveCamera(),q=new V(),odak=new V(),L=new V();
  /** Gölge düşüren meşale: alevin yerinde titreyen ışık */
  const mesaleIsigi=(l,yer,guc=21,erim=17)=>{l.position.copy(yer);l.color.setHex(0xff9a42);l.intensity=guc*(1+.07*Math.sin(t*17)+.05*Math.sin(t*31));l.distance=erim;};
  return {
    kok,sure:h.sure,film:h,
    get t(){return t;},set t(v){t=v;once=v;sesNo=h.sesler.findIndex(a=>a.t>v);if(sesNo<0)sesNo=h.sesler.length;},get bitti(){return t>=h.sure;},
    get halk(){return F.halk?.(t)??0;},get ofke(){return F.ofke?.(t)??0;},get ic(){return F.ic(t)?1:0;},get kara(){return F.kara(t);},
    update(dt){
      t=Math.min(h.sure,t+dt);zaman.dalga.set([0,0,0,2]);zaman.ayar[0]=0;zaman.ayar[1]=0;
      s.oyna(h,t);F.her?.(t,s);
      meydan.mesaleler.forEach((l,i)=>{const n=F.mesale[i]&&s.esya(F.mesale[i]);if(n)l.position.set(n.position.x-SX,n.position.y+.72,n.position.z);l.intensity=n?10*(1+.10*Math.sin(t*(13+i*3))+.08*Math.sin(t*(29+i))):0;});
      const c=kamera.oku(h,t);K.position.copy(c.p);K.lookAt(c.h);camera.position.copy(c.p);camera.quaternion.copy(K.quaternion);if(camera.fov!==c.fov){camera.fov=c.fov;camera.updateProjectionMatrix();}
      while(sesNo<h.sesler.length&&h.sesler[sesNo].t<=t){const a=h.sesler[sesNo++];if(a.t<=once)continue;let g=a.guc??1;if(a.yer){const u=q.set(...a.yer).distanceTo(camera.position);if(u>14)continue;g/=1+(u/4)**1.6;if(a.tur==='adim'&&!F.ic(t))g*=.5;}ses(a.tur,{yuzey:a.yuzey==='kar'?'tas':a.yuzey,guc:g});}
      once=t;
      const m=h.sozler.find(a=>t>=a.t&&t<a.t+a.sure);if(m!==sozN){sozN=m;if(m)soyle('',m.metin,m.sure);}
    },
    isik(l){F.fener(t,l,{s,mesaleIsigi,mesaleYeri:(i=1)=>{const n=s.esya(F.mesale[i]??F.mesale[0]);return L.copy(n.position).setY(n.position.y+.78);}});},
    golgeCiz(renderer){const o=s.yer(F.bak(t));golge.ciz(renderer,odak.set(o.x,0,Math.max(-5,o.z-1.5)));},
    temizle(){s.temizle();kok.visible=false;kok.traverse(o=>o.geometry?.dispose());kok.removeFromParent();meydan.kapat();zaman.dalga[3]=0;}
  };
}
