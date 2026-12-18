import {parcaIzleri} from './eskime.js';
import * as T from 'three';
import a from '../../varliklar/gorsel/portre/abdullah.webp';
import b from '../../varliklar/gorsel/portre/fadime.webp';
import c from '../../varliklar/gorsel/portre/arif.webp';
import {yagmurluCamMateryali,hacimselIsikMateryali} from './shaderler.js';
import {worldBoxGeo} from './geometri.js';

export function office({scene,loader,mats,uniforms,box,cyl,mesh,block,ridge,tabelaUret,registerMat,registerTex}){
  const plaster=mats.tuglaSiva;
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

  // Zemin ve tavan
  box(floorWood,0,0.02,18.5,6.0,0.08,7.0);
  box(beamWood,0,3.30,18.5,6.46,0.16,7.38,0,0,0,{yatay:true});
  ridge(0,3.44,18.5,6.0,7.0);

  // Süpürgelikler
  box(walnut,0,0.09,21.86,5.88,0.14,0.08,0,0,0,{yatay:true});
  for(const s of [-1,1]){
    box(walnut,2.87*s,0.09,18.5,0.08,0.14,6.9,0,0,0,{yatay:true});
  }

  // Arka duvar (z = 22)
  box(plaster,0,1.65,22.0,6.0,3.30,0.22);
  block(0,22.0,6.0,0.22);
  box(lambri,0,0.58,21.86,5.9,1.08,0.08);
  box(walnut,0,1.14,21.82,5.92,0.08,0.14,0,0,0,{yatay:true});
  for(let x=-2.4;x<=2.4;x+=1.2){
    box(walnut,x,0.60,21.84,0.07,1.02,0.06);
  }

  // Sağ ve sol duvarlar + lambri + korkuluk pervazı + örümcek ağları
  for(const s of [-1,1]){
    box(plaster,3.0*s,1.65,18.5,0.22,3.30,7.0);
    block(3.0*s,18.5,0.22,7.0);
    box(lambri,2.87*s,0.58,18.5,0.08,1.08,6.94);
    box(walnut,2.82*s,1.14,18.5,0.14,0.08,6.96,0,0,0,{yatay:true});
    for(let z=15.7;z<=21.5;z+=1.15){
      box(walnut,2.85*s,0.60,z,0.06,1.02,0.07);
    }
    // Ön köşe dikey ahşap dikmeleri
    box(beamWood,2.78*s,1.64,15.16,0.18,3.26,0.20);
  }

  // Tavan kirişleri + dövme demir köşe köşebentleri
  for(let z=15.55;z<22.0;z+=1.52){
    box(beamWood,0,3.12,z,6.0,0.22,0.18,0,0,0,{yatay:true});
    for(const s of [-1,1]){
      box(iron,2.72*s,3.02,z,0.26,0.05,0.21);
      box(iron,2.86*s,2.88,z,0.06,0.26,0.21);
    }
  }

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

  // Ön duvar: MÜFETTİŞLİK kapısı + iki adet yağmurlu pencere + ay ışığı hüzmeleri
  const rainGlassMat=registerMat(yagmurluCamMateryali(uniforms));
  const shaftMat=registerMat(hacimselIsikMateryali(0x6d9fd6,0.032));

  for(const s of [-1,1]){
    const x=s*1.85;
    block(x,15.0,2.3,0.22);
    box(plaster,x,0.55,15.0,2.3,1.10,0.22);
    box(lambri,x,0.56,15.10,2.24,1.06,0.06);
    box(walnut,x,1.10,15.12,2.26,0.08,0.14,0,0,0,{yatay:true});
    box(plaster,x,2.94,15.0,2.3,0.62,0.22);

    // Pencere söveleri, denizlik ve cam kayıtları (eskitilmiş boyalı pencere ahşabı)
    for(const k of [-1,1]){
      box(plaster,x+k*0.93,1.87,15.0,0.44,1.58,0.22);
      box(winWood,x+k*0.72,1.87,15.0,0.11,1.62,0.32,0,0,0,{tile:1.5});
      box(winWood,x,1.87+k*0.78,15.0,1.64,0.12,0.38,0,0,0,{tile:1.5,yatay:true});
    }
    box(winWood,x,1.10,15.04,1.72,0.09,0.44,0,0,0,{tile:1.5,yatay:true}); // derin pencere denizliği
    for(const j of [-0.36,0,0.36])box(winWood,x+j,1.87,15.0,0.045,1.48,0.09,0,0,0,{tile:1.5});
    for(const py of [1.48,1.87,2.26])box(winWood,x,py,15.0,1.46,0.045,0.09,0,0,0,{tile:1.5,yatay:true});

    // Yağmur damlalı şeffaf cam
    const glass=mesh(new T.PlaneGeometry(1.42,1.46),rainGlassMat,x,1.87,15.02);
    glass.renderOrder=4;

    // Pencere kapı sövesi yanları
    box(walnut,s*0.72,1.25,15.0,0.15,2.50,0.34,0,0,0,{tile:1.5});

    // Pencereden içeri süzülen soğuk ay ışığı dolgusu ve hafif hacimsel hüzme
    const winFill=new T.PointLight(0x5282b8,2.1,5.2,1.8);
    winFill.position.set(x,1.92,15.32);
    scene.add(winFill);

    const shaft=mesh(new T.CylinderGeometry(0.42,0.88,3.6,12,1,true),shaftMat,x+0.15,1.35,16.45);
    shaft.rotation.set(0.85,0,-0.16);
    shaft.renderOrder=5;
  }

  // Kapı üstü duvar ve MÜFETTİŞLİK tabelası
  box(plaster,0,2.88,15.0,1.42,0.82,0.22);
  box(walnut,0,2.46,15.0,1.68,0.17,0.36,0,0,0,{tile:1.5,yatay:true});
  box(walnut,0,2.78,15.09,1.22,0.32,0.05,0,0,0,{tile:1.5,yatay:true});
  placeLabel('MÜFETTİŞLİK','emaye',1.12,0.25,0,2.78,15.125);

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
  // Dövme demir menteşe lamaları ve perçin başları
  for(const hy of [0.42,1.98]){
    for(const s of [-1,1]){
      doorPart(iron,0.24,hy,s*0.068,0.44,0.056,0.018,{yatay:true});
      for(const rx of [0.10,0.24,0.40]){
        doorCyl(iron,rx,hy,s*0.079,0.010,0.010,0.012,Math.PI/2);
      }
    }
  }

  // --- MÜFETTİŞİN ÇALIŞMA MASASI (Sol orta plan) ---
  const dx=-1.52,dz=18.14;
  box(walnut,dx,0.85,dz,2.30,0.11,1.06);
  box(walnut,dx,0.81,dz,2.22,0.05,0.98);
  block(dx,dz,2.30,1.06);
  box(lambri,dx,0.56,dz+0.40,1.24,0.56,0.08);
  // Masa alt çerçevesinde SARIKUYU • 1943 pirinç levhası
  box(walnut,dx,0.59,dz+0.46,1.26,0.34,0.04);
  placeLabel('SARIKUYU  •  1943','pirinc',1.18,0.27,dx,0.59,dz+0.485);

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

  // Zümrüt yeşili deri sümen
  box(leather,dx+0.02,0.912,dz+0.08,1.22,0.014,0.70);

  // Kıvrılmış 1943 tutanak kağıtları ve köy haritası
  const curledPages=[
    [dx-0.18,0.922,dz+0.12,0.29,0.39,0.24,mats.zabit],
    [dx+0.06,0.925,dz+0.08,0.34,0.42,-0.14,mapPaper],
    [dx+0.26,0.928,dz+0.14,0.26,0.35,0.42,mats.mektup]
  ];
  for(const [px,py,pz,pw,ph,ry,mat] of curledPages){
    const pg=new T.PlaneGeometry(pw,ph,4,4);
    pg.rotateX(-Math.PI/2);
    const pp=pg.attributes.position;
    for(let i=0;i<pp.count;i++){
      const vx=pp.getX(i),vz=pp.getZ(i);
      const lift=Math.max(0,(Math.abs(vx)/(pw*0.5))*(Math.abs(vz)/(ph*0.5))-0.35)*0.016;
      pp.setY(i,lift);
    }
    pg.computeVertexNormals();
    const pm=mesh(pg,mat,px,py,pz);
    pm.rotation.y=ry;
    pm.receiveShadow=true;
  }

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

  // Mürekkep hokkası, dolma kalem ve küçük pirinç makas
  const inkBase=mesh(new T.CylinderGeometry(0.054,0.068,0.095,8),mats.murekkepCam,-1.08,0.96,18.22);
  inkBase.castShadow=true;
  cyl(brass,-1.08,1.02,18.22,0.034,0.038,0.024);
  box(walnut,-1.24,0.925,18.38,0.013,0.013,0.22,0,0.58);
  box(brass,-1.29,0.925,18.47,0.008,0.008,0.035,0,0.58);
  // Pirinç makas detayı
  box(brass,-0.74,0.916,18.34,0.16,0.006,0.012,0,0.42);
  box(brass,-0.74,0.916,18.34,0.16,0.006,0.012,0,0.72);

  // Masada porselen fincan tabağı ve Türk kahvesi fincanı
  const cupX=-0.56,cupZ=17.88;
  cyl(paper,cupX,0.912,cupZ,0.056,0.036,0.012,16);
  cyl(paper,cupX,0.946,cupZ,0.034,0.026,0.056,16);
  cyl(brass,cupX,0.973,cupZ,0.035,0.035,0.005,16);
  cyl(mats.koyuDemir,cupX,0.968,cupZ,0.029,0.029,0.006,14);

  // Sol duvarda sarkaçlı antika duvar saati (02:15 yangın saati)
  const clkX=-2.82,clkY=2.18,clkZ=17.65;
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
  scene.add(pendulumGroup);
  const pRod=new T.Mesh(new T.CylinderGeometry(0.006,0.006,0.32,8),brass);
  pRod.position.set(0,-0.16,0);
  const pBob=new T.Mesh(new T.CylinderGeometry(0.046,0.046,0.018,16),brass);
  pBob.rotation.z=Math.PI/2;
  pBob.position.set(0,-0.33,0);
  pendulumGroup.add(pRod,pBob);

  // Pencere ay ışığı hüzmelerinde süzülen ince toz zerrecikleri
  const moteC=document.createElement('canvas');
  moteC.width=32;moteC.height=32;
  const mctx=moteC.getContext('2d');
  const mg=mctx.createRadialGradient(16,16,0,16,16,16);
  mg.addColorStop(0,'rgba(220,235,255,0.85)');
  mg.addColorStop(1,'rgba(220,235,255,0)');
  mctx.fillStyle=mg;
  mctx.fillRect(0,0,32,32);
  const moteTex=registerTex(new T.CanvasTexture(moteC),true);
  const moteMat=registerMat(new T.PointsMaterial({map:moteTex,size:0.036,transparent:true,opacity:0.26,blending:T.AdditiveBlending,depthWrite:false,color:0xa8c6e8}));
  const moteCount=72;
  const moteBase=new Float32Array(moteCount*3);
  const motePos=new Float32Array(moteCount*3);
  let ms=19437;
  const mRnd=()=>(ms=(ms*16807)%2147483647)/2147483647;
  for(let i=0;i<moteCount;i++){
    const side=i%2===0?-1.85:1.85;
    moteBase[i*3]=side+(mRnd()-0.5)*1.4;
    moteBase[i*3+1]=0.85+mRnd()*1.85;
    moteBase[i*3+2]=15.4+mRnd()*2.9;
    motePos[i*3]=moteBase[i*3];
    motePos[i*3+1]=moteBase[i*3+1];
    motePos[i*3+2]=moteBase[i*3+2];
  }
  const moteGeo=new T.BufferGeometry();
  const moteAttr=new T.BufferAttribute(motePos,3);
  moteGeo.setAttribute('position',moteAttr);
  const motePts=new T.Points(moteGeo,moteMat);
  motePts.renderOrder=6;
  scene.add(motePts);

  // --- YEŞİL CAMLI BANKACI MASA LAMBASI (E ile açılıp kapatılabilir) ---
  const lampX=-0.84,lampZ=17.98;
  const bankerProfile=[
    [0,0],[0.135,0],[0.135,0.014],[0.115,0.028],[0.095,0.038],[0.046,0.048],
    [.041,.057],[.032,.064],[.031,.077],[.037,.081],[.036,.092],[.023,.098],
    [.019,.115],[.025,.122],[.025,.129],[.018,.135],[.014,.28],[.014,.336],
    [.02,.339],[.02,.352],[.014,.357],[.014,.40],[0,.42]
  ].map(p=>new T.Vector2(p[0],p[1]));
  const bankerBase=mesh(new T.LatheGeometry(bankerProfile,28),brass,lampX,0.905,lampZ);
  bankerBase.castShadow=true;
  // Kavisli pirinç boyun ve yan destek çatalı
  const neck=mesh(new T.TubeGeometry(new T.CatmullRomCurve3([
    new T.Vector3(lampX,1.30,lampZ),
    new T.Vector3(lampX,1.43,lampZ+0.02),
    new T.Vector3(lampX,1.46,lampZ+0.09),
    new T.Vector3(lampX,1.38,lampZ+0.12)
  ]),16,0.011,10),brass);
  neck.castShadow=true;
  box(brass,lampX,1.38,lampZ+0.10,0.38,0.022,0.028);
  // Çekme zinciri
  cyl(brass,lampX+0.10,1.24,lampZ+0.06,0.004,0.004,0.18);
  mesh(new T.SphereGeometry(0.011,10,8),brass,lampX+0.10,1.15,lampZ+0.06);

  const shadeMat=registerMat(new T.MeshPhysicalMaterial({
    color:0x156942,
    roughnessMap:mats.kir,
    clearcoatRoughnessMap:mats.kir,
    emissive:0x148248,
    emissiveIntensity:0.95,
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
  const bulbMesh=mesh(new T.SphereGeometry(0.036,14,10),bulbMat,lampX,1.345,lampZ+0.10);

  const deskSpot=new T.SpotLight(0xffbe62,9.5,5.5,0.96,0.72,1.65);
  deskSpot.position.set(lampX,1.34,lampZ+0.11);
  deskSpot.target.position.set(dx+0.05,0.90,dz+0.08);
  scene.add(deskSpot,deskSpot.target);

  const shadeFill=new T.PointLight(0x36a85c,1.35,2.2,1.8);
  shadeFill.position.set(lampX,1.42,lampZ+0.10);
  scene.add(shadeFill);

  // --- SAĞ DUVAR: ECZA / DOSYA DOLABI & DELİL PANOSU ---
  box(walnut,2.46,0.56,17.88,0.74,1.06,2.52);
  box(walnut,2.42,1.10,17.88,0.82,0.07,2.60); // çıkıntılı üst tabla
  block(2.46,17.88,0.74,2.52);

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

  // Delil Panosu (ceviz çerçeve + mantar zemin + sepya portreler + notlar + ip)
  box(walnut,2.80,2.05,17.88,0.12,1.56,2.68);
  box(cork,2.735,2.05,17.88,0.04,1.38,2.48);

  const pinPts=[];
  for(const [i,url] of [a,b,c].entries()){
    const pz=17.16+i*0.72,py=2.16-(i%2)*0.30;
    box(paper,2.705,py,pz,0.015,0.62,0.50);
    const map=registerTex(loader.load(url),true);
    const pMat=registerMat(new T.MeshStandardMaterial({
      map,
      color:0xbca27e,
      roughness:0.86,
      metalness:0.0,
      transparent:true
    }));
    const photo=mesh(new T.PlaneGeometry(0.42,0.48),pMat,2.694,py+0.02,pz);
    photo.rotation.y=-Math.PI/2;
    mesh(new T.SphereGeometry(0.018,10,8),mats.kirmiziRaptiye,2.685,py+0.25,pz);
    pinPts.push(new T.Vector3(2.685,py+0.25,pz));
  }

  // Panodaki ekstra el yazısı notlar ve raptiyeler
  for(const [ny,nz,rx,mat] of [[2.38,17.54,0.12,mats.zabit],[1.78,16.84,-0.08,mats.mektup],[2.28,18.22,-0.15,mapPaper],[1.76,18.78,0.1,mats.hesap]]){
    const slip=mesh(new T.PlaneGeometry(0.30,0.36),mat,2.702,ny,nz);
    slip.rotation.y=-Math.PI/2;
    slip.rotation.x=rx;
    mesh(new T.SphereGeometry(0.015,8,8),brass,2.69,ny+0.14,nz);
    pinPts.push(new T.Vector3(2.69,ny+0.14,nz));
  }

  // Raptiyeleri birbirine bağlayan ince kırmızı soruşturma ipi
  for(let i=0;i<pinPts.length-1;i++){
    const p1=pinPts[i],p2=pinPts[(i+1)%pinPts.length];
    const mid=p1.clone().lerp(p2,0.5);
    mid.y-=0.06;
    const curve=new T.QuadraticBezierCurve3(p1,mid,p2);
    const lineGeo=new T.TubeGeometry(curve,10,0.004,5);
    mesh(lineGeo,mats.kirmiziRaptiye);
  }

  let lampOn=true;
  function toggleLamp(){
    lampOn=!lampOn;
    deskSpot.intensity=lampOn?9.5:0;
    shadeFill.intensity=lampOn?1.35:0;
    shadeMat.emissiveIntensity=lampOn?0.95:0;
    bulbMat.color.setRGB(lampOn?2.2:0.18,lampOn?1.65:0.14,lampOn?0.82:0.08);
    bulbMesh.visible=true;
    return lampOn;
  }

  let drawerOpen=false;
  function update(t,dt){
    const targetX=drawerOpen?-0.36:0;
    drawerGroup.position.x=T.MathUtils.damp(drawerGroup.position.x,targetX,9.5,dt);
    pendulumGroup.rotation.x=Math.sin(t*2.9)*0.22;
    for(let i=0;i<moteCount;i++){
      const bx=moteBase[i*3],by=moteBase[i*3+1],bz=moteBase[i*3+2];
      motePos[i*3]=bx+Math.sin(t*0.45+i*0.7)*0.08;
      motePos[i*3+1]=by+Math.cos(t*0.32+i*1.1)*0.07;
      motePos[i*3+2]=bz+Math.sin(t*0.38+i*0.5)*0.06;
    }
    moteAttr.needsUpdate=true;
  }

  const interactables=[
    {
      id:'ofis-evrak',
      pos:new T.Vector3(-1.42,0.94,18.24),
      maxDist:2.65,
      minDot:0.70,
      getLabel:()=>'E &ensp; Masadaki evrakları incele',
      onUse:({ui})=>ui.belgeAc('ofis-belgeler')
    },
    {
      id:'ofis-lamba',
      pos:new T.Vector3(lampX,1.32,lampZ+0.05),
      maxDist:2.55,
      minDot:0.75,
      getLabel:()=>lampOn?'E &ensp; Masa lambasını kapat':'E &ensp; Masa lambasını aç',
      onUse:({ses})=>{
        toggleLamp();
        ses('dugme');
      }
    },
    {
      id:'ofis-saat',
      pos:new T.Vector3(-2.78,2.15,17.65),
      maxDist:2.7,
      minDot:0.68,
      getLabel:()=>'E &ensp; Duvar saatine bak',
      onUse:({ui})=>ui.gozlemGoster('Sarkacı usulca işliyor ama akrep ile yelkovan 02:15’e kurulu gibi — 1936 yangınının koptuğu saat.')
    },
    {
      id:'ofis-pano',
      pos:new T.Vector3(2.68,2.02,17.88),
      maxDist:3.0,
      minDot:0.70,
      getLabel:()=>'E &ensp; Delil panosunu incele',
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

  return {
    hinge,
    bankerPos:new T.Vector3(lampX,1.32,lampZ+0.05),
    toggleLamp,
    isLampOn:()=>lampOn,
    setDrawerOpen:v=>{drawerOpen=Boolean(v);drawerGroup.position.x=drawerOpen?-0.36:0;},
    update,
    interactables
  };
}
