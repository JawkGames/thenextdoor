import * as T from 'three';
import {hacimselIsikMateryali} from './shaderler.js';

export function mezarlikKur({tools,scene,mats,box,cyl,mesh,block,tabelaUret,registerMat,disTas}){
  const minX=-12.6,maxX=-4.8,minZ=-20.0,maxZ=-11.6;
  const cx=(minX+maxX)*0.5,cz=(minZ+maxZ)*0.5;
  const w=maxX-minX,d=maxZ-minZ;
  const stone=mats.mezarTasi;
  const iron=mats.demirParmaklik;

  // Çevre taş duvarlar ve ferforje demir parmaklıklar
  // Batı duvarı
  box(disTas,minX,0.52,cz,0.34,1.04,d);
  block(minX,cz,0.34,d);
  // Kuzey duvarı
  box(disTas,cx,0.52,minZ,w,1.04,0.34);
  block(cx,minZ,w,0.34);
  // Güney duvarı
  box(disTas,cx,0.52,maxZ,w,1.04,0.34);
  block(cx,maxZ,w,0.34);

  // Doğu ön duvarı (x = -4.8): 1.65m demir kapı açıklığı z = -15.6 (z ∈ [-16.45, -14.75])
  box(disTas,maxX,0.54,-18.25,0.34,1.08,3.6);
  block(maxX,-18.25,0.34,3.6);
  box(disTas,maxX,0.54,-13.15,0.34,1.08,3.2);
  block(maxX,-13.15,0.34,3.2);

  // Demir çit dikmeleri (doğu ön duvar üstü)
  for(let z=-19.7;z<=-11.9;z+=0.45){
    if(z>-16.6&&z<-14.6)continue;
    cyl(iron,maxX,1.34,z,0.014,0.014,0.52,6);
  }
  box(iron,maxX,1.50,-18.25,0.04,0.04,3.5);
  box(iron,maxX,1.50,-13.15,0.04,0.04,3.1);

  // Kapı taş babaları ve MEZARLIK kemer tabelası
  for(const pz of [-16.55,-14.65]){
    box(disTas,maxX,1.12,pz,0.54,2.24,0.54);
    box(stone,maxX,2.30,pz,0.62,0.14,0.62);
  }
  box(iron,maxX,2.45,-15.6,0.08,0.34,1.88);
  const signMat=tabelaUret('MEZARLIK',{stil:'tabela'});
  const signMesh=mesh(new T.PlaneGeometry(1.75,0.30),signMat,maxX+0.05,2.45,-15.6);
  signMesh.rotation.y=Math.PI/2;

  // Açılır ferforje mezarlık kapısı (menteşe maxX, z=-16.42)
  const hinge=new T.Group();
  hinge.position.set(maxX,0,-16.42);
  scene.add(hinge);
  function gPart(g,x,y,z){
    const o=new T.Mesh(g,iron);
    o.position.set(x,y,z);
    o.castShadow=true;
    hinge.add(o);
    return o;
  }
  gPart(new T.BoxGeometry(0.05,1.85,0.06),0,0.95,0.03);
  gPart(new T.BoxGeometry(0.05,1.85,0.06),0,0.95,1.62);
  for(const py of [0.22,0.98,1.72])gPart(new T.BoxGeometry(0.04,0.05,1.64),0,py,0.82);
  for(let z=0.18;z<=1.48;z+=0.18){
    gPart(new T.CylinderGeometry(0.015,0.015,1.85,6),0,0.96,z);
  }

  // --- MEZAR TAŞLARI ---
  let s=19432;
  const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  function headstone(x,z,h,leanX=0,leanZ=0,turban=false,fixedYaw=false){
    box(stone,x,0.08,z,0.44,0.16,0.72,0,0,0);
    box(stone,x,0.16+h*0.5,z,0.16,h,0.46,leanX,fixedYaw?0:(rnd()-0.5)*0.15,leanZ);
    if(turban){
      cyl(stone,x,0.16+h+0.07,z,0.09,0.12,0.14,10);
      cyl(stone,x,0.16+h+0.17,z,0.04,0.09,0.08,10);
    }
    block(x,z,0.32,0.52);
  }

  // Eski dağınık köy mezarları
  const oldGraves=[
    [-6.5,-13.2,0.95,0.08,-0.05,true],
    [-6.6,-17.8,1.05,-0.06,0.04,false],
    [-8.2,-12.8,0.88,0.05,0.08,false],
    [-8.4,-18.4,1.12,-0.09,-0.04,true],
    [-9.8,-13.4,0.92,0.04,-0.06,false],
    [-10.2,-18.1,0.98,-0.05,0.05,true],
    [-11.6,-12.9,1.02,0.07,0.04,false],
    [-11.8,-18.5,0.90,-0.04,-0.07,false]
  ];
  for(const [gx,gz,gh,lx,lz,tb] of oldGraves)headstone(gx,gz,gh,lx,lz,tb);

  // 1936 Yangını kurbanlarının dört yan yana aile mezarı + oyma taş kitabeler
  const epitaphs=['HACER\n1936','ZEHRA\n1936','ALİ\n1936','SALİH\n1936'];
  const graveHeights=[1.18,1.08,0.92,0.88];
  for(let i=0;i<4;i++){
    const gz=-16.65+i*0.68;
    const gh=graveHeights[i];
    headstone(-11.3,gz,gh,0,0,i===0,true);
    const epMat=tabelaUret(epitaphs[i],{stil:'mezar',genislik:512,yukseklik:512});
    const ep=mesh(new T.PlaneGeometry(0.36,0.36),epMat,-11.216,0.16+gh*0.62,gz);
    ep.rotation.y=Math.PI/2;
    ep.receiveShadow=true;
    // Toprak tümsek
    const mound=new T.SphereGeometry(1,18,8,0,Math.PI*2,0,Math.PI/2);
    mound.scale(.722,.205,.31);
    const soil=mesh(mound,mats.komurTas,-10.45,.005,gz);
    soil.receiveShadow=true;
    for(const side of [-1,1])for(let j=0;j<9;j++){
      tools.tas(mats.cakil,-11.04+j*.152,.038,gz+side*(.256+rnd()*.04),.084,.074*rnd()+.039,.067,rnd());
    }
    for(let j=0;j<3;j++){
      const x=-10.7+rnd()*.31;
      tools.buk(mats.ip,[[x,.201,gz+.13],[x-.058,.213,gz],[x-.13,.215,gz-.09]],.0035,4);
      tools.tas(mats.kirmiziRaptiye,x-.13,.215,gz-.09,.027,.018,.032,rnd()*2);
    }
  }

  // Aile mezarlarının önünde hâlâ yanan sıcak yer feneri ve taş altındaki not
  const lx=-9.75,lz=-15.6;
  const fGlassMat=registerMat(new T.MeshBasicMaterial({color:new T.Color(2.5,1.42,0.46)}));
  cyl(iron,lx,0.05,lz,0.11,0.12,0.08,12);
  cyl(iron,lx,0.34,lz,0.10,0.04,0.10,12);
  mesh(new T.CylinderGeometry(0.065,0.075,0.20,12),fGlassMat,lx,0.18,lz);
  for(const s of [-1,1])for(const j of [-1,1])cyl(iron,lx+s*.054,.185,lz+j*.054,.006,.006,.225,8);
  tools.halka(iron,lx,.44,lz,.068,.006,0);
  const graveLight=new T.PointLight(0xff9236,9.5,8.0,1.65);
  graveLight.position.set(lx,0.28,lz);
  scene.add(graveLight);
  const graveHalo=mesh(new T.SphereGeometry(0.65,12,10),registerMat(hacimselIsikMateryali(0xff9a42,0.075)),lx,0.22,lz);
  graveHalo.renderOrder=5;

  // Taş altına sıkıştırılmış ıslak not (fener ışığının yanında görünür)
  mesh(new T.BoxGeometry(0.24,0.015,0.18),mats.kagit,-9.95,0.19,-15.22).rotation.y=0.42;
  box(stone,-9.92,0.22,-15.22,0.10,0.06,0.08,0,0.3);

  // Mezarlık servi siluetleri
  const servi=registerMat(mats.kabuk.clone());servi.color.setHex(0x223726);
  for(const [cxT,czT,ch] of [[-12.1,-19.4,7.2],[-12.0,-12.1,6.8],[-7.2,-19.4,6.4]]){
    cyl(mats.kabuk,cxT,1.0,czT,0.12,0.18,2.0,8);
    for(let i=0;i<17;i++){
      const radius=.71*(1-i/19);
      tools.tas(servi,cxT+.15*Math.sin(i*3),ch*(.24+.044*i),czT+.15*Math.cos(i*3),radius,.92,radius,i*2.1);
    }
  }

  let doorOpen=false;
  function update(t,dt){
    const target=doorOpen?-Math.PI*0.55:0;
    hinge.rotation.y=T.MathUtils.damp(hinge.rotation.y,target,5.5,dt);
    const flicker=1+0.08*Math.sin(t*12.5)+0.05*Math.cos(t*21.0);
    graveLight.intensity=9.5*flicker;
  }

  function freeDoor(x,z){
    if(Math.abs(hinge.rotation.y)<1.05&&Math.abs(x-maxX)<0.44&&z>-16.48&&z<-14.72)return false;
    return true;
  }

  const interactables=[
    {
      id:'mezarlik-kapi',
      pos:new T.Vector3(maxX,1.15,-15.6),
      maxDist:2.7,
      minDot:0.56,
      getLabel:()=>doorOpen?'E &ensp; Demir kapıyı kapat':'E &ensp; Mezarlık kapısını aç',
      onUse:({ses})=>{
        doorOpen=!doorOpen;
        ses(doorOpen?'demir-kapi-ac':'demir-kapi-kapa');
      }
    },
    {
      id:'mezarlik-tas',
      pos:new T.Vector3(-10.15,0.45,-15.6),
      maxDist:2.85,
      minDot:0.64,
      getLabel:()=>'E &ensp; 1936 Mezar taşını ve notu incele',
      onUse:({ui})=>ui.belgeAc('mezarlik-tas')
    }
  ];

  return {
    door:hinge,
    setDoorOpen:v=>{doorOpen=Boolean(v);hinge.rotation.y=doorOpen?-Math.PI*0.55:0;},
    update,
    freeDoor,
    interactables
  };
}
