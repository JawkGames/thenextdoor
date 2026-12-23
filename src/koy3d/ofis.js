import {yasam} from './donem.js';
import {parcaIzleri} from './eskime.js';
import * as T from 'three';
import {yagmurluCamMateryali,hacimselIsikMateryali} from './shaderler.js';
import {worldBoxGeo} from './geometri.js';
import {yikikTavan,dokuntu,kirikCam,camKirigi,kagitlar,aglar,otlar} from './harabe.js';

export async function office({nefes,spot,kit,isik,scene,mats,uniforms,box,cyl,mesh,block,ridge,tabelaUret,registerMat,registerTex}){
  // Sıva 1936'da sağlam, bugün dökülmüş: altından tuğla görünür
  const sivali=(...a)=>{kit.donem('ESKI').box(mats.icSiva,...a);kit.donem('SIMDI').box(mats.tuglaSiva,...a);kit.donem();};
  const floorWood=mats.zeminMese;
  const beamWood=mats.kirisAhsap;
  const winWood=mats.pencereAhsap;
  const lambri=mats.lambri;
  const walnut=mats.masaMese;
  const brass=mats.pirinc;
  const iron=mats.koyuDemir;
  const leather=mats.deri;
  const cork=mats.mantar;
  const paper=mats.kagit;
  const mapPaper=mats.harita;

  function placeLabel(text,stil,w,h,x,y,z,ry=0){
    const mat=tabelaUret(text,{stil});
    const m=mesh(new T.PlaneGeometry(w,h),mat,x,y,z);
    m.rotation.y=ry;
    m.receiveShadow=true;
    return m;
  }

  await nefes();
  // Zemin ve tavan
  box(floorWood,0,0.02,18.5,6.0,0.08,7.0);
  const eskide=()=>kit.donem('ESKI'),bugun=()=>kit.donem('SIMDI'),hep=()=>kit.donem(),delik=[[1.75,2.0,1.0],[-1.9,-1.9,.55]];
  eskide();box(beamWood,0,3.30,18.5,6.46,0.16,7.38,0,0,0,{yatay:true});
  bugun();yikikTavan(kit,mats,0,3.30,18.5,6.46,7.38,{delik,tohum:7});dokuntu(kit,mats,1.7,20.3,1.05,{n:80,tavan:3.2,kiris:2,tohum:71});dokuntu(kit,mats,-1.9,16.4,.6,{n:26,tohum:72});
  kagitlar(kit,mats,.2,17.6,1.5,16,{tohum:73});aglar(kit,mats,[[2.7,2.8,15.4,-Math.PI*.25,1.1],[-2.7,2.8,21.6,Math.PI*.75,1.2],[-2.7,2.4,19.4,Math.PI/2,.8]]);otlar(kit,1.7,20.2,1.8,1.8,6,{y:.06,tohum:74,s:.8});hep();
  ridge(0,3.44,18.5,6.0,7.0,undefined,delik);

  await nefes();
  // Süpürgelikler
  box(walnut,0,0.112,21.798,5.56,0.13,0.055,0,0,0,{yatay:true});
  for(const s of [-1,1]){
    box(walnut,2.808*s,0.112,18.47,0.055,0.13,6.71,0,0,0,{yatay:true});
  }

  await nefes();
  // Arka duvar (z = 22)
  sivali(0,1.65,22.0,6.0,3.30,0.22);
  block(0,22.0,6.0,0.22);
  box(lambri,0,0.58,21.86,5.9,1.08,0.08);
  box(walnut,0,1.14,21.82,5.92,0.08,0.14,0,0,0,{yatay:true});
  for(let x=-2.4;x<=2.4;x+=1.2){
    box(walnut,x,0.60,21.84,0.07,1.02,0.06);
  }

  await nefes();
  // Sağ ve sol duvarlar + lambri + korkuluk pervazı + örümcek ağları
  for(const s of [-1,1]){
    sivali(3.0*s,1.65,18.5,0.22,3.30,7.0);
    block(3.0*s,18.5,0.22,7.0);
    box(lambri,2.87*s,0.58,18.5,0.08,1.08,6.94);
    box(walnut,2.82*s,1.14,18.5,0.14,0.08,6.96,0,0,0,{yatay:true});
    for(let z=15.7;z<=21.5;z+=1.15){
      box(walnut,2.85*s,0.60,z,0.06,1.02,0.07);
    }
    // Ön köşe dikey ahşap dikmeleri
    box(beamWood,2.78*s,1.64,15.16,0.18,3.26,0.20);
  }

  await nefes();
  // Tavan kirişleri + dövme demir köşe köşebentleri
  for(let z=15.55;z<22.0;z+=1.52){
    box(beamWood,0,3.12,z,6.0,0.22,0.18,0,0,0,{yatay:true});
    for(const s of [-1,1]){
      box(iron,2.72*s,3.02,z,0.26,0.05,0.21);
      box(iron,2.86*s,2.88,z,0.06,0.26,0.21);
    }
  }

  await nefes();
  // Köşe örümcek ağları
  for(const [x,y,z,rx,ry,rz] of [
    [-2.82,3.02,15.22,0.25,0.65,0],
    [2.82,3.02,15.22,0.25,-2.2,0],
    [-2.82,3.02,21.78,0.25,-0.75,0],
    [2.82,3.02,21.78,0.25,2.35,0]
  ]){
    const web=mesh(new T.PlaneGeometry(0.68,0.68),mats.orumcekAgi,x,y,z);
    web.rotation.set(rx,ry,rz);
  }

  await nefes();
  // Ön duvar: MÜFETTİŞLİK kapısı + iki adet yağmurlu pencere + ay ışığı hüzmeleri
  const rainGlassMat=registerMat(yagmurluCamMateryali(uniforms));
  const shaftMat=registerMat(hacimselIsikMateryali(0x6d9fd6,0.032));

  for(const s of [-1,1]){
    const x=s*1.85;
    block(x,15.0,2.3,0.22);
    sivali(x,0.55,15.0,2.3,1.10,0.22);
    box(lambri,x,0.56,15.10,2.24,1.06,0.06);
    box(walnut,x,.112,15.152,1.84,.13,.055,0,0,0,{yatay:true});
    box(walnut,x,1.10,15.12,2.26,0.08,0.14,0,0,0,{yatay:true});
    sivali(x,2.94,15.0,2.3,0.62,0.22);

    // Pencere söveleri, denizlik ve cam kayıtları (eskitilmiş boyalı pencere ahşabı)
    for(const k of [-1,1]){
      sivali(x+k*0.93,1.87,15.0,0.44,1.58,0.22);
      box(winWood,x+k*0.72,1.87,15.0,0.11,1.62,0.32,0,0,0,{tile:1.5});
      box(winWood,x,1.87+k*0.78,15.0,1.64,0.12,0.38,0,0,0,{tile:1.5,yatay:true});
    }
    box(winWood,x,1.10,15.04,1.72,0.09,0.44,0,0,0,{tile:1.5,yatay:true}); // derin pencere denizliği
    for(const j of [-0.36,0,0.36])box(winWood,x+j,1.87,15.0,0.045,1.48,0.09,0,0,0,{tile:1.5});
    for(const py of [1.48,1.87,2.26])box(winWood,x,py,15.0,1.46,0.045,0.09,0,0,0,{tile:1.5,yatay:true});

    // Yağmur damlalı şeffaf cam
    bugun();kirikCam(kit,mats,x,1.87,15.02,0,1.42,1.46,{tohum:75+s});camKirigi(kit,mats,x,15.6,.5,16,{tohum:78+s});eskide();
    const glass=mesh(new T.PlaneGeometry(1.42,1.46),rainGlassMat,x,1.87,15.02);
    glass.renderOrder=4;hep();

    // Pencere kapı sövesi yanları
    box(walnut,s*0.72,1.25,15.0,0.15,2.50,0.34,0,0,0,{tile:1.5});

    // Pencereden içeri süzülen soğuk ay ışığı dolgusu ve hafif hacimsel hüzme
    const winFill=new T.PointLight(0x5282b8,2.1,5.2,1.8);
    winFill.position.set(x,1.92,15.32);
    isik(winFill);

    const shaft=mesh(new T.CylinderGeometry(0.42,0.88,3.6,12,1,true),shaftMat,x+0.15,1.35,16.45);
    shaft.rotation.set(0.85,0,-0.16);
    shaft.renderOrder=5;
  }

  await nefes();
  // Kapı üstü duvar ve MÜFETTİŞLİK tabelası
  sivali(0,2.88,15.0,1.42,0.82,0.22);
  box(walnut,0,2.46,15.0,1.68,0.17,0.36,0,0,0,{tile:1.5,yatay:true});
  box(walnut,0,2.78,15.09,1.22,0.32,0.05,0,0,0,{tile:1.5,yatay:true});
  placeLabel('MÜFETTİŞLİK','emaye',1.12,0.25,0,2.78,15.125);

  await nefes();
  // Dışarı açılan kasetli koyu meşe kapı (menteşe x=-0.65, z=15)
  const hinge=new T.Group();
  scene.add(hinge);
  hinge.position.set(-0.65,0,15.0);
  function doorPart(m,x,y,z,w,h,d,uvOpts={}){
    const o=new T.Mesh(worldBoxGeo(w,h,d,{tile:1.4,...uvOpts}),m);
    o.castShadow=true;
    o.receiveShadow=true;
    o.position.set(x,y,z);
    parcaIzleri(o.geometry,m,x,y,z,true);
    hinge.add(o);
    return o;
  }
  function doorCyl(m,x,y,z,rT,rB,h,rx=0,ry=0,rz=0){
    const o=new T.Mesh(new T.CylinderGeometry(rT,rB,h,12),m);
    o.castShadow=true;
    o.receiveShadow=true;
    o.position.set(x,y,z);
    o.rotation.set(rx,ry,rz);
    parcaIzleri(o.geometry,m,x,y,z,true);
    hinge.add(o);
    return o;
  }
  doorPart(mats.kapiAhsap,0.65,1.22,0,1.30,2.42,0.088);
  for(const s of [-1,1]){
    for(const x of [0.10,0.65,1.20])doorPart(walnut,x,1.22,s*0.052,0.12,2.40,0.036);
    for(const y of [0.16,1.08,2.28])doorPart(walnut,0.65,y,s*0.056,1.28,0.14,0.042,{yatay:true});
    // İnce pirinç kilit aynası, silindir mil ve kavranan kapı kolu
    doorPart(brass,1.16,1.06,s*0.072,0.052,0.22,0.014);
    doorPart(iron,1.16,0.99,s*0.080,0.012,0.032,0.008);
    doorCyl(brass,1.16,1.10,s*0.098,0.013,0.013,0.054,Math.PI/2);
    doorCyl(brass,1.09,1.10,s*0.122,0.012,0.011,0.15,0,0,Math.PI/2);
    doorCyl(brass,1.02,1.10,s*0.122,0.014,0.014,0.016,0,0,Math.PI/2);
  }
  await nefes();
  // Dövme demir menteşe lamaları ve perçin başları
  for(const hy of [0.42,1.98]){
    for(const s of [-1,1]){
      doorPart(iron,0.24,hy,s*0.068,0.44,0.056,0.018,{yatay:true});
      for(const rx of [0.10,0.24,0.40]){
        doorCyl(iron,rx,hy,s*0.079,0.010,0.010,0.012,Math.PI/2);
      }
    }
  }

  await nefes();
  // --- MÜFETTİŞİN ÇALIŞMA MASASI (Sol orta plan) ---
  const dx=-1.52,dz=18.14;
  box(walnut,dx,0.85,dz,2.30,0.11,1.06);
  box(walnut,dx,0.81,dz,2.22,0.05,0.98);
  block(dx,dz,2.30,1.06);
  box(lambri,dx,0.56,dz+0.40,1.24,0.56,0.08);
  await nefes();
  // Masa alt çerçevesinde SARIKUYU • 1931 pirinç levhası
  box(walnut,dx,0.59,dz+0.46,1.26,0.34,0.04);
  placeLabel('SARIKUYU  •  1931','pirinc',1.18,0.27,dx,0.59,dz+0.485);

  await nefes();
  // Masa çekmece dolapları (3+3 çekmeceli)
  for(const s of [-1,1]){
    const px=dx+s*0.82;
    box(walnut,px,0.44,dz,0.54,0.78,0.90);
    box(lambri,px,0.06,dz,0.58,0.10,0.94); // taban süpürgeliği
    for(const dy of [0.22,0.45,0.68]){
      box(walnut,px,dy,dz+0.46,0.48,0.20,0.05);
      // Pirinç çekmece kulpu
      box(brass,px,dy,dz+0.50,0.15,0.018,0.018);
    }
  }

  await nefes();
  // Zümrüt yeşili deri sümen
  box(leather,dx+0.02,0.912,dz+0.08,1.22,0.014,0.70);


  await nefes();
  // Solda deri ciltli 4 üst üste kitap (yuvarlatılmış sırt + sayfa bloğu + kapak)
  const bookMats=[mats.kitapBordo,mats.kitapKahve,mats.kitapYesil,mats.kitapLacivert];
  for(let i=0;i<4;i++){
    const by=0.945+i*0.072;
    const bx=-2.36+0.015*(i%2);
    const bz=17.98+0.01*(i-1.5);
    const ry=0.14*i-0.12;
    const grp=new T.Group();
    grp.position.set(bx,by,bz);
    grp.rotation.y=ry;
    const cover=bookMats[i%bookMats.length];
    const topC=new T.Mesh(new T.BoxGeometry(0.32,0.010,0.42),cover);
    topC.position.y=0.028;
    const botC=new T.Mesh(new T.BoxGeometry(0.32,0.010,0.42),cover);
    botC.position.y=-0.028;
    const pages=new T.Mesh(new T.BoxGeometry(0.29,0.048,0.39),paper);
    pages.position.x=0.012;
    const spine=new T.Mesh(new T.CylinderGeometry(0.032,0.032,0.42,14),cover);
    spine.rotation.x=Math.PI/2;
    spine.position.x=-0.15;
    for(const o of [topC,botC,pages,spine]){
      o.castShadow=true;
      o.receiveShadow=true;
      grp.add(o);
    }
    for(const end of [-.155,-.122,.122,.155]){
      const band=new T.Mesh(new T.CylinderGeometry(.033,.033,.007,12),mats.bronz);
      band.position.set(-.15,0,end);band.rotation.x=Math.PI/2;grp.add(band);
    }
    scene.add(grp);
  }

  await nefes();
  // Mürekkep hokkası, dolma kalem ve küçük pirinç makas
  const inkBase=mesh(new T.CylinderGeometry(0.054,0.068,0.095,8),mats.murekkepCam,-1.08,0.96,18.22);
  inkBase.castShadow=true;
  cyl(brass,-1.08,1.02,18.22,0.034,0.038,0.024);
  box(walnut,-.906,0.92,18.38,0.013,0.013,0.22,0,0.58);
  box(brass,-.958,0.92,18.47,0.008,0.008,0.035,0,0.58);
  await nefes();
  // Pirinç makas detayı
  box(brass,-0.74,0.916,18.34,0.16,0.006,0.012,0,0.42);
  box(brass,-0.74,0.916,18.34,0.16,0.006,0.012,0,0.72);

  await nefes();
  // Masada porselen fincan tabağı ve Türk kahvesi fincanı
  const cupX=-0.56,cupZ=17.88;
  cyl(paper,cupX,0.912,cupZ,0.056,0.036,0.012,16);
  cyl(paper,cupX,0.946,cupZ,0.034,0.026,0.056,16);
  cyl(brass,cupX,0.973,cupZ,0.035,0.035,0.005,16);
  cyl(mats.koyuDemir,cupX,0.968,cupZ,0.029,0.029,0.006,14);

  await nefes();
  // Sol duvarda sarkaçlı antika duvar saati (02:15 yangın saati)
  const clkX=-2.82,clkY=2.05,clkZ=16.26;
  box(walnut,clkX,clkY,clkZ,0.14,0.92,0.40);
  box(walnut,clkX+0.01,clkY+0.50,clkZ,0.16,0.10,0.46,0,0,0,{yatay:true});
  box(walnut,clkX+0.01,clkY-0.50,clkZ,0.16,0.10,0.44,0,0,0,{yatay:true});
  cyl(paper,clkX+0.072,clkY+0.20,clkZ,0.14,0.14,0.02,24,0,0,Math.PI/2);
  cyl(brass,clkX+0.068,clkY+0.20,clkZ,0.152,0.152,0.015,24,0,0,Math.PI/2);
  box(iron,clkX+0.088,clkY+0.218,clkZ-0.039,0.006,0.095,0.010,-1.18,0,0);
  box(iron,clkX+0.088,clkY+0.20,clkZ-0.055,0.006,0.012,0.11,0,0,0);
  box(mats.sogukCam,clkX+0.077,clkY-0.14,clkZ,0.016,0.40,0.26);
  const pendulumGroup=new T.Group();
  pendulumGroup.position.set(clkX+0.097,clkY+0.04,clkZ);
  pendulumGroup.name='sarkac';scene.add(pendulumGroup);
  const pRod=new T.Mesh(new T.CylinderGeometry(0.006,0.006,0.32,8),brass);
  pRod.position.set(0,-0.16,0);
  const pBob=new T.Mesh(new T.CylinderGeometry(0.046,0.046,0.018,16),brass);
  pBob.rotation.z=Math.PI/2;
  pBob.position.set(0,-0.33,0);
  pendulumGroup.add(pRod,pBob);

  const lampX=-0.84,lampZ=17.98;
  const bankerProfile=[
    [0,0],[0.135,0],[0.135,0.014],[0.115,0.028],[0.095,0.038],[0.046,0.048],
    [.041,.057],[.032,.064],[.031,.077],[.037,.081],[.036,.092],[.023,.098],
    [.019,.115],[.025,.122],[.025,.129],[.018,.135],[.014,.28],[.014,.336],
    [.02,.339],[.02,.352],[.014,.357],[.014,.40],[0,.42]
  ].map(p=>new T.Vector2(p[0],p[1]));
  const bankerBase=mesh(new T.LatheGeometry(bankerProfile,28),brass,lampX,0.905,lampZ);
  bankerBase.castShadow=true;
  await nefes();
  // Kavisli pirinç boyun ve yan destek çatalı
  const neck=mesh(new T.TubeGeometry(new T.CatmullRomCurve3([
    new T.Vector3(lampX,1.30,lampZ),
    new T.Vector3(lampX,1.43,lampZ+0.02),
    new T.Vector3(lampX,1.46,lampZ+0.09),
    new T.Vector3(lampX,1.38,lampZ+0.12)
  ]),16,0.011,10),brass);
  neck.castShadow=true;
  box(brass,lampX,1.38,lampZ+0.10,0.38,0.022,0.028);
  await nefes();
  // Çekme zinciri
  cyl(brass,lampX+0.10,1.24,lampZ+0.06,0.004,0.004,0.18);
  mesh(new T.SphereGeometry(0.011,10,8),brass,lampX+0.10,1.15,lampZ+0.06);

  await nefes();
  // Ampul camı ortadan ısıtır: uçlara ve sırta doğru ışık söner
  const isi=document.createElement('canvas');isi.width=isi.height=128;
  {
    const c=isi.getContext('2d',{willReadFrequently:true}),g=c.createRadialGradient(64,64,4,64,64,72);
    c.fillStyle='#0b0b0b';c.fillRect(0,0,128,128);g.addColorStop(0,'#fff6d8');g.addColorStop(.3,'#a9a58a');g.addColorStop(.7,'#38362c');g.addColorStop(1,'#0b0b0b');
    c.fillStyle=g;c.fillRect(0,0,128,128);c.fillStyle='#0006';c.fillRect(0,0,128,5);c.fillRect(0,123,128,5);
  }
  const camIsisi=registerTex(new T.CanvasTexture(isi),true);
  const shadeMat=registerMat(new T.MeshPhysicalMaterial({
    color:0x156942,
    roughnessMap:mats.kir,
    clearcoatRoughnessMap:mats.kir,
    emissive:0x1c9a58,
    emissiveMap:camIsisi,
    emissiveIntensity:0.9,
    roughness:0.16,
    metalness:0.05,
    clearcoat:1.0,
    clearcoatRoughness:0.08,
    envMapIntensity:1.4,
    side:T.DoubleSide
  }));
  const shade=mesh(new T.CylinderGeometry(0.124,0.124,0.38,32,1,false,0,Math.PI),shadeMat,lampX,1.375,lampZ+0.10);
  shade.rotation.z=Math.PI/2;
  for(const side of [-1,1]){
    cyl(brass,lampX+side*.198,1.38,lampZ+.1,.019,.022,.016,16,0,0,Math.PI/2);
    cyl(iron,lampX+side*.209,1.38,lampZ+.1,.009,.009,.009,12,0,0,Math.PI/2);
    box(brass,lampX,1.375,lampZ+.10+side*.123,.381,.005,.006);
  }
  shade.castShadow=true;

  const bulbMat=registerMat(new T.MeshBasicMaterial({color:new T.Color(2.2,1.65,0.82)}));
  mesh(new T.SphereGeometry(0.036,14,10),bulbMat,lampX,1.345,lampZ+0.10);

  await nefes();
  // Tek hedefli ışık bütün sahnelerle ortaktır; köye varılınca bu masaya döner
  const spotYeri=kit.dunya(lampX,1.34,lampZ+0.11),spotHedef=kit.dunya(dx+0.05,0.90,dz+0.08);let spotBizde=false;
  function spotAl(){
    spotBizde=true;spot.color.setHex(0xffbe62);spot.distance=5.5;spot.angle=.96;spot.penumbra=.72;spot.decay=1.65;
    spot.position.copy(spotYeri);spot.target.position.copy(spotHedef);spot.target.updateMatrixWorld();lambaYaz();
  }

  const shadeFill=new T.PointLight(0x36a85c,1.35,2.2,1.8);
  shadeFill.position.set(lampX,1.42,lampZ+0.10);
  isik(shadeFill);

  await nefes();
  // --- SAĞ DUVAR: ECZA / DOSYA DOLABI & DELİL PANOSU ---
  box(walnut,2.46,0.56,17.88,0.74,1.06,2.52);
  box(walnut,2.42,1.10,17.88,0.82,0.07,2.60); // çıkıntılı üst tabla
  block(2.46,17.88,0.74,2.52);

  await nefes();
  // Hareketli üst orta çekmece (i=1, j=2 -> cy=0.88, cz=17.58)
  const drawerGroup=new T.Group();
  scene.add(drawerGroup);
  function dMesh(g,m,x,y,z){
    const o=new T.Mesh(g,m);
    o.position.set(x,y,z);
    o.castShadow=true;
    o.receiveShadow=true;
    parcaIzleri(g,m,x,y,z,true);
    drawerGroup.add(o);
    return o;
  }
  for(let i=0;i<4;i++){
    for(let j=0;j<3;j++){
      const cy=0.24+j*0.32,cz=16.99+i*0.59;
      if(i===1&&j===2){
        dMesh(worldBoxGeo(.08,.28,.54,{tile:2}),mats.dolap,2.065,cy,cz);
        dMesh(new T.BoxGeometry(0.03,0.052,0.16),brass,2.012,cy,cz);
        // Çekmece kasası ve içinde mühürlü 1936 Yangın Dosyası
        dMesh(new T.BoxGeometry(0.42,0.02,0.50),walnut,2.29,cy-0.11,cz);
        dMesh(new T.BoxGeometry(0.42,0.16,0.02),walnut,2.29,cy-0.02,cz-0.24);
        dMesh(new T.BoxGeometry(0.42,0.16,0.02),walnut,2.29,cy-0.02,cz+0.24);
        const folder=dMesh(new T.BoxGeometry(0.28,0.025,0.36),paper,2.24,cy-0.08,cz);
        folder.rotation.y=0.14;
        dMesh(new T.CylinderGeometry(0.028,0.028,0.012,12),mats.kirmiziRaptiye,2.20,cy-0.06,cz+0.08);
      }else{
        box(mats.dolap,2.065,cy,cz,0.08,0.28,0.54);
        box(brass,2.012,cy,cz,0.03,0.052,0.16);
        box(mats.bronz,2.016,cy+.078,cz,.018,.062,.18);
        box(paper,2.005,cy+.078,cz,.006,.043,.154);
        for(const dz of [-.22,.22])cyl(mats.bronz,2.021,cy,cz+dz,.009,.009,.014,9,0,0,Math.PI/2);
      }
    }
  }

  await nefes();
  // Delil Panosu (ceviz çerçeve + mantar zemin + sepya portreler + notlar + ip)
  box(walnut,2.80,2.05,17.88,0.12,1.56,2.68);
  box(cork,2.735,2.05,17.88,0.04,1.38,2.48);

  await nefes();
  // Panodan sökülenlerden kalan: birkaç raptiye, köşesi kopmuş kâğıtlar ve köyün eski paftası
  const pafta=mesh(new T.PlaneGeometry(.86,1.12),mapPaper,2.703,2.06,18.26);pafta.rotation.y=-Math.PI/2;
  for(const [y,z] of [[2.58,17.88],[2.58,18.64],[1.55,17.88]])mesh(new T.SphereGeometry(.014,8,8),brass,2.692,y,z);
  for(const [y,z,w,h,r] of [[2.52,17.10,.09,.06,.3],[2.10,17.30,.05,.07,-.4],[1.66,16.92,.10,.05,.2],[2.36,17.52,.06,.05,.7]]){
    const k=mesh(new T.PlaneGeometry(w,h),paper,2.704,y,z);k.rotation.set(0,-Math.PI/2,0);k.rotateZ(r);
    mesh(new T.SphereGeometry(.012,8,8),mats.kirmiziRaptiye,2.694,y+h*.2,z);
  }

  const bounce=new T.PointLight(0xffcb95,5.6,7);
  bounce.position.set(-.2,2.36,18.65);
  isik(bounce);
  const doorLight=new T.PointLight(0xffad71,6.1,5);
  doorLight.position.set(.52,2.17,16.94);isik(doorLight);
  await nefes();
  // Masa lambası köyün yaşadığı zamanda yanar; bugün gazı da ampulü de bitmiştir
  let titre=1;
  function lambaYaz(){
    const g=yasam.v;bounce.intensity=5.6*g;if(spotBizde)spot.intensity=3.85*g*titre;shadeFill.intensity=1.35*g;
    shadeMat.emissiveIntensity=.95*g;bulbMat.color.setRGB(.05+2.15*g,.045+1.6*g,.04+.78*g);
  }
  yasam.ekle(lambaYaz);

  let drawerOpen=false;
  function update(t,dt){
    const targetX=drawerOpen?-0.36:0;
    drawerGroup.position.x=T.MathUtils.damp(drawerGroup.position.x,targetX,9.5,dt);
    pendulumGroup.rotation.x=yasam.v>.5?Math.cos(performance.now()*.001*Math.PI)*.27:.02;
    if(yasam.v>0){titre=1+.012*Math.sin(t*3.1)+.008*Math.sin(t*5.2);lambaYaz();}
  }

  const interactables=[
    {
      id:'ofis-evrak',
      pos:new T.Vector3(-1.42,0.94,18.24),
      maxDist:2.65,
      minDot:0.70,
      getLabel:()=>'E &ensp; Babamın masasına bak',
      onUse:({ui})=>ui.belgeAc('ofis-belgeler')
    },
    {
      id:'ofis-lamba',
      pos:new T.Vector3(lampX,1.32,lampZ+0.05),
      maxDist:2.55,
      minDot:0.75,
      getLabel:()=>'E &ensp; Masa lambasını dene',
      onUse:({ses,ui})=>{ses('dugme');ui.gozlemGoster('Zinciri çektim. Tık. Köyün elektriği iki yıldır kesik.');}
    },
    {
      id:'ofis-saat',
      pos:new T.Vector3(clkX+.1,clkY,clkZ),
      maxDist:2.7,
      minDot:0.68,
      getLabel:()=>'E &ensp; Duvar saatine bak',
      onUse:({ui})=>ui.gozlemGoster('Durmuş. 02.15. Babam bu saati yangından sonra bir daha kurmadı.')
    },
    {
      id:'ofis-pano',
      pos:new T.Vector3(2.68,2.02,17.88),
      maxDist:3.0,
      minDot:0.70,
      getLabel:()=>'E &ensp; Panodaki paftaya bak',
      onUse:({ui})=>ui.belgeAc('ofis-pano')
    },
    {
      id:'ofis-cekmece',
      pos:new T.Vector3(1.96,0.88,17.58),
      maxDist:2.55,
      minDot:0.70,
      getLabel:()=>drawerOpen?'E &ensp; 1936 Yangın Dosyasını oku':'E &ensp; Dosya çekmecesini aç',
      onUse:({ses,ui})=>{
        if(!drawerOpen){
          drawerOpen=true;
          ses('cekmece');
          ui.gozlemGoster('Çekmece gıcırdayarak açıldı; içinde 1936 tarihli mühürlü bir dosya var.');
        }else{
          ui.belgeAc('ofis-cekmece');
        }
      }
    },
    {
      id:'ofis-cekmece-kapa',
      pos:new T.Vector3(1.96,0.52,17.58),
      maxDist:2.45,
      minDot:0.74,
      enabled:()=>drawerOpen,
      getLabel:()=>'E &ensp; Çekmeceyi kapat',
      onUse:({ses})=>{
        drawerOpen=false;
        ses('cekmece');
      }
    }
  ];

  await nefes();
  return {
    hinge,
    spotAl,
    setDrawerOpen:v=>{drawerOpen=Boolean(v);drawerGroup.position.x=drawerOpen?-0.36:0;},
    update,
    interactables
  };
}
