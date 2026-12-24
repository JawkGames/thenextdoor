import * as T from 'three';
import {elde,yanimda,yerde,gecis,dusus,yum} from '../gecmis/sahne.js';
import {sarsinti} from '../gecmis/arac.js';
import {geceFilmiKur,geceKadrosu,govde,kalabalikKur,meydandakiler,kalkar,onbasi} from './geceFilmi.js';
import {kirilanCam} from './cam.js';
import {SX,KX,PX,w3,P2} from './geceMeydani.js';

// Davanın kaybedildiği gece: aynı oda, aynı meydan. Köy pencerenin altındadır, taşlar camı indirir, gerçek katil kalabalığın içinden yürüyüp gider.
// neden: 'hukum' yanlış kişi yazıldı (secilen götürülür), 'kacti' kâğıt boş kaldı, 'dagildi' köy bir ölüm daha kaldıramadı (kalabalık dağılır, köy boşalır).
const V=T.Vector3,pi=Math.PI;
const LISTE=[
  ['bekir',.98,-3.62,'yumruk'],['arif',-1.05,-3.70,'isaret'],['kadir',1.98,-3.46,'mesale'],['dursun',2.95,-3.80,'sopa'],['hatice',-2.15,-4.05,'isaret'],
  ['kazim',-.66,-4.65,'dirgen'],['suleyman',1.28,-4.70,'sopa'],['mahmut',-1.75,-4.95,'mesale'],['abdullah',-3.25,-4.60,'dua'],['ismail',2.42,-4.98,'sus'],['cemil',3.95,-4.75,'yumruk'],
  ['fadime',-.98,-5.75,'isaret'],['hasan',-2.75,-5.90,'sopa'],['yusuf',2.05,-6.10,'mesale'],['halil',4.25,-6.25,'sus'],['emine',-3.95,-5.60,'yumruk'],['gulsum',1.12,-6.45,'kol'],
  ['nihat',4.75,-5.7,'dirgen']
],masum=({neden,secilen})=>neden==='hukum'&&secilen?secilen:null,disi=d=>[d.katil,...(masum(d)?[masum(d),'riza']:[])];
export const ofkeKadrosu=d=>geceKadrosu(['ben',govde(d.katil)[0],...(masum(d)?[onbasi(d).kim,'baba',govde(d.secilen)[0]]:[])],meydandakiler(LISTE,d.olenler,disi(d)));

const SOZ={
  hukum:{bas:a=>`Savcıya yazdığın ad: ${a.secilen}. Suçsuzdu.`,bagir:'“Bir masumu verdin savcıya!”'},
  kacti:{bas:()=>'Savcı geldi. Kâğıtta bir ad yoktu.',bagir:'“Bir ad istedik senden! Tek bir ad!”'},
  dagildi:{bas:()=>'O gece bir kapı daha açık bulundu.',bagir:'“Daha kaç kişi ölecek müfettiş?”'}
};
const CAM=[[PX-.305,1.505,.57,.91],[PX+.305,1.505,.57,.91],[PX-.305,2.14,.57,.26],[PX+.305,2.14,.57,.26]]; // gözler: iki büyük, iki küçük

export function ofkeYaz(h,{katil,secilen,neden,adlar,olenler=[],gun=7},meydan){
  const soz=SOZ[neden]??SOZ.kacti,yanlis=neden==='hukum'&&Boolean(secilen),dagilir=neden==='dagildi',[km,kt]=govde(katil);
  // --- Müfettiş: masadan pencereye, ilk taşta geri ---
  const ben=h.rol('ben',{x:SX-.35,z:2.35,yon:pi,klip:'dur2'});ben.dur(1.3,'dur2',{bas:2}).git([P2(1.1,1.75),P2(PX-.02,.80)],'agir',{yon:pi,hiz:1.15});
  const tv=ben.an,t1=tv+5.0,atis=[t1,t1+1.5,t1+2.35],tw=t1+3.6,tr=tw+4.6,tf=tr+(yanlis?10.8:5.2),tb=tf+9.4;
  ben.kadar(t1+.10,'dur2').git([P2(PX-.62,2.0)],'yuru',{geri:true,hiz:1.5}).kadar(tr,'tedirgin');
  for(const [y,q] of [['L',.10],['R',-.12]])ben.el(y,(t,s)=>yanimda(ben,{ileri:.27,yan:q,yuk:1.60})(t,s),t1-.03,t1+3.0,{gir:.13,cik:.8,kutup:[y==='L'?.8:-.8,-.6,0]}).kavra(y,t1-.03,t1+3.0,{guc:.3,ac:true});
  ben.egim=t=>-.12*yum(t1,t1+.18,t)*(1-yum(t1+1.0,t1+2.6,t));

  // --- Kalabalık ---
  const atan=[],kapida=[],son=dagilir?tb-1.6:1e9;
  const {roller,mesale}=kalabalikKur(h,{olenler,haric:disi({katil,secilen,neden}),baslar:-6,son,coskun:.034,odak:x=>PX*.62+x*.3,durus:['tedirgin','dur2','dinle'],
    kur(o,i,is){if(is==='sus')atan.push(o);if(['mesale','sopa','yumruk'].includes(is))kapida.push(o);o.bak((t,s)=>s.yer(ben).x<SX+1.2?new V(SX+KX,1.6,.4):new V(SX+PX,1.62,.5),-1,1e9,{guc:.8});},
    liste:LISTE});
  // --- Taşlar: kol gerilir, savrulur; taş camdan odaya düşer ---
  const vurus=[[0,.10,.05],[1,-.12,.12],[2,.05,.0]].map(([g,a,b],i)=>({t:atis[i],goz:g,vx:a,vy:b,yer:w3(CAM[g][0]+a*CAM[g][2],CAM[g][1]+b*CAM[g][3],-.02)}));
  vurus.forEach(({t:v,yer},i)=>{
    const o=atan[i%atan.length],tb0=v-.46,el=elde(o,'R'),tas='tas#'+i;
    o.el('R',(t,s)=>{const g=yum(tb0-.95,tb0-.12,t),f=yum(tb0-.12,tb0+.05,t),k=yum(tb0+.05,tb0+.5,t);return yanimda(o,{ileri:.18-.42*g+.86*f-.22*k,yan:-.26-.10*g+.16*f,yuk:1.12+.80*g-.12*f-.62*k})(t,s);},tb0-1.3,tb0+.45,{gir:.35,cik:.5,kutup:[-.8,-.2,-.2]}).kavra('R',tb0-3,tb0,{guc:.9});
    h.esya(tas,[[tb0-3,el],[tb0,gecis(el,yerde(yer),tb0,v,{yay:.30,takla:4,duz:true})],[v,dusus(yerde(yer),w3(CAM[i][0]-.25+i*.22,.05,1.5+i*.45),v)]]);
    h.ses(v,'cam-kir',{guc:i?.7:1});h.ses(v+.45,'tas-dus',{guc:.6});
  });
  // Duvara çarpanlar
  [[tw+1.1,[-1.35,1.75],[-1.7,-5.6]],[tw+2.3,[3.15,1.45],[3.6,-6]],[tw+3.3,[.98,2.05],[1.2,-6.1]]].forEach(([v,[x,y],[ax,az]],i)=>{
    h.esya('tas#'+(3+i),[[v-.5,gecis(yerde(w3(ax,1.9,az)),yerde(w3(x,y,-.2)),v-.5,v,{yay:.35,takla:5,duz:true})],[v,dusus(yerde(w3(x,y,-.2)),w3(x+.1,.05,-.75),v)]]);h.ses(v,'tas-vur',{guc:.8});
  });

  // --- Yanlış kişi yazıldıysa: jandarma masumu götürür ---
  let mh=null,tm=0;
  if(yanlis){
    const [gm,gt]=govde(secilen),giz=SX-7.0,z0=-2.40;mh=h.rol(gm,{ad:'masum',x:giz,z:z0,yon:pi/2,ton:gt});
    const jn=onbasi({katil,secilen,olenler}),rz=h.rol(jn.kim,{ad:'onbasi',ton:jn.ton,x:giz+1.2,z:z0+.08,yon:pi/2}),er=h.rol('baba',{ad:'er',x:giz-.8,z:z0+.2,yon:pi/2});
    for(const [o,d,z] of [[rz,1.25,z0+.08],[mh,0,z0],[er,-.80,z0+.2]]){o.gorun([tr-.6,1e9]);o.kadar(tr-.2,'dur').git([[SX-4,z],[SX+.55+d,z]],'yuru',{yon:pi/2,hiz:.95});tm=o===mh?o.an:tm;o.kadar(tm+2.6,'dur2').git([[SX+5,z-.1],[SX+11,z-.6]],'yuru',{hiz:.95,dur:false});}
    for(const [y,q] of [['L',.05],['R',-.05]])mh.el(y,(t,s)=>yanimda(mh,{ileri:.27,yan:q,yuk:.98})(t,s),-5,1e9,{gir:.1,kutup:[y==='L'?.8:-.8,-.5,0]}).kavra(y,-5,1e9,{guc:.8});
    mh.bak(w3(PX,1.65,.9),tm-1.6,tm+2.8,{gir:.7});er.el('R',(t,s)=>{const p=s.yer(mh);return new V(p.x-.10,p.y+1.13,p.z+.21);},tr,1e9,{gir:.3,guc:.8,kutup:[-.6,-.7,0]});
    h.soz(tm-2.6,`${adlar.secilen} pencereye baktı. “Ben yapmadım,” dedi.`,3.6);h.soz(tm+1.3,'Taşların sesinden kimse duymadı.',2.6);h.ses(tm+2.5,'kilit',{guc:.4});
  }
  // --- Gerçek katil: bağırmayan tek kişi; döner, karanlığa yürür ---
  const kat=h.rol(km,{ad:'katil',x:SX+.42,z:-5.55,yon:Math.atan2(PX-.42,5.55),ton:kt,klip:'dur2'});kat.kadar(tf+4.6,'dur2',{bas:4}).git([P2(.20,-7.4),P2(-1.3,-10.2),P2(-5.6,-13.2)],'agir',{hiz:1.12,dur:false}).gorun([-1e9,tb-.4]);
  kat.bak(w3(PX,1.62,.8),-1,tf+4.4,{guc:.9});

  // --- Son ---
  const vur=[tb+1.0,tb+2.35,tb+3.7],tk=vur[2];let kapiAc,bitis;
  if(dagilir){ // kapı açılır, meydan boşalır
    ben.git([P2(1.0,1.5),P2(KX,.98)],'yuru',{yon:pi,hiz:.95}).kadar(tb-1.4,'dur2');const ta=ben.an;
    ben.el('R',w3(.36,1.12,.12),ta-.2,ta+.4,{gir:.35,cik:.5,kutup:[-.4,-.7,0]});kapiAc=t=>yum(ta,ta+1.3,t)*1.9;h.ses(ta+.05,'kapi-ac',{guc:.8});
    ben.kadar(ta+1.3,'dur2').git([P2(KX,-.86)],'agir',{yon:pi,hiz:1.1}).kadar(tb+40,'dur2');
    roller.forEach((o,i)=>{const x=o.adim[0].x-SX,sol=x<.4,g=tb-1.0+(i*37%23)*.12;kalkar(o,g).git(sol?[P2(x-1.6,-7.2-(i%3)*.5),P2(-7.6,-8.7+(i%4)*.35),P2(-12.4,-7.6)]:[P2(x+1.3,-6.9+(i%3)*.4),P2(8.8,-5.6+(i%4)*.4),P2(13.4,-3.9)],i%3?'agir':'yuru',{hiz:1.05,dur:false});o.gorun([-1e9,o.an-.6]);});
    bitis=tb+14.5;
    h.soz(tb+.6,'Önce sesler sustu. Sonra ışıklar uzaklaştı.',3.6);h.soz(tb+7.4,'Sabaha karşı arabalar yüklendi. Kapılar ardına kadar açık kaldı.',5.0);
    h.kam(tb-1.2,{tur:'sabit',a:w3(-.62,1.74,1.75),b:w3(-.40,1.78,1.1),bak:w3(.5,1.25,-7),fov:[50,46]});
    h.kam(tb+6.6,{tur:'sabit',a:w3(1.1,1.55,-7.6),b:w3(.7,3.1,-11.8),bak:w3(.35,1.5,0),fov:[40,46]});
  }else{ // kapı üç vuruşta açılır
    ben.git([P2(.75,2.55),P2(.32,2.95)],'agir',{yon:pi}).kadar(tb+3.7,'dur2').git([P2(.42,3.5)],'yuru',{geri:true,hiz:1.4}).kadar(tb+40,'tedirgin');
    const titre=sarsinti(vur,.05);kapiAc=t=>Math.max(0,titre(t))+1.75*yum(tk,tk+.26,t)-.10*yum(tk+.26,tk+.5,t);for(const v of vur.slice(0,2))h.ses(v,'kapi-omuz');h.ses(tk,'kapi-kir');
    kapida.sort((a,b)=>Math.hypot(a.x-SX,a.z)-Math.hypot(b.x-SX,b.z)).slice(0,3).forEach((o,i)=>{kalkar(o,tb-4.2+i*.3).git([P2(...[[.02,-.75],[.72,-1.35],[-.70,-1.30]][i])],'yuru',{yon:0});if(!i)o.kadar(tk+.55,'dur2').git([P2(.05,.95)],'agir',{yon:0,hiz:1.1});});
    ben.bak(w3(KX,1.55,-.4),tb-1,1e9);bitis=tb+7.2;
    h.soz(tb+.1,'Kapı üç kez vuruldu.',3.0);h.soz(tk+.5,'Dördüncüsüne gerek kalmadı.',2.9);
    h.kam(tb-.4,{tur:'sabit',a:w3(1.45,1.62,4.55),b:w3(1.15,1.56,4.35),bak:w3(-.02,1.22,.4),fov:[50,42],sars:1.4});
  }

  h.soz(1.0,`${22+gun} Ocak 1943. ${soz.bas(adlar)}`,3.8);h.soz(tv-.2,'Bütün köy pencerenin altındaydı.',2.8);h.soz(tw+.5,soz.bagir,3.4);if(!yanlis)h.soz(tr+.6,dagilir?`${olenler.length} ölü. Hâlâ bir ad yok.`:'Herkes bağırıyordu. Herkes korkuyordu.',3.6);
  h.soz(tf+.8,'Bir kişi bağırmıyordu.',2.9);h.soz(tf+4.4,`${adlar.katil}. Arkasını döndü, karanlığa yürüdü. Kimse fark etmedi.`,4.4);
  h.kam(0,{tur:'sabit',a:w3(-2.7,1.72,4.3),b:w3(-2.1,1.62,3.9),bak:ben,bakYuk:1.38,fov:[52,46]});
  h.kam(tv-1.0,{tur:'sabit',a:w3(PX-.66,1.72,2.05),b:w3(PX-.46,1.68,1.66),bak:w3(1.05,1.12,-6),fov:[52,44]});
  h.kam(t1-1.75,{tur:'sabit',a:w3(3.12,1.96,-7.35),b:w3(3.02,1.86,-7.0),bak:w3(1.85,1.45,0),fov:[42,37],sars:2});
  h.kam(t1-.07,{tur:'sabit',a:w3(3.42,1.52,2.55),b:w3(3.22,1.46,2.75),bak:w3(PX-.35,1.30,.85),fov:[54,50],sars:2.4});
  h.kam(tw,{tur:'sabit',a:w3(-3.6,2.8,-10.6),b:w3(-2.2,2.2,-8.8),bak:w3(.9,1.55,0),fov:[46,40],sars:1.6});
  if(yanlis)h.kam(tr,{tur:'sabit',a:w3(2.62,1.62,-1.5),b:w3(2.12,1.58,-1.35),bak:mh,bakYuk:1.42,fov:[42,32]});
  else h.kam(tr,{tur:'sabit',a:w3(-2.5,1.52,-1.75),b:w3(1.7,1.55,-1.75),bak:w3(-2.9,1.5,-4.6),bak2:w3(2.3,1.5,-4.4),bakS:5.0,fov:44,sars:1.6});
  h.kam(tf,{tur:'sabit',a:w3(-.22,1.62,-2.0),b:w3(-.10,1.60,-2.45),bak:kat,bakYuk:1.50,fov:[38,22]});
  h.bitir(bitis);

  const cam=meydan&&kirilanCam({set:meydan.set,registerMat:meydan.registerMat,taban:.03,gozler:[...CAM.slice(0,3).map((c,i)=>[...c,vurus[i].t,vurus[i].vx,vurus[i].vy]),[...CAM[3],null]]});
  const icerde=[[-1,t1-1.75],[t1-.07,tw],dagilir?[1e9,1e9]:[tb-.4,1e9]],ic=t=>icerde.some(([a,b])=>t>=a&&t<b);
  return {
    mesale,ic,kara:t=>Math.max(1-yum(.2,1.6,t),yum(bitis-(dagilir?2.2:1.5),bitis-.3,t)),
    /** Kapalı pencerenin ardından boğuk, cam inince içeride, dışarıda tam; katile bakarken uzaklaşır */
    ofke:t=>{
      const dis=ic(t)?.34+.10*yum(tv-1,tv+1,t)+.30*yum(t1,t1+.1,t):1,kisik=1-.80*yum(tf-.2,tf+1.4,t)*(1-yum(tb-.9,tb-.3,t));
      return yum(.2,2.4,t)*dis*kisik*(dagilir?1-yum(tb-1.8,tb+2.2,t):1+.35*yum(tk,tk+.3,t))*(1-yum(bitis-1.2,bitis-.2,t));
    },
    her(t){
      const a=kapiAc(t),acik=yum(.1,1.6,a);meydan.kapi.rotation.y=-a;cam.guncelle(t);
      const lamba=dagilir?1:1-yum(tr,tr+.2,t);meydan.masa.intensity=9*lamba*(1-.5*yum(t1,t1+.1,t)*(1-yum(t1+.1,t1+.7,t)));meydan.yesil.emissiveIntensity=.5*lamba;
      const kor=1+.10*Math.sin(t*11)+.07*Math.sin(t*23); // meşalelerin duvardan yansıyan ışığı
      meydan.esik.intensity=(dagilir&&t>tb-1?16*acik:(ic(t)?10:8)*kor*(1+.8*yum(tk,tk+.2,t)*(dagilir?0:1)));meydan.dolgu.intensity=dagilir&&t>tb-1?10*(1-.6*yum(tb,tb+4,t)):14*kor;
    },
    /** İçeride tek güçlü ışık dışarıdan gelir: pencerenin (kapı kırılınca eşiğin) önündeki meşale. Kayıtların gölgesi odaya düşer. */
    fener(t,l,{mesaleIsigi,mesaleYeri}){
      if(!ic(t)){mesaleIsigi(l,mesaleYeri(0));return;}
      const k=!dagilir&&t>tk?1:0;mesaleIsigi(l,new V(...(k?w3(KX+.25,2.0,-1.75):w3(PX+.10+.05*Math.sin(t*2.1),2.12,-1.95))),k?60:t>tb-1?30:44,15);
    },
    bak:t=>ic(t)?ben:t<tw?atan[0]:t<tr?roller[0]:yanlis&&t<tf?mh:t<tb-1.2?kat:dagilir?ben:roller[0]
  };
}
export const ofkeKur=({dava,...o})=>geceFilmiKur({...o,ad:'ofke',yaz:(h,m)=>ofkeYaz(h,dava,m)});
