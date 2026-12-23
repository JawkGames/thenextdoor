import * as T from 'three';
import {kitKur} from '../kit.js';
import {zar} from '../geometri.js';
import {evKur} from '../evler.js';
import {catiAtolyesi} from '../cati.js';
import {kisAgaci,dalKartlari,koknar} from '../agac.js';
import {ornekle} from '../modeller.js';
import {isikliPencereMateryali,duvarEskitmeUygula} from '../shaderler.js';

// Davanın kapandığı gecenin yeri: müfettişliğin önü, içerisi ve karşısındaki meydan. Kazanılan da kaybedilen de burada geçer.
// Köy henüz yüklenmemişken oynar: küçük bir settir, malzemeleri köyle ortaktır.
const V=T.Vector3,pi=Math.PI;
export const SX=-520,KX=0,PX=1.95,MX=-1.35,MZ=2.5; // set, kapı, pencere, masa
export const w3=(x,y,z)=>[SX+x,y,z],P2=(x,z)=>[SX+x,z];

export async function geceMeydaniKur({nefes,scene,lib,uniforms,havuz,ad}){
  const {mats:m,registerMat}=lib,r=zar(1943),kok=new T.Group();kok.name=ad;kok.visible=false;scene.add(kok);
  const set=new T.Group();set.position.x=SX;kok.add(set);
  const dis=(a,renk)=>{const y=m[a].clone();if(renk)y.color.setHex(renk);duvarEskitmeUygula(y,'dis',m.patinaMask);return registerMat(y);};
  const tas=dis('tas'),kesme=dis('kesmeTas'),kose=dis('kesmeTas',0x9a8f7f),siva=dis('siva'),mavi=dis('maviSiva'),sari=dis('sariTas'),M={...m,kosetas:kose};
  const lit=registerMat(isikliPencereMateryali(uniforms));lit.uniforms.uYasam={value:1};
  const kk=kitKur({scene:set,modeller:{koy(){},tak(){}},isikHavuz:{ekle:l=>l},duvarlar:[]}),k=kk.kit(),cati=catiAtolyesi({mats:M});

  // --- Zemin: ıslak arnavut taşı, kapı önünde kesme taş ---
  const yer=registerMat(m.arnavut.clone());yer.transparent=false;yer.clearcoat=.10;
  const zg=new T.PlaneGeometry(46,34,1,1);zg.rotateX(-pi/2);zg.translate(0,0,-15);{const u=zg.attributes.uv,p=zg.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/2.8,-p.getZ(i)/2.8);}
  const zemin=new T.Mesh(zg,yer);zemin.receiveShadow=true;set.add(zemin);
  // --- Müfettişliğin önü: kapı, pencere, sundurma, tabela ---
  const H=3.05,kalin=.3;
  const duvar=(x0,x1,y0=0,y1=H)=>k.box(tas,(x0+x1)/2,(y0+y1)/2,0,x1-x0,y1-y0,kalin);
  duvar(-6,KX-.58);duvar(KX+.58,PX-.68);duvar(PX+.68,6);duvar(KX-.58,KX+.58,2.2);duvar(PX-.68,PX+.68,0,.98);duvar(PX-.68,PX+.68,2.34);
  for(const [x,h] of [[KX-.67,2.28],[KX+.67,2.28]])k.box(kose,x,h/2,-.03,.2,h,kalin+.1,0,0,0,{pah:.02});k.box(kose,KX,2.36,-.04,1.64,.24,kalin+.12,0,0,0,{pah:.02});k.box(kose,KX,.05,-.42,1.6,.1,.7,0,0,0,{pah:.02});
  for(const s of [-1,1])k.box(m.pencereAhsap,PX+s*.66,1.66,-.02,.1,1.36,.2);for(const y of [1.0,2.32])k.box(m.pencereAhsap,PX,y,-.02,1.42,.09,.26,0,0,0,{yatay:true});k.box(m.pencereAhsap,PX,1.66,-.02,.045,1.3,.05);k.box(m.pencereAhsap,PX,1.98,-.02,1.3,.035,.045,0,0,0,{yatay:true});
  for(const x of [-2.6,2.95])k.box(m.kirisAhsap,x,1.32,-1.55,.17,2.64,.17);k.box(m.kirisAhsap,.18,2.7,-1.55,6.1,.17,.17,0,0,0,{yatay:true});for(let i=0;i<9;i++)k.box(m.kirisAhsap,-2.6+i*.70,2.86,-.85,.09,.12,1.75,-.12);k.box(m.citAhsap,.18,2.97,-.85,6.3,.05,1.9,-.12,0,0,{yatay:true});
  k.batch(new T.PlaneGeometry(1.7,.36),lib.tabelaUret('MÜFETTİŞLİK',{stil:'pirinc',genislik:900,yukseklik:190}),KX,2.62,-.17,0,pi);
  for(let i=0;i<5;i++)k.box(sari,-5.4+i*2.7,H+.1,0,2.68,.22,kalin+.14,0,0,0,{pah:.02});
  // Yanlar, kiremit çatı, baca
  for(const s of [-1,1])k.box(tas,s*6,H/2,2.7,kalin,H,5.4);{const tepe=cati.kirma(k,0,H+.2,2.62,12.2,5.5,{sacak:.34,egim:.46,ahsap:m.kirisAhsap});k.box(kose,-3.4,H+tepe*.6+.55,3.1,.56,1.7,.5,0,0,0,{pah:.02});k.box(kose,-3.4,H+tepe*.6+1.44,3.1,.7,.1,.64,0,0,0,{pah:.02});}
  // Kapı kanadı içeri açılır
  const kapi=new T.Group();kapi.position.set(KX-.55,.1,.05);set.add(kapi);
  {const q=kitKur({scene:kapi,modeller:{koy(){}},isikHavuz:{ekle:l=>l},duvarlar:[]}),e=q.kit();for(let i=0;i<5;i++)e.box(m.disKapi,.11+i*.22,1.03,0,.216,2.06,.05,0,0,0,{tile:1.45,uOff:i*.3});for(const y of [.25,1.05,1.85])e.box(m.disKapi,.55,y,.035,1.06,.12,.03,0,0,0,{yatay:true});e.halka(m.bronz,.98,1.02,-.05,.045,.007,0);q.bitir();}
  // --- İçerisi: masa, lamba, evrak, arka duvar ---
  k.box(m.zeminMese,0,-.005,2.6,7.6,.03,4.9,0,0,0,{yatay:true});k.box(m.icSiva,0,H/2,4.9,7.6,H,.1);for(const s of [-1,1])k.box(m.icSiva,s*3.8,H/2,2.5,.1,H,4.9);k.box(m.kirisAhsap,0,H+.04,2.5,7.6,.08,5);for(let i=0;i<5;i++)k.box(m.kirisAhsap,0,H-.06,.7+i*1.0,7.6,.15,.13,0,0,0,{yatay:true});
  for(const [a,b] of [[-3.75,KX-.75],[KX+.75,PX-.75],[PX+.75,3.75]])k.box(m.icSiva,(a+b)/2,H/2,.165,b-a,H,.03);k.box(m.icSiva,PX,.48,.165,1.5,.96,.03);k.box(m.icSiva,PX,2.74,.165,1.5,.72,.03);k.box(m.icSiva,KX,2.74,.165,1.5,.6,.03);
  k.box(m.masaMese,MX,.80,MZ,1.9,.07,.95,0,0,0,{yatay:true});for(const s of [-1,1])k.box(m.masaMese,MX+s*.72,.39,MZ,.42,.76,.84);
  k.box(m.deri,MX,.84,MZ,.95,.01,.6);k.box(m.kagit,MX-.1,.85,MZ+.03,.3,.008,.4,0,.12);k.box(m.kitapBordo,MX+.55,.87,MZ+.1,.26,.05,.34,0,-.3,0,{pah:.004});k.box(m.kitapYesil,MX+.54,.915,MZ+.1,.24,.04,.32,0,.1,0,{pah:.004});
  k.torna(m.pirinc,MX-.62,.835,MZ-.2,[[0,0],[.1,0],[.1,.012],[.03,.04],[.014,.09],[.014,.3],[0,.34]]);
  const yesil=registerMat(new T.MeshPhysicalMaterial({color:0x156942,emissive:0x1c9a58,emissiveIntensity:.5,roughness:.16,clearcoat:1,side:T.DoubleSide})),abajur=new T.Mesh(new T.CylinderGeometry(.10,.10,.32,28,1,false,0,pi),yesil);abajur.rotation.set(0,0,pi/2);abajur.position.set(MX-.62,1.20,MZ-.2);set.add(abajur);
  k.box(m.dolap,2.9,.62,4.45,1.5,1.24,.6);for(let i=0;i<9;i++)k.box([m.kitapBordo,m.kitapLacivert,m.kitapKahve][i%3],2.4+i*.11,1.41,4.45,.07,.32,.24,0,0,(r()-.5)*.08,{pah:.004});
  k.batch(new T.PlaneGeometry(1.1,.8),m.harita,-1.2,1.85,4.84,0,pi);

  // --- Meydanın öbür yanı: evler, çınar, sokak fenerleri ---
  const evler=[[-10.5,-13.5,.42,{tas:sari,siva:mavi}],[-2.4,-17.5,.06,{tas,siva,cumba:true}],[6.6,-16.6,-.18,{tas:kesme,siva:mavi,kat:1}],[13.6,-11.5,-.75,{tas:sari,siva}],[-15.5,-4.5,1.25,{tas,siva,kat:1}]];
  for(const [x,z,ry,o] of evler){await evKur(kk.kit(x,z,ry),M,{nefes,w:6.6,d:5.6,r,litMat:lit,cati,aydin:.75,...o});}
  await nefes();
  {const uclar=[],g=kisAgaci(new V(),new V(.35,3.7,-.25),r,{kok:.62,kat:5,uclar}),dal=registerMat(m.dalcik.clone()),yeri=[[6.4,-.05,-8.9,.6,1]];ornekle(set,g,m.cinarKabuk,yeri);ornekle(set,dalKartlari(uclar,r,1.1),dal,yeri);}
  await nefes();
  { // Köyün arkası: karanlık köknarlar ve bahçe duvarı, ufku kapatır
    const ibre=registerMat(m.ibre.clone()),{govde,tac}=koknar(9.5,r),l=[];for(let i=0;i<46;i++){const a=-1.45+i/45*2.9,u=23+r()*9;l.push([Math.sin(a)*u*1.05,-.2-r()*.8,-4-Math.cos(a)*u*.82,r()*6.28,.75+r()*.7]);}
    const q=zar(77);for(let i=0;i<24;i++){const a=-1.35+i/23*2.7,u=19+q()*8;l.push([Math.sin(a)*u*1.25,-.3-q()*.9,Math.cos(a)*u*.7+4,q()*6.28,.7+q()*.7]);} // müfettişliğin arkası
    ornekle(set,govde,m.kabuk,l,{golge:false});ornekle(set,tac,ibre,l,{golge:false});
    for(const [x,z,w,ry] of [[-14.5,-9.2,6,1.0],[-6.6,-15.2,3.4,.1],[2.4,-16.4,2.8,0],[10.6,-14.6,3.6,-.4],[15,-6.4,5,-1.2],[-10.2,.6,8,.06],[10.4,.8,8.4,-.05]]){const e=kk.kit(x,z,ry);e.box(sari,0,.7,0,w,1.4,.42);e.box(kose,0,1.45,0,w+.1,.12,.56,0,0,0,{pah:.03});}
  }
  const alevM=registerMat(new T.MeshBasicMaterial({color:new T.Color(3.6,1.9,.6)})),sokak=[];
  for(const [x,z,ry] of [[-6.4,-6.6,-.3],[4.4,-10.6,2.8]]){
    const e=kk.kit(x,z,ry);e.box(m.kirisAhsap,0,1.5,0,.13,3,.13);e.box(m.kirisAhsap,.32,2.78,0,.86,.09,.09,0,0,0,{yatay:true});e.box(m.kirisAhsap,.22,2.5,0,.07,.62,.07,0,0,-.78);
    for(const a of [-1,1])for(const b of [-1,1])e.cyl(m.koyuDemir,.62+a*.07,2.3,b*.07,.007,.007,.26,6);e.box(m.koyuDemir,.62,2.46,0,.2,.03,.2);e.box(m.koyuDemir,.62,2.16,0,.2,.03,.2);
    const c=e.dunya(.62,2.3,0),a=new T.Mesh(new T.SphereGeometry(.045,12,10),alevM);a.position.copy(c);set.add(a);sokak.push(c);
  }
  await kk.bitirYavas(nefes);
  // --- Işıklar: masa lambası, eşik, sokak fenerleri, üç meşale ---
  const isiklar=[],isikEkle=(renk,guc,erim,x,y,z)=>{const l=new T.PointLight(renk,guc,erim,1.6);l.position.set(x,y,z);set.add(l);havuz.ekle(l,null,true);isiklar.push(l);return l;};
  const masa=isikEkle(0xffbf78,11,6,MX-.2,2.0,MZ-.3),esik=isikEkle(0xffb468,0,5.5,KX+.5,2.45,1.5),dolgu=isikEkle(0xffb678,0,8.5,KX+.2,2.3,-1.35);for(const c of sokak)isikEkle(0xffa04c,13,11,c.x,c.y,c.z);const mesaleler=[0,1,2].map(()=>isikEkle(0xff9238,10,9,0,2.2,-5));
  return {kok,set,registerMat,kapi,yesil,masa,esik,dolgu,mesaleler,kapat(){for(const l of isiklar)l.intensity=0;}};
}
