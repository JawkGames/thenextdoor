import * as T from 'three';
import {worldBoxGeo,zar} from './geometri.js';

const pi=Math.PI;

export async function yanikEvKur({nefes,kit:k,isik,tools,scene,mats,box,cyl,mesh,block,tabelaUret,registerMat,registerTex,uniforms,doga}){
  const minX=-11.4,maxX=-4.4,minZ=-9.2,maxZ=-3.2,r=zar(3611);
  const cx=(minX+maxX)*0.5,cz=(minZ+maxZ)*0.5;
  const w=maxX-minX,d=maxZ-minZ;
  const charred=mats.yanikAhsap;
  const sootStone=mats.komurTas;

  await nefes();
  // Yanmış döşeme: aralıklı tahtalar, altından toprak görünür
  box(mats.camur,cx,-.02,cz,w,.05,d);
  for(let i=0;i<26;i++){
    const z=minZ+.2+i*(d-.4)/25;
    let x=minX+.2;
    while(x<maxX-.3){
      const u=Math.min(maxX-.15-x,.7+r()*1.9);
      if(r()<.8)box(charred,x+u/2,.028+(r()-.5)*.012,z,u-.02,.036,.205,(r()-.5)*.03,(r()-.5)*.02,(r()-.5)*.02,{yatay:true,uOff:r(),vOff:r(),pah:.006});
      x+=u;
    }
  }

  await nefes();
  // Yıkık taş duvarlar: sütun sütun ufalanan üst kenar, kopan taşlar dibinde
  const harap=(x0,z0,x1,z1,h0,h1,kal=.42)=>{
    const u=Math.hypot(x1-x0,z1-z0),a=Math.atan2(-(z1-z0),x1-x0),n=Math.round(u/.36),b=k.alt((x0+x1)/2,0,(z0+z1)/2,a),faz=r()*6;
    block((x0+x1)/2,(z0+z1)/2,Math.abs(x1-x0)+(x0===x1?kal:0),Math.abs(z1-z0)+(z0===z1?kal:0));
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,x=-u/2+u*t,h=Math.max(.35,h0+(h1-h0)*t+.24*Math.sin(t*u*2.1+faz)+.15*Math.sin(t*u*5.3+faz*2)+(r()-.5)*.16);
      b.box(sootStone,x,h/2,0,u/n+.01,h,kal,0,0,0,{uOff:x,pah:.008});
      for(let j=0;j<2;j++)b.tas(r()<.4?mats.kosetas:sootStone,x+(r()-.5)*.2,h+.03,(j-.5)*kal*.55,.13+r()*.06,.075+r()*.05,.11+r()*.04,r()*6);
      if(r()<.32){const s=.07+r()*.1;b.tas(r()<.5?mats.kosetas:sootStone,x,s*.4,(r()<.5?-1:1)*(kal*.7+r()*.5),s,s*.7,s*.9,r()*6);}
    }
  };
  harap(minX,minZ,minX,maxZ,2.5,2.9);
  harap(minX,minZ,-8.4,minZ,2.6,1.2);harap(-8.4,minZ,maxX,minZ,1.3,2.5);
  harap(minX,maxZ,-8,maxZ,2.5,.95);harap(-7.1,maxZ,maxX,maxZ,1.05,2.6);block(-7.55,maxZ,.9,.42);
  for(let j=0;j<22;j++){const s=.09+r()*.13;tools.tas(j%3?sootStone:mats.kosetas,-7.55+(r()-.5)*1.1,s*.5+r()*.18,maxZ+(r()-.5)*1.1,s,s*.7,s*.85,r()*6);}

  await nefes();
  // Ön duvar (x = -4.4): 1.60m kapı açıklığı z = -6.2 (z ∈ [-7.0, -5.4])
  harap(maxX,minZ,maxX,-7.05,2.6,2.75,.3);
  harap(maxX,-5.35,maxX,maxZ,2.7,2.5,.3);
  box(charred,maxX,2.52,-6.2,0.34,0.22,1.94,.03,0,0);
  box(charred,maxX,1.22,-7.05,0.28,2.44,0.14);
  box(charred,maxX,1.22,-5.35,0.28,2.44,0.14);

  await nefes();
  // GİRİLMEZ · 1936 uyarı tahtası (kapı yanında)
  box(charred,maxX+0.18,1.52,-4.45,0.08,0.36,1.18);
  const warnMat=tabelaUret('GİRİLMEZ  ·  1936',{stil:'uyari'});
  const warnMesh=mesh(new T.PlaneGeometry(1.12,0.30),warnMat,maxX+0.23,1.52,-4.45);
  warnMesh.rotation.y=Math.PI/2;

  await nefes();
  // Çökmüş çatı: bir ucu duvarda, bir ucu yerde kalmış kirişler ve dökülen kiremit
  const kiris=(a,b,kal=.17)=>{
    const A=new T.Vector3(...a),B=new T.Vector3(...b),y=B.clone().sub(A),L=y.length();
    const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1,0,0),y.normalize()));
    const o=A.add(B).multiplyScalar(.5),g=new T.BoxGeometry(L,kal,kal*1.1,18,2,2),p=g.attributes.position,q=g.attributes.uv;
    // Yanık uç incelir, yüzey timsah derisi gibi çatlar
    for(let i=0;i<p.count;i++){const t=p.getX(i)/L+.5,n=(1-.5*Math.max(0,t-.72)/.28)*(1+.1*Math.sin(p.getX(i)*17+p.getY(i)*9));p.setY(i,p.getY(i)*n);p.setZ(i,p.getZ(i)*n);q.setXY(i,q.getX(i)*L/1.6,q.getY(i)*.16);}
    g.computeVertexNormals();
    k.matris(new T.Matrix4().compose(k.dunya(o.x,o.y,o.z),new T.Quaternion().setFromEuler(e),new T.Vector3(1,1,1))).batch(g,charred);
  };
  for(const [a,b,c] of [
    [[-4.7,2.5,-3.9],[-10.9,2.55,-4.7]],[[-4.6,2.55,-8.6],[-9.4,.12,-7.9]],[[-11.2,2.8,-7.4],[-6.6,.1,-8.5]],
    [[-6.4,2.3,-3.3],[-7.9,.08,-5.9],.14],[[-5,2.4,-3.3],[-5.4,2.35,-9],.15],[[-9.6,1.9,-3.3],[-8.9,.1,-4.5],.12],[[-10.9,2.6,-3.8],[-10.2,2.5,-8.9],.15]
  ])kiris(a,b,c);
  for(let i=0;i<9;i++){const x=-5.2-i*.55;kiris([x,2.55+.02*i,-3.2],[x+(r()-.5)*.3,i%3?2.1-r()*.5:.1,-4.4-r()*1.5],.07);}
  const oluk=new T.CylinderGeometry(.085,.1,.4,10,1,true,0,pi);
  for(let i=0;i<120;i++){
    const m=i%3,a=r()*6.28,u=r()**.6*(m?1.5:.8),x=(m===0?-9.7:m===1?-6.2:-7.6)+Math.cos(a)*u,z=(m===0?-8.2:m===1?-4.2:-7.7)+Math.sin(a)*u*.7;
    if(x<minX+.5||x>maxX-.35||z<minZ+.4||z>maxZ-.4||(x>-6.4&&Math.abs(z+6.2)<.85))continue;
    k.batch(oluk.clone(),i%3?mats.isliKiremit:sootStone,x,.09+Math.max(0,.17-u*.12)*r()*1.6,z,pi/2+(r()-.5)*.6,r()*6.28,(r()-.5)*.5);
  }
  await nefes();
  // Demir karyola, çıkrık ve beşik: yangından kalanlar
  k.model('old_bed_frame',-10.35,.03,-3.95-.35,pi/2,.86,{renk:0x5a4a42,rz:.03});block(-10.35,-4.3,1.75,.85);
  k.model('spinning_wheel_01',-5.25,.03,-8.45,2.5,1,{renk:0x4a3c34});block(-5.25,-8.45,.6,.6);
  {
    const b=k.alt(-8.35,.06,-4.55,.5);b.block(0,0,.85,.5);
    for(const s of [-1,1]){
      b.box(charred,0,.3,s*.19,.8,.17,.022,s*.16,0,0,{yatay:true});
      for(let i=0;i<9;i++)b.cyl(charred,-.34+i*.085,.45,s*.215,.008,.01,.16,7);
      b.box(charred,0,.54,s*.225,.8,.03,.032,0,0,0,{yatay:true});
      const u=[];for(let i=0;i<=8;i++){const t=(i/8-.5)*2;u.push([s*.33,.07+.075*t*t,t*.31]);}
      b.buk(charred,u,.019,14);b.box(charred,s*.4,.38,0,.024,.44,.42,0,0,s*-.09);
    }
    b.box(charred,0,.17,0,.78,.02,.36,0,0,0,{yatay:true});b.box(mats.keten,-.04,.2,.02,.5,.05,.26,.05,.12,.04);
  }
  k.model('wicker_basket_01',-6.1,.04,-3.75,.7,.85,{renk:0x3c342e});k.model('brass_pot_02',-9.9,.05,-7.5,.3,1,{rz:1.35,renk:0x6d5f52});
  k.model('can_rusted',-6.9,.05,-7.2,1.2,1,{rz:1.5});k.model('metal_jug',-10.55,.27,-7.35,2,1,{renk:0x5c534a});
  await nefes();
  // Yedi yıldır kimse yok: ısırgan, eğrelti ve sarmaşık içeri girmiş
  for(let i=0;i<26;i++){
    const kn=i%4,u=.35+r()*.5,x=kn===0?minX+u:kn===1?maxX-u:minX+.6+r()*(w-1.2),z=kn===2?minZ+u:kn===3?maxZ-u:minZ+.6+r()*(d-1.2);
    if(x>-6&&Math.abs(z+6.2)<1.1)continue;if(x<-10&&Math.abs(z+6.2)<1.2)continue;
    if(i%2)k.model('nettle_plant',x,.02,z,r()*6,2.2+r()*1.6,{parca:Math.floor(r()*6),renk:0x8e8a66,golge:false});
    else k.model('fern_02',x,.03,z,r()*6,.6+r()*.5,{parca:Math.floor(r()*4),renk:0x9a8c60,golge:false});
  }
  if(doga){doga.sarmasik(k,minX+.24,.05,-8,pi/2,1.9,2.5,.9);doga.sarmasik(k,-5.6,.05,minZ+.24,0,2.1,2.1,.9);doga.sarmasik(k,maxX+.2,.05,-8.3,pi/2,1.5,2.4,.9);doga.sarmasik(k,-9.8,.05,maxZ+.25,0,2.6,1.9,1);}

  await nefes();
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

  await nefes();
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
  await nefes();
  // Çöküntü çizgisindeki çivi, kiremit ve yanık döşeme kıymıkları
  for(let i=0;i<81;i++){
    const a=i*2.4,x=-7.8+2.76*Math.cos(a),z=cz+2.28*Math.sin(a),k=(i*53%23)/23;
    if(i%3===0)box(mats.komur,x,.088,z,.14+k*.51,.022+k*.04,.064,.04,a,.09);
    else tools.tas(i%5?sootStone:mats.kiremit,x,.081,z,.042+k*.126,.032+k*.055,.064+k*.055,a);
    if(i%7===0)cyl(mats.koyuDemir,x,.144,z,.009,.006,.122,6,.45,a,-.3);
  }
  await nefes();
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
  await nefes();
  // İsli teneke aile kutusu (hafif pirinç parlaklığı)
  const boxKeep=mesh(new T.BoxGeometry(0.28,0.12,0.20),mats.pasliDemir,ox+0.20,0.30,oz+0.04);
  boxKeep.rotation.y=0.35;
  boxKeep.castShadow=true;
  const lid=new T.Mesh(new T.BoxGeometry(.29,.016,.21),mats.koyuDemir);
  lid.position.y=.057;boxKeep.add(lid);
  const clasp=new T.Mesh(new T.BoxGeometry(.043,.055,.008),mats.bronz);
  clasp.position.set(0,.021,.105);boxKeep.add(clasp);
  mesh(new T.BoxGeometry(0.126,0.009,0.168),mats.aile,ox+0.20,0.374,oz+0.04).rotation.y=0.45;

  await nefes();
  // Yıkıntı içine süzülen soğuk ay ışığı dolgusu + ocak kovuğunda sönmüş kor ışıltısı
  const ruinMoon=new T.PointLight(0x7ea6d8,17,12,1.35);
  ruinMoon.position.set(-7.6,2.85,-6.2);
  isik(ruinMoon,null);
  const hearthGlow=new T.PointLight(0xff6b2e,5,4.6,1.7);
  hearthGlow.position.set(ox+0.55,0.52,oz);
  isik(hearthGlow,null);

  await nefes();
  // Hafif yüzen kül zerreleri (yumuşak dairesel nokta dokusu)
  const ashCanvas=document.createElement('canvas');
  ashCanvas.width=ashCanvas.height=32;
  const ashCtx=ashCanvas.getContext('2d',{willReadFrequently:true});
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

  await nefes();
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

  await nefes();
  // Sıçan: fener yaklaşınca duvar dibinden kaçar
  const sican=new T.Group(),iz=[[-9.9,-8.75],[-7.9,-8.7],[-6.1,-8.72],[-4.95,-8.1],[-4.85,-7.35]];
  sican.position.set(iz[0][0],.045,iz[0][1]);scene.add(sican);
  k.tak('street_rat',sican,o=>{o.scale.setScalar(1.5);});
  let yol=0,yon=0,bekle=0;
  const yer=new T.Vector3();
  function sicanGuncelle(t,dt){
    bekle-=dt;
    if(!yon&&bekle<=0){
      sican.getWorldPosition(yer);const u=uniforms.uLampPos.value;
      if(Math.hypot(yer.x-u.x,yer.z-u.z)<2.9){yon=yol<.5?1:-1;}
    }
    if(yon){
      yol=T.MathUtils.clamp(yol+yon*dt*.52,0,1);
      const a=yol*(iz.length-1),i=Math.min(iz.length-2,Math.floor(a)),f=a-i;
      sican.position.set(T.MathUtils.lerp(iz[i][0],iz[i+1][0],f),.045+.012*Math.abs(Math.sin(t*27)),T.MathUtils.lerp(iz[i][1],iz[i+1][1],f));
      sican.rotation.y=Math.atan2((iz[i+1][0]-iz[i][0])*yon,(iz[i+1][1]-iz[i][1])*yon)+.12*Math.sin(t*24);
      if(yol===0||yol===1){yon=0;bekle=6;}
    }
  }

  let doorOpen=false;
  let bitisSesi=null;
  function update(t,dt){
    const target=doorOpen?-Math.PI*0.48:0.14; // kapalıyken bile hafif aralık ve çarpık
    hinge.rotation.y=T.MathUtils.damp(hinge.rotation.y,target,5.0,dt);
    if(bitisSesi&&Math.abs(hinge.rotation.y-target)<0.018){
      bitisSesi();bitisSesi=null;
    }
    sicanGuncelle(t,dt);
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

  await nefes();
  return {
    door:hinge,
    setDoorOpen:v=>{doorOpen=Boolean(v);hinge.rotation.y=doorOpen?-Math.PI*0.48:0.14;},
    update,
    freeDoor,
    interactables
  };
}
