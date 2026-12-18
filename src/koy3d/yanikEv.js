import * as T from 'three';
import {worldBoxGeo} from './geometri.js';

export function yanikEvKur({tools,scene,mats,box,cyl,mesh,block,tabelaUret,registerMat,registerTex}){
  const minX=-11.4,maxX=-4.4,minZ=-9.2,maxZ=-3.2;
  const cx=(minX+maxX)*0.5,cz=(minZ+maxZ)*0.5;
  const w=maxX-minX,d=maxZ-minZ;
  const charred=mats.yanikAhsap;
  const sootStone=mats.komurTas;

  // Yanmış kömürleşmiş zemin
  box(charred,cx,0.02,cz,w,0.08,d);

  // Yıkık arka (batı), kuzey ve güney taş duvarlar (ay ışığının içeri düşmesi için kademeli yükseklik)
  box(sootStone,minX,1.35,cz,0.28,2.70,d);
  block(minX,cz,0.28,d);

  box(sootStone,-6.4,1.25,minZ,4.0,2.50,0.26);
  box(sootStone,-9.8,0.92,minZ,3.0,1.84,0.26);
  block(cx,minZ,w,0.26);

  box(sootStone,-6.2,1.18,maxZ,3.6,2.36,0.26);
  box(sootStone,-9.6,0.82,maxZ,3.4,1.64,0.26);
  block(cx,maxZ,w,0.26);

  // Ön duvar (x = -4.4): 1.60m kapı açıklığı z = -6.2 (z ∈ [-7.0, -5.4])
  box(sootStone,maxX,1.15,-8.1,0.28,2.30,2.2);
  block(maxX,-8.1,0.28,2.2);
  box(sootStone,maxX,1.22,-4.3,0.28,2.44,2.2);
  block(maxX,-4.3,0.28,2.2);
  // Kapı üstü yanık kiriş lento
  box(charred,maxX,2.52,-6.2,0.34,0.22,1.84);
  box(charred,maxX,1.22,-7.05,0.28,2.44,0.14);
  box(charred,maxX,1.22,-5.35,0.28,2.44,0.14);

  // GİRİLMEZ · 1936 uyarı tahtası (kapı yanında)
  box(charred,maxX+0.18,1.52,-4.45,0.08,0.36,1.18);
  const warnMat=tabelaUret('GİRİLMEZ  ·  1936',{stil:'uyari'});
  const warnMesh=mesh(new T.PlaneGeometry(1.12,0.30),warnMat,maxX+0.23,1.52,-4.45);
  warnMesh.rotation.y=Math.PI/2;

  // Çökmüş yanık çatı kirişleri (açık gece gökyüzüne eğimli)
  for(const [bx,by,bz,len,rx,rz] of [
    [-6.2,2.42,-5.0,4.8,0.12,-0.28],
    [-8.4,2.25,-7.6,5.2,-0.15,0.34],
    [-7.1,1.65,-3.9,3.8,0.48,0.18],
    [-8.4,2.38,-4.5,4.2,-0.10,-0.24]
  ]){
    box(charred,bx,by,bz,len,0.16,0.18,rx,0,rz);
  }

  // Yanmış döküntü ve devrilmiş mobilya enkazı
  for(const [rx,rz,ry] of [[-6.8,-4.5,0.4],[-8.4,-7.4,1.1],[-9.2,-4.9,0.8],[-5.8,-7.8,2.1]]){
    box(charred,rx,0.09,rz,0.52,0.12,0.28,0.12,ry,-0.08);
    box(sootStone,rx+0.3,0.10,rz-0.2,0.26,0.18,0.22,0,ry*0.7);
  }
  // Devrilmiş kömürleşmiş sandalye
  box(charred,-7.6,0.24,-5.4,0.44,0.06,0.44,0.42,0.35,-1.18);
  box(charred,-7.4,0.48,-5.2,0.06,0.52,0.42,0.42,0.35,-1.18);

  // --- BATI DUVARI TAŞ OCAK & İSLİ AİLE KUTUSU ---
  const ox=-10.85,oz=-6.2;
  block(ox,oz,1.1,2.0);
  box(sootStone,ox,1.35,oz-0.78,0.92,2.70,0.44);
  box(sootStone,ox,1.35,oz+0.78,0.92,2.70,0.44);
  box(sootStone,ox,2.15,oz,0.94,1.60,1.98);
  box(sootStone,ox+0.08,0.12,oz,0.88,0.24,1.65); // ocak eşik taşı
  // Yanık odun parçaları
  cyl(charred,ox+0.12,0.28,oz-0.12,0.06,0.08,0.52,8,0.4,0.3,1.45);
  cyl(charred,ox+0.16,0.28,oz+0.14,0.05,0.07,0.48,8,-0.3,0.8,1.52);

  // İsli ocak, geride kalmış demir üçayak ve kömürleşmiş odun kırıkları
  for(let i=0;i<48;i++){
    const a=i*2.4,r=.09+.27*((i*13)%17)/17;
    const x=ox+.11+Math.cos(a)*r,z=oz+Math.sin(a)*r*1.4;
    if(Math.abs(z-oz)<.14&&x>ox+.03)continue;
    tools.tas(i%13===0?mats.kozMat:mats.komur,x,.254,z,.027+.027*r,.027,.034+r*.06,a);
  }
  tools.halka(mats.koyuDemir,ox+.07,.433,oz-.32,.148,.012);
  for(let j=0;j<3;j++){
    const a=j*Math.PI*2/3;
    cyl(mats.koyuDemir,ox+.07+.137*Math.cos(a),.34,oz-.32+.137*Math.sin(a),.012,.014,.202,7);
  }
  for(let j=0;j<7;j++){
    const z=oz-.48+j*.16;
    box(mats.komur,ox+.465,1.329,z,.031,.052,.125,0,.07*j);
    box(sootStone,ox+.492,1.462,z,.065,.19,.156,.01,.03,.019*j);
  }
  // Çöküntü çizgisindeki çivi, kiremit ve yanık döşeme kıymıkları
  for(let i=0;i<81;i++){
    const a=i*2.4,x=-7.8+2.76*Math.cos(a),z=cz+2.28*Math.sin(a),k=(i*53%23)/23;
    if(i%3===0)box(mats.komur,x,.088,z,.14+k*.51,.022+k*.04,.064,.04,a,.09);
    else tools.tas(i%5?sootStone:mats.cati,x,.081,z,.042+k*.126,.032+k*.055,.064+k*.055,a);
    if(i%7===0)cyl(mats.koyuDemir,x,.144,z,.009,.006,.122,6,.45,a,-.3);
  }
  // Tekerleği kırılmış oyuncak at arabası
  const toyX=-6.85,toyZ=-4.9;
  box(charred,toyX,.164,toyZ,.33,.041,.18,0,0,-.12);
  for(const side of [-1,1]){
    box(mats.kirmiziRaptiye,toyX,.209,toyZ+side*.085,.329,.068,.014,0,0,-.12);
    for(const end of [-1,1]){
      if(end===1&&side===1)continue;
      cyl(mats.masaMese,toyX+end*.114,.122,toyZ+side*.115,.064,.064,.028,12,Math.PI/2);
      cyl(mats.koyuDemir,toyX+end*.114,.122,toyZ+side*.13,.012,.012,.009,8,Math.PI/2);
    }
  }
  cyl(mats.masaMese,toyX+.33,.077,toyZ+.26,.063,.063,.025,12);
  tools.buk(mats.ip,[[toyX+.16,.157,toyZ],[toyX+.25,.075,toyZ+.03],[toyX+.48,.068,toyZ+.11],[toyX+.55,.072,toyZ+.034]],.005);
  // İsli teneke aile kutusu (hafif pirinç parlaklığı)
  const boxKeep=mesh(new T.BoxGeometry(0.28,0.12,0.20),mats.pasliDemir,ox+0.20,0.30,oz+0.04);
  boxKeep.rotation.y=0.35;
  boxKeep.castShadow=true;
  const lid=new T.Mesh(new T.BoxGeometry(.29,.016,.21),mats.koyuDemir);
  lid.position.y=.057;boxKeep.add(lid);
  const clasp=new T.Mesh(new T.BoxGeometry(.043,.055,.008),mats.bronz);
  clasp.position.set(0,.021,.105);boxKeep.add(clasp);
  mesh(new T.BoxGeometry(0.126,0.009,0.168),mats.aile,ox+0.20,0.374,oz+0.04).rotation.y=0.45;

  // Yıkıntı içine süzülen soğuk ay ışığı dolgusu + ocak kovuğunda sönmüş kor ışıltısı
  const ruinMoon=new T.PointLight(0x6d98cf,6.8,10.5,1.45);
  ruinMoon.position.set(-7.6,2.85,-6.2);
  scene.add(ruinMoon);
  const hearthGlow=new T.PointLight(0xff6b2e,1.45,3.2,1.8);
  hearthGlow.position.set(ox+0.55,0.52,oz);
  scene.add(hearthGlow);

  // Hafif yüzen kül zerreleri (yumuşak dairesel nokta dokusu)
  const ashCanvas=document.createElement('canvas');
  ashCanvas.width=ashCanvas.height=32;
  const ashCtx=ashCanvas.getContext('2d');
  const ashGrad=ashCtx.createRadialGradient(16,16,0,16,16,16);
  ashGrad.addColorStop(0,'rgba(220,205,190,1)');
  ashGrad.addColorStop(0.45,'rgba(170,155,142,0.55)');
  ashGrad.addColorStop(1,'rgba(120,108,98,0)');
  ashCtx.fillStyle=ashGrad;
  ashCtx.fillRect(0,0,32,32);
  const ashTex=registerTex(new T.CanvasTexture(ashCanvas),true);

  const ASH_COUNT=120;
  const ashPos=new Float32Array(ASH_COUNT*3);
  const ashSeeds=new Float32Array(ASH_COUNT);
  let s=1936;
  const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<ASH_COUNT;i++){
    ashPos[i*3]=minX+0.8+rnd()*(w-1.6);
    ashPos[i*3+1]=0.2+rnd()*2.5;
    ashPos[i*3+2]=minZ+0.8+rnd()*(d-1.6);
    ashSeeds[i]=rnd()*Math.PI*2;
  }
  const ashGeo=new T.BufferGeometry();
  const ashAttr=new T.BufferAttribute(ashPos,3);
  ashAttr.setUsage(T.DynamicDrawUsage);
  ashGeo.setAttribute('position',ashAttr);
  const ashPts=new T.Points(ashGeo,registerMat(new T.PointsMaterial({
    color:0xb5a699,
    map:ashTex,
    size:0.042,
    transparent:true,
    opacity:0.52,
    depthWrite:false
  })));
  scene.add(ashPts);

  // Yanık eğri kapı (menteşe x=-4.4, z=-7.0 -> dışa/içe hafif aralanır)
  const hinge=new T.Group();
  hinge.position.set(maxX,0,-7.0);
  scene.add(hinge);
  const doorSlab=new T.Mesh(worldBoxGeo(0.08,2.28,1.54,{tile:1.5}),charred);
  doorSlab.position.set(0,1.14,0.78);
  doorSlab.rotation.x=0.03;
  doorSlab.castShadow=true;
  doorSlab.receiveShadow=true;
  hinge.add(doorSlab);

  let doorOpen=false;
  let bitisSesi=null;
  function update(t,dt){
    const target=doorOpen?-Math.PI*0.48:0.14; // kapalıyken bile hafif aralık ve çarpık
    hinge.rotation.y=T.MathUtils.damp(hinge.rotation.y,target,5.0,dt);
    if(bitisSesi&&Math.abs(hinge.rotation.y-target)<0.018){
      bitisSesi();bitisSesi=null;
    }
    const arr=ashAttr.array;
    for(let i=0;i<ASH_COUNT;i++){
      let y=arr[i*3+1]+dt*0.14;
      if(y>2.8)y=0.2;
      arr[i*3+1]=y;
      arr[i*3]+=Math.sin(t*0.9+ashSeeds[i])*dt*0.08;
    }
    ashAttr.needsUpdate=true;
  }

  function freeDoor(x,z){
    if(Math.abs(hinge.rotation.y)<0.8&&Math.abs(x-maxX)<0.42&&z>-7.1&&z<-5.3)return false;
    return true;
  }

  const interactables=[
    {
      id:'yanik-kapi',
      pos:new T.Vector3(maxX,1.2,-6.2),
      maxDist:2.65,
      minDot:0.58,
      getLabel:()=>doorOpen?'E &ensp; Yanık kapıyı ört':'E &ensp; Yanık ev kapısını it',
      onUse:({ses})=>{
        doorOpen=!doorOpen;
        if(doorOpen)ses('kapi-ac');
        bitisSesi=()=>ses(doorOpen?'kapi-acildi':'kapi-kapa');
      }
    },
    {
      id:'yanik-tabela',
      pos:new T.Vector3(maxX+0.25,1.52,-4.45),
      maxDist:2.6,
      minDot:0.72,
      getLabel:()=>'E &ensp; Uyarı tahtasını oku',
      onUse:({ui})=>ui.gozlemGoster('Tahtada yanık izlerinin üstüne kazınmış: "GİRİLMEZ · 1936". Sövenin yanında yedi tırnak izi var.')
    },
    {
      id:'yanik-kutu',
      pos:new T.Vector3(ox+0.22,0.45,oz+0.04),
      maxDist:2.6,
      minDot:0.66,
      getLabel:()=>'E &ensp; Ocak taşındaki kutuyu incele',
      onUse:({ui})=>ui.belgeAc('yanik-kutu')
    }
  ];

  return {
    door:hinge,
    setDoorOpen:v=>{doorOpen=Boolean(v);hinge.rotation.y=doorOpen?-Math.PI*0.48:0.14;},
    update,
    freeDoor,
    interactables
  };
}
