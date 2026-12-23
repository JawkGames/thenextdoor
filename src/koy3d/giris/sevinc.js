import * as T from 'three';
import {kitKur} from '../kit.js';
import {zar} from '../geometri.js';
import {evKur} from '../evler.js';
import {catiAtolyesi} from '../cati.js';
import {kisAgaci,dalKartlari,koknar} from '../agac.js';
import {ornekle} from '../modeller.js';
import {isikliPencereMateryali,duvarEskitmeUygula} from '../shaderler.js';
import {Halka,sahneKur,elde,yanimda,yum} from '../gecmis/sahne.js';
import {kameraKur} from '../gecmis/kamera.js';
import {zaman} from '../gecmis/zaman.js';
import {koy} from '../../icerik/index.js';

// Davanın kazanıldığı gece, 29 Ocak 1943. Müfettiş pencereye yürür, kapıyı açıp eşiğe çıkar; köy meydanda alkışlar.
// Köyün kendisi henüz yüklenmemişken oynar: müfettişliğin önü bu küçük sette durur, malzemeleri köyle ortaktır.
const V=T.Vector3,pi=Math.PI,SX=-520,w3=(x,y,z)=>[SX+x,y,z],P2=(x,z)=>[SX+x,z];

/** Masadaki oyunun köylüleri: hangi gövde, hangi kumaş. Listede olmayan, cinsiyetine göre ortak gövdeyi giyer. */
const GOVDE={naciye:['naciye'],arif:['arif'],bekir:['bekir'],abdullah:['imam'],dursun:['dursun'],hatice:['nine'],kadir:['aga1'],kazim:['aga3'],mahmut:['aga4'],
  elif:['naciye',0x9fb0c8],emine:['naciye',0xb79a86],fadime:['naciye',0x9db59a]};
const govde=id=>GOVDE[id]??(koy.kisiler[id]?.cinsiyet==='K'?['naciye',0xb0a08c]:['aga2',0x9c9488]);
const HALK=['arif','bekir','imam','nine','dursun','aga1','aga2','aga3','aga4','hacer'];
/** O gece ölmüş olan meydanda duramaz. */
const olmayan=olenler=>new Set(olenler.map(govde).filter(([,ton])=>!ton).map(([a])=>a));
export const sevincKadrosu=(mahkum,olenler=[])=>{const y=olmayan(olenler);return [...new Set(['ben','riza','baba','selim45','aga2',govde(mahkum)[0],...HALK.filter(a=>!y.has(a))])];};

export async function sevincKur({nefes,scene,lib,uniforms,havuz,atolye,kadro,golge,camera,mahkum='naciye',mahkumAd='Naciye',olenler=[],gun=7,ses,soyle}){
  const {mats:m,registerMat}=lib,r=zar(1943),kok=new T.Group();kok.name='sevinc';kok.visible=false;scene.add(kok);
  const set=new T.Group();set.position.x=SX;kok.add(set);
  const dis=(a,renk)=>{const y=m[a].clone();if(renk)y.color.setHex(renk);duvarEskitmeUygula(y,'dis',m.patinaMask);return registerMat(y);};
  const tas=dis('tas'),kesme=dis('kesmeTas'),kose=dis('kesmeTas',0x9a8f7f),siva=dis('siva'),mavi=dis('maviSiva'),sari=dis('sariTas'),M={...m,kosetas:kose};
  const lit=registerMat(isikliPencereMateryali(uniforms));lit.uniforms.uYasam={value:1};
  const kk=kitKur({scene:set,modeller:{koy(){},tak(){}},isikHavuz:{ekle:l=>l},duvarlar:[]}),k=kk.kit(),cati=catiAtolyesi({mats:M});

  // --- Zemin: ıslak arnavut taşı, kapı önünde kesme taş ---
  const yer=registerMat(m.arnavut.clone());yer.transparent=false;yer.clearcoat=.35;
  const zg=new T.PlaneGeometry(46,34,1,1);zg.rotateX(-pi/2);zg.translate(0,0,-15);{const u=zg.attributes.uv,p=zg.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/2.8,-p.getZ(i)/2.8);}
  const zemin=new T.Mesh(zg,yer);zemin.receiveShadow=true;set.add(zemin);
  // --- Müfettişliğin önü: kapı, pencere, sundurma, tabela ---
  const H=3.05,KX=0,PX=1.95,kalin=.3;
  const duvar=(x0,x1,y0=0,y1=H)=>k.box(tas,(x0+x1)/2,(y0+y1)/2,0,x1-x0,y1-y0,kalin);
  duvar(-6,KX-.58);duvar(KX+.58,PX-.68);duvar(PX+.68,6);duvar(KX-.58,KX+.58,2.2);duvar(PX-.68,PX+.68,0,.98);duvar(PX-.68,PX+.68,2.34);
  for(const [x,h] of [[KX-.67,2.28],[KX+.67,2.28]])k.box(kose,x,h/2,-.03,.2,h,kalin+.1,0,0,0,{pah:.02});k.box(kose,KX,2.36,-.04,1.64,.24,kalin+.12,0,0,0,{pah:.02});k.box(kose,KX,.05,-.42,1.6,.1,.7,0,0,0,{pah:.02});
  for(const s of [-1,1])k.box(m.pencereAhsap,PX+s*.66,1.66,-.02,.1,1.36,.2);for(const y of [1.0,2.32])k.box(m.pencereAhsap,PX,y,-.02,1.42,.09,.26,0,0,0,{yatay:true});k.box(m.pencereAhsap,PX,1.66,-.02,.045,1.3,.05);k.box(m.pencereAhsap,PX,1.98,-.02,1.3,.035,.045,0,0,0,{yatay:true});
  for(const x of [-2.6,2.95])k.box(m.kirisAhsap,x,1.32,-1.55,.17,2.64,.17);k.box(m.kirisAhsap,.18,2.7,-1.55,6.1,.17,.17,0,0,0,{yatay:true});for(let i=0;i<9;i++)k.box(m.kirisAhsap,-2.6+i*.70,2.86,-.85,.09,.12,1.75,-.12);k.box(m.citAhsap,.18,2.97,-.85,6.3,.05,1.9,-.12,0,0,{yatay:true});
  k.batch(new T.PlaneGeometry(1.7,.36),lib.tabelaUret('MÜFETTİŞLİK',{stil:'pirinc',genislik:900,yukseklik:190}),KX,2.62,-.17,0,pi);
  for(let i=0;i<5;i++)k.box(sari,-5.4+i*2.7,H+.1,0,2.68,.22,kalin+.14,0,0,0,{pah:.02});
  // Kapı kanadı içeri açılır
  const kapi=new T.Group();kapi.position.set(KX-.55,.1,.05);set.add(kapi);
  {const q=kitKur({scene:kapi,modeller:{koy(){}},isikHavuz:{ekle:l=>l},duvarlar:[]}),e=q.kit();for(let i=0;i<5;i++)e.box(m.disKapi,.11+i*.22,1.03,0,.216,2.06,.05,0,0,0,{tile:1.45,uOff:i*.3});for(const y of [.25,1.05,1.85])e.box(m.disKapi,.55,y,.035,1.06,.12,.03,0,0,0,{yatay:true});e.halka(m.bronz,.98,1.02,-.05,.045,.007,0);q.bitir();}
  // --- İçerisi: masa, lamba, evrak, arka duvar ---
  k.box(m.zeminMese,0,-.005,2.6,7.6,.03,4.9,0,0,0,{yatay:true});k.box(m.icSiva,0,H/2,4.9,7.6,H,.1);for(const s of [-1,1])k.box(m.icSiva,s*3.8,H/2,2.5,.1,H,4.9);k.box(m.kirisAhsap,0,H+.04,2.5,7.6,.08,5);for(let i=0;i<5;i++)k.box(m.kirisAhsap,0,H-.06,.7+i*1.0,7.6,.15,.13,0,0,0,{yatay:true});
  for(const [a,b] of [[-3.75,KX-.75],[KX+.75,PX-.75],[PX+.75,3.75]])k.box(m.icSiva,(a+b)/2,H/2,.165,b-a,H,.03);k.box(m.icSiva,PX,.48,.165,1.5,.96,.03);k.box(m.icSiva,PX,2.74,.165,1.5,.72,.03);k.box(m.icSiva,KX,2.74,.165,1.5,.6,.03);
  const MX=-1.35,MZ=2.5;k.box(m.masaMese,MX,.80,MZ,1.9,.07,.95,0,0,0,{yatay:true});for(const s of [-1,1])k.box(m.masaMese,MX+s*.72,.39,MZ,.42,.76,.84);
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
    ornekle(set,govde,m.kabuk,l,{golge:false});ornekle(set,tac,ibre,l,{golge:false});
    for(const [x,z,w,ry] of [[-14.5,-9.2,6,1.0],[-6.6,-15.2,3.4,.1],[2.4,-16.4,2.8,0],[10.6,-14.6,3.6,-.4],[15,-6.4,5,-1.2]]){const e=kk.kit(x,z,ry);e.box(sari,0,.7,0,w,1.4,.42);e.box(kose,0,1.45,0,w+.1,.12,.56,0,0,0,{pah:.03});}
  }
  const alevM=registerMat(new T.MeshBasicMaterial({color:new T.Color(3.6,1.9,.6)})),sokak=[];
  for(const [x,z,ry] of [[-6.4,-6.6,-.3],[4.4,-10.6,2.8]]){
    const e=kk.kit(x,z,ry);e.box(m.kirisAhsap,0,1.5,0,.13,3,.13);e.box(m.kirisAhsap,.32,2.78,0,.86,.09,.09,0,0,0,{yatay:true});e.box(m.kirisAhsap,.22,2.5,0,.07,.62,.07,0,0,-.78);
    for(const a of [-1,1])for(const b of [-1,1])e.cyl(m.koyuDemir,.62+a*.07,2.3,b*.07,.007,.007,.26,6);e.box(m.koyuDemir,.62,2.46,0,.2,.03,.2);e.box(m.koyuDemir,.62,2.16,0,.2,.03,.2);
    const c=e.dunya(.62,2.3,0),a=new T.Mesh(new T.SphereGeometry(.045,12,10),alevM);a.position.copy(c);set.add(a);sokak.push(c);
  }
  await kk.bitirYavas(nefes);

  // --- Işıklar: masa lambası, meşaleler, sokak ---
  const isiklar=[],isikEkle=(renk,guc,erim,x,y,z)=>{const l=new T.PointLight(renk,guc,erim,1.6);l.position.set(x,y,z);set.add(l);havuz.ekle(l,null,true);isiklar.push({l,guc});return l;};
  isikEkle(0xffbf78,11,6,MX-.2,2.0,MZ-.3);const esik=isikEkle(0xffb468,0,5.5,KX+.5,2.45,1.5),dolgu=isikEkle(0xffb678,0,8.5,KX+.2,2.3,-1.35);for(const c of sokak)isikEkle(0xffa04c,13,11,c.x,c.y,c.z);const mes=[0,1,2].map(()=>isikEkle(0xff9238,10,9,0,2.2,-5));

  // --- Film ---
  const grup=new T.Group();kok.add(grup);
  const s=sahneKur({grup,kadro,atolye,golge}),h=new Halka(s,'sevinc'),kamera=kameraKur({bos:()=>true}),[gm,gt]=govde(mahkum),yok=olmayan(olenler);
  const ben=h.rol('ben',{x:SX-.35,z:2.35,yon:pi,klip:'dur2'});ben.dur(1.5,'dur2',{bas:2}).git([P2(1.55,1.5),P2(PX,.72)],'agir',{yon:pi,hiz:1.15});const tv=ben.an;
  ben.kadar(tv+4.6,'dur2').git([P2(1.2,1.25),P2(KX,.98)],'yuru',{yon:pi,hiz:.9});const tk=ben.an;ben.kadar(tk+1.5,'dur2').git([P2(KX,-.86)],'agir',{yon:pi,hiz:1.1});const tc=ben.an;ben.kadar(90,'dur2');
  const kapiAc=t=>yum(tk+.25,tk+1.5,t)*1.9;ben.el('R',w3(.36,1.12,.12),tk+.05,tk+.55,{gir:.35,cik:.5,kutup:[-.4,-.7,0]});
  // Halk: üç sıra; kimi çırpar, kimi kolunu ya da meşalesini kaldırır
  const kalabalik=[
    ['arif',-2.7,-4.3,'alkis'],['imam',-1.5,-4.75,'dua'],['nine',.95,-4.45,'dua'],['bekir',2.15,-4.25,'yumruk'],['aga1',-3.7,-5.15,'mesale'],['dursun',-1.95,-5.75,'alkis'],['aga2',1.6,-5.65,'alkis'],['aga4',3.2,-5.3,'mesale'],
    ['hacer',-2.2,-6.1,'alkis',0x8d9a86],['aga3',.45,-6.55,'kol'],['aga1',2.55,-6.8,'alkis',0xa8a08c],['aga4',-1.15,-7.1,'mesale',0x9aa3b0],['aga2',-3.5,-6.9,'kol',0xb0a48e],
    ['dursun',3.9,-7.4,'alkis',0x9c8f80],['arif',-4.7,-4.5,'kol',0xa7b0a2],['bekir',-4.8,-6.3,'alkis',0xb8a690],['aga3',5.4,-4.1,'alkis',0x9aa38f]
  ].filter(([a])=>a!==gm||gt).map(k=>yok.has(k[0])?['aga2',k[1],k[2],k[3],0x8f8a7c]:k);
  const T0=tk+.9;let mn=0;const mesale=[];
  kalabalik.forEach(([kim,x,z,is,ton],i)=>{
    const o=h.rol(kim,{ad:'h'+i,x:SX+x,z,yon:Math.atan2(-x*.75,-z),klip:['dur2','dinle','dur2','tedirgin'][i%4],ton,olcek:.97+.05*((i*37%10)/10)}),f=5.6+(i*13%7)*.33,e=i*1.7,son=1e9,t0=T0+.25+(i*29%11)*.09;
    o.dur(90,['dur2','dur','dur2'][i%3],{bas:i*1.3%8});
    const yan=(y,fn)=>(t,q)=>{const a=fn(t);return yanimda(o,{ileri:a[0],yan:y==='L'?a[1]:-a[1],yuk:a[2]})(t,q);};
    o.kayY=t=>{const w=yum(t0,t0+.8,t)*(is==='dua'?.0:is==='mesale'?.4:1);return .028*w*Math.abs(Math.sin(t*4.1+e));};
    if(is==='alkis')for(const y of ['L','R'])o.el(y,yan(y,t=>[.40,.030+.11*Math.abs(Math.sin(t*f+e)),1.40+.03*Math.sin(t*1.3+e)]),t0,son,{gir:.5,kutup:[y==='L'?.35:-.35,-1,-.2]}).kavra(y,t0,son,{guc:.35,ac:true});
    if(is==='kol')for(const y of ['L','R'])o.el(y,yan(y,t=>[.12+.05*Math.sin(t*3.7+e),.30+.05*Math.sin(t*4.4+e),1.96+.07*Math.sin(t*5.1+e)]),t0,son,{gir:.6,kutup:[y==='L'?.8:-.8,-.2,0]}).kavra(y,t0,son,{guc:.4,ac:true});
    if(is==='yumruk')o.el('R',yan('R',t=>[.16,.26,1.90+.13*Math.sin(t*5.6+e)]),t0,son,{gir:.5,kutup:[-.8,-.3,0]}).kavra('R',t0,son,{guc:1});
    if(is==='dua')for(const y of ['L','R'])o.el(y,yan(y,t=>[.27,.13,1.33+.02*Math.sin(t*1.6+e)]),t0+.4,son,{gir:1.1,kutup:[y==='L'?.7:-.7,-.7,0]}).kavra(y,t0,son,{guc:.25,ac:true});
    if(is==='mesale'){o.el('R',yan('R',t=>[.24,.27,1.42+.42*yum(t0,t0+.7,t)+.05*Math.sin(t*3.2+e)*yum(t0,t0+.7,t)]),-5,son,{gir:.1,kutup:[-.7,-.6,0]}).kavra('R',-5,son,{guc:1});const n=mn++;h.esya('mesale#'+n,[[-1,elde(o,'R',{dik:true,kay:[0,-.01,0]})]]);mesale.push('mesale#'+n);}
    o.bak(ben,tk+.4+(i%5)*.13,1e9,{guc:.8,gir:.7});
  });
  // Jandarma mahkûmu götürür: önde Rıza, arkada bir er
  const tg=tc+3.2,giz=SX-9.2,rz=h.rol('riza',{x:giz+1.2,z:-2.35,yon:pi/2}),mh=h.rol(gm,{ad:'mahkum',x:giz,z:-2.45,yon:pi/2,ton:gt}),er=h.rol('baba',{ad:'er',x:giz-.80,z:-2.2,yon:pi/2});
  for(const [o,d,z] of [[rz,1.25,-2.35],[mh,0,-2.45],[er,-.80,-2.2]]){o.gorun([tg-.4,1e9]);o.kadar(tg,'dur').git([[SX-4,z],[SX-.35+d,z]],'yuru',{yon:pi/2,hiz:.92}).kadar(tg+10.0,'dur2').git([[SX+4,z-.1],[SX+11,z-.6]],'yuru',{hiz:.92,dur:false});}
  const tm=mh.adim.at(-2)?.t0??tg+8;for(const [y,q] of [['L',.05],['R',-.05]])mh.el(y,(t,a)=>yanimda(mh,{ileri:.27,yan:q,yuk:.98})(t,a),-5,1e9,{gir:.1,kutup:[y==='L'?.8:-.8,-.5,0]}).kavra(y,-5,1e9,{guc:.8});
  mh.bak(ben,tm-1.2,tm+3.4,{gir:.8});er.el('R',(t,a)=>{const p=a.yer(mh);return new V(p.x-.10,p.y+1.13,p.z+.21);},tg,1e9,{gir:.3,guc:.8,kutup:[-.6,-.7,0]});ben.bak(mh,tm-2.4,tm+4.2,{gir:.9});
  // Alkışlamayan: çınarın altında, ışığın kıyısında
  const ts=tg+11.2,sel=h.rol('selim45',{ad:'selim',x:SX+4.9,z:-8.0,yon:Math.atan2(-4.9,7.2),klip:'dur2'});sel.dur(ts+4.4,'dur2',{bas:3}).git([P2(6.0,-11.2),P2(8.6,-14.4)],'agir',{hiz:1.05,dur:false});sel.bak(ben,0,ts+4.2);
  const sn=ts+7.2;ben.el('R',(t,a)=>yanimda(ben,{ileri:.2,yan:-.30,yuk:1.72+.03*Math.sin(t*5)})(t,a),sn+.8,sn+3.6,{gir:.8,cik:.9,kutup:[-.7,-.5,0]}).kavra('R',sn+.8,sn+3.6,{guc:.2,ac:true});

  h.soz(1.0,`${22+gun} Ocak 1943. Savcının mührü daha kurumamıştı.`,3.6);h.soz(tv+.7,`Suçlu bulunmuştu: ${mahkumAd}. Köy günler sonra ilk kez gece sokaktaydı.`,4.2);h.soz(tc+.3,'“Allah senden razı olsun müfettiş!”',3.0);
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
  for(const o of h.roller){await nefes();s.beden(o);}for(const o of h.esyalar)o.nesne=s.esya(o.tur);

  // --- Oynatma ---
  let t=0,once=-1,sesNo=0,sozN=null;const K=new T.PerspectiveCamera(),q=new V(),odak=new V(),L=new V();
  const S={
    kok,sure:h.sure,film:h,
    get t(){return t;},set t(v){t=v;once=v;sesNo=h.sesler.findIndex(a=>a.t>v);if(sesNo<0)sesNo=h.sesler.length;},get bitti(){return t>=h.sure;},
    /** Alkışın gücü: kapalı kapının ardından boğuk, eşikte tam */
    get halk(){return (.10+.12*yum(tv-1,tv+.5,t))*(1-yum(tk+.3,tk+1.6,t))+.85*yum(tk+.3,tk+2.6,t)*(1-.55*yum(tm-1.4,tm,t)*(1-yum(tm+3,tm+4.4,t)))*(1-.6*yum(ts,ts+1.2,t)*(1-yum(ts+5.5,ts+7,t)))*(1-yum(h.sure-2.2,h.sure,t));},
    get ic(){return t<tk-.5?1:0;},get kara(){return Math.max(1-yum(.2,1.6,t),yum(h.sure-2.0,h.sure-.3,t));},
    update(dt){
      t=Math.min(h.sure,t+dt);zaman.dalga.set([0,0,0,2]);zaman.ayar[0]=0;zaman.ayar[1]=0;
      s.oyna(h,t);kapi.rotation.y=-kapiAc(t);esik.intensity=20*kapiAc(t)/1.9;dolgu.intensity=10*kapiAc(t)/1.9;
      for(let i=0;i<3;i++){const n=mesale[i]&&s.esya(mesale[i]);if(n)mes[i].position.set(n.position.x-SX,n.position.y+.72,n.position.z);mes[i].intensity=n?10*(1+.10*Math.sin(t*(13+i*3))+.08*Math.sin(t*(29+i))):0;}
      const c=kamera.oku(h,t);K.position.copy(c.p);K.lookAt(c.h);camera.position.copy(c.p);camera.quaternion.copy(K.quaternion);if(camera.fov!==c.fov){camera.fov=c.fov;camera.updateProjectionMatrix();}
      while(sesNo<h.sesler.length&&h.sesler[sesNo].t<=t){const a=h.sesler[sesNo++];if(a.t<=once)continue;let g=a.guc??1;if(a.yer){const u=q.set(...a.yer).distanceTo(camera.position);if(u>14)continue;g/=1+(u/4)**1.6;if(a.tur==='adim'&&t>tk)g*=.5;}ses(a.tur,{yuzey:a.yuzey==='kar'?'tas':a.yuzey,guc:g});}
      once=t;
      const m2=h.sozler.find(a=>t>=a.t&&t<a.t+a.sure);if(m2!==sozN){sozN=m2;if(m2)soyle('',m2.metin,m2.sure);}
    },
    /** Gölge düşüren tek ışık: içeride masa lambası, dışarıda ortadaki meşale */
    isik(l){
      if(t<tk-.5){l.position.set(...w3(MX-.45,1.62,MZ-.35));l.color.setHex(0xffc27e);l.intensity=8*(1+.01*Math.sin(t*9));l.distance=9;return;}
      const n=s.esya(mesale[1]??mesale[0]);L.copy(n.position);L.y+=.78;l.position.copy(L);l.color.setHex(0xff9a42);l.intensity=21*(1+.07*Math.sin(t*17)+.05*Math.sin(t*31));l.distance=17;
    },
    golgeCiz(renderer){const o=s.yer(t<tc?ben:t<ts?mh:sel);golge.ciz(renderer,odak.set(o.x,0,Math.max(-5,o.z-1.5)));},
    temizle(){s.temizle();kok.visible=false;kok.traverse(o=>o.geometry?.dispose());kok.removeFromParent();for(const {l} of isiklar)l.intensity=0;zaman.dalga[3]=0;}
  };
  return S;
}
