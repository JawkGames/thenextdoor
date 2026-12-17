import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {office} from './ofis.js';
import {bakkalKur} from './bakkal.js';
import {yanikEvKur} from './yanikEv.js';
import {mezarlikKur} from './mezarlik.js';
import {
  islakArnavutUygula,
  duvarEskitmeUygula,
  isikliPencereMateryali,
  gokyuzuMateryali,
  ruzgarUygula,
  hacimselIsikMateryali
} from './shaderler.js';
import {worldBoxGeo} from './geometri.js';

const V=T.Vector3,pi=Math.PI;

export function village(scene,loader,{mats,uniforms,tabelaUret,registerMat,registerTex}){
  let seed=1943;
  const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const walls=[],batches=new Map();

  // Malzeme birleştirmesi yalnızca aynı hücre ve görünürlük katmanında.
  const cell=(x,z)=>Math.floor(x/12)+','+Math.floor(z/12);
  let layer=0;
  function interior(id){
    layer=id;
    const first=scene.children.length;
    return ()=>{
      for(const child of scene.children.slice(first)){
        child.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine)o.layers.set(id);});
      }
      layer=0;
    };
  }
  function block(x,z,w,d){
    walls.push([x,z,w/2+0.29,d/2+0.29]);
  }

  function mesh(g,m,x=0,y=0,z=0){
    const o=new T.Mesh(g,m);
    o.position.set(x,y,z);
    scene.add(o);
    return o;
  }

  function normalizeForBatch(g){
    const out=g.index?g.toNonIndexed():g;
    if(!out.attributes.normal)out.computeVertexNormals();
    if(!out.attributes.uv){
      const count=out.attributes.position.count;
      out.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(count*2),2));
    }
    return out;
  }

  function batch(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    const ng=normalizeForBatch(g);
    ng.rotateX(rx);
    ng.rotateY(ry);
    ng.rotateZ(rz);
    ng.translate(x,y,z);
    const key=m.id+':'+layer+':'+cell(x,z);
    if(!batches.has(key))batches.set(key,{m,layer,parts:[]});
    batches.get(key).parts.push(ng);
  }

  function box(m,x,y,z,w,h,d,rx=0,ry=0,rz=0,uvOpts={}){
    batch(worldBoxGeo(w,h,d,{tile:2.0,...uvOpts}),m,x,y,z,rx,ry,rz);
  }

  function cyl(m,x,y,z,a,b,h,n=16,rx=0,ry=0,rz=0){
    batch(new T.CylinderGeometry(a,b,h,n),m,x,y,z,rx,ry,rz);
  }

  // Üçgen çatı alın duvarı
  function triangleGable(m,x,y,z,w,h,d,rotY=0){
    const shape=new T.Shape();
    shape.moveTo(-w*0.5,0);
    shape.lineTo(w*0.5,0);
    shape.lineTo(0,h);
    shape.closePath();
    const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});
    g.translate(0,0,-d*0.5);
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,uv.getX(i)/2.0,uv.getY(i)/2.0);
    }
    batch(g,m,x,y,z,0,rotY,0);
  }

  // --- Dış mekân materyalleri ve shader bağlantıları ---
  const disTas=mats.tas.clone();
  duvarEskitmeUygula(disTas,'tas');
  registerMat(disTas);

  const disSiva=mats.siva.clone();
  duvarEskitmeUygula(disSiva,'siva');
  registerMat(disSiva);

  const disTuglaSiva=mats.tuglaSiva.clone();
  duvarEskitmeUygula(disTuglaSiva,'tuglasiva');
  registerMat(disTuglaSiva);

  const disKiris=mats.kirisAhsap.clone();
  duvarEskitmeUygula(disKiris,'kiris');
  registerMat(disKiris);

  const disCit=mats.citAhsap.clone();
  duvarEskitmeUygula(disCit,'cit');
  registerMat(disCit);

  const disPencere=mats.pencereAhsap.clone();
  duvarEskitmeUygula(disPencere,'pencere');
  registerMat(disPencere);

  const disKapi=mats.kapiAhsap.clone();
  duvarEskitmeUygula(disKapi,'kapi');
  registerMat(disKapi);

  const disAhsap=disKiris;

  const roof=mats.cati;
  const dark=mats.koyuDemir;
  const glass=mats.sogukCam;
  const litMat=registerMat(isikliPencereMateryali(uniforms));

  // --- Ay yönü ve gökyüzü ---
  const moonDir=new T.Vector3(-0.32,0.36,-0.87).normalize();
  uniforms.uMoonDir.value.copy(moonDir);

  const skyMat=registerMat(gokyuzuMateryali(mats.geceSkyTex,moonDir,uniforms));
  const sky=mesh(new T.SphereGeometry(105,64,32,0,2*pi,0,pi*0.56),skyMat);
  sky.renderOrder=-2;

  scene.background=new T.Color(0x0b1520);
  scene.fog=new T.FogExp2(0x0f1c28,0.029);

  const hemi=new T.HemisphereLight(0x557da3,0x161412,0.42);
  scene.add(hemi);

  const moon=new T.DirectionalLight(0x9ac6f5,2.25);
  moon.position.copy(moonDir).multiplyScalar(40);
  moon.castShadow=true;
  Object.assign(moon.shadow.camera,{left:-28,right:28,top:28,bottom:-28,near:0.5,far:85});
  moon.shadow.mapSize.set(2048,2048);
  moon.shadow.normalBias=0.032;
  moon.shadow.bias=-0.0002;
  moon.shadow.autoUpdate=false;
  moon.shadow.needsUpdate=true;
  scene.add(moon);

  // --- Zemin ve ıslak yağmurlu arnavut kaldırımı ---
  const floorMat=mats.toprak.clone();
  floorMat.color.setHex(0x5b5346);
  registerMat(floorMat);
  const floor=mesh(new T.PlaneGeometry(130,130),floorMat);
  floor.rotation.x=-pi/2;
  floor.receiveShadow=true;

  const road=mats.arnavut;
  islakArnavutUygula(road,uniforms,mats.toprak.map,mats.toprak.normalMap);

  const path=z=>Math.sin((z-7)*0.23)*0.78;
  function lane(cross){
    const g=new T.PlaneGeometry(6.4,60,40,200),p=g.attributes.position,masks=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=-p.getY(i);
      const edgeNoise=(Math.sin(z*1.7+x*2.1)+Math.cos(z*0.9))*0.18;
      const roadMask=T.MathUtils.clamp((2.28-Math.abs(x)+edgeNoise)*1.45,0,1);
      masks.push(roadMask);
      const crown=0.018*(1-Math.min(1,Math.abs(x)/2.5));
      const bump=Math.sin(x*5.2)*Math.cos(z*4.8)*0.007*roadMask;
      p.setXYZ(i,x+path(z),-z,(cross?0.008:0.015)+crown+bump);
      g.attributes.uv.setXY(i,x/2.8,z/2.8);
    }
    g.setAttribute('aRoad',new T.Float32BufferAttribute(masks,1));
    g.computeVertexNormals();
    g.rotateX(-pi/2);
    if(cross)g.rotateY(pi/2);
    const rm=mesh(g,road);
    rm.receiveShadow=true;
  }
  lane(false);
  lane(true);

  // Yol kenarına gömülü doğal seyrek taşlar
  for(const [z,s] of [[12.6,-1],[9.4,1],[6.1,-1],[3.4,1],[-4.5,-1],[-7.2,1]]){
    const rx=path(z)+s*(2.32+rand()*0.32);
    box(disTas,rx,-0.015,z,0.32+rand()*0.18,0.08,0.44+rand()*0.22,(rand()-0.5)*0.12,rand()*0.6,(rand()-0.5)*0.12);
  }

  function warm(x,y,z,power,dist=7.5){
    const l=new T.PointLight(0xff8e36,power,dist,1.75);
    l.position.set(x,y,z);
    scene.add(l);
    return l;
  }

  function ridge(x,y,z,w,d,wallMat=disKiris){
    const angle=0.50,s=w*0.5+0.50,h=w*0.5*Math.tan(angle);
    for(const side of [-1,1]){
      box(roof,x+side*s*0.5,y+(s*0.5-0.50)*Math.tan(angle),z,s/Math.cos(angle),0.16,d+0.96,0,0,-side*angle,{yatay:true});
      box(disKiris,x+side*s,y-0.30,z,0.12,0.20,d+1.02,0,0,0,{yatay:true});
    }
    box(disKiris,x,y+h+0.02,z,0.18,0.16,d+1.04,0,0,0,{yatay:true});
    triangleGable(wallMat,x,y,z,w,h,d-0.04,0);
    for(let rz=z-d*0.45;rz<=z+d*0.45;rz+=0.75){
      for(const side of [-1,1]){
        box(disKiris,x+side*(w*0.5+0.34),y-0.21,rz,0.34,0.08,0.08,0,0,-side*angle,{yatay:true});
      }
    }
  }

  function house(x,z,levels,w=6,d=5){
    const h=levels*2.85,front=z+d*0.5;
    block(x,z,w+0.35,d+0.55);
    box(disTas,x,1.42,z,w,2.84,d);
    if(levels===2){
      box(disTuglaSiva,x,4.25,z,w+0.36,2.85,d+0.36);
      for(const s of [-1,1]){
        box(disKiris,x+s*(w*0.35),2.76,z+d*0.5+0.08,0.16,0.28,0.28,-0.45,0,0);
        box(disKiris,x+s*(w*0.35),2.76,z-d*0.5-0.08,0.16,0.28,0.28,0.45,0,0);
      }
    }
    for(let i=0;i<levels;i++){
      const a=w*0.5+i*0.18,b=d*0.5+i*0.18,y=i*2.85;
      for(const s of [-1,1]){
        for(const t of [-1,1])box(disKiris,x+s*a,y+1.42,z+t*b,0.18,2.85,0.18);
        box(disKiris,x+s*a,y+2.72,z,0.22,0.22,2*b+0.2,0,0,0,{yatay:true});
        box(disKiris,x,y+2.72,z+s*b,2*a,0.22,0.22,0,0,0,{yatay:true});
        if(i)box(disKiris,x+s*1.04,y+1.4,z+b,0.15,2.8,0.14);

        for(const side of [true,false]){
          const X=x+s*(side?a+0.04:w*0.29),Z=z+(side?0:b+0.04),Y=y+1.55;
          const on=rand()<0.34;
          function panel(m,u,v,f,width,height,depth,ry=0,uvOpts={}){
            if(side)box(m,X+s*f,Y+v,Z+u,depth,height,width,0,ry,0,uvOpts);
            else box(m,X+u,Y+v,Z+f,width,height,depth,0,ry,0,uvOpts);
          }
          panel(disPencere,0,0,0,1.20,1.58,0.14,0,{tile:1.5});
          panel(on?litMat:glass,0,0,0.08,0.96,1.32,0.04);
          layer=3;
          panel(disPencere,0,0,0.12,0.065,1.40,0.06,0,{tile:1.5});
          for(const t of [-1,1])panel(disPencere,0,t*0.22,0.12,1.0,0.05,0.05,0,{tile:1.5,yatay:true});
          layer=0;
          panel(disPencere,0,-0.78,0.10,1.44,0.12,0.34,0,{tile:1.5,yatay:true});
          if(!side){
            const ajar=(rand()-0.5)*0.32;
            panel(disCit,0.82,0,0.03,0.44,1.52,0.07,ajar,{tile:1.5});
          }
        }
      }
    }
    box(dark,x,1.14,front+0.05,1.50,2.32,0.18);
    box(disKapi,x,1.06,front+0.16,1.20,2.12,0.09,0,0,0,{tile:1.45});
    for(const y of [0.36,1.78])box(dark,x,y,front+0.215,1.17,0.07,0.024,0,0,0,{yatay:true});
    box(dark,x+0.44,1.02,front+0.22,0.08,0.18,0.03);
    box(disTas,x,0.09,front+0.32,1.82,0.18,0.80);
    box(roof,x,2.53,front+0.44,2.06,0.13,1.10,0.23,0,0,{yatay:true});
    box(disTas,x+w*0.27,h+0.85,z-0.73,0.68,2.65,0.70);
    box(disKiris,x+w*0.27,h+2.18,z-0.73,0.82,0.14,0.84,0,0,0,{yatay:true});
    cyl(disTas,x+w*0.27,h+2.42,z-0.73,0.13,0.16,0.36,10);
    ridge(x,h,z,w+(levels-1)*0.36,d+(levels-1)*0.36,levels===2?disSiva:disKiris);
  }

  // Ön ve çevre köy evleri (Bakkal, Yanık Ev ve Mezarlık yerleri açık bırakılır)
  house(-7.0,8.0,2);
  house(8.0,-6.0,2,7);
  house(6.6,-16.0,2);
  house(-8.0,19.0,2,7);
  house(8.0,19.0,2,7);
  for(const s of [-1,1])for(const z of [-16,-6,7,17])house(16*s,z,rand()<0.55?2:1);
  house(0,-24,2,8);

  // --- GİRİLEBİLİR MEKÂNLAR ---
  const officeCtrl=office({
    interior,scene,
    loader,
    mats,
    uniforms,
    box,
    cyl,
    mesh,
    block,
    ridge:(x,y,z,w,d)=>ridge(x,y,z,w,d,disKiris),
    tabelaUret,
    registerMat,
    registerTex
  });

  const bakkal=bakkalKur({
    interior,scene,
    mats,
    uniforms,
    box,
    cyl,
    mesh,
    block,
    ridge,
    tabelaUret,
    registerMat,
    disTas,
    disTuglaSiva,
    disKiris,
    disPencere
  });

  const yanikEv=yanikEvKur({
    scene,
    mats,
    box,
    cyl,
    mesh,
    block,
    tabelaUret,
    registerMat,
    registerTex
  });

  const mezarlik=mezarlikKur({
    scene,
    mats,
    box,
    cyl,
    mesh,
    block,
    tabelaUret,
    registerMat,
    disTas
  });

  // Müfettişlik çıkışı ön sol sundurma direği ve eşik
  box(disKiris,-2.35,1.52,14.22,0.22,3.04,0.22);
  box(disKiris,-1.25,2.72,14.22,2.40,0.18,0.20,0,0,0,{yatay:true});
  box(disKiris,-2.05,2.44,14.22,0.12,0.68,0.12,0,0,0.78);
  box(disTas,0,0.03,14.78,1.72,0.06,0.52);

  // Sıcak sokak pencere ışıkları
  warm(-3.65,1.88,7.6,15,8.5);
  warm(4.25,1.90,-3.4,19,9.5);
  warm(-5.25,1.90,-6.2,9,7.5);

  // --- MEYDAN KUYUSU (SARIKUYU) + HAREKETLİ ÇIKRIK VE KOVA ---
  const wx=1.15,wz=-1.55;
  block(wx,wz,2.25,2.25);
  for(let i=0;i<16;i++){
    const a=i*pi/8;
    const hVar=(rand()-0.5)*0.05;
    box(disTas,wx+Math.sin(a)*0.98,0.49+hVar,wz+Math.cos(a)*0.98,0.43,0.98,0.30,0,a);
    box(disTas,wx+Math.sin(a)*0.99,1.02,wz+Math.cos(a)*0.99,0.46,0.16,0.44,0,a);
  }
  cyl(mats.kuyuSuyu,wx,0.72,wz,0.88,0.88,0.05,32);

  for(const s of [-1,1]){
    box(disKiris,wx+s*1.04,1.68,wz,0.16,2.45,0.16);
    box(disKiris,wx+s*0.86,2.48,wz,0.10,0.52,0.10,0,0,s*0.72);
  }
  ridge(wx,2.80,wz,2.45,1.62,disKiris);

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
  cMesh(new T.BoxGeometry(0.22,0.04,0.04),dark,1.20,0,0);
  cMesh(new T.BoxGeometry(0.04,0.22,0.04),dark,1.30,-0.10,0);
  cMesh(new T.BoxGeometry(0.16,0.045,0.045),dark,1.38,-0.20,0);

  // Kuyuya inen kova ve halat
  const bucketGroup=new T.Group();
  bucketGroup.position.set(wx,0,wz);
  scene.add(bucketGroup);
  const ropeDrop=new T.Mesh(new T.CylinderGeometry(0.022,0.022,0.92,8),mats.ip);
  ropeDrop.position.set(0,1.52,0);
  bucketGroup.add(ropeDrop);
  const bucketBody=new T.Mesh(new T.CylinderGeometry(0.18,0.14,0.28,14),disCit);
  bucketBody.position.set(0,1.06,0);
  bucketBody.castShadow=true;
  const bucketHoop=new T.Mesh(new T.CylinderGeometry(0.185,0.185,0.03,14),dark);
  bucketHoop.position.set(0,1.14,0);
  bucketGroup.add(bucketBody,bucketHoop);

  // Kuyu feneri
  const lx=wx-1.08,ly=1.96,lz=wz+0.68;
  uniforms.uWellLightPos.value.set(lx,ly,lz);
  box(dark,wx-0.96,2.26,wz+0.36,0.12,0.06,0.68);
  cyl(dark,lx,ly+0.16,lz,0.11,0.03,0.12,12);
  cyl(dark,lx,ly-0.14,lz,0.10,0.11,0.06,12);
  const wellFlameMat=registerMat(new T.MeshBasicMaterial({color:new T.Color(2.6,1.45,0.48)}));
  mesh(new T.CylinderGeometry(0.062,0.072,0.22,14),wellFlameMat,lx,ly,lz);
  warm(lx,ly,lz,24,12.5);
  const wellHaloMat=registerMat(hacimselIsikMateryali(0xff9b44,0.075));
  const wellHalo=mesh(new T.SphereGeometry(0.85,16,12),wellHaloMat,lx,ly,lz);
  wellHalo.renderOrder=5;

  // --- CAMİ VE MİNARE ---
  const mx=5.3,mz=-22.5;
  block(mx,mz,2.2,2.2);
  box(disTas,mx-2.2,2.4,mz,4.6,4.8,4.6);
  mesh(new T.SphereGeometry(2.05,24,14,0,2*pi,0,pi*0.5),roof,mx-2.2,4.8,mz);
  cyl(disSiva,mx,6.2,mz,0.72,1.18,12.4,16);
  cyl(disTas,mx,10.2,mz,1.26,0.74,0.72,16);
  cyl(disSiva,mx,12.2,mz,0.58,0.65,4.0,16);
  for(let i=0;i<18;i++){
    cyl(disKiris,mx+1.1*Math.cos(i*pi/9),10.89,mz+1.1*Math.sin(i*pi/9),0.04,0.04,0.84,6);
  }
  cyl(disKiris,mx,11.3,mz,1.24,1.24,0.12,16);
  cyl(roof,mx,15.8,mz,0.03,0.82,3.4,16);
  cyl(mats.pirinc,mx,17.85,mz,0.025,0.05,0.8,8);

  // --- KAVŞAK YÖN TABELASI VE MEYDAN VARİL/EL ARABASI ---
  const spX=2.55,spZ=2.75;
  box(disTas,spX,0.14,spZ,0.38,0.28,0.38);
  box(disKiris,spX,1.38,spZ,0.15,2.72,0.15);
  box(dark,spX,2.76,spZ,0.20,0.06,0.20);
  block(spX,spZ,0.36,0.36);
  for(const [sy,sry,stext] of [
    [2.34,0.24,'ARİF’İN BAKKALI →'],
    [2.02,-0.24,'← 1936 YANIK EV'],
    [1.70,0.04,'↑ MEZARLIK']
  ]){
    const bnx=Math.sin(sry)*0.098,bnz=Math.cos(sry)*0.098;
    const lnx=Math.sin(sry)*0.124,lnz=Math.cos(sry)*0.124;
    const rnx=Math.sin(sry)*0.072,rnz=Math.cos(sry)*0.072;
    box(disCit,spX+bnx,sy,spZ+bnz,1.12,0.22,0.045,0,sry,0,{tile:1.4,yatay:true});
    const sm=tabelaUret(stext,{stil:'tahta',genislik:768,yukseklik:192});
    const f=mesh(new T.PlaneGeometry(1.06,0.19),sm,spX+lnx,sy,spZ+lnz);
    f.rotation.y=sry;
    const b=mesh(new T.PlaneGeometry(1.06,0.19),sm,spX+rnx,sy,spZ+rnz);
    b.rotation.y=sry+pi;
  }

  // Meydan kenarı meşe variller ve ahşap el arabası
  for(const [bx,br,bh,bz] of [[-3.68,0.26,0.84,5.45],[-4.02,0.22,0.72,5.02]]){
    cyl(disCit,bx,bh*0.5,bz,br*0.92,br*0.88,bh,14);
    for(const hy of [bh*0.2,bh*0.5,bh*0.82])cyl(dark,bx,hy,bz,br*0.94,br*0.94,0.032,14);
  }
  const cxH=-3.72,czH=6.28,cryH=0.22;
  box(disKiris,cxH,0.34,czH,0.74,0.08,1.04,0,cryH,0,{yatay:true});
  for(const s of [-1,1]){
    box(disKiris,cxH+Math.cos(cryH)*s*0.34,0.44,czH-Math.sin(cryH)*s*0.34,0.05,0.18,1.04,0,cryH,0,{yatay:true});
    box(disKiris,cxH+Math.cos(cryH)*s*0.24-Math.sin(cryH)*0.68,0.36,czH-Math.sin(cryH)*s*0.24-Math.cos(cryH)*0.68,0.05,0.05,0.52,0.12,cryH,0,{yatay:true});
    cyl(dark,cxH+Math.cos(cryH)*s*0.42,0.24,czH-Math.sin(cryH)*s*0.42,0.24,0.24,0.045,14,0,cryH,pi/2);
  }
  block(-3.75,5.65,1.05,1.75);

  // --- ÇİTLER (yeni girilebilir kapıların önü açık, ayrı eskitilmiş çam çit dokusu) ---
  for(const [s,z] of [[-1,7.3],[-1,18],[1,18],[1,-7],[1,-16]]){
    const x=s*3.15;
    block(x,z,0.20,5.2);
    for(const pz of [z-2.55,z+2.55]){
      box(disCit,x,0.62,pz,0.16,1.24,0.16,0,0,0,{tile:1.5});
    }
    for(let i=0;i<12;i++){
      const pz=z-2.32+i*0.42;
      const ph=0.86+rand()*0.34;
      box(disCit,x,ph*0.5-0.02,pz,0.065,ph,0.26,(rand()-0.5)*0.08,(rand()-0.5)*0.05,0,{tile:1.5,uOff:i*0.29});
      for(const ny of [0.32,0.78]){
        box(dark,x-s*0.116,ny,pz,0.016,0.026,0.026);
      }
    }
    for(const y of [0.32,0.78])box(disCit,x-s*0.075,y,z,0.075,0.11,5.2,0,0,0,{tile:1.5,yatay:true});
  }

  // --- MEYDAN LEVHASI (SARIKUYU) ---
  box(disCit,-2.88,0.88,8.76,0.14,1.76,0.14,0,0,0,{tile:1.5});
  box(disCit,-2.85,1.60,8.85,1.74,0.48,0.10,0,0.38,0,{tile:1.5,yatay:true});
  const signMat=tabelaUret('SARIKUYU',{stil:'tahta'});
  const signMesh=mesh(new T.PlaneGeometry(1.66,0.42),signMat,-2.830,1.60,8.902);
  signMesh.rotation.y=0.38;
  signMesh.receiveShadow=true;
  block(-2.85,8.85,0.22,0.22);

  // --- TELGRAF DİREKLERİ VE SARKAN TELLER ---
  for(let z=-22;z<=22;z+=11){
    const x=-3.36;
    cyl(disCit,x,3.7,z,0.085,0.16,7.4,10);
    block(x,z,0.28,0.28);
    box(disKiris,x,7.0,z,1.84,0.13,0.15,0,0,0,{yatay:true});
    box(dark,x-0.42,6.78,z,0.52,0.04,0.04,0,0,0.62);
    box(dark,x+0.42,6.78,z,0.52,0.04,0.04,0,0,-0.62);
    for(const dx of [-0.72,0,0.72]){
      cyl(glass,x+dx,7.18,z,0.08,0.085,0.26,10);
      if(z<22){
        batch(new T.TubeGeometry(new T.QuadraticBezierCurve3(
          new V(x+dx,7.26,z),
          new V(x+dx,5.25,z+5.5),
          new V(x+dx,7.26,z+11)
        ),18,0.017,5),dark);
      }
    }
  }

  // --- DOĞA: KIVRIMLI KIŞ AĞAÇLARI, ÇAM ORMANI VE RÜZGARLI OTLAR ---
  const leafMat=registerMat(new T.MeshStandardMaterial({color:0x0a1417,roughness:0.95,side:T.DoubleSide}));
  const grassMat=registerMat(new T.MeshStandardMaterial({color:0x3f3c26,roughness:0.86,side:T.DoubleSide}));
  ruzgarUygula(grassMat,uniforms);

  const blades=new Map(),needles=new Map(),trunks=new Map();
  function bucket(map,x,z){
    const key=cell(x,z);
    if(!map.has(key))map.set(key,[]);
    return map.get(key);
  }
  function tuft(buffer,x,y,z,r,h,count){
    for(let j=0;j<count;j++){
      const a=rand()*pi*2,b=Math.cos(a),c=Math.sin(a),w=r*(h<0?0.58:0.08+rand()*0.16);
      buffer.push(x-c*w,y,z+b*w,x+c*w,y,z-b*w,x+b*r,y+h*(0.5+rand()),z+c*r);
    }
  }

  for(let j=0;j<7200;j++){
    const x=rand()*46-23,z=rand()*54-27;
    if(Math.abs(x)<3.2&&z>14.8)continue;
    if(x>4.0&&x<10.6&&z>4.4&&z<10.8)continue;
    if(x>-11.6&&x<-4.2&&z>-9.4&&z<-3.0)continue;
    if(Math.abs(x-path(z))<1.85+rand()*0.55||Math.abs(z+path(x))<2.15)continue;
    tuft(bucket(blades,x,z),x,0,z,0.14,0.09+rand()*0.36,7);
  }

  const barkMat=disAhsap;
  let treeLevels;
  function branch(p,dir,r,n){
    const end=p.clone().add(dir);
    const mid=p.clone().lerp(end,0.5).add(new V((rand()-0.5)*dir.length()*0.16,dir.length()*0.06,(rand()-0.5)*dir.length()*0.16));
    const curve=new T.QuadraticBezierCurve3(p.clone(),mid,end.clone());
    const segs=n>3?6:4;
    const g=new T.TubeGeometry(curve,segs,r*0.76,n>3?7:5,false);
    // Uzak dallarda aynı eğri ve kalınlık, daha az yüzey.
    const levels=treeLevels;
    levels[0].push(g);
    levels[1].push(new T.TubeGeometry(curve,2,r*.76,4,false));
    if(n>0){
      for(const side of [-1,1]){
        const spread=0.28+rand()*0.42;
        const d=dir.clone().multiplyScalar(0.68).add(new V(
          side*dir.length()*spread,
          dir.length()*(0.16+rand()*0.26),
          (rand()-0.5)*dir.length()*0.72
        ));
        branch(end,d,r*0.64,n-1);
      }
    }
  }

  for(const [tx,tz,leanX] of [[-3.85,2.2,0.55],[4.25,3.5,-0.52],[-4.1,-10.5,0.48],[3.8,13.6,-0.35],[-10.8,-1.2,0.4],[10.8,1.2,-0.4]]){
    treeLevels=[[],[]];
    branch(new V(tx,0,tz),new V(leanX,2.95,(rand()-0.5)*0.5),0.27,5);
    const lod=new T.LOD();
    lod.position.set(tx,0,tz);
    treeLevels.forEach((geos,i)=>{
      const obj=new T.Mesh(mergeGeometries(geos).translate(-tx,0,-tz),barkMat);
      obj.castShadow=obj.receiveShadow=true;
      lod.addLevel(obj,i?22:0,.08);
    });
    scene.add(lod);
    block(tx,tz,0.44,0.44);
  }

  for(let j=0;j<145;j++){
    const a=j*2.4,r=25.5+rand()*19,x=Math.cos(a)*r,z=Math.sin(a)*r,h=5.2+rand()*8.5;
    bucket(trunks,x,z).push([x,z,h]);
    for(let i=1;i<9;i++)tuft(bucket(needles,x,z),x,h*(0.96-i*0.082),z,h*0.044*i,-h*0.18,11);
  }

  const trunkGeo=new T.CylinderGeometry(.05,.26,.84,6);
  for(const group of trunks.values()){
    const trees=new T.InstancedMesh(trunkGeo,barkMat,group.length);
    group.forEach(([x,z,h],i)=>trees.setMatrixAt(i,new T.Matrix4().makeScale(1,h,1).setPosition(x,h*.42,z)));
    trees.castShadow=trees.receiveShadow=true;
    trees.computeBoundingSphere();
    scene.add(trees);
  }
  for(const [groups,m] of [[blades,grassMat],[needles,leafMat]])for(const points of groups.values()){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.computeVertexNormals();
    g.computeBoundingSphere();g.boundingSphere.radius+=.5;
    const o=mesh(g,m);
    o.receiveShadow=true;
  }

  for(const {m,parts,layer:id} of batches.values()){
    const merged=mergeGeometries(parts);
    const obj=mesh(merged,m);
    if(id===3){
      merged.computeBoundingBox();
      const p=merged.boundingBox.getCenter(new V());
      const lod=new T.LOD();
      lod.position.copy(p);
      merged.translate(-p.x,-p.y,-p.z);
      lod.addLevel(obj,0);
      lod.addLevel(new T.Group(),39,.05);
      scene.add(lod);
    }else obj.layers.set(id);
    merged.computeBoundingSphere();
    obj.castShadow=true;
    obj.receiveShadow=true;
    for(const g of parts)g.dispose();
  }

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
      id:'meydan-tabela',
      pos:new T.Vector3(-2.83,1.55,8.90),
      maxDist:2.65,
      minDot:0.70,
      getLabel:()=>'E &ensp; Köy tabelasını oku',
      onUse:({ui})=>ui.gozlemGoster('Yağmurdan şişmiş tahta levha: "SARIKUYU". Alt kenarına taze kireç ve çamur sıçramış.')
    },
    {
      id:'kavsak-tabela',
      pos:new T.Vector3(spX,2.02,spZ),
      maxDist:2.8,
      minDot:0.65,
      getLabel:()=>'E &ensp; Yön tabelasını oku',
      onUse:({ui})=>ui.gozlemGoster('Oklar gösteriyor: Doğu — Arif’in Bakkalı · Batı — 1936 Yanık Ev · Kuzey — Mezarlık.')
    },
    {
      id:'ev-kapi-sol',
      pos:new T.Vector3(-7.0,1.2,10.65),
      maxDist:2.6,
      minDot:0.65,
      getLabel:()=>'E &ensp; Kapıyı çal',
      onUse:({ses,ui})=>{
        ses('kapi-cal');
        ui.gozlemGoster('İçerideki perde hafifçe kıpırdadı ama sürgülü kapıyı kimse açmadı.');
      }
    },
    {
      id:'ev-kapi-kuzey',
      pos:new T.Vector3(0.0,1.2,-21.35),
      maxDist:2.6,
      minDot:0.65,
      getLabel:()=>'E &ensp; Kapıyı çal',
      onUse:({ses,ui})=>{
        ses('kapi-cal');
        ui.gozlemGoster('İçeriden boğuk bir öksürük ve kilit sesi geldi. "Gece kimseye kapı yok!"');
      }
    }
  ];

  const interactables=[
    ...worldInteractables,
    ...officeCtrl.interactables,
    ...bakkal.interactables,
    ...yanikEv.interactables,
    ...mezarlik.interactables
  ];

  const indoorBoxes=[
    {minX:-3.1,maxX:3.1,minZ:14.9,maxZ:22.1},
    bakkal.indoorBox
  ];

  const localLights=scene.children.filter(o=>o.isPointLight&&o.distance>0&&o.visible)
    .map(light=>({light,bounds:new T.Sphere(light.position,light.distance)}));
  const frustum=new T.Frustum(),vp=new T.Matrix4();
  const bounds=(...v)=>new T.Box3(new V(...v.slice(0,3)),new V(...v.slice(3)));
  const officeFront=bounds(-3.2,0,14.6,3.2,3.4,15.45);
  const shopFront=bounds(3.8,0,4.3,4.7,3.5,10.9);
  const ashes=bounds(-12,-1,-10,-3,7,-2);
  function update(t,dt,camera){
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const item of localLights){
      item.bounds.radius=item.light.distance+(item.light.visible?1.5:.25);
      item.light.visible=frustum.intersectsSphere(item.bounds);
    }
    const {x,z}=camera.position;
    // Pencere veya kapı kadrajdaysa tüm iç mekân korunur.
    const showOffice=z<14.6?frustum.intersectsBox(officeFront):Math.abs(x)<3.4&&z<22.4;
    const showShop=x<3.8?frustum.intersectsBox(shopFront):x<10.8&&z>4.25&&z<10.95;
    camera.layers[showOffice?'enable':'disable'](1);
    camera.layers[showShop?'enable':'disable'](2);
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

    if(showOffice)officeCtrl.update(t,dt);
    bakkal.update(t,dt,showShop);
    yanikEv.update(t,dt,frustum.intersectsBox(ashes));
    mezarlik.update(t,dt);
  }

  function setDoorOpen(id,open){
    const v=Boolean(open);
    if(id==='ofis'||!id){
      officeDoorOpen=v;
      officeCtrl.hinge.rotation.y=v?pi/2:0;
      moon.shadow.needsUpdate=true;
    }else if(id==='bakkal'){
      bakkal.setDoorOpen(v);
    }else if(id==='yanik'){
      yanikEv.setDoorOpen(v);
    }else if(id==='mezarlik'){
      mezarlik.setDoorOpen(v);
    }
  }

  return {
    sky,
    moon,
    hemi,
    door:officeCtrl.hinge,
    officeCtrl,
    indoorBoxes,
    interactables,
    update,
    setDoorOpen,
    free:(x,z)=>{
      if(Math.abs(z-15)<0.39&&Math.abs(x)<0.8&&officeCtrl.hinge.rotation.y<1.48)return false;
      if(officeCtrl.hinge.rotation.y>1.48&&x>-0.99&&x<-0.32&&z<15.28&&z>13.42)return false;
      if(!bakkal.freeDoor(x,z))return false;
      if(!yanikEv.freeDoor(x,z))return false;
      if(!mezarlik.freeDoor(x,z))return false;
      return Math.abs(x)<21&&Math.abs(z)<23&&!walls.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d);
    }
  };
}
