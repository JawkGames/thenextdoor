import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {office} from './ofis.js';
import {
  islakArnavutUygula,
  duvarEskitmeUygula,
  isikliPencereMateryali,
  gokyuzuMateryali,
  ruzgarUygula,
  hacimselIsikMateryali
} from './shaderler.js';

const V=T.Vector3,pi=Math.PI;

export function village(scene,loader,{mats,uniforms,tabelaUret,registerMat,registerTex}){
  let seed=1943;
  const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const walls=[],batches=new Map();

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

  function box(m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv;
    for(let i=0;i<24;i++){
      uv.setXY(i,uv.getX(i)*(i<8?d:w)/2.35,uv.getY(i)*(i>=8&&i<16?d:h)/2.35);
    }
    batch(g,m,x,y,z,rx,ry,rz);
  }

  function cyl(m,x,y,z,a,b,h,n=16,rx=0,ry=0,rz=0){
    batch(new T.CylinderGeometry(a,b,h,n),m,x,y,z,rx,ry,rz);
  }

  // Üçgen çatı alın duvarı (basamaklı kutu yerine gerçek üçgen)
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
      uv.setXY(i,uv.getX(i)/2.35,uv.getY(i)/2.35);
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

  const disAhsap=mats.ahsap.clone();
  duvarEskitmeUygula(disAhsap,'ahsap');
  registerMat(disAhsap);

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

  // Yol kenarına gömülü doğal seyrek taşlar (yapay dikdörtgen kaldırım yerine)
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

  // Üçgen alınlı, mertek uçlu ve kiremitli gerçek beşik çatı
  function ridge(x,y,z,w,d,wallMat=disAhsap){
    const angle=0.50,s=w*0.5+0.50,h=w*0.5*Math.tan(angle);
    for(const side of [-1,1]){
      box(roof,x+side*s*0.5,y+(s*0.5-0.50)*Math.tan(angle),z,s/Math.cos(angle),0.16,d+0.96,0,0,-side*angle);
      box(disAhsap,x+side*s,y-0.30,z,0.12,0.20,d+1.02);
    }
    // Mahya kirişi ve ön-arka üçgen alınlar
    box(disAhsap,x,y+h+0.02,z,0.18,0.16,d+1.04);
    triangleGable(wallMat,x,y,z,w,h,d,0);
    // Çatı saçak altı mertek uçları
    for(let rz=z-d*0.45;rz<=z+d*0.45;rz+=0.75){
      for(const side of [-1,1]){
        box(disAhsap,x+side*(w*0.5+0.34),y-0.21,rz,0.34,0.08,0.08,0,0,-side*angle);
      }
    }
  }

  // Anadolu taş-ahşap köy evleri
  function house(x,z,levels,w=6,d=5){
    const h=levels*2.85,front=z+d*0.5;
    block(x,z,w+0.35,d+0.55);
    box(disTas,x,1.42,z,w,2.84,d);
    if(levels===2){
      box(disTuglaSiva,x,4.25,z,w+0.36,2.85,d+0.36);
      // Cumba ahşap taşıyıcı dirsekleri
      for(const s of [-1,1]){
        box(disAhsap,x+s*(w*0.35),2.76,z+d*0.5+0.08,0.16,0.28,0.28,-0.45,0,0);
        box(disAhsap,x+s*(w*0.35),2.76,z-d*0.5-0.08,0.16,0.28,0.28,0.45,0,0);
      }
    }
    for(let i=0;i<levels;i++){
      const a=w*0.5+i*0.18,b=d*0.5+i*0.18,y=i*2.85;
      for(const s of [-1,1]){
        for(const t of [-1,1])box(disAhsap,x+s*a,y+1.42,z+t*b,0.18,2.85,0.18);
        box(disAhsap,x+s*a,y+2.72,z,0.22,0.22,2*b+0.2);
        box(disAhsap,x,y+2.72,z+s*b,2*a,0.22,0.22);
        if(i)box(disAhsap,x+s*1.04,y+1.4,z+b,0.15,2.8,0.14);

        for(const side of [true,false]){
          const X=x+s*(side?a+0.04:w*0.29),Z=z+(side?0:b+0.04),Y=y+1.55;
          const on=rand()<0.34;
          function panel(m,u,v,f,width,height,depth,ry=0){
            if(side)box(m,X+s*f,Y+v,Z+u,depth,height,width,0,ry,0);
            else box(m,X+u,Y+v,Z+f,width,height,depth,0,ry,0);
          }
          panel(disAhsap,0,0,0,1.20,1.58,0.14);
          panel(on?litMat:glass,0,0,0.08,0.96,1.32,0.04);
          panel(disAhsap,0,0,0.12,0.065,1.40,0.06);
          for(const t of [-1,1])panel(disAhsap,0,t*0.22,0.12,1.0,0.05,0.05);
          panel(disAhsap,0,-0.78,0.10,1.44,0.12,0.34);
          // Yarı aralık ahşap pencere kepenkleri
          if(!side){
            const ajar=(rand()-0.5)*0.32;
            panel(disAhsap,0.82,0,0.03,0.44,1.52,0.07,ajar);
          }
        }
      }
    }
    // Kapı, taş basamak ve saçak
    box(dark,x,1.14,front+0.05,1.50,2.32,0.18);
    box(disAhsap,x,1.06,front+0.16,1.20,2.12,0.09);
    for(let j=-2;j<=2;j++)box(dark,x+j*0.23,1.05,front+0.21,0.016,2.0,0.02);
    for(const y of [0.36,1.78])box(dark,x,y,front+0.23,1.17,0.08,0.03);
    box(disTas,x,0.09,front+0.32,1.82,0.18,0.80);
    box(roof,x,2.53,front+0.44,2.06,0.13,1.10,0.23);
    // Baca ve külahı
    box(disTas,x+w*0.27,h+0.85,z-0.73,0.68,2.65,0.70);
    box(disAhsap,x+w*0.27,h+2.18,z-0.73,0.82,0.14,0.84);
    cyl(disTas,x+w*0.27,h+2.42,z-0.73,0.13,0.16,0.36,10);
    ridge(x,h,z,w+(levels-1)*0.36,d+(levels-1)*0.36,levels===2?disSiva:disAhsap);
  }

  for(const s of [-1,1]){
    house(s*7.0,8.0,s<0?2:1);
    house(s*8.0,-6.0,s<0?1:2,7);
    house(s*6.6,-16.0,2);
    house(s*8.0,19.0,2,7);
    for(const z of [-16,-6,7,17])house(16*s,z,rand()<0.55?2:1);
  }
  house(0,-24,2,8);

  // Müfettişlik iç mekânı
  const officeCtrl=office({
    scene,
    loader,
    mats,
    uniforms,
    box,
    cyl,
    mesh,
    block,
    ridge:(x,y,z,w,d)=>ridge(x,y,z,w,d,disAhsap),
    tabelaUret,
    registerMat,
    registerTex
  });

  // Müfettişlik çıkışı ön sol sundurma direği ve eşik (Referans 2 çerçeveleme)
  box(disAhsap,-2.35,1.52,14.22,0.22,3.04,0.22);
  box(disAhsap,-1.25,2.72,14.22,2.40,0.18,0.20);
  box(disAhsap,-2.05,2.44,14.22,0.12,0.68,0.12,0,0,0.78);
  box(disTas,0,0.03,14.78,1.72,0.06,0.52);

  // Sıcak sokak pencere ışıkları (su birikintisi ve kaldırımlara altın yansıma)
  warm(-3.65,1.88,7.6,15,8.5);
  warm(4.65,1.88,6.2,14,8.0);
  warm(4.25,1.90,-3.4,19,9.5);
  warm(-5.25,1.90,-6.2,11,8.0);

  // --- MEYDAN KUYUSU (SARIKUYU) ---
  const wx=1.15,wz=-1.55;
  block(wx,wz,2.25,2.25);
  for(let i=0;i<16;i++){
    const a=i*pi/8;
    const hVar=(rand()-0.5)*0.05;
    box(disTas,wx+Math.sin(a)*0.98,0.49+hVar,wz+Math.cos(a)*0.98,0.43,0.98,0.30,0,a);
    box(disTas,wx+Math.sin(a)*0.99,1.02,wz+Math.cos(a)*0.99,0.46,0.16,0.44,0,a);
  }
  cyl(mats.kuyuSuyu,wx,0.72,wz,0.88,0.88,0.05,32);

  // Kuyu direkleri, dirsekler, beşik çatı, çıkrık, halat ve kova
  for(const s of [-1,1]){
    box(disAhsap,wx+s*1.04,1.68,wz,0.16,2.45,0.16);
    box(disAhsap,wx+s*0.86,2.48,wz,0.10,0.52,0.10,0,0,s*0.72);
  }
  ridge(wx,2.80,wz,2.45,1.62,disAhsap);
  cyl(disAhsap,wx,1.98,wz,0.085,0.085,2.24,14,0,0,pi/2); // çıkrık tamburu
  box(dark,wx+1.20,1.98,wz,0.22,0.04,0.04); // demir çevirme kolu
  box(dark,wx+1.30,1.88,wz,0.04,0.22,0.04);
  box(dark,wx+1.38,1.78,wz,0.16,0.045,0.045);
  cyl(mats.ip,wx,1.98,wz,0.105,0.105,0.36,14,0,0,pi/2); // sarılı halat
  cyl(mats.ip,wx,1.52,wz,0.022,0.022,0.92,8); // sarkan halat
  cyl(disAhsap,wx,1.06,wz,0.18,0.14,0.28,14); // ahşap kova
  cyl(dark,wx,1.14,wz,0.185,0.185,0.03,14);

  // Kuyu feneri (demir kafes + HDR sıcak cam + ışık + sis halesi)
  const lx=wx-1.08,ly=1.96,lz=wz+0.68;
  uniforms.uWellLightPos.value.set(lx,ly,lz);
  box(dark,wx-0.96,2.26,wz+0.36,0.12,0.06,0.68); // demir askı kolu
  cyl(dark,lx,ly+0.16,lz,0.11,0.03,0.12,12);
  cyl(dark,lx,ly-0.14,lz,0.10,0.11,0.06,12);
  const wellFlameMat=registerMat(new T.MeshBasicMaterial({color:new T.Color(2.6,1.45,0.48)}));
  mesh(new T.CylinderGeometry(0.062,0.072,0.22,14),wellFlameMat,lx,ly,lz);
  warm(lx,ly,lz,24,12.5);
  const wellHaloMat=registerMat(hacimselIsikMateryali(0xff9b44,0.075));
  const wellHalo=mesh(new T.SphereGeometry(0.85,16,12),wellHaloMat,lx,ly,lz);
  wellHalo.renderOrder=5;

  // --- CAMİ VE MİNARE (sisli arka plan silueti) ---
  const mx=5.3,mz=-22.5;
  block(mx,mz,2.2,2.2);
  box(disTas,mx-2.2,2.4,mz,4.6,4.8,4.6);
  mesh(new T.SphereGeometry(2.05,24,14,0,2*pi,0,pi*0.5),roof,mx-2.2,4.8,mz);
  cyl(disSiva,mx,6.2,mz,0.72,1.18,12.4,16);
  cyl(disTas,mx,10.2,mz,1.26,0.74,0.72,16);
  cyl(disSiva,mx,12.2,mz,0.58,0.65,4.0,16);
  for(let i=0;i<18;i++){
    cyl(disAhsap,mx+1.1*Math.cos(i*pi/9),10.89,mz+1.1*Math.sin(i*pi/9),0.04,0.04,0.84,6);
  }
  cyl(disAhsap,mx,11.3,mz,1.24,1.24,0.12,16);
  cyl(roof,mx,15.8,mz,0.03,0.82,3.4,16);
  cyl(mats.pirinc,mx,17.85,mz,0.025,0.05,0.8,8);

  // --- ÇİTLER ---
  for(const s of [-1,1]){
    for(const z of [7.3,-7,18,-16]){
      const x=s*3.15;
      block(x,z,0.18,5.0);
      for(let i=0;i<12;i++){
        box(disAhsap,x,0.48,z-2.4+i*0.43,0.10,0.88+rand()*0.44,0.30,(rand()-0.5)*0.12,(rand()-0.5)*0.08);
      }
      for(const y of [0.32,0.78])box(disAhsap,x-s*0.09,y,z,0.09,0.11,5.2);
    }
  }

  // --- MEYDAN LEVHASI (SARIKUYU) ---
  box(disAhsap,-2.88,0.88,8.76,0.14,1.76,0.14);
  box(disAhsap,-2.85,1.60,8.85,1.74,0.48,0.10,0,0.38);
  const signMat=tabelaUret('SARIKUYU',{stil:'tahta'});
  const signMesh=mesh(new T.PlaneGeometry(1.66,0.42),signMat,-2.830,1.60,8.902);
  signMesh.rotation.y=0.38;
  signMesh.receiveShadow=true;
  block(-2.85,8.85,0.22,0.22);

  // --- TELGRAF DİREKLERİ VE SARKAN TELLER (ayın önünden geçer) ---
  for(let z=-22;z<=22;z+=11){
    const x=-3.36;
    cyl(disAhsap,x,3.7,z,0.085,0.16,7.4,10);
    block(x,z,0.28,0.28);
    box(disAhsap,x,7.0,z,1.84,0.13,0.15);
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

  const blades=[],needles=[];
  function tuft(buffer,x,y,z,r,h,count){
    for(let j=0;j<count;j++){
      const a=rand()*pi*2,b=Math.cos(a),c=Math.sin(a),w=r*(h<0?0.58:0.08+rand()*0.16);
      buffer.push(x-c*w,y,z+b*w,x+c*w,y,z-b*w,x+b*r,y+h*(0.5+rand()),z+c*r);
    }
  }

  for(let j=0;j<7200;j++){
    const x=rand()*46-23,z=rand()*54-27;
    if(Math.abs(x)<3.2&&z>14.8)continue;
    if(Math.abs(x-path(z))<1.85+rand()*0.55||Math.abs(z+path(x))<2.15)continue;
    tuft(blades,x,0,z,0.14,0.09+rand()*0.36,7);
  }

  const barkMat=disAhsap;
  function branch(p,dir,r,n){
    const end=p.clone().add(dir);
    const mid=p.clone().lerp(end,0.5).add(new V((rand()-0.5)*dir.length()*0.16,dir.length()*0.06,(rand()-0.5)*dir.length()*0.16));
    const curve=new T.QuadraticBezierCurve3(p.clone(),mid,end.clone());
    const segs=n>3?6:4;
    const g=new T.TubeGeometry(curve,segs,r*0.76,n>3?7:5,false);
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
    block(tx,tz,0.44,0.44);
  }

  // Uzak yumuşak çam ormanı siluetleri
  for(let j=0;j<145;j++){
    const a=j*2.4,r=25.5+rand()*19,x=Math.cos(a)*r,z=Math.sin(a)*r,h=5.2+rand()*8.5;
    cyl(barkMat,x,h*0.42,z,0.05,0.26,h*0.84,6);
    for(let i=1;i<9;i++)tuft(needles,x,h*(0.96-i*0.082),z,h*0.044*i,-h*0.18,11);
  }

  for(const [points,m] of [[blades,grassMat],[needles,leafMat]]){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.computeVertexNormals();
    const o=mesh(g,m);
    o.receiveShadow=true;
  }

  // Birleştirilmiş statik ağlar (tek seferde gölge dökümü ve alımı)
  for(const [m,parts] of batches){
    const merged=mergeGeometries(parts);
    const obj=mesh(merged,m);
    obj.castShadow=true;
    obj.receiveShadow=true;
    for(const g of parts)g.dispose();
  }

  return {
    sky,
    moon,
    hemi,
    door:officeCtrl.hinge,
    bankerPos:officeCtrl.bankerPos,
    toggleBankerLamp:officeCtrl.toggleLamp,
    isBankerLampOn:officeCtrl.isLampOn,
    free:(x,z)=>{
      if(Math.abs(z-15)<0.39&&Math.abs(x)<0.8&&officeCtrl.hinge.rotation.y<1.48)return false;
      if(officeCtrl.hinge.rotation.y>1.48&&x>-0.99&&x<-0.32&&z<15.28&&z>13.42)return false;
      return Math.abs(x)<21&&Math.abs(z)<23&&!walls.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d);
    }
  };
}
