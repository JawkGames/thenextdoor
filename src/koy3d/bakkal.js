import {yasam} from './donem.js';
import {kandil} from './ates.js';
import {parcaIzleri} from './eskime.js';
import * as T from 'three';
import {tahtaCak} from './yikinti.js';
import {yagmurluCamMateryali} from './shaderler.js';
import {worldBoxGeo,zar} from './geometri.js';
import {yikikTavan,yikikYuzey,dokuntu,devrikSoba,bosCuval,camKirigi,kirikCam,kagitlar,aglar,otlar,sarkikTabela,egik,kirikFici,kirikSandik} from './harabe.js';

export async function bakkalKur({nefes,isik,scene,mats,uniforms,box,cyl,mesh,block,ridge,tabelaUret,registerMat,disTas,disTuglaSiva,disKiris,disPencere,kit,esya,cati,dis}){
  // Sıva 1936'da sağlam ve badanalı, bugün dökülmüş: altından tuğla görünür
  const sivali=(...a)=>{kit.donem('ESKI').box(dis.sari,...a);kit.donem('SIMDI').box(disTuglaSiva,...a);kit.donem();};
  const minX=4.2,maxX=10.4,minZ=4.6,maxZ=10.6;
  const cx=(minX+maxX)*0.5,cz=(minZ+maxZ)*0.5;
  const w=maxX-minX,d=maxZ-minZ;
  const wallH=3.15;

  await nefes();
  // Zemin, tavan, kirişler ve çatı
  box(mats.dukkanZemin,cx,0.03,cz,w,0.08,d);
  // Çatının deliği tavanda da vardır: ikisi aynı ölçüden okunur
  const delik=[[-1.35,1.25,1.12],[1.9,-1.7,.62]],eskide=()=>kit.donem('ESKI'),bugun=()=>kit.donem('SIMDI'),hep=()=>kit.donem();
  eskide();box(disKiris,cx,wallH+0.06,cz,w+0.36,0.14,d+0.36,0,0,0,{yatay:true});
  bugun();yikikTavan(kit,mats,cx,wallH+.06,cz,w+.36,d+.36,{delik,tohum:4});hep();
  ridge(cx,wallH+0.14,cz,w,d,disKiris,delik);

  await nefes();
  // Arka (doğu), cekmece ve güney duvarları
  box(disTas,maxX,0.65,cz,0.24,1.30,d);
  sivali(maxX,2.20,cz,0.22,1.85,d);
  block(maxX,cz,0.24,d);

  box(disTas,cx,0.65,minZ,w,1.30,0.24);
  sivali(cx,2.20,minZ,w,1.85,0.22);
  block(cx,minZ,w,0.24);

  box(disTas,cx,0.65,maxZ,w,1.30,0.24);
  sivali(cx,2.20,maxZ,w,1.85,0.22);
  block(cx,maxZ,w,0.24);

  await nefes();
  // İç lambri ve tavan kirişleri
  box(mats.lambri,maxX-0.14,0.56,cz,0.08,1.08,d-0.2);
  box(mats.lambri,cx,0.56,minZ+0.14,w-0.2,1.08,0.08);
  box(mats.lambri,cx,0.56,maxZ-0.14,w-0.2,1.08,0.08);
  for(let z=minZ+0.9;z<maxZ;z+=1.4){
    box(disKiris,cx,wallH-0.10,z,w-0.1,0.18,0.16,0,0,0,{yatay:true});
  }

  await nefes();
  // Ön duvar (x = 4.2): Kapı (z = 7.6, genişlik 1.60m -> z∈[6.8, 8.4]) + vitrin penceresi (z = 5.65)
  // Güney duvar parçası (z ∈ [8.4, 10.6])
  box(disTas,minX,0.65,9.5,0.24,1.30,2.2);
  sivali(minX,2.20,9.5,0.22,1.85,2.2);
  block(minX,9.5,0.24,2.2);

  await nefes();
  // Kapı üstü lento ve söve (pencere/kiriş ahşabı, yatay damar)
  sivali(minX,2.76,7.6,0.22,0.78,1.6);
  box(disKiris,minX,2.38,7.6,0.34,0.14,1.72,0,0,0,{yatay:true});
  box(disKiris,minX,1.18,6.75,0.30,2.36,0.14);
  box(disKiris,minX,1.18,8.45,0.30,2.36,0.14);

  await nefes();
  // Vitrin penceresi bölümü (z ∈ [4.6, 6.8])
  box(disTas,minX,0.54,5.7,0.24,1.08,2.2);
  sivali(minX,2.80,5.7,0.22,0.70,2.2);
  box(disTas,minX,1.80,4.82,0.24,1.44,0.44);
  box(disTas,minX,1.80,6.58,0.24,1.44,0.44);
  block(minX,5.7,0.24,2.2);

  await nefes();
  // Vitrin doğraması (pencere ahşabı) ve yağmurlu cam
  box(disPencere,minX,1.10,5.7,0.36,0.09,1.52,0,0,0,{tile:1.5,yatay:true});
  box(disPencere,minX,2.48,5.7,0.32,0.10,1.52,0,0,0,{tile:1.5,yatay:true});
  for(const pz of [5.35,5.7,6.05])box(disPencere,minX,1.79,pz,0.08,1.32,0.045,0,0,0,{tile:1.5});
  for(const py of [1.54,2.04])box(disPencere,minX,py,5.7,0.08,0.045,1.34,0,0,0,{tile:1.5,yatay:true});
  eskide();const vitrinGlass=mesh(new T.PlaneGeometry(1.32,1.32),registerMat(yagmurluCamMateryali(uniforms)),minX-0.02,1.79,5.7);
  vitrinGlass.rotation.y=Math.PI/2;
  vitrinGlass.renderOrder=4;
  bugun();kirikCam(kit,mats,minX-.02,1.79,5.7,-Math.PI/2,1.32,1.32,{tohum:3});tahtaCak(kit,mats,[[minX-.12,1.79,5.7,-Math.PI/2,1.4,1.3]],8);camKirigi(kit,mats,minX+.5,5.7,.45,20,{tohum:4});hep();

  await nefes();
  // Ön sundurma, basamak ve ARİF'İN BAKKALI · KÖY ODASI tabelası
  box(disTas,minX-0.36,0.05,7.6,0.68,0.10,1.86);
  for(const pz of [5.0,8.7]){
    box(disKiris,minX-0.78,1.36,pz,0.14,2.72,0.14);
    block(minX-0.78,pz,0.18,0.18);
  }
  await nefes();
  // Kiremitli sundurma: saçak yola doğru iner
  eskide();kit.batch(cati.yuzey(4.5,4.5,1.28,.3),mats.kiremit,minX-1.12,2.72,6.85,0,-Math.PI/2);
  box(disKiris,minX-.5,2.8,6.85,1.2,.05,4.4,0,0,.3);
  bugun();yikikYuzey(kit,mats,4.5,1.28,.3,minX-1.12,2.72,6.85,-Math.PI/2,{delik:[[1.25,.5,.72],[-1.7,1.0,.4]],tohum:5});hep();
  for(let z=4.95;z<9;z+=.6)box(disKiris,minX-.5,2.74,z,1.24,.08,.07,0,0,.3,{yatay:true});
  eskide();box(disKiris,minX-0.82,2.39,6.85,0.08,0.38,3.76,0,0,0,{yatay:true});
  const signMat=tabelaUret('ARİF’İN BAKKALI',{stil:'tabela'});
  const signMesh=mesh(new T.PlaneGeometry(2.6,0.36),signMat,minX-0.866,2.39,6.85);
  signMesh.rotation.y=-Math.PI/2;
  bugun();sarkikTabela(kit,signMat,disKiris,minX-.88,2.42,6.85,-Math.PI/2,2.6,.36,.2);hep();

  await nefes();
  // Sundurma feneri
  eskide();box(mats.koyuDemir,minX-0.38,2.45,7.6,0.48,0.05,0.05);
  const porchFlame=kandil(kit.scene,mats,registerMat,uniforms,minX-.58,2.30,7.6,.18);
  const porchLight=new T.PointLight(0xff9438,14,9.5,1.72);
  porchLight.position.set(minX-0.66,2.24,7.6);hep();
  isik(porchLight,null);

  await nefes();
  // Açılır bakkal kapısı (menteşe minX, z=6.82 -> içeri +X'e doğru açılır)
  const hinge=new T.Group();
  hinge.position.set(minX,0,6.82);
  scene.add(hinge);
  function dPart(wP,hP,dP,m,x,y,z,uvOpts={}){
    const o=new T.Mesh(worldBoxGeo(wP,hP,dP,{tile:1.4,...uvOpts}),m);
    o.position.set(x,y,z);
    o.castShadow=true;
    o.receiveShadow=true;
    parcaIzleri(o.geometry,m,x,y,z,true);
    hinge.add(o);
    return o;
  }
  function dCyl(rT,rB,hC,m,x,y,z,rx=0,ry=0,rz=0){
    const o=new T.Mesh(new T.CylinderGeometry(rT,rB,hC,12),m);
    o.position.set(x,y,z);
    o.rotation.set(rx,ry,rz);
    o.castShadow=true;
    parcaIzleri(o.geometry,m,x,y,z,true);
    hinge.add(o);
    return o;
  }
  await nefes();
  // Kesintisiz dünya UV hizalamalı meşe kapı kanadı + üst pencere boşluğu (z ∈ [0.42, 1.14], y ∈ [1.46, 2.02])
  dPart(0.088,1.46,1.54,mats.dukkanKapi,0,0.73,0.78,{uOff:0,vOff:0});
  dPart(0.088,0.34,1.54,mats.dukkanKapi,0,2.19,0.78,{uOff:0,vOff:2.02});
  dPart(0.088,0.56,0.42,mats.dukkanKapi,0,1.74,0.21,{uOff:0,vOff:1.46});
  dPart(0.088,0.56,0.40,mats.dukkanKapi,0,1.74,1.34,{uOff:1.14,vOff:1.46});
  for(const sx of [-0.048,0.048]){
    dPart(0.028,2.34,0.12,mats.masaMese,sx,1.18,0.08);
    dPart(0.028,2.34,0.12,mats.masaMese,sx,1.18,1.48);
    for(const py of [0.14,1.44,2.04,2.30]){
      dPart(0.026,0.075,1.50,mats.masaMese,sx,py,0.78,{yatay:true});
    }
    // Pirinç kapı aynası, silindir mil ve kavranan kapı kolu
    dPart(0.014,0.22,0.05,mats.pirinc,sx*1.2,1.06,1.40);
    dCyl(0.012,0.012,0.048,mats.pirinc,sx*1.65,1.10,1.40,0,0,Math.PI/2);
    dCyl(0.011,0.010,0.14,mats.pirinc,sx*2.10,1.10,1.34,Math.PI/2);
  }
  await nefes();
  // Dövme demir menteşe lamaları
  for(const hy of [0.42,2.08]){
    for(const sx of [-0.056,0.056]){
      dPart(0.016,0.052,0.40,mats.koyuDemir,sx,hy,0.22,{yatay:true});
    }
  }
  await nefes();
  // Kapı cam penceresi üstte: tozlu kehribar buzlu cam + boyalı pencere çıtaları
  dPart(0.024,0.56,0.72,mats.kapiCam,0,1.74,0.78);
  dPart(0.056,0.56,0.036,disPencere,0,1.74,0.78,{tile:1.5});
  dPart(0.056,0.036,0.72,disPencere,0,1.74,0.78,{tile:1.5,yatay:true});

  await nefes();
  // --- İÇ MEKÂN MOBİLYALARI ---
  // Uzun bakkal tezgâhı (x = 7.4, z = 6.95)
  box(mats.masaMese,7.4,0.48,6.95,0.78,0.92,2.6,0,0,0,{tile:1.4});
  box(mats.masaMese,7.36,0.97,6.95,0.92,0.08,2.74,0,0,0,{tile:1.4,yatay:true});
  block(7.4,6.95,0.85,2.7);

  await nefes();
  // Tezgâh üstü: Arif'in Veresiye Defteri + pirinç terazi + tezgâh lambası
  const ledger=mesh(new T.BoxGeometry(0.32,0.035,0.44),mats.kitapBordo,7.14,1.03,6.85);
  ledger.rotation.y=0.18;
  ledger.castShadow=true;
  mesh(new T.BoxGeometry(0.28,0.012,0.40),mats.hesap,7.14,1.05,6.85).rotation.y=0.18;

  await nefes();
  // Pirinç terazi; bugün devrilmiş, kefeleri yerde
  eskide();
  cyl(mats.pirinc,7.25,1.06,7.65,0.08,0.10,0.08,12);
  cyl(mats.pirinc,7.25,1.25,7.65,0.015,0.02,0.34,8);
  box(mats.pirinc,7.25,1.41,7.65,0.02,0.02,0.34);
  for(const dz of [-0.15,0.15])cyl(mats.pirinc,7.25,1.28,7.65+dz,0.09,0.07,0.02,12);

  await nefes();
  // Tezgâh feneri (açılıp kapatılabilir)
  const shopLampBase=mesh(new T.CylinderGeometry(0.08,0.11,0.06,16),mats.pirinc,7.42,1.04,6.12);
  shopLampBase.castShadow=true;
  const shopFlame=kandil(kit.scene,mats,registerMat,uniforms,7.42,1.16,6.12,.18);
  const shopLight=new T.PointLight(0xffbe78,13,8.5,1.65);
  shopLight.position.set(7.2,1.48,6.35);
  bugun();cyl(mats.pasliDemir,7.3,1.05,7.6,.08,.1,.08,12,1.4,.4);cyl(mats.pasliDemir,7.42,1.035,7.42,.013,.018,.34,8,Math.PI/2,.5);
  for(const [x,y,z] of [[6.72,.085,7.02],[6.5,.085,7.5]])cyl(mats.pasliDemir,x,y,z,.09,.07,.02,14,.12);hep();
  isik(shopLight);

  await nefes();
  // Tezgâh altı zula sandığı (x = 6.95, z = 7.7)
  box(disKiris,6.92,0.22,7.75,0.46,0.36,0.62,0,0.12,0,{yatay:true});

  await nefes();
  // Doğu duvarı rafları + kavanozlar + un çuvalları
  box(mats.dolap,9.85,1.35,6.9,0.52,2.5,3.2);
  block(9.85,6.9,0.55,3.2);
  eskide();for(const y of [.28,.85,1.42,1.98])box(mats.masaMese,9.62,y,6.9,.42,.05,3.1,0,0,0,{tile:1.4,yatay:true});
  hep();for(const z of [5.36,6.4,7.42,8.44])box(mats.masaMese,9.62,1.18,z,.42,2.3,.045,0,0,0,{tile:1.4});
  demirbas();eskide();doldur();bugun();yagma();hep();

  await nefes();
  // Kuzey duvarda "VERESİYE YOKTUR" tebeşir tahtası
  eskide();box(mats.masaMese,7.85,2.02,4.73,0.96,0.44,0.04,0,0,0,{tile:1.4,yatay:true});
  const chalkMat=tabelaUret('VERESİYE\nYOKTUR',{stil:'tebesir',genislik:768,yukseklik:320});
  mesh(new T.PlaneGeometry(0.86,0.36),chalkMat,7.85,2.02,4.755);
  bugun();sarkikTabela(kit,chalkMat,mats.masaMese,7.85,2.02,4.755,0,.86,.36,.34,.03);hep();

  // İki zamanda da yerinde duran ağır dolap
  function demirbas(){
    const k=kit;
    k.box(mats.dolap,5.72,.44,4.95,1.9,.84,.44);k.box(mats.masaMese,5.72,.885,4.96,2.0,.05,.5,0,0,0,{yatay:true});k.block(5.72,4.95,1.9,.5);
    k.box(mats.masaMese,4.56,.5,5.7,.42,.94,1.44);k.block(4.56,5.7,.5,1.5);
  }
  // Bugün: yağmalanmış dükkân. Raf tahtaları düşmüş, mal yerine cam kırığı ve boş çuval kalmış.
  function yagma(){
    const k=kit,pi=Math.PI,r=zar(1945),o=mats.masaMese;
    for(const [y,a,b] of [[.28,5.36,8.44],[1.42,5.36,6.4],[1.98,7.42,8.44]])k.box(o,9.62,y,(a+b)/2,.42,.05,b-a,0,0,0,{tile:1.4,yatay:true});
    egik(k,o,[9.6,1.98,5.4],[9.42,1.47,6.36],.045,.4);egik(k,o,[9.6,1.42,6.44],[9.1,.12,7.3],.045,.4);egik(k,o,[9.6,.85,8.4],[9.55,.34,7.46],.045,.4);
    k.alt(8.7,.1,6.0,.7).box(o,0,0,0,1.2,.045,.4,.05,0,.03,{yatay:true});k.alt(8.55,.13,8.1,-.4).box(o,0,0,0,1.0,.045,.4,0,0,.05,{yatay:true});
    // Çekilip atılmış çekmeceler
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x=4.99+i*.485,y=.2+j*.26;if((i*3+j)%4===1){k.box(mats.komur,x,y,5.175,.43,.21,.01);continue;}k.box(o,x,y,5.18,.45,.23,.03,0,0,0,{yatay:true});}
    for(const [x,z,ry] of [[5.5,6.0,.5],[6.25,5.75,-.8]]){const e=k.alt(x,.07,z,ry);e.box(o,0,.02,0,.42,.02,.36);for(const s of [-1,1]){e.box(o,s*.21,.1,0,.02,.17,.36);e.box(o,0,.1,s*.18,.42,.17,.02,0,0,0,{yatay:true});}}
    k.box(o,5.4,1.42,4.86,1.25,.035,.27,0,0,-.04,{yatay:true});egik(k,o,[4.8,1.9,4.86],[6.55,1.46,4.92],.035,.26);
    for(const x of [-.86,.86])k.box(mats.pasliDemir,5.72+x,1.83,4.77,.02,.17,.02);
    // Kalan birkaç kap: paslı teneke, kırık küp, devrik sepet
    [[9.6,.305,5.7,'can_rusted',1.3],[9.62,.305,7.9,'can_rusted',1.2],[9.66,1.445,5.9,'can_rusted',1.1],[5.3,.91,4.95,'can_rusted',1.2]].forEach(([x,y,z,ad,s],i)=>k.model(ad,x,y,z,i*2,s,i%2?{rz:pi/2,}:{}));
    k.model('ceramic_pot',8.9,.2,6.9,1,.55,{rz:1.35});k.model('wicker_basket_01',6.3,.24,9.9,.8,1.1,{rz:1.5,renk:0x6d6152});k.model('metal_jug',7.0,.14,5.35,1.8,.9,{rz:1.5,renk:0x5c534a});
    k.model('wooden_broom',9.95,.12,9.0,1.9,1,{rx:1.45,renk:0x6d6152});k.model('oil_tin',6.62,.16,9.2,2,1.4,{rz:pi/2,renk:0x7a5a44});
    for(const [x,z,s,t] of [[7.6,5.15,1.1,1],[8.4,5.2,1,2],[9.5,8.75,1.15,3],[8.1,9.7,.95,4]])bosCuval(k,mats,x,z,{s,tohum:t});
    kirikFici(k,mats,6.7,10.0,{y:.07,tohum:3});kirikSandik(k,mats,8.3,10.05,{y:.07,tohum:5});
    camKirigi(k,mats,8.9,6.6,.8,46,{tohum:7});camKirigi(k,mats,7.4,7.7,.3,14,{y:1.015,tohum:8});kagitlar(k,mats,6.2,7.4,1.1,14,{tohum:9});kagitlar(k,mats,7.35,6.2,.3,3,{y:1.016,tohum:10});
    dokuntu(k,mats,cx-1.35,cz+1.3,1.25,{n:80,tavan:3.1,kiris:2,tohum:11});dokuntu(k,mats,cx+1.6,cz-1.7,.6,{n:26,tohum:12});
    aglar(k,mats,[[10.1,2.9,4.85,-pi*.75,1.1],[10.1,2.9,10.3,-pi*.25,1.2],[4.5,2.9,10.3,pi*.25,1.1],[9.4,2.2,5.35,-pi/2,.7],[4.6,2.4,4.9,pi*.75,.8]]);
    otlar(k,cx-1.3,cz+1.3,2,1.8,7,{y:.06,tohum:13,s:.8});otlar(k,4.6,8.9,.6,1.6,4,{y:.06,tohum:14,s:.8});
    for(let i=0;i<9;i++)k.box(mats.citAhsap,5+r()*4.6,.085,5.4+r()*4.6,.3+r()*.5,.02,.07,0,r()*6,(r()-.5)*.1,{yatay:true});
  }
  function doldur(){
    const E=esya,k=kit,pi=Math.PI;
    // Doğu duvarı: üç göz, dört kat
    const dogu=k.alt(9.6,0,6.9,-pi/2);
    [[.305,.52],[.875,.52],[1.445,.52],[2.005,.5]].forEach(([y,h],i)=>{for(const [a,b] of [[-1.52,-.53],[-.47,.49],[.55,1.52]])E.raf(dogu,a,b,y,h,.36,i);});
    for(let i=0;i<5;i++)k.model(i%2?'wicker_basket_01':'wicker_basket_02',9.66,2.62,5.7+i*.62,i*1.4,1.05,{parca:i%2?-1:0});
    // Kuzey duvarı: alçak dolap, üstünde iki raf
    const cekmece=k.alt(5.72,0,4.9,0);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x=4.99+i*.485,y=.2+j*.26;k.box(mats.masaMese,x,y,5.18,.45,.23,.03,0,0,0,{yatay:true});k.torna(mats.bronz,x,y,5.2,[[0,0],[.016,0],[.012,.01],[.02,.024],[0,.03]],12);k.batch(new T.PlaneGeometry(.12,.05),mats.kagit,x,y+.066,5.197);}
    for(const y of [1.42,1.92]){k.box(mats.masaMese,5.72,y,4.86,1.9,.035,.27,0,0,0,{yatay:true});for(const x of [-.86,0,.86]){k.box(mats.koyuDemir,5.72+x,y-.09,4.77,.02,.17,.02);k.box(mats.koyuDemir,5.72+x,y-.075,4.85,.018,.2,.018,.85);}}
    E.raf(cekmece,-.92,.92,.91,.46,.4,1);E.raf(k.alt(5.72,0,4.86,0),-.92,.92,1.44,.44,.22,2);E.raf(k.alt(5.72,0,4.86,0),-.92,.92,1.94,.46,.22,4);
    // Açık çuvallar tezgâh önünde ve cekmece duvarında
    for(const [x,z,s,c] of [[7.2,5.06,1,0xe9e2cf],[7.78,5.04,.94,0xb5622c],[8.32,5.1,1.02,0xc7a46a],[8.86,5.02,.92,0x5b6a35]]){E.cuval(k,x,.07,z,s,c);k.model('wooden_spoon',x+.05,.07+.5*s,z+.06,x*3,1.25,{rx:-.35});}
    k.block(8.0,5.05,2.2,.5);
    E.cuval(k,9.72,.07,8.9,1.05,0,{kapali:true});E.cuval(k,9.3,.07,8.76,.98,0,{kapali:true});E.cuval(k,9.6,.62,8.84,.86,0,{kapali:true});k.block(9.55,8.85,.9,.5);
    // Tezgâh üstü: şeker kavanozları, ekmek, tahta, sayı boncuğu, kesekâğıdı
    [[7.46,8.06,1.25,0xc23b3b],[7.62,7.9,1.15,0xd9a83a],[7.62,8.1,1.1,0x4f8a5a]].forEach(([x,z,s,c])=>E.kavanoz(k,x,1.01,z,s,c));
    k.model('wooden_cutting_board',7.52,1.01,5.86,pi/2,.95);
    for(let i=0;i<3;i++)k.model('hamburger_buns',7.5+(i%2)*.07,1.045,5.76+i*.11,i*1.3,1.75,{parca:i});
    k.box(mats.masaMese,7.05,1.02,6.36,.26,.02,.2,0,.2);for(let i=0;i<6;i++){k.cyl(mats.koyuDemir,7.05,1.05,6.28+i*.033,.0025,.0025,.24,5,0,.2,pi/2);for(let j=0;j<8;j++)k.batch(new T.SphereGeometry(.0125,8,6),j%2?mats.kirmiziRaptiye:mats.masaMese,6.955+j*.019+(j>4?.04:0),1.05,6.29+i*.033-(j-4)*.003);}
    k.model('brass_pan_01',7.58,1.01,6.62,1.2,.8);
    for(let i=0;i<9;i++)k.box(mats.kagit,7.62,1.014+i*.004,7.2,.24,.0035,.32,0,.1+i*.03);
    // Güney duvarı: fıçılar, elma ve nar sandığı, soğan sepeti
    for(const [x,s] of [[6.62,.92],[7.42,.98]]){k.model('wine_barrel_01',x,.07,10.12,x*2,s);k.block(x,10.12,.68,.7);}
    k.model('wooden_cutting_board',6.62,.88,10.1,.4,1);k.model('ceramic_pot',7.42,.93,10.1,2.2,.62);k.model('wooden_bowl_02',6.72,.92,10.06,0,1.3);
    k.model('wooden_crate_01',8.24,.07,10.2,.06,.98,{parca:1});k.block(8.24,10.2,.84,.46);
    for(let i=0;i<26;i++){const a=i%7,b=Math.floor(i/7)%2,t=Math.floor(i/14);k.model(i%5===4?'food_pomegranate_01':'food_apple_01',7.93+a*.103+(t%2)*.04,.3+t*.066,10.12+b*.13+(i%3)*.012,i*2.1,.95+.1*((i*7)%3)/3,{rx:(i%5-2)*.16});}
    k.model('wicker_basket_01',8.24,.07,9.72,.2,1.35);for(let i=0;i<22;i++)k.model(i%4===3?'sweet_potato':'yellow_onion',8.08+(i%5)*.075+(i%2)*.02,.1+Math.floor(i/10)*.058,9.6+Math.floor(i/5)%2*.1+(i%3)*.05,i*1.7,1.05,i%4===3?{rx:1.4}:{});
    // Güney duvarında rafta kumaş topları ve asılı aletler
    k.box(mats.masaMese,7.2,1.92,10.32,2.5,.04,.36,0,0,0,{yatay:true});for(const x of [6.1,7.2,8.3]){k.box(mats.koyuDemir,x,1.8,10.36,.02,.34,.02,-.78);k.box(mats.koyuDemir,x,1.78,10.46,.02,.26,.02);};
    [0x5a2a2a,0x2c3e55,0x6d6440,0x3d4a34,0x7a5a3a,0x4a3550].forEach((c,i)=>E.kumasTopu(k,6.42+(i%3)*.78,1.94+Math.floor(i/3)*.13,10.3,.68,.066,c));
    k.box(mats.masaMese,7.2,1.5,10.44,2.3,.09,.03,0,0,0,{yatay:true});
    k.model('handsaw_wood',6.35,1.22,10.4,pi/2,.85,{rz:0});k.model('wooden_axe',6.95,.98,10.38,0,.9);k.model('wooden_broom',8.62,.09,10.3,.2,1,{rx:.1});k.model('brass_pan_01',7.75,1.3,10.41,0,.9,{rx:-pi/2});k.model('cross_pein_hammer',7.32,1.2,10.41,pi/2,1.1);
    // Tavandan sarkanlar
    [[8.6,7.6,.62,'biber'],[8.72,7.6,.7,'biber'],[8.6,6.1,.55,'sarimsak'],[8.75,6.18,.6,'sogan'],[6.3,5.5,.52,'sucuk'],[6.42,5.5,.62,'sucuk'],[5.0,8.3,.5,'biber'],[8.6,9.0,.66,'sarimsak']].forEach(([x,z,b,t])=>E.dizi(k,x,3.02,z,b,t));
    k.model('wicker_basket_01',5.6,2.55,6.9,.7,1.05);for(const s of [-1,1])k.buk(mats.ip,[[5.6+s*.16,2.68,6.9],[5.6+s*.05,2.92,6.9],[5.6,3.04,6.9]],.005,4);
    k.model('brass_pot_02',6.7,2.5,8.98,.4,1,{rx:.2});k.cyl(mats.koyuDemir,6.7,2.84,8.98,.004,.004,.42,5);
    k.model('wooden_ladder',9.05,.07,7.95,-pi/2+.2,1.05);
    k.model('oil_tin',7.05,.07,8.62,.4,1.5);k.model('oil_tin',7.3,.07,8.6,1.9,1.5);k.model('wooden_bucket_01',4.72,.07,8.92,.4,.9);
    // Vitrin içi sergisi
    k.box(mats.masaMese,4.56,.98,5.7,.46,.05,1.5);E.raf(k.alt(4.56,0,5.7,-pi/2),-.68,.68,1.005,.5,.3,5);
  }

  await nefes();
  // --- KÖY ODASI KÖŞESİ: DÖKÜM SOBA & ÇAY MASASI (z ≈ 9.4) ---
  const sx=9.35,sz=9.55;
  block(sx,sz,0.75,0.75);bugun();devrikSoba(kit,mats,sx-.2,sz-.1,2.3,{tavan:wallH});eskide();
  cyl(mats.koyuDemir,sx,0.46,sz,0.26,0.29,0.82,16);
  cyl(mats.koyuDemir,sx,0.88,sz,0.29,0.24,0.08,16);
  cyl(mats.koyuDemir,sx,2.02,sz,0.07,0.07,2.24,12); // soba bacası
  // Soba yanında istiflenmiş odun kütükleri
  for(const [ox,oy,oz] of [[8.52,0.07,9.72],[8.66,0.07,9.74],[8.80,0.07,9.72],[8.59,0.19,9.73],[8.73,0.19,9.73],[8.66,0.31,9.73]]){
    cyl(mats.kabuk,ox,oy+.062,oz,.063,.068,.44,11,Math.PI/2,.14);
    cyl(mats.ahsap,ox-.031,oy+.062,oz-.219,.058,.058,.004,11,Math.PI/2,.14);
  }
  await nefes();
  // Parlayan köz penceresi
  const emberMesh=mesh(new T.BoxGeometry(0.06,0.16,0.20),mats.kozMat,sx-0.25,0.38,sz);
  emberMesh.rotation.y=0.2;
  const stoveLight=new T.PointLight(0xff7a34,4.2,4.4,1.8);
  stoveLight.position.set(sx-0.42,0.48,sz);
  isik(stoveLight);

  await nefes();
  // Yuvarlak çay masası, bakır sini, iki ince belli çay bardağı ve 3 ahşap tabure (sağ duvar köşesinde)
  const mtX=5.15,mtZ=9.65;
  cyl(mats.masaMese,mtX,0.56,mtZ,0.52,0.52,0.06,20);
  cyl(mats.masaMese,mtX,0.28,mtZ,0.09,0.14,0.52,12);
  cyl(mats.pirinc,mtX,0.60,mtZ,0.34,0.32,0.02,20); // bakır sini

  const teaGlassMat=registerMat(new T.MeshPhysicalMaterial({color:0x6d220a,roughness:0.12,metalness:0.05,transparent:true,opacity:0.86,clearcoat:1,envMapIntensity:1.1}));
  for(const [gx,gz] of [[mtX+0.16,mtZ+0.13],[mtX-0.16,mtZ-0.15]]){
    cyl(mats.kagit,gx,0.616,gz,0.042,0.032,0.012,14);
    const tulip=[[0,0],[.026,0],[.027,.007],[.032,.026],[.022,.06],[.03,.095],[.027,.096],[.019,.06],[.029,.025],[0,.009]];
    mesh(new T.LatheGeometry(tulip.map(p=>new T.Vector2(...p)),22),teaGlassMat,gx,.623,gz);
    cyl(mats.pirinc,gx,.718,gz,.03,.03,.002,18);
    box(mats.pirinc,gx+.014,.691,gz,.004,.122,.003,0,0,-.23);
  }
  {
  for(const [tx,tz] of [[mtX+.84,mtZ+.05],[mtX,mtZ-.86],[mtX+.66,mtZ-.66]])kit.model('wooden_stool_01',tx,.07,tz,tx*3,.92);
  }
  hep();block(mtX,mtZ,0.95,0.95);bugun();
  cyl(mats.masaMese,mtX-.1,.5,mtZ,.52,.52,.06,20,0,.5,1.28);cyl(mats.masaMese,mtX+.24,.4,mtZ+.1,.09,.14,.52,12,0,.5,1.28);cyl(mats.pasliDemir,mtX+.45,.1,mtZ-.6,.34,.32,.02,20,.1);
  kit.model('wooden_stool_01',mtX+.8,.26,mtZ-.1,1,.92,{rz:Math.PI/2,renk:0x6b5c4c});hep();

  let doorOpen=false;
  let bitisSesi=null;
  let shopLampOn=true;

  await nefes();
  // Anıda kepenk karardığında mevcut oyun durumunu değiştirmeden yalnızca ışığı kıs.
  function hatiraIsigi(guc){
    const level=guc??1;
    porchLight.intensity=14*level;
    porchFlame(level);
    const lit=guc===null?Number(shopLampOn):level;
    shopLight.intensity=14*lit;
    shopFlame(lit);
  }

  function update(t,dt){
    const target=doorOpen?Math.PI*0.52:0;
    hinge.rotation.y=T.MathUtils.damp(hinge.rotation.y,target,6.5,dt);
    if(bitisSesi&&Math.abs(hinge.rotation.y-target)<0.018){
      bitisSesi();bitisSesi=null;
    }
    const pulse=1+0.12*Math.sin(t*7.2)+0.08*Math.cos(t*13.1);
    stoveLight.intensity=3.4*pulse;
    mats.kozMat.emissiveIntensity=2.2*pulse*yasam.v;
  }

  function freeDoor(x,z){
    if(hinge.rotation.y<1.1&&Math.abs(x-minX)<0.42&&z>6.72&&z<8.48)return false;
    return true;
  }

  const interactables=[
    {
      id:'bakkal-kapi',
      pos:new T.Vector3(minX,1.25,7.6),
      maxDist:2.6,
      minDot:0.58,
      getLabel:()=>doorOpen?'E &ensp; Bakkal kapısını kapat':'E &ensp; Arif’in Bakkalı’nı aç',
      onUse:({ses})=>{
        doorOpen=!doorOpen;
        if(doorOpen)ses('kapi-ac');
        bitisSesi=()=>ses(doorOpen?'kapi-acildi':'kapi-kapa');
      }
    },
    {
      id:'bakkal-defter',
      pos:new T.Vector3(7.14,1.08,6.85),
      maxDist:2.4,
      minDot:0.72,
      getLabel:()=>'E &ensp; Veresiye defterini incele',
      onUse:({ui})=>ui.belgeAc('bakkal-defter')
    },
    {
      id:'bakkal-zula',
      pos:new T.Vector3(6.92,0.35,7.75),
      maxDist:2.4,
      minDot:0.68,
      getLabel:()=>'E &ensp; Tezgâh altı sandığı yokla',
      onUse:({ui})=>ui.belgeAc('bakkal-zula')
    },
    {
      id:'bakkal-lamba',enabled:()=>yasam.v>.5,
      pos:new T.Vector3(7.42,1.18,6.12),
      maxDist:2.5,
      minDot:0.72,
      getLabel:()=>shopLampOn?'E &ensp; Tezgâh lambasını söndür':'E &ensp; Tezgâh lambasını yak',
      onUse:({ses})=>{
        shopLampOn=!shopLampOn;
        hatiraIsigi(null);
        ses('dugme');
      }
    },
    {
      id:'bakkal-soba',
      pos:new T.Vector3(sx-0.25,0.55,sz),
      maxDist:2.4,
      minDot:0.68,
      getLabel:()=>'E &ensp; Devrilmiş sobaya bak',
      onUse:({ui})=>ui.gozlemGoster('Soba yan yatmış, boruları kopmuş. Külü yağmur suyuyla taş gibi katılaşmış.')
    }
  ];

  await nefes();
  return {
    door:hinge,
    hatiraIsigi,
    indoorBox:{minX,maxX,minZ,maxZ},
    setDoorOpen:v=>{doorOpen=Boolean(v);hinge.rotation.y=doorOpen?Math.PI*0.52:0;},
    update,
    freeDoor,
    interactables
  };
}
