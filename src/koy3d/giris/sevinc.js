import * as T from 'three';
import {yanimda,yum} from '../gecmis/sahne.js';
import {geceFilmiKur,geceKadrosu,govde,kalabalikKur,meydandakiler,onbasi} from './geceFilmi.js';
import {SX,KX,PX,MX,MZ,w3,P2} from './geceMeydani.js';

// Davanın kazanıldığı gece, 29 Ocak 1943. Müfettiş pencereye yürür, kapıyı açıp eşiğe çıkar; köy meydanda alkışlar.
const V=T.Vector3,pi=Math.PI;
const LISTE=[ // üç sıra: kimi çırpar, kimi kolunu ya da meşalesini kaldırır
  ['arif',-2.7,-4.3,'alkis'],['abdullah',-1.5,-4.75,'dua'],['hatice',.95,-4.45,'dua'],['bekir',2.15,-4.25,'yumruk'],['kadir',-3.7,-5.15,'mesale'],['dursun',-1.95,-5.75,'alkis'],['suleyman',1.6,-5.65,'alkis'],['mahmut',3.2,-5.3,'mesale'],
  ['fadime',-2.2,-6.1,'alkis'],['kazim',.45,-6.55,'kol'],['nihat',2.55,-6.8,'alkis'],['yusuf',-1.15,-7.1,'mesale'],['ismail',-3.5,-6.9,'kol'],
  ['emine',3.9,-7.4,'alkis'],['hasan',-4.7,-4.5,'kol'],['cemil',-4.8,-6.3,'alkis'],['naciye',5.4,-4.1,'alkis']
],disi=({katil})=>[katil,'riza'];
export const sevincKadrosu=d=>geceKadrosu(['ben',onbasi(d).kim,'baba','selim45',govde(d.katil)[0]],meydandakiler(LISTE,d.olenler,disi(d)));

export function sevincYaz(h,{katil,adlar,olenler=[],gun=7},{kapi,esik,dolgu}={}){
  const [gm,gt]=govde(katil);
  const ben=h.rol('ben',{x:SX-.35,z:2.35,yon:pi,klip:'dur2'});ben.dur(1.5,'dur2',{bas:2}).git([P2(1.55,1.5),P2(PX,.72)],'agir',{yon:pi,hiz:1.15});const tv=ben.an;
  ben.kadar(tv+4.6,'dur2').git([P2(1.2,1.25),P2(KX,.98)],'yuru',{yon:pi,hiz:.9});const tk=ben.an;ben.kadar(tk+1.5,'dur2').git([P2(KX,-.86)],'agir',{yon:pi,hiz:1.1});const tc=ben.an;ben.kadar(90,'dur2');
  const kapiAc=t=>yum(tk+.25,tk+1.5,t)*1.9;ben.el('R',w3(.36,1.12,.12),tk+.05,tk+.55,{gir:.35,cik:.5,kutup:[-.4,-.7,0]});
  // Halk: üç sıra; kimi çırpar, kimi kolunu ya da meşalesini kaldırır
  const {mesale}=kalabalikKur(h,{olenler,haric:disi({katil}),baslar:tk+.9,odak:x=>x*.25,kur:(o,i)=>o.bak(ben,tk+.4+(i%5)*.13,1e9,{guc:.8,gir:.7}),liste:LISTE});
  // Jandarma mahkûmu götürür: önde Rıza, arkada bir er
  const tg=tc+3.2,giz=SX-9.2,jn=onbasi({katil,olenler}),rz=h.rol(jn.kim,{ad:'onbasi',ton:jn.ton,x:giz+1.2,z:-2.35,yon:pi/2}),mh=h.rol(gm,{ad:'mahkum',x:giz,z:-2.45,yon:pi/2,ton:gt}),er=h.rol('baba',{ad:'er',x:giz-.80,z:-2.2,yon:pi/2});
  for(const [o,d,z] of [[rz,1.25,-2.35],[mh,0,-2.45],[er,-.80,-2.2]]){o.gorun([tg-.4,1e9]);o.kadar(tg,'dur').git([[SX-4,z],[SX-.35+d,z]],'yuru',{yon:pi/2,hiz:.92}).kadar(tg+10.0,'dur2').git([[SX+4,z-.1],[SX+11,z-.6]],'yuru',{hiz:.92,dur:false});}
  const tm=mh.adim.at(-2)?.t0??tg+8;for(const [y,q] of [['L',.05],['R',-.05]])mh.el(y,(t,a)=>yanimda(mh,{ileri:.27,yan:q,yuk:.98})(t,a),-5,1e9,{gir:.1,kutup:[y==='L'?.8:-.8,-.5,0]}).kavra(y,-5,1e9,{guc:.8});
  mh.bak(ben,tm-1.2,tm+3.4,{gir:.8});er.el('R',(t,a)=>{const p=a.yer(mh);return new V(p.x-.10,p.y+1.13,p.z+.21);},tg,1e9,{gir:.3,guc:.8,kutup:[-.6,-.7,0]});ben.bak(mh,tm-2.4,tm+4.2,{gir:.9});
  // Alkışlamayan: çınarın altında, ışığın kıyısında
  const ts=tg+11.2,sel=h.rol('selim45',{ad:'selim',x:SX+4.9,z:-8.0,yon:Math.atan2(-4.9,7.2),klip:'dur2'});sel.dur(ts+4.4,'dur2',{bas:3}).git([P2(6.0,-11.2),P2(8.6,-14.4)],'agir',{hiz:1.05,dur:false});sel.bak(ben,0,ts+4.2);
  const sn=ts+7.2;ben.el('R',(t,a)=>yanimda(ben,{ileri:.2,yan:-.30,yuk:1.72+.03*Math.sin(t*5)})(t,a),sn+.8,sn+3.6,{gir:.8,cik:.9,kutup:[-.7,-.5,0]}).kavra('R',sn+.8,sn+3.6,{guc:.2,ac:true});

  h.soz(1.0,`${22+gun} Ocak 1943. Savcının mührü daha kurumamıştı.`,3.6);h.soz(tv+.7,`Suçlu bulunmuştu: ${adlar.katil}. Köy günler sonra ilk kez gece sokaktaydı.`,4.2);h.soz(tc+.3,'“Allah senden razı olsun müfettiş!”',3.0);
  h.soz(tm-.4,'Kimse ona bakmadı. O yalnız sana baktı.',3.6);h.soz(ts+1.2,'Bir kişi alkışlamıyordu.',2.8);h.soz(ts+4.7,'Fark etmedin.',2.4);h.soz(sn+.6,'O gece Sarıkuyu kapılarını sürgülemeden uyudu.',3.8);
  h.ses(tk+.3,'kapi-ac',{guc:.8});h.ses(tm+3.9,'kilit',{guc:.35});
  h.kam(0,{tur:'sabit',a:w3(-2.7,1.72,4.3),b:w3(-2.1,1.62,3.9),bak:ben,bakYuk:1.38,fov:[52,46]});
  h.kam(tv-.7,{tur:'sabit',a:w3(PX+.62,1.70,1.72),b:w3(PX+.46,1.66,1.42),bak:w3(.5,1.18,-6),fov:[50,44]});
  h.kam(tk-.5,{tur:'sabit',a:w3(-.35,1.50,-6.7),b:w3(-.25,1.54,-5.6),bak:w3(KX,1.42,0),fov:[46,40]});
  h.kam(tc+.5,{tur:'sabit',a:w3(-1.9,1.52,-1.9),b:w3(1.3,1.55,-1.9),bak:w3(-2.5,1.5,-4.9),bak2:w3(1.9,1.5,-4.9),bakS:3.4,fov:46});
  h.kam(tg+1.6,{tur:'sabit',a:w3(2.6,1.62,-1.5),b:w3(2.1,1.58,-1.35),bak:mh,bakYuk:1.42,fov:[42,34]});
  h.kam(ts,{tur:'sabit',a:w3(1.0,1.72,-2.3),b:w3(4.05,1.66,-3.5),bak:w3(.6,1.45,-6),bak2:sel,bakYuk2:1.5,bakT:.2,bakS:1.8,fov:[50,24]});
  h.kam(sn,{tur:'sabit',a:w3(-3.4,2.5,-9.4),b:w3(-4.6,4.4,-11.6),bak:w3(.3,1.4,-1.6),fov:[48,54]});
  h.bitir(sn+6.4);
  return {
    mesale,
    /** Alkışın gücü: kapalı kapının ardından boğuk, eşikte tam */
    halk:t=>(.10+.12*yum(tv-1,tv+.5,t))*(1-yum(tk+.3,tk+1.6,t))+.85*yum(tk+.3,tk+2.6,t)*(1-.55*yum(tm-1.4,tm,t)*(1-yum(tm+3,tm+4.4,t)))*(1-.6*yum(ts,ts+1.2,t)*(1-yum(ts+5.5,ts+7,t)))*(1-yum(h.sure-2.2,h.sure,t)),
    ic:t=>t<tk-.5,kara:t=>Math.max(1-yum(.2,1.6,t),yum(h.sure-2.0,h.sure-.3,t)),
    her(t){kapi.rotation.y=-kapiAc(t);esik.intensity=20*kapiAc(t)/1.9;dolgu.intensity=10*kapiAc(t)/1.9;},
    /** Gölge düşüren tek ışık: içeride masa lambası, dışarıda ortadaki meşale */
    fener(t,l,{mesaleIsigi,mesaleYeri}){
      if(t<tk-.5){l.position.set(...w3(MX-.45,1.62,MZ-.35));l.color.setHex(0xffc27e);l.intensity=8*(1+.01*Math.sin(t*9));l.distance=9;}
      else mesaleIsigi(l,mesaleYeri());
    },
    bak:t=>t<tc?ben:t<ts?mh:sel
  };
}
export const sevincKur=({dava,...o})=>geceFilmiKur({...o,ad:'sevinc',yaz:(h,m)=>sevincYaz(h,dava,m)});
