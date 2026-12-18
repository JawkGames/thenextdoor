import {atolye,masaDetay,dukkanDetay} from './zanaat.js';
import {peyzaj,temaslar,yapraklar} from './peyzaj.js';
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

  hacimselIsikMateryali
} from './shaderler.js';
import {worldBoxGeo} from './geometri.js';

const V=T.Vector3,pi=Math.PI;

export function village(scene,loader,{mats,uniforms,tabelaUret,registerMat,registerTex}){
  let seed=1943;
  const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const walls=[],batches=new Map();
  const tools=atolye(batch);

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
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(ng);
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
    // Bindirmeli mahya kiremitleri
    for(let j=-d*.5-.33;j<d*.5+.48;j+=.34){
      cyl(roof,x,y+h+.094,z+j,.112,.134,.377,9,pi/2);
    }
    for(const side of [-1,1]){
      for(const face of [-1,1]){
        box(disKiris,x+side*w*.242,y+h*.492,z+face*d*.5,w*.56,.093,.09,0,0,-side*angle,{yatay:true});
      }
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
          panel(disPencere,0,0,0.12,0.065,1.40,0.06,0,{tile:1.5});
          for(const t of [-1,1])panel(disPencere,0,t*0.22,0.12,1.0,0.05,0.05,0,{tile:1.5,yatay:true});
          panel(disPencere,0,-0.78,0.10,1.44,0.12,0.34,0,{tile:1.5,yatay:true});
          if(!side){
            const ajar=(rand()-0.5)*0.32;
            panel(disCit,0.82,0,0.03,0.44,1.52,0.07,ajar,{tile:1.5});
            for(const py of [-.56,.56]){
              panel(dark,.82,py,.071,.408,.045,.018,ajar);
              for(const u of [-.155,.155])panel(mats.bronz,.82+u,py,.084-u*Math.sin(ajar),.024,.024,.009,ajar);
            }
            for(const u of [-.076,.076])panel(dark,.82+u,0,.066-u*Math.sin(ajar),.006,1.51,.007,ajar);
            panel(disKiris,-.53,-.91,.094,.124,.19,.21);
            panel(disKiris,.53,-.91,.094,.124,.19,.21);
          }
        }
      }
    }
    for(const side of [-1,1]){
      box(disPencere,x+.69*side,1.15,front+.173,.118,2.32,.129);
      box(disKiris,x+.81*side,2.25,front+.324,.089,.76,.09,.74);
      for(const by of [.39,1.79])for(const dx of [.21,.49]){
        cyl(mats.bronz,x+dx*side,by-.03,front+.234,.019,.019,.016,8,pi/2);
      }
    }
    tools.halka(mats.bronz,x+.435,.977,front+.272,.068,.009,0);
    for(const localX of [-.43,-.21,0,.21,.43])box(dark,x+localX,1.08,front+.211,.007,2.1,.006);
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
    scene,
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
    scene,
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

  masaDetay({tools,mats,box,cyl,mesh,registerMat,registerTex});
  dukkanDetay({tools,mats,box,cyl,block,mesh,tabelaUret});
  const yanikEv=yanikEvKur({
    tools,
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
    tools,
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
  // Bileziğin kuzey iç yüzünde ve üstünde yedi bıçak izi.
  for(let i=0;i<7;i++){
    const x=wx-.15+i*.047,wide=i===0?.016:.007,angle=.12*Math.sin(i*8.31);
    box(mats.komur,x,1.101,wz-.846,wide,.003,.153,0,angle);
    box(mats.komur,x-.079*Math.sin(angle),1.055,wz-.768,wide,.091,.005,0,0,.067);
    box(mats.cakil,x+.006,1.102,wz-.847,.003,.002,.147,0,angle);
  }
  for(let i=0;i<26;i++){
    const a=i*2.4;
    tools.tas(mats.cakil,wx+1.145*Math.cos(a),.042,wz+1.145*Math.sin(a),.081,.072,.123,a);
  }
  cyl(mats.kuyuSuyu,wx,0.72,wz,0.88,0.88,0.05,32);

  for(const s of [-1,1]){
    box(disKiris,wx+s*1.04,1.68,wz,0.16,2.45,0.16);
    box(disKiris,wx+s*0.86,2.48,wz,0.10,0.52,0.10,0,0,s*0.72);
  }
  ridge(wx,2.80,wz,2.45,1.62,disKiris);

  for(const s of [-1,1]){
    const x=wx+s*1.04;
    for(const y of [1.24,1.34,1.86,2.1,2.66]){
      box(dark,x,y,wz,.177,.047,.18);
      cyl(mats.bronz,x,y,wz+.092,.014,.014,.012,8,pi/2);
    }
    cyl(dark,x+s*.09,1.98,wz,.147,.147,.047,20,0,0,pi/2);
    tools.halka(mats.bronz,x+s*.116,1.98,wz,.108,.012,0,pi/2);
  }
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

  for(let i=0;i<4;i++){
    const a=i*pi/2;
    cyl(dark,lx+.068*Math.cos(a),ly,lz+.068*Math.sin(a),.006,.006,.255,7);
  }
  tools.halka(mats.bronz,lx,ly+.233,lz,.043,.006,0);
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

  tools.halka(mats.bronz,mx,18.41,mz,.177,.023,0);
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const x=mx-2.2+s*1.28,y=1.38+j*1.31;
    box(disPencere,x,y,mz+2.316,.65,1.04,.09);
    box(glass,x,y,mz+2.364,.49,.88,.026);
    box(dark,x,y,mz+2.398,.032,.91,.038);
    box(dark,x,y,mz+2.398,.51,.035,.038);
  }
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
    tools.torna(disCit,bx,0,bz,[[.84*br,0],[.98*br,.26*bh],[br,bh*.5],[.98*br,.75*bh],[.84*br,bh],[0,bh]],16);
    cyl(disKiris,bx+br*.37,bh+.01,bz,.034,.031,.025,10);
    for(const hy of [bh*0.2,bh*0.5,bh*0.82])cyl(dark,bx,hy,bz,br*1.016,br*1.016,0.032,14);
  }
  const cxH=-3.72,czH=6.28,cryH=0.22;
  box(disKiris,cxH,0.34,czH,0.74,0.08,1.04,0,cryH,0,{yatay:true});
  for(const s of [-1,1]){
    box(disKiris,cxH+Math.cos(cryH)*s*0.34,0.44,czH-Math.sin(cryH)*s*0.34,0.05,0.18,1.04,0,cryH,0,{yatay:true});
    box(disKiris,cxH+Math.cos(cryH)*s*0.24-Math.sin(cryH)*0.68,0.36,czH-Math.sin(cryH)*s*0.24-Math.cos(cryH)*0.68,0.05,0.05,0.52,0.12,cryH,0,{yatay:true});
    const hubX=cxH+Math.cos(cryH)*s*.42,hubZ=czH-Math.sin(cryH)*s*.42;
    tools.halka(dark,hubX,.24,hubZ,.236,.019,0,pi/2+cryH);
    cyl(disKiris,hubX,.24,hubZ,.058,.054,.117,12,0,cryH,pi/2);
    for(let i=0;i<6;i++)box(disCit,hubX,.24,hubZ,.022,.464,.022,i*pi/6,cryH);
  }
  block(-3.75,5.65,1.05,1.75);

  // Sundurmada yarılmış odun, kesik uçlar ve ip bağları
  for(const [x,z] of [[-3.58,9.38],[4.11,-5.32],[-4.48,17.38]]){
    for(let j=0;j<4;j++)for(let k=0;k<5-j;k++){
      const y=.108+j*.167,zz=z+(k-(4-j)/2)*.194;
      cyl(mats.kabuk,x,y,zz,.09,.1,.56,9,0,0,pi/2);
      cyl(disKiris,x-Math.sign(x)*.283,y,zz,.082,.082,.012,9,0,0,pi/2);
    }
  }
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
  for(const side of [-1,1])for(const h of [1.44,1.76]){
    cyl(mats.bronz,-2.81+side*.71,h,8.93-side*.282,.023,.02,.02,8,pi/2,.38);
  }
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
      cyl(glass,x+dx,7.18,z,0.057,0.061,0.26,10);
      for(const y of [7.14,7.202,7.264])cyl(glass,x+dx,y,z,.068,.092,.044,10);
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
  peyzaj({mats,mesh,batch,path,registerMat,registerTex,uniforms});
  yapraklar({mesh,registerMat,registerTex,path});
  temaslar({mesh,registerMat,registerTex});
  const barkMat=mats.kabuk;
  function branch(p,dir,r,n){
    const end=p.clone().add(dir);
    const mid=p.clone().lerp(end,0.5).add(new V((rand()-0.5)*dir.length()*0.16,dir.length()*0.06,(rand()-0.5)*dir.length()*0.16));
    const curve=new T.QuadraticBezierCurve3(p.clone(),mid,end.clone());
    const segs=n>3?6:4;
    const g=new T.TubeGeometry(curve,segs,r*0.76,n>3?7:5,false);
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++){
      const u=uv.getX(i);
      uv.setXY(i,uv.getY(i)*Math.max(.18,r*4.5),u*dir.length()*.58);
    }
    batch(g,barkMat);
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
    branch(new V(tx,0,tz),new V(leanX,2.95,(rand()-0.5)*0.5),0.27,5);
    for(let j=0;j<6;j++){
      const a=j*pi/3+tx,dx=Math.cos(a),dz=Math.sin(a);
      const curve=new T.CatmullRomCurve3([new V(tx,.31,tz),new V(tx+dx*.22,.098,tz+dz*.22),new V(tx+dx*.62,-.063,tz+dz*.62)]);
      batch(new T.TubeGeometry(curve,5,.071,6,false),barkMat);
    }
    block(tx,tz,0.44,0.44);
  }

  for(const [m,parts] of batches){
    const merged=mergeGeometries(parts);
    const obj=mesh(merged,m);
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

    officeCtrl.update(t,dt);
    bakkal.update(t,dt);
    yanikEv.update(t,dt);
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
    bakkalIsigi:bakkal.hatiraIsigi,
    bakkalKapi:bakkal.door,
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
