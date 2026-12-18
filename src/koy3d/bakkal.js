import * as T from 'three';
import {yagmurluCamMateryali} from './shaderler.js';
import {worldBoxGeo} from './geometri.js';

export function bakkalKur({scene,mats,uniforms,box,cyl,mesh,block,ridge,tabelaUret,registerMat,disTas,disTuglaSiva,disKiris,disPencere}){
  const minX=4.2,maxX=10.4,minZ=4.6,maxZ=10.6;
  const cx=(minX+maxX)*0.5,cz=(minZ+maxZ)*0.5;
  const w=maxX-minX,d=maxZ-minZ;
  const wallH=3.15;

  // Zemin, tavan, kirişler ve çatı
  box(mats.zeminMese,cx,0.03,cz,w,0.08,d);
  box(disKiris,cx,wallH+0.06,cz,w+0.36,0.14,d+0.36,0,0,0,{yatay:true});
  ridge(cx,wallH+0.14,cz,w,d,disKiris);

  // Arka (doğu), kuzey ve güney duvarları
  box(disTas,maxX,0.65,cz,0.24,1.30,d);
  box(disTuglaSiva,maxX,2.20,cz,0.22,1.85,d);
  block(maxX,cz,0.24,d);

  box(disTas,cx,0.65,minZ,w,1.30,0.24);
  box(disTuglaSiva,cx,2.20,minZ,w,1.85,0.22);
  block(cx,minZ,w,0.24);

  box(disTas,cx,0.65,maxZ,w,1.30,0.24);
  box(disTuglaSiva,cx,2.20,maxZ,w,1.85,0.22);
  block(cx,maxZ,w,0.24);

  // İç lambri ve tavan kirişleri
  box(mats.lambri,maxX-0.14,0.56,cz,0.08,1.08,d-0.2);
  box(mats.lambri,cx,0.56,minZ+0.14,w-0.2,1.08,0.08);
  box(mats.lambri,cx,0.56,maxZ-0.14,w-0.2,1.08,0.08);
  for(let z=minZ+0.9;z<maxZ;z+=1.4){
    box(disKiris,cx,wallH-0.10,z,w-0.1,0.18,0.16,0,0,0,{yatay:true});
  }

  // Ön duvar (x = 4.2): Kapı (z = 7.6, genişlik 1.60m -> z∈[6.8, 8.4]) + vitrin penceresi (z = 5.65)
  // Güney duvar parçası (z ∈ [8.4, 10.6])
  box(disTas,minX,0.65,9.5,0.24,1.30,2.2);
  box(disTuglaSiva,minX,2.20,9.5,0.22,1.85,2.2);
  block(minX,9.5,0.24,2.2);

  // Kapı üstü lento ve söve (pencere/kiriş ahşabı, yatay damar)
  box(disTuglaSiva,minX,2.76,7.6,0.22,0.78,1.6);
  box(disKiris,minX,2.38,7.6,0.34,0.14,1.72,0,0,0,{yatay:true});
  box(disKiris,minX,1.18,6.75,0.30,2.36,0.14);
  box(disKiris,minX,1.18,8.45,0.30,2.36,0.14);

  // Vitrin penceresi bölümü (z ∈ [4.6, 6.8])
  box(disTas,minX,0.54,5.7,0.24,1.08,2.2);
  box(disTuglaSiva,minX,2.80,5.7,0.22,0.70,2.2);
  box(disTas,minX,1.80,4.82,0.24,1.44,0.44);
  box(disTas,minX,1.80,6.58,0.24,1.44,0.44);
  block(minX,5.7,0.24,2.2);

  // Vitrin doğraması (pencere ahşabı) ve yağmurlu cam
  box(disPencere,minX,1.10,5.7,0.36,0.09,1.52,0,0,0,{tile:1.5,yatay:true});
  box(disPencere,minX,2.48,5.7,0.32,0.10,1.52,0,0,0,{tile:1.5,yatay:true});
  for(const pz of [5.35,5.7,6.05])box(disPencere,minX,1.79,pz,0.08,1.32,0.045,0,0,0,{tile:1.5});
  for(const py of [1.54,2.04])box(disPencere,minX,py,5.7,0.08,0.045,1.34,0,0,0,{tile:1.5,yatay:true});
  const vitrinGlass=mesh(new T.PlaneGeometry(1.32,1.32),registerMat(yagmurluCamMateryali(uniforms)),minX-0.02,1.79,5.7);
  vitrinGlass.rotation.y=Math.PI/2;
  vitrinGlass.renderOrder=4;

  // Ön sundurma, basamak ve ARİF'İN BAKKALI · KÖY ODASI tabelası
  box(disTas,minX-0.36,0.05,7.6,0.68,0.10,1.86);
  for(const pz of [5.0,8.7]){
    box(disKiris,minX-0.78,1.36,pz,0.14,2.72,0.14);
    block(minX-0.78,pz,0.18,0.18);
  }
  box(mats.cati,minX-0.46,2.78,6.85,1.08,0.12,4.2,0,0,0.24,{yatay:true});
  box(disKiris,minX-0.82,2.78,6.85,0.08,0.36,3.4,0,0,0,{yatay:true});
  const signMat=tabelaUret('ARİF’İN BAKKALI  ·  KÖY ODASI',{stil:'tabela'});
  const signMesh=mesh(new T.PlaneGeometry(3.2,0.34),signMat,minX-0.865,2.78,6.85);
  signMesh.rotation.y=-Math.PI/2;

  // Sundurma feneri
  const porchFlame=registerMat(new T.MeshBasicMaterial({color:new T.Color(2.4,1.38,0.46)}));
  box(mats.koyuDemir,minX-0.38,2.45,7.6,0.48,0.05,0.05);
  mesh(new T.CylinderGeometry(0.06,0.07,0.18,12),porchFlame,minX-0.58,2.30,7.6);
  const porchLight=new T.PointLight(0xff9438,14,9.5,1.72);
  porchLight.position.set(minX-0.66,2.24,7.6);
  scene.add(porchLight);

  // Açılır bakkal kapısı (menteşe minX, z=6.82 -> içeri +X'e doğru açılır)
  const hinge=new T.Group();
  hinge.position.set(minX,0,6.82);
  scene.add(hinge);
  function dPart(wP,hP,dP,m,x,y,z,uvOpts={}){
    const o=new T.Mesh(worldBoxGeo(wP,hP,dP,{tile:1.4,...uvOpts}),m);
    o.position.set(x,y,z);
    o.castShadow=true;
    o.receiveShadow=true;
    hinge.add(o);
    return o;
  }
  function dCyl(rT,rB,hC,m,x,y,z,rx=0,ry=0,rz=0){
    const o=new T.Mesh(new T.CylinderGeometry(rT,rB,hC,12),m);
    o.position.set(x,y,z);
    o.rotation.set(rx,ry,rz);
    o.castShadow=true;
    hinge.add(o);
    return o;
  }
  // Kesintisiz dünya UV hizalamalı meşe kapı kanadı + üst pencere boşluğu (z ∈ [0.42, 1.14], y ∈ [1.46, 2.02])
  dPart(0.088,1.46,1.54,mats.kapiAhsap,0,0.73,0.78,{uOff:0,vOff:0});
  dPart(0.088,0.34,1.54,mats.kapiAhsap,0,2.19,0.78,{uOff:0,vOff:2.02});
  dPart(0.088,0.56,0.42,mats.kapiAhsap,0,1.74,0.21,{uOff:0,vOff:1.46});
  dPart(0.088,0.56,0.40,mats.kapiAhsap,0,1.74,1.34,{uOff:1.14,vOff:1.46});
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
  // Dövme demir menteşe lamaları
  for(const hy of [0.42,2.08]){
    for(const sx of [-0.056,0.056]){
      dPart(0.016,0.052,0.40,mats.koyuDemir,sx,hy,0.22,{yatay:true});
    }
  }
  // Kapı cam penceresi üstte: tozlu kehribar buzlu cam + boyalı pencere çıtaları
  dPart(0.024,0.56,0.72,mats.kapiCam,0,1.74,0.78);
  dPart(0.056,0.56,0.036,disPencere,0,1.74,0.78,{tile:1.5});
  dPart(0.056,0.036,0.72,disPencere,0,1.74,0.78,{tile:1.5,yatay:true});

  // --- İÇ MEKÂN MOBİLYALARI ---
  // Uzun bakkal tezgâhı (x = 7.4, z = 6.95)
  box(mats.masaMese,7.4,0.48,6.95,0.78,0.92,2.6,0,0,0,{tile:1.4});
  box(mats.masaMese,7.36,0.97,6.95,0.92,0.08,2.74,0,0,0,{tile:1.4,yatay:true});
  block(7.4,6.95,0.85,2.7);

  // Tezgâh üstü: Arif'in Veresiye Defteri + pirinç terazi + tezgâh lambası
  const ledger=mesh(new T.BoxGeometry(0.32,0.035,0.44),mats.kitapBordo,7.14,1.03,6.85);
  ledger.rotation.y=0.18;
  ledger.castShadow=true;
  mesh(new T.BoxGeometry(0.28,0.012,0.40),mats.hesap,7.14,1.05,6.85).rotation.y=0.18;

  // Pirinç terazi
  cyl(mats.pirinc,7.25,1.06,7.65,0.08,0.10,0.08,12);
  cyl(mats.pirinc,7.25,1.25,7.65,0.015,0.02,0.34,8);
  box(mats.pirinc,7.25,1.41,7.65,0.02,0.02,0.34);
  for(const dz of [-0.15,0.15])cyl(mats.pirinc,7.25,1.28,7.65+dz,0.09,0.07,0.02,12);

  // Tezgâh feneri (açılıp kapatılabilir)
  const shopLampBase=mesh(new T.CylinderGeometry(0.08,0.11,0.06,16),mats.pirinc,7.42,1.04,6.12);
  shopLampBase.castShadow=true;
  const shopBulbMat=registerMat(new T.MeshBasicMaterial({color:new T.Color(2.4,1.65,0.7)}));
  mesh(new T.CylinderGeometry(0.06,0.08,0.18,16),shopBulbMat,7.42,1.16,6.12);
  const shopLight=new T.PointLight(0xffac4b,14,8.5,1.65);
  shopLight.position.set(7.2,1.48,6.35);
  scene.add(shopLight);

  // Tezgâh altı zula sandığı (x = 6.95, z = 7.7)
  box(disKiris,6.92,0.22,7.75,0.46,0.36,0.62,0,0.12,0,{yatay:true});

  // Doğu duvarı rafları + kavanozlar + un çuvalları
  box(mats.lambri,9.85,1.35,6.9,0.52,2.5,3.2);
  block(9.85,6.9,0.55,3.2);
  for(const ry of [0.85,1.42,1.98]){
    box(mats.masaMese,9.62,ry,6.9,0.42,0.05,3.1,0,0,0,{tile:1.4,yatay:true});
    for(let k=0;k<6;k++){
      const jz=5.6+k*0.48;
      cyl(k%2?mats.murekkepCam:mats.pirinc,9.56,ry+0.13,jz,0.07,0.07,0.20,10);
    }
  }
  for(const [sx,sz,sy] of [[8.8,5.15,0.32],[9.25,5.15,0.32],[9.05,5.20,0.72]]){
    const profile=[[.18,-.28],[.223,-.24],[.243,-.13],[.209,.12],[.14,.199],[.048,.25],[.094,.316],[0,.312]];
    const sack=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),26);
    const attr=sack.attributes.position;
    for(let j=0;j<attr.count;j++){
      const t=j*Math.PI*2/profile.length/26;
      const v=1+.038*Math.sin(t*7)+.036*Math.cos(t*11);
      attr.setXYZ(j,attr.getX(j)*v,attr.getY(j),attr.getZ(j)*v);
    }
    sack.computeVertexNormals();mesh(sack,mats.keten,sx,sy,sz).castShadow=true;
    cyl(mats.ip,sx,sy+.25,sz,.055,.056,.024,14);
  }

  // Kuzey duvarda "VERESİYE YOKTUR" tebeşir tahtası
  box(mats.masaMese,7.85,2.02,4.73,0.96,0.44,0.04,0,0,0,{tile:1.4,yatay:true});
  const chalkMat=tabelaUret('VERESİYE\nYOKTUR',{stil:'tebesir',genislik:768,yukseklik:320});
  mesh(new T.PlaneGeometry(0.86,0.36),chalkMat,7.85,2.02,4.755);

  // --- KÖY ODASI KÖŞESİ: DÖKÜM SOBA & ÇAY MASASI (z ≈ 9.4) ---
  const sx=9.35,sz=9.55;
  block(sx,sz,0.75,0.75);
  cyl(mats.koyuDemir,sx,0.46,sz,0.26,0.29,0.82,16);
  cyl(mats.koyuDemir,sx,0.88,sz,0.29,0.24,0.08,16);
  cyl(mats.koyuDemir,sx,2.02,sz,0.07,0.07,2.24,12); // soba bacası
  // Soba yanında istiflenmiş odun kütükleri
  for(const [ox,oy,oz] of [[8.52,0.07,9.72],[8.66,0.07,9.74],[8.80,0.07,9.72],[8.59,0.19,9.73],[8.73,0.19,9.73],[8.66,0.31,9.73]]){
    cyl(mats.kabuk,ox,oy+.062,oz,.063,.068,.44,11,Math.PI/2,.14);
    cyl(mats.ahsap,ox-.031,oy+.062,oz-.219,.058,.058,.004,11,Math.PI/2,.14);
  }
  // Parlayan köz penceresi
  const emberMesh=mesh(new T.BoxGeometry(0.06,0.16,0.20),mats.kozMat,sx-0.25,0.38,sz);
  emberMesh.rotation.y=0.2;
  const stoveLight=new T.PointLight(0xff4a12,4.8,4.4,1.8);
  stoveLight.position.set(sx-0.42,0.48,sz);
  scene.add(stoveLight);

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
  block(mtX,mtZ,0.95,0.95);
  for(const [tx,tz] of [[mtX+0.80,mtZ],[mtX,mtZ-0.78],[mtX+0.64,mtZ-0.62]]){
    cyl(mats.masaMese,tx,0.38,tz,0.19,0.19,0.06,12);

  }

  let doorOpen=false;
  let bitisSesi=null;
  let shopLampOn=true;

  // Anıda kepenk karardığında mevcut oyun durumunu değiştirmeden yalnızca ışığı kıs.
  function hatiraIsigi(t){
    const level=t===null?1:1-.96*T.MathUtils.smoothstep(t,2.85,3.62);
    porchLight.intensity=14*level;
    porchFlame.color.setRGB(2.4*level,1.38*level,.46*level);
    const lit=t===null?Number(shopLampOn):level;
    shopLight.intensity=14*lit;
    shopBulbMat.color.setRGB(.15+2.25*lit,.12+1.53*lit,.08+.62*lit);
  }

  function update(t,dt){
    const target=doorOpen?Math.PI*0.52:0;
    hinge.rotation.y=T.MathUtils.damp(hinge.rotation.y,target,6.5,dt);
    if(bitisSesi&&Math.abs(hinge.rotation.y-target)<0.018){
      bitisSesi();bitisSesi=null;
    }
    const pulse=1+0.12*Math.sin(t*7.2)+0.08*Math.cos(t*13.1);
    stoveLight.intensity=4.6*pulse;
    mats.kozMat.emissiveIntensity=2.2*pulse;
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
      id:'bakkal-lamba',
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
      getLabel:()=>'E &ensp; Döküm sobaya bak',
      onUse:({ui})=>ui.gozlemGoster('Közler hâlâ kıpkırmızı. Birileri az önce köy odasında çay içip dağılmış.')
    }
  ];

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
