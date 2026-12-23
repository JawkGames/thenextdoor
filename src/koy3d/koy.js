import * as T from 'three';
import './sis.js';
import './gecmis/zaman.js';
import {kandil,korYuzeyi} from './ates.js';
import {masaDetay,dukkanDetay} from './zanaat.js';
import {temaslar,yapraklar} from './peyzaj.js';
import {office} from './ofis.js';
import {ofisEsya} from './ofisEsya.js';
import {bakkalKur} from './bakkal.js';
import {yanikEvKur} from './yanikEv.js';
import {mezarlikKur} from './mezarlik.js';
import {camiKur} from './cami.js';
import {kahveKur} from './kahve.js';
import {demirciKur} from './demirci.js';
import {meydanKur} from './meydan.js';
import {evKur} from './evler.js';
import {yikintiKur,tahtaCak,moloz} from './yikinti.js';
import {yikikBesik} from './harabe.js';
import {donemMalzemesi,yasam} from './donem.js';
import {esyaKur} from './bakkalEsya.js';
import {dogaKur} from './doga.js';
import {catiAtolyesi} from './cati.js';
import {kitKur} from './kit.js';
import {isikHavuzu} from './isik.js';
import {modelAtolyesi} from './modeller.js';
import {zar} from './geometri.js';
import {YER,YAPI,BOLGE,SINIR,zeminY} from './yerlesim.js';
import {yaprakUygula,islakArnavutUygula,duvarEskitmeUygula,isikliPencereMateryali,gokyuzuMateryali,hacimselIsikMateryali} from './shaderler.js';

const V=T.Vector3,pi=Math.PI;
const oda=id=>BOLGE.find(b=>b.id===id);

/**
 * Dünyanın her sahnede ortak temeli: gök, ay, ortam ışığı, ışık havuzu ve tek hedefli lamba. Hemen kurulur.
 * Köyün kendisi koyuKur ile sonradan, arka planda gelir ve bu nesneyi tamamlar; o ana kadar kok görünmez.
 */
export function temelKur(scene,{mats,uniforms,registerMat}){
  const havuz=isikHavuzu(scene,9);
  // Yaprak malzemeleri yoldaki ormanla köyde ortaktır: rüzgârı ilk sahne derlenmeden alırlar
  yaprakUygula(mats.dalcik,uniforms,{guc:.05,boy:6});
  yaprakUygula(mats.ibre,uniforms,{guc:.10,boy:9});
  yaprakUygula(mats.servi,uniforms,{guc:.07,boy:8});
  yaprakUygula(mats.otObek,uniforms,{guc:.07,boy:.6});
  yaprakUygula(mats.sarmasik,uniforms,{guc:.012,boy:1});

  // --- Ay yönü ve gökyüzü ---
  const moonDir=new V(-0.32,0.36,-0.87).normalize();
  uniforms.uMoonDir.value.copy(moonDir);
  const skyMat=registerMat(gokyuzuMateryali(mats.geceSkyTex,moonDir,uniforms));
  const sky=new T.Mesh(new T.SphereGeometry(128,64,32,0,2*pi,0,pi*0.56),skyMat);scene.add(sky);
  sky.renderOrder=-2;
  scene.background=new T.Color(0x0b1520);
  scene.fog=new T.FogExp2(0x142536,0.02);

  const hemi=new T.HemisphereLight(0x557da3,0x161412,0.42);
  scene.add(hemi);
  const moon=new T.DirectionalLight(0x9ac6f5,2.25);
  moon.target.position.set(0,0,-10);
  moon.position.copy(moonDir).multiplyScalar(70).add(moon.target.position);
  moon.castShadow=true;
  Object.assign(moon.shadow.camera,{left:-46,right:46,top:46,bottom:-46,near:1,far:150});
  moon.shadow.mapSize.set(4096,4096);
  moon.shadow.normalBias=0.04;
  moon.shadow.bias=-0.0002;
  moon.shadow.autoUpdate=false;
  moon.shadow.needsUpdate=true;
  scene.add(moon,moon.target);

  const spot=new T.SpotLight(0xffbe62,0,5.5,0.96,0.72,1.65);scene.add(spot,spot.target);
  const kok=new T.Group();kok.name='koy';kok.visible=false;scene.add(kok);
  return {
    hazir:false,scene,kok,sky,moon,hemi,moonDir,havuz,spot,
    door:{rotation:{y:0}},kapilar:{},interactables:[],indoorBoxes:BOLGE.filter(b=>b.ic||b.catili),
    zeminY,update(){},setDoorOpen(){},free:()=>false
  };
}

/** Köyü kurar. nefes: kareler arasına bölünme noktası. ilerle(0..1) */
export async function koyuKur(temel,{mats,uniforms,tabelaUret,pbr,registerMat,registerTex,nefes,ilerle=()=>{}}){
  const {kok:scene,havuz,moon,spot}=temel;
  const rand=zar(1943),walls=[];
  // İki zaman: eski yalnız geçmişin ışığında, simdi yalnız dışında görünür
  const lib={mats,registerMat},eskiMal=donemMalzemesi(lib,'GECMIS_ESKI'),simdiMal=donemMalzemesi(lib,'GECMIS_SIMDI');
  const eskiKoy=new T.Group(),yikik=new T.Group();eskiKoy.visible=false;scene.add(eskiKoy,yikik);
  const donemler={ESKI:{grup:eskiKoy,cevir:eskiMal.cevir},SIMDI:{grup:yikik,cevir:simdiMal.cevir}};
  const modeller=modelAtolyesi({scene,registerMat,donemler});
  const {kit,bitirYavas:kitBitir}=kitKur({scene,modeller,isikHavuz:havuz,duvarlar:walls,donemler});
  const koy=kit(),cati=catiAtolyesi({mats});
  const {box,cyl,mesh,block,tools}=koy;
  korYuzeyi(mats.kozMat,mats.akis,uniforms.uTime);

  await nefes();
  // --- Dış duvar yüzeyleri: yağmur, kir ve zemin nemi hepsinde aynı kuraldan ---
  const disYuzey=(m,renk)=>{
    const y=m.clone();
    if(renk)y.color.setHex(renk);
    duvarEskitmeUygula(y,'dis',mats.patinaMask);
    return registerMat(y);
  };
  const disTas=disYuzey(mats.tas),disTuglaSiva=disYuzey(mats.tuglaSiva);
  const dis={tas:disTas,tugla:disTuglaSiva,siva:disYuzey(mats.siva),sariTas:disYuzey(mats.sariTas),yosunTas:disYuzey(mats.yosunTas),
    mavi:disYuzey(mats.maviSiva),sari:disYuzey(mats.sariSiva),kesme:disYuzey(mats.kesmeTas)};
  mats.kosetas=disYuzey(mats.kesmeTas,0x9a8f7f);
  duvarEskitmeUygula(mats.tuglaSiva,'ic',mats.patinaMask);
  const {kirisAhsap:disKiris,citAhsap:disCit,pencereAhsap:disPencere}=mats;
  const dark=mats.koyuDemir;
  const litMat=registerMat(isikliPencereMateryali(uniforms)),eskiLit=registerMat(isikliPencereMateryali(uniforms,true));
  await nefes();
  const zamanli=donem=>({koy:(ad,x,y,z,ry,s,ek)=>modeller.koy(ad,x,y,z,ry,s,{...ek,donem}),tak(){}});
  const eskiKit=kitKur({scene:eskiKoy,modeller:zamanli('ESKI'),isikHavuz:havuz,duvarlar:[]}),yikikKit=kitKur({scene:yikik,modeller:zamanli('SIMDI'),isikHavuz:havuz,duvarlar:[]});

  islakArnavutUygula(mats.arnavut,uniforms,mats.toprak.map,mats.toprak.normalMap);

  await nefes();
  // Beşik çatı + alın üçgeni + mertekler
  // Çatı iki zamanda da vardır: 1936'da sağlam, bugün delik deşik. delik: [x,z,yarıçap], yapının merkezine göre
  const catiKur=k=>(x,y,z,w,d,duvar=disKiris,delik=[[-w*.22,d*.12,Math.min(w,d)*.17]])=>{
    const h=cati.besik(k.donem('ESKI'),x,y,z,w,d,{egim:.5,sacak:.5,on:.48});
    yikikBesik(k.donem('SIMDI'),mats,x,y,z,w,d,{egim:.5,sacak:.5,on:.48,delik,tohum:Math.round(w*7+d*3)});k.donem();
    const shape=new T.Shape();
    shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(0,w/2*Math.tan(.5));shape.closePath();
    const g=new T.ExtrudeGeometry(shape,{depth:d-.04,bevelEnabled:false});g.translate(0,0,-(d-.04)/2);
    const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2,uv.getY(i)/2);
    k.batch(g,duvar,x,y,z);
    for(const s of [-1,1]){
      for(const f of [-1,1])k.box(disKiris,x+s*w*.25,y+h*.47,z+f*d*.5,w*.62,.12,.1,0,0,-s*.5,{yatay:true});
      k.box(disKiris,x+s*(w/2+.46),y-.235,z,.1,.15,d+1,0,0,0,{yatay:true});
      for(let j=z-d*.45;j<=z+d*.46;j+=.6)k.box(disKiris,x+s*(w/2+.2),y-.14,j,.6,.08,.08,0,0,-s*.5,{yatay:true});
    }
  };

  const esya=esyaKur({mats,registerMat,pbr});
  await nefes();
  // --- Evlerin yeri: ot, kaya ve çalı bu tabanlara girmez ---
  const D=pi/2;
  const evler=[
    [-13.4,9.8,D,{tas:dis.sariTas,siva:dis.mavi,sarmasik:1,sedir:true}],
    [-13.2,19.6,pi,{tas:dis.tas,siva:dis.siva,cumba:true,odun:true}],
    [13.8,20,pi,{tas:dis.yosunTas,siva:dis.sari,sarmasik:4,sedir:true}],
    [24.6,19.4,pi,{tas:dis.tas,siva:dis.siva,kat:1,odun:true}],
    [-25.6,16.4,D,{tas:dis.yosunTas,siva:dis.sari,sarmasik:2}],
    [-28.8,-8.6,D,{tas:dis.sariTas,siva:dis.tugla,kat:1,sarmasik:1,odun:true}],
    [24.6,7.8,pi,{tas:dis.sariTas,siva:dis.siva,sarmasik:4}],
    [23.2,-9.4,0,{tas:dis.yosunTas,siva:dis.mavi,odun:true,sedir:true}],
    [18.6,-22.6,-D,{tas:dis.tas,siva:dis.sari,sarmasik:1}],
    [28.8,-25.2,-D,{tas:dis.sariTas,siva:dis.siva,kat:1}],
    [22,-35.4,-D,{tas:dis.yosunTas,siva:dis.tugla,sarmasik:2,odun:true}],
    [-30.6,-15.9,D,{tas:dis.tas,siva:dis.mavi,kat:1}]
  ].map(([x,z,yon,o])=>({x,z,yon,o:{...o,w:o.w??6.4+rand()*1.3,d:o.d??5.6+rand()*.8}}));
  for(const {x,z,yon,o:{w,d}} of evler){
    const donuk=Math.abs(Math.sin(yon))>.5;
    YAPI.push([x,z,(donuk?d:w)+1.5,(donuk?w:d)+1.5]);
  }
  await nefes();
  const doga=await dogaKur({nefes,scene,kit:koy,mats,uniforms,registerMat,registerTex});
  await nefes();
  // --- GİRİLEBİLİR MEKÂNLAR: her biri kendi kitinde ---
  const mekan=async(id,kur,ek={})=>{
    await nefes();
    const k=kit(...YER[id]),ridge=catiKur(k);
    const m=await kur({nefes,...k,kit:k,scene:k.scene,ridge,mats,uniforms,tabelaUret,pbr,registerMat,registerTex,dis,esya,disTas,disTuglaSiva,disKiris,disPencere,cati,litMat,oda:oda(id),
      isik:(l,o=oda(id))=>k.isik(l,o),...ek});
    for(const i of m.interactables??[])i.pos=k.dunya(i.pos.x,i.pos.y,i.pos.z);
    return Object.assign(m,{kit:k,bos:(x,z)=>m.freeDoor?.(x-YER[id][0],z-YER[id][1])??true});
  };
  const officeCtrl=await mekan('ofis',office,{spot}),bakkal=await mekan('bakkal',bakkalKur),yanikEv=await mekan('yanik',yanikEvKur,{doga}),mezarlik=await mekan('mezarlik',mezarlikKur,{doga});
  ilerle(.35);await nefes();
  masaDetay({...officeCtrl.kit,mats,registerMat,registerTex});
  const oturma=ofisEsya({kit:officeCtrl.kit,mats,pbr,tabelaUret,oda:oda('ofis')});
  dukkanDetay({bakkal:bakkal.kit,yanik:yanikEv.kit,mats,tabelaUret});
  const cami=await mekan('cami',camiKur,{doga}),kahve=await mekan('kahve',kahveKur,{doga}),demirci=await mekan('demirci',demirciKur,{doga});
  ilerle(.55);

  await nefes();
  // --- EVLER ---
  const bacalar=[];
  const sarmasik=(tur,{on,yuk,w},k)=>{
    if(tur&1)doga.sarmasik(k,-w*.38,.1,on+.06,0,1.7,Math.min(yuk,4.4),.8);
    if(tur&2)doga.sarmasik(k,w/2+.04,.1,0,pi/2,2.4,yuk*.8,.7);
    if(tur&4)doga.sarmasik(k,-w/2-.04,.1,.6,-pi/2,2.6,yuk*.9,.7);
  };
  await nefes();
  // Bütün evler 1936'da sağlam, bugün yıkıktır.
  const YUZ=Object.fromEntries(Object.entries(dis).map(([ad,mal])=>[mal.uuid,{tas:'tas',tugla:'tuglaSiva',siva:'siva',sariTas:'sariTas',yosunTas:'yosunTas',mavi:'maviSiva',sari:'sariSiva',kesme:'kesmeTas'}[ad]]));
  for(const [i,{x,z,yon,o}] of evler.entries()){
    await nefes();
    const mal=(M,ad)=>M[YUZ[ad.uuid]],e=eskiKit.kit(x,z,yon),y=yikikKit.kit(x,z,yon);
    e.baca=p=>bacalar.push(p);
    await evKur(e,eskiMal,{nefes,...o,tas:mal(eskiMal,o.tas),siva:mal(eskiMal,o.siva),r:rand,litMat:eskiLit,cati:catiAtolyesi({mats:eskiMal}),sarmasik:0});
    if(rand()<.8)e.lamba(0xff9a42,9,8,0,2.4,o.d/2+1.5);
    kit(x,z,yon).block(0,0,o.w+.3,o.d+.4);
    yikintiKur(y,simdiMal,{w:o.w,d:o.d,tas:mal(simdiMal,o.tas),siva:mal(simdiMal,o.siva),tur:[1,0,2,1,0,1,2,1,1,0,2,0][i],tohum:i+3,cati:catiAtolyesi({mats:simdiMal})});
    if(o.sarmasik)sarmasik(o.sarmasik,{on:o.d/2,yuk:2.4,w:o.w},kit(x,z,yon));
    for(let j=0;j<3;j++)kit(x,z,yon).donem('SIMDI').model(j%2?'weed_plant_02':'shrub_04',(rand()-.5)*o.w*.6,.1,(rand()-.5)*o.d*.6,rand()*6,.7+rand()*.5);
  }
  {
    // Dükkân ve kamu yapıları ayakta kaldı: pencereler tahtalı, eşikler molozlu
    const y=yikikKit.kit();
    tahtaCak(y,simdiMal,[[-1.85,1.87,14.86,pi,1.42,1.46],[1.85,1.87,14.86,pi,1.42,1.46]],4);
    moloz(y,simdiMal,-3.9,14.2,{en:1.1,n:22,tohum:4});moloz(y,simdiMal,8.4,4.3,{en:1.2,tohum:5});moloz(y,simdiMal,8.9,-13.6,{en:1.3,tohum:6});moloz(y,simdiMal,-23.6,3.2,{en:1.4,tohum:7});
    moloz(y,simdiMal,-5.4,-16.6,{en:1.5,tohum:8});moloz(y,simdiMal,4.4,-2.9,{en:.9,n:16,tohum:9});
  }

  await nefes();ilerle(.65);
  // Müfettişlik çıkışı ön sol sundurma direği ve eşik
  box(disKiris,-2.35,1.52,14.22,0.22,3.04,0.22);
  box(disKiris,-1.25,2.72,14.22,2.40,0.18,0.20,0,0,0,{yatay:true});
  box(disKiris,-2.05,2.44,14.22,0.12,0.68,0.12,0,0,0.78);
  box(disTas,0,0.03,14.78,1.72,0.06,0.52,0,0,0,{pah:.02});

  const warm=(x,y,z,power,dist=7.5)=>koy.lamba(0xff8e36,power,dist,x,y,z);
  const ridge=catiKur(koy);

  await nefes();
  // --- MEYDAN KUYUSU (SARIKUYU) + HAREKETLİ ÇIKRIK VE KOVA ---
  const wx=1.15,wz=-1.55;
  block(wx,wz,2.25,2.25);
  for(let i=0;i<16;i++){
    const a=i*pi/8;
    const hVar=(rand()-0.5)*0.05;
    box(disTas,wx+Math.sin(a)*0.98,0.49+hVar,wz+Math.cos(a)*0.98,0.43,0.98,0.30,0,a);
    box(disTas,wx+Math.sin(a)*0.99,1.02,wz+Math.cos(a)*0.99,0.46,0.16,0.44,0,a);
  }
  await nefes();
  // Bileziğin kuzey iç yüzünde ve üstünde yedi bıçak izi.
  for(let i=0;i<7;i++){
    const x=wx-.15+i*.047,wide=i===0?.016:.007,angle=.12*Math.sin(i*8.31);
    box(mats.komur,x,1.101,wz-.846,wide,.003,.153,0,angle);
    box(mats.komur,x-.079*Math.sin(angle),1.055,wz-.768,wide,.091,.005,0,0,.067);
    box(mats.cakil,x+.006,1.102,wz-.847,.003,.002,.147,0,angle);
  }
  for(let i=0;i<26;i++){
    const a=i*2.4;
    tools.tas(mats.cakil,wx+1.2*Math.cos(a),.03,wz+1.2*Math.sin(a),.11,.07,.15,a);
  }
  cyl(mats.kuyuSuyu,wx,0.72,wz,0.88,0.88,0.05,32);

  for(const s of [-1,1]){
    box(disKiris,wx+s*1.04,1.68,wz,0.16,2.45,0.16);
    box(disKiris,wx+s*0.86,2.48,wz,0.10,0.52,0.10,0,0,s*0.72);
  }
  ridge(wx,2.80,wz,2.45,1.62,disKiris,[[-.7,.3,.55],[.8,-.5,.3]]);

  for(const s of [-1,1]){
    const x=wx+s*1.04;
    for(const y of [1.24,1.34,1.86,2.1,2.66]){
      box(dark,x,y,wz,.177,.047,.18);
      cyl(mats.bronz,x,y,wz+.092,.014,.014,.012,8,pi/2);
    }
    cyl(dark,x+s*.09,1.98,wz,.147,.147,.047,20,0,0,pi/2);
    tools.halka(mats.bronz,x+s*.116,1.98,wz,.108,.012,0,pi/2);
  }
  await nefes();
  // Dönen çıkrık tamburu ve demir kol
  const crankGroup=new T.Group();
  crankGroup.position.set(wx,1.98,wz);
  scene.add(crankGroup);
  function cMesh(g,m,x,y,z,rz=0){
    const o=new T.Mesh(g,m);
    o.position.set(x,y,z);
    o.rotation.z=rz;
    o.castShadow=true;
    crankGroup.add(o);
    return o;
  }
  cMesh(new T.CylinderGeometry(0.085,0.085,2.24,14),disKiris,0,0,0,pi/2);
  cMesh(new T.CylinderGeometry(0.105,0.105,0.36,14),mats.ip,0,0,0,pi/2);
  const winding=[];
  for(let i=0;i<=150;i++){
    const a=i/150*pi*24;
    winding.push(new V(-.18+i*.0024,Math.cos(a)*.107,Math.sin(a)*.107));
  }
  cMesh(new T.TubeGeometry(new T.CatmullRomCurve3(winding),156,.014,6),mats.ip,0,0,0);
  cMesh(new T.BoxGeometry(0.22,0.04,0.04),dark,1.20,0,0);
  cMesh(new T.BoxGeometry(0.04,0.22,0.04),dark,1.30,-0.10,0);
  cMesh(new T.BoxGeometry(0.16,0.045,0.045),dark,1.38,-0.20,0);

  await nefes();
  // Kuyuya inen kova ve halat
  const bucketGroup=new T.Group();
  bucketGroup.position.set(wx,0,wz);
  scene.add(bucketGroup);
  const ropeDrop=new T.Mesh(new T.CylinderGeometry(.016,.016,1,12),mats.ip);
  ropeDrop.position.set(0,1.52,0);
  bucketGroup.add(ropeDrop);
  const bucketBody=new T.Mesh(new T.LatheGeometry([[0,-.14],[.14,-.14],[.18,.14],[.166,.14],[.13,-.12],[0,-.12]].map(v=>new T.Vector2(...v)),16),disCit);
  bucketBody.position.set(0,1.06,0);
  bucketBody.castShadow=true;
  const bucketHoop=new T.Mesh(new T.CylinderGeometry(0.185,0.185,0.03,14),dark);
  bucketHoop.position.set(0,1.14,0);
  const rim=new T.Mesh(new T.TorusGeometry(.177,.008,6,24),mats.bronz);
  rim.position.y=1.2;rim.rotation.x=pi/2;
  const lowerHoop=new T.Mesh(new T.CylinderGeometry(.155,.15,.029,16),dark);
  lowerHoop.position.y=.965;
  const handle=new T.Mesh(new T.TorusGeometry(.181,.009,6,24,pi),dark);
  handle.position.y=1.171;
  const water=new T.Mesh(new T.CircleGeometry(.154,24),mats.kuyuSuyu);
  water.position.y=1.129;water.rotation.x=-pi/2;
  bucketGroup.add(bucketBody,bucketHoop,rim,lowerHoop,handle,water);

  await nefes();
  // Kuyu feneri
  const lx=wx-1.08,ly=1.96,lz=wz+0.68;
  uniforms.uWellLightPos.value.set(lx,ly,lz);
  koy.donem('ESKI');box(dark,wx-0.96,2.26,wz+0.36,0.12,0.06,0.68);
  cyl(dark,lx,ly+0.16,lz,0.11,0.03,0.12,12);
  cyl(dark,lx,ly-0.14,lz,0.10,0.11,0.06,12);
  kandil(koy.scene,mats,registerMat,uniforms,lx,ly,lz,.22);
  warm(lx,ly,lz,18,12.5);
  const wellHaloMat=registerMat(hacimselIsikMateryali(0xff9b44,0.075));
  const wellHalo=mesh(new T.SphereGeometry(0.85,16,12),wellHaloMat,lx,ly,lz);
  wellHalo.renderOrder=5;yasam.gorunur(wellHalo);

  for(let i=0;i<4;i++){
    const a=i*pi/2;
    cyl(dark,lx+.068*Math.cos(a),ly,lz+.068*Math.sin(a),.006,.006,.255,7);
  }
  tools.halka(mats.bronz,lx,ly+.233,lz,.043,.006,0);koy.donem();
  await nefes();
  // --- KAVŞAK YÖN TABELASI ---
  const spX=2.55,spZ=2.75;
  box(disTas,spX,0.14,spZ,0.38,0.28,0.38);
  box(disKiris,spX,1.38,spZ,0.15,2.72,0.15);
  box(dark,spX,2.76,spZ,0.20,0.06,0.20);
  block(spX,spZ,0.36,0.36);
  for(const [sy,sry,stext] of [
    [2.52,.2,'ARİF’İN BAKKALI →'],
    [2.26,.12,'KAHVE →'],
    [2.0,-.24,'← 1936 YANIK EV'],
    [1.74,-.16,'← DEMİRCİ'],
    [1.48,.04,'↑ CAMİ · MEZARLIK']
  ]){
    const bnx=Math.sin(sry)*0.098,bnz=Math.cos(sry)*0.098;
    const lnx=Math.sin(sry)*0.124,lnz=Math.cos(sry)*0.124;
    const rnx=Math.sin(sry)*0.072,rnz=Math.cos(sry)*0.072;
    box(disCit,spX+bnx,sy,spZ+bnz,1.12,0.22,0.045,0,sry,0,{tile:1.4,yatay:true});
    const sm=tabelaUret(stext,{stil:'tahta',genislik:768,yukseklik:192});
    const f=mesh(new T.PlaneGeometry(1.06,0.19),sm,spX+lnx,sy,spZ+lnz);
    f.rotation.y=sry;
    // Arkadan okuyana ok ters yönü gösterir
    const ters=stext.startsWith('←')?stext.slice(2)+' →':stext.endsWith('→')?'← '+stext.slice(0,-2):stext.replace('↑','↓');
    const b=mesh(new T.PlaneGeometry(1.06,0.19),tabelaUret(ters,{stil:'tahta',genislik:768,yukseklik:192}),spX+rnx,sy,spZ+rnz);
    b.rotation.y=sry+pi;
  }


  await nefes();
  const meydan=await meydanKur({nefes,kit:koy,yeniKit:kit,mats,uniforms,dis,cati,doga,registerMat,registerTex,tabelaUret,scene,bacalar});

  await nefes();
  // --- KUYU & KÖY DÜNYA ETKİLEŞİMLERİ ---
  let wellCrankSpin=0;
  let wellRaised=false;
  let officeDoorOpen=false;
  let bitisSesi=null;

  const worldInteractables=[
    {
      id:'ofis-kapi',
      pos:new T.Vector3(0,1.35,15.0),
      maxDist:2.65,
      minDot:0.56,
      getLabel:()=>officeDoorOpen?'E &ensp; Müfettişlik kapısını kapat':'E &ensp; Müfettişlik kapısını aç',
      onUse:({ses})=>{
        officeDoorOpen=!officeDoorOpen;
        if(officeDoorOpen)ses('kapi-ac');
        bitisSesi=()=>ses(officeDoorOpen?'kapi-acildi':'kapi-kapa');
      }
    },
    {
      id:'kuyu-incele',
      pos:new T.Vector3(wx,1.35,wz),
      maxDist:2.8,
      minDot:0.65,
      getLabel:()=>'E &ensp; Kuyuyu incele ve çıkrığı çevir',
      onUse:({ses,ui})=>{
        wellRaised=!wellRaised;
        wellCrankSpin=1.45;
        ses('cikrik');
        ui.belgeAc('kuyu-centik');
      }
    },
    {
      id:'kavsak-tabela',
      pos:new T.Vector3(spX,2.02,spZ),
      maxDist:2.8,
      minDot:0.65,
      getLabel:()=>'E &ensp; Yön tabelasını oku',
      onUse:({ui})=>ui.gozlemGoster('Sağda bakkal ve kahve, solda yanık ev ile demirci. Dümdüz giden yol camiye ve mezarlığa çıkıyor.')
    }
  ];

  const yapilar=[officeCtrl,oturma,bakkal,yanikEv,mezarlik,cami,kahve,demirci,meydan];

  yapraklar({mesh,registerMat,registerTex});
  temaslar({mesh,registerMat,registerTex});
  await nefes();doga.bitir();
  await kitBitir(nefes);await eskiKit.bitirYavas(nefes);await yikikKit.bitirYavas(nefes);ilerle(.75);
  await modeller.kur(nefes,v=>ilerle(.75+.25*v));

  function update(t,dt){
    const prevDoor=officeCtrl.hinge.rotation.y;
    const doorTarget=officeDoorOpen?pi/2:0;
    if(Math.abs(prevDoor-doorTarget)>0.001){
      const stepD=dt*2.4;
      if(prevDoor<doorTarget)officeCtrl.hinge.rotation.y=Math.min(doorTarget,prevDoor+stepD);
      else officeCtrl.hinge.rotation.y=Math.max(doorTarget,prevDoor-stepD);
      if(Math.abs(officeCtrl.hinge.rotation.y-doorTarget)<0.002){
        officeCtrl.hinge.rotation.y=doorTarget;
        bitisSesi?.();bitisSesi=null;
        moon.shadow.needsUpdate=true;
      }
    }
    if(wellCrankSpin>0){
      wellCrankSpin=Math.max(0,wellCrankSpin-dt);
      crankGroup.rotation.x+=(wellRaised?1:-1)*dt*4.5;
    }
    const targetBucketY=wellRaised?0.42:0;
    bucketGroup.position.y=T.MathUtils.damp(bucketGroup.position.y,targetBucketY,4.5,dt);

    // Düğüm kovayla yükselir, ipin diğer ucu tamburda kalır.
    ropeDrop.scale.y=1.921-1.34-bucketGroup.position.y;
    ropeDrop.position.y=1.34+ropeDrop.scale.y*.5;

    for(const m of yapilar)m.update?.(t,dt);
  }

  const kapilar={bakkal,yanik:yanikEv,mezarlik,cami,kahve};
  function setDoorOpen(id,open){
    const v=Boolean(open);
    if(id==='ofis'||!id){
      officeDoorOpen=v;
      officeCtrl.hinge.rotation.y=v?pi/2:0;
      moon.shadow.needsUpdate=true;
    }else kapilar[id]?.setDoorOpen(v);
  }

  temel.interactables.push(...worldInteractables,...yapilar.flatMap(m=>m.interactables??[]));
  return Object.assign(temel,{
    hazir:true,
    door:officeCtrl.hinge,
    bakkalIsigi:bakkal.hatiraIsigi,
    kapilar:{ofis:[officeCtrl.hinge],bakkal:[bakkal.door],kahve:[kahve.door],cami:cami.kanatlar,yanik:[yanikEv.door],mezarlik:[mezarlik.door]},
    demirci,litMat,eskiKoy,yikik,
    officeCtrl,
    update,
    setDoorOpen,
    free:(x,z)=>{
      if(Math.abs(z-15)<0.39&&Math.abs(x)<0.8&&officeCtrl.hinge.rotation.y<1.48)return false;
      if(officeCtrl.hinge.rotation.y>1.48&&x>-0.99&&x<-0.32&&z<15.28&&z>13.42)return false;
      if(!yapilar.every(m=>m.bos?.(x,z)??true))return false;
      return x>SINIR.minX&&x<SINIR.maxX&&z>SINIR.minZ&&z<SINIR.maxZ&&!walls.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d);
    }
  });
}
