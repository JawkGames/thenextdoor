import * as T from 'three';
import {kandil} from './ates.js';
import {hacimselIsikMateryali} from './shaderler.js';
import {tasGeo,zar} from './geometri.js';

// Sarıkuyu mezarlığı. Eski Osmanlı şahideleri, köylülerin yonu taşları ve 1936'nın dört kabri.
// Yüz kabartmaları tek atlastan gelir (doku/mezar_*): 0 ağa, 1 hatun, 2 çavuş, 3 çiçekli, 4-7 Hacer, Zehra, Ali, Salih.
const V2=T.Vector2,pi=Math.PI;
const bicimler={
  // Yarım kesit [genişlik, yükseklik]; 1 birim = taş boyu
  erkek:[[.135,0],[.15,.3],[.168,.78],[.175,.86],[.12,.9],[.052,.925],[.05,1]],
  kadin:[[.125,0],[.145,.4],[.165,.74],[.19,.8],[.17,.87],[.09,.93],[.035,.965],[0,1]],
  sade:[[.165,0],[.17,.8],[.155,.89],[.115,.955],[.06,.99],[0,1]]
};
export async function mezarlikKur({nefes,kit:k,isik,uniforms,tools,scene,mats,box,cyl,mesh,block,tabelaUret,registerMat,dis,doga}){
  const minX=-18.4,maxX=-4.8,minZ=-24.6,maxZ=-11.6,kz=-15.6,r=zar(1936);
  const stone=mats.mezarTasi,iron=mats.demirParmaklik,duvar=dis.yosunTas,kapak=mats.kosetas;

  await nefes();
  // --- İhata duvarı: kuru örgü, kaba kapak taşları, yer yer yıkık ---
  const orgu=(x0,z0,x1,z1,h)=>{
    const u=Math.hypot(x1-x0,z1-z0),a=Math.atan2(-(z1-z0),x1-x0),n=Math.round(u/.92),d=k.alt((x0+x1)/2,0,(z0+z1)/2,a);
    k.block((x0+x1)/2,(z0+z1)/2,Math.abs(x1-x0)+.36,Math.abs(z1-z0)+.36);
    for(let i=0;i<n;i++){
      const x=-u/2+u*(i+.5)/n,y=h+.05*Math.sin(i*1.9)-(r()<.1?.22:0);
      d.box(duvar,x,y/2-.04,0,u/n+.012,y+.08,.42,0,0,0,{uOff:x,pah:.012});
      if(r()<.93)d.box(kapak,x+(r()-.5)*.04,y+.055,0,u/n-.03,.13,.54,(r()-.5)*.05,(r()-.5)*.05,(r()-.5)*.04,{pah:.026});
      else for(let j=0;j<3;j++)d.tas(kapak,x+(r()-.5)*.6,.08,.42+r()*.3,.13,.1,.16,r()*6);
    }
  };
  orgu(minX,minZ,minX,maxZ,1.12);orgu(minX,minZ,maxX,minZ,1.12);orgu(minX,maxZ,maxX,maxZ,1.12);
  for(const [a,b] of [[minZ,kz-1.12],[kz+1.12,maxZ]]){
    orgu(maxX,a,maxX,b,.86);
    // Dövme demir şebeke: yuvarlak çubuk, mızrak uç
    const u=b-a;
    for(const y of [1.13,1.62])box(iron,maxX,y,(a+b)/2,.03,.034,u);
    for(let z=a+.12;z<b-.05;z+=.155){cyl(iron,maxX,1.4,z,.0085,.0085,.86,7);k.batch(new T.ConeGeometry(.021,.12,6),iron,maxX,1.88,z);k.batch(new T.SphereGeometry(.017,8,6),iron,maxX,1.81,z);}
    for(let z=a+.05;z<=b;z+=u/3-.03)box(iron,maxX,1.36,z,.045,1.05,.045);
  }
  for(const [x,z] of [[minX,minZ],[minX,maxZ],[maxX,minZ],[maxX,maxZ]]){box(duvar,x,.78,z,.62,1.56,.62,0,0,0,{pah:.03});box(kapak,x,1.62,z,.76,.14,.76,0,0,0,{pah:.03});}
  await nefes();
  // Kapı babaları, kemer demiri, ad levhası
  for(const s of [-1,1]){
    const z=kz+s*1.2;
    box(duvar,maxX,1.16,z,.58,2.32,.58,0,0,0,{pah:.03});box(kapak,maxX,.14,z,.72,.3,.72,0,0,0,{pah:.03});box(kapak,maxX,2.38,z,.74,.15,.74,0,0,0,{pah:.03});
    k.batch(new T.ConeGeometry(.4,.34,4,1,false,pi/4),kapak,maxX,2.62,z);k.batch(new T.SphereGeometry(.09,14,10),kapak,maxX,2.84,z);
    block(maxX,z,.62,.62);
  }
  for(const y of [0,.42]){const u=[];for(let i=0;i<=16;i++){const a=i/16*pi;u.push([maxX,2.34+y+Math.sin(a)*.5,kz-Math.cos(a)*.95]);}tools.buk(iron,u,.017,30);}
  for(let i=1;i<16;i++){const a=i/16*pi;cyl(iron,maxX,2.55+Math.sin(a)*.5,kz-Math.cos(a)*.95,.0075,.0075,.42,6);}
  box(mats.pasliDemir,maxX+.02,2.72,kz,.02,.3,1.24);
  const levha=mesh(new T.PlaneGeometry(1.2,.27),tabelaUret('MEZARLIK',{stil:'tabela'}),maxX+.033,2.72,kz);levha.rotation.y=pi/2;

  await nefes();
  // İki kanatlı demir kapı; ikinci kanat birinciyi aynalar (anı sahnesi yalnız ilkini oynatır).
  const S=.62,hinge=new T.Group(),es=new T.Group();
  hinge.position.set(maxX,.03,kz-.905);es.position.set(maxX,.03,kz+.905);scene.add(hinge,es);
  for(const [g,parca,s] of [[hinge,2,1],[es,0,-1]]){
    const yuz=new T.Group();yuz.rotation.y=-pi/2;g.add(yuz);
    k.tak('large_iron_gate',yuz,o=>{o.scale.setScalar(S);o.position.x=s*.725*S;},parca);
  }
  es.updateMatrix=function(){this.rotation.y=-hinge.rotation.y;T.Object3D.prototype.updateMatrix.call(this);};

  await nefes();
  // --- Şahideler ---
  const dim=new Map();
  function sahide(tur){
    if(dim.has(tur))return dim.get(tur);
    const s=new T.Shape(),p=bicimler[tur];
    p.forEach(([w,y],i)=>i?s.lineTo(w,y):s.moveTo(w,y));
    [...p].reverse().forEach(([w,y])=>w&&s.lineTo(-w,y));
    const govde=new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:4}).translate(0,0,-.035),yuz=new T.ShapeGeometry(s,4);
    dim.set(tur,{govde,yuz});return dim.get(tur);
  }
  function tas(q,tur,h,hucre,ek=1){
    const {govde,yuz}=sahide(tur),g=govde.clone().scale(h*ek,h,1.35),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*h*.8,uv.getY(i)*h*.8);
    q.batch(g,stone,0,0,0);
    if(hucre>=0){
      const f=yuz.clone(),p=f.attributes.position,t=f.attributes.uv,cx=hucre%4,cy=hucre>3?0:1;
      for(let i=0;i<p.count;i++)t.setXY(i,(cx+.5+T.MathUtils.clamp(p.getX(i)/.36,-.49,.49))/4,(cy+.01+.97*p.getY(i))/2);
      f.scale(h*ek,h,1);q.batch(f,mats.mezar,0,0,.0655);
    }
    if(tur==='erkek'){ // kavuk
      const b=h*.135,sarik=[[.36,-.1],[.62,.02],[.98,.28],[1.02,.55],[.8,.84],[.5,.96],[.47,1.5],[.38,1.62],[0,1.66]].map(([x,y])=>new V2(x*b,y*b));
      q.batch(new T.LatheGeometry(sarik,22),stone,0,h-.01,0);
      for(let i=0;i<7;i++)q.batch(new T.TorusGeometry(b*.99,b*.085,5,22,pi*.75),stone,0,h+b*.42,0,pi/2-.42,i*pi*2/7,0);
    }
  }
  /** x,z baş ucu; mezar +x yönünde uzanır. */
  function mezar(x,z,{tur='kadin',h=1.05,hucre=0,egX=0,egZ=0,yon=0,ayak=true,boy=1.75,taze=0,devrik=false}={}){
    const a=k.alt(x,0,z,yon);
    if(devrik){const q=a.alt(.55,.09,.05,pi/2+.3).alt();q.batch(sahide(tur).govde.clone().scale(h,h,1.35),stone,0,0,0,-pi/2+.05);q.batch(new T.BoxGeometry(.4,.26,.14),stone,.4,.04,-.5,.1,.3,.2);}
    else tas(egilt(a,egX,egZ),tur,h,hucre);
    if(ayak&&!devrik)tas(egilt(a.alt(boy,0,0),-egX*1.5,egZ*.7),'sade',h*.52,-1,1.05);
    // Toprak tümsek ve çevre taşları
    const m=new T.SphereGeometry(1,26,8,0,2*pi,0,pi/2),mp=m.attributes.position;
    for(let i=0;i<mp.count;i++){const n=1+.07*Math.sin(mp.getX(i)*9+x*3)+.06*Math.sin(mp.getZ(i)*11+z*5);mp.setXYZ(i,mp.getX(i)*n,mp.getY(i)*n,mp.getZ(i)*n);}
    m.scale(boy*.49,taze?.2:.13,.37);m.computeVertexNormals();
    const mu=m.attributes.uv;for(let i=0;i<mu.count;i++)mu.setXY(i,mp.getX(i)*.55+x,mp.getZ(i)*.55+z);
    a.batch(m,taze?mats.kabartoprak:mats.yaprakli,boy/2,-.015,0);
    const n=15;
    for(let i=0;i<n;i++)for(const s of [-1,1]){
      if(!taze&&r()<.13)continue;
      a.tas(r()<.5?kapak:mats.cakil,.02+i*(boy-.04)/(n-1),.03+r()*.02,s*(.4+r()*.04),.075+r()*.03,.055+r()*.035,.06+r()*.025,r()*6);
    }
    const o=k.alt(x,0,z,yon);o.block(0,0,.2,.42);
    if(ayak)o.block(boy,0,.16,.3);
  }
  await nefes();
  // Taşı kendi dibinden yatırır: yüz +x'e (kabrin ayak ucuna) bakar.
  function egilt(a,egX,egZ){
    const o=a.dunya(0,0,0),b=a.dunya(1,0,0),don=Math.atan2(-(b.z-o.z),b.x-o.x),M=new T.Matrix4().makeRotationY(don+pi/2);
    M.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(egX,0,egZ))).setPosition(o.x,-.06,o.z);
    return k.matris(M);
  }
  await nefes();
  // Yonulmamış köy taşı: iki dik kayrak
  const kayrak=[1,2,3].map(i=>tasGeo(i*7+2,3));
  function koymezari(x,z,yon=0){
    const a=k.alt(x,0,z,yon),b=1.5+r()*.3;
    for(const [u,h] of [[0,.42+r()*.22],[b,.26+r()*.12]]){const g=kayrak[Math.floor(r()*3)].clone().scale(.085+r()*.03,h,.17+r()*.05);a.batch(g,r()<.5?stone:kapak,u,h*.32,0,(r()-.5)*.2,r()*.5,(r()-.5)*.22);}
    for(let i=0;i<13;i++)a.tas(i%2?kapak:mats.cakil,.05+r()*b,.02,(i%2-.5)*.72+(r()-.5)*.1,.08+r()*.05,.05+r()*.04,.08,r()*6);
    a.block(0,0,.2,.36);
  }

  await nefes();
  // Eski sıralar: aralar yürünür, taşlar elli yılda kendi yönüne yatmış
  const eski=[
    [-8.0,-12.7,'erkek',1.18,0,.05,-.04],[-10.9,-12.7,'kadin',1.02,1,-.07,.05],[-14.0,-12.8,'kadin',1.1,3,.04,.07],
    [-8.3,-18.4,'kadin',1.08,3,.06,-.06],[-11.4,-18.6,'erkek',1.3,2,-.04,.05],[-14.3,-18.5,'kadin',.98,1,.1,.02],
    [-8.1,-20.4,'erkek',1.12,2,-.09,-.05],[-11.1,-20.7,'kadin',1.0,1,.05,-.09],[-14.2,-20.6,'erkek',1.26,0,.03,.04],[-16.9,-21.6,'kadin',.94,3,-.08,.06],
    [-8.4,-22.7,'kadin',1.05,1,.05,.04],[-11.3,-22.8,'erkek',1.16,0,-.13,.08],[-16.8,-17.4,'erkek',1.2,2,.02,-.07]
  ];
  eski.forEach(([x,z,tur,h,hucre,egX,egZ],i)=>mezar(x,z,{tur,h,hucre,egX,egZ,yon:(r()-.5)*.12,boy:1.6+r()*.25,ayak:i%4!==1}));
  mezar(-14.4,-22.7,{tur:'kadin',h:1.0,devrik:true,ayak:false});
  for(const [x,z] of [[-16.9,-13.9],[-16.8,-19.4],[-6.6,-12.8],[-16.7,-15.6],[-6.9,-18.9],[-13.8,-24]])koymezari(x,z,(r()-.5)*.2);

  await nefes();
  // --- 1936: Hacer, Zehra, Ali, Salih yan yana ---
  [1.2,1.08,.84,1.16].forEach((h,i)=>{
    const z=-17.02+i*.95;
    mezar(-12.6,z,{tur:i===1||i===0?'kadin':'sade',h,hucre:4+i,egX:[.02,-.03,.05,-.015][i],egZ:[.015,-.02,.03,0][i],boy:i===2?1.2:1.7,taze:1,ayak:false});
    // Kurumuş kır çiçekleri
    for(let j=0;j<4;j++){
      const x=-11.7+r()*.3,y=.21,dz=z+(r()-.5)*.12;
      tools.buk(mats.ip,[[x,y+.01,dz+.1],[x-.09,y+.022,dz],[x-.19,y+.03,dz-.1]],.0032,5);
      for(let q=0;q<4;q++)tools.tas(j%2?mats.kirmiziRaptiye:mats.kagit,x-.19+(q-1.5)*.014,y+.033,dz-.1+(q%2)*.014,.013,.008,.015,q);
    }
  });

  await nefes();
  // Sıcak yer feneri ve taş altındaki not
  const lx=-10.1,lz=kz;
  cyl(iron,lx,.05,lz,.11,.12,.08,16);cyl(iron,lx,.34,lz,.03,.105,.1,16);
  kandil(scene,mats,registerMat,uniforms,lx,.18,lz,.2);
  for(let i=0;i<4;i++){const a=i*pi/2+pi/4;cyl(iron,lx+Math.cos(a)*.09,.195,lz+Math.sin(a)*.09,.005,.005,.23,8);}
  tools.halka(iron,lx,.455,lz,.062,.006,0);
  const graveLight=new T.PointLight(0xff9236,15,10,1.6);
  graveLight.position.set(lx,.42,lz);isik(graveLight,null);
  const graveHalo=mesh(new T.SphereGeometry(.65,16,12),registerMat(hacimselIsikMateryali(0xff9a42,.075)),lx,.22,lz);graveHalo.renderOrder=5;
  const not=mesh(new T.PlaneGeometry(.21,.15),mats.kagit,-10.18,.05,-15.16);not.rotation.set(-pi/2,0,.42);
  tools.tas(kapak,-10.2,.075,-15.18,.075,.05,.06,1.2);
  await nefes();
  // Taze ayak izleri: ıslak toprağa basılmış topuk ve burun
  for(let i=0;i<9;i++){
    const x=-9.5+i*.5,z=kz+.1*Math.sin(i*1.3)+(i%2?.12:-.12);
    for(const [d,u,w] of [[-.085,.055,.045],[.06,.085,.052]])k.batch(new T.CircleGeometry(1,14).scale(u,w,1),mats.komur,x+d,.007,z,-pi/2,0,.05);
  }
  await nefes();
  // Kuru gövde, yosunlu kayalar, çalı
  k.model('dead_tree_trunk_02',-7.3,-.1,-23.7,.12,.42);k.block(-7.3,-23.7,1.8,.6);
  for(const [x,z,s,p] of [[-17.6,-24,.24,0],[-5.6,-23.7,.2,3],[-17.8,-12.2,.18,1],[-5.5,-12.1,.16,4]])k.model('rock_moss_set_01',x,-.05,z,r()*6,s,{parca:p});
  for(const [x,z] of [[-9.6,-24],[-17.7,-18.6],[-13.1,-14.2],[-6.2,-21.8]])k.model('shrub_04',x,-.03,z,r()*6,.7+r()*.3);
  for(let i=0;i<14;i++)k.model('fern_02',minX+.7+r()*12,-.02,(i%2?minZ+.55:maxZ-.5),r()*6,.8+r()*.4,{parca:i%4,renk:0x9d8d60,golge:false});
  await nefes();
  // Taş merdivenli kapı eşiği
  box(kapak,maxX,.015,kz,.7,.07,1.86,0,0,0,{pah:.02});
  doga?.sarmasik(k,maxX+.3,.05,-21.2,pi/2,3.2,1.3,.8);doga?.sarmasik(k,maxX+.3,.05,-12.9,pi/2,1.6,1.2,.8);doga?.sarmasik(k,-9,.05,maxZ-.24,pi,3.6,1.25,.7);

  let doorOpen=false;
  const kapi=v=>{doorOpen=v;};
  await nefes();
  return {
    door:hinge,
    setDoorOpen:v=>{kapi(Boolean(v));hinge.rotation.y=doorOpen?-pi*.55:0;},
    update(t,dt){
      hinge.rotation.y=T.MathUtils.damp(hinge.rotation.y,doorOpen?-pi*.55:0,3.2,dt);
      graveLight.intensity=15*(1+.08*Math.sin(t*12.5)+.05*Math.cos(t*21));
    },
    freeDoor:(x,z)=>!(Math.abs(hinge.rotation.y)<1.05&&Math.abs(x-maxX)<.44&&Math.abs(z-kz)<.92),
    interactables:[
      {id:'mezarlik-kapi',pos:new T.Vector3(maxX,1.15,kz),maxDist:2.7,minDot:.56,
        getLabel:()=>doorOpen?'E &ensp; Demir kapıyı kapat':'E &ensp; Mezarlık kapısını aç',
        onUse:({ses})=>{kapi(!doorOpen);ses(doorOpen?'demir-kapi-ac':'demir-kapi-kapa');}},
      {id:'mezarlik-tas',pos:new T.Vector3(-11.3,.45,kz),maxDist:3.1,minDot:.64,
        getLabel:()=>'E &ensp; 1936 mezar taşlarını ve notu incele',onUse:({ui})=>ui.belgeAc('mezarlik-tas')},
      {id:'mezarlik-eski',pos:new T.Vector3(-11.4,1,-18.6),maxDist:2.4,minDot:.74,
        getLabel:()=>'E &ensp; Eski çavuş taşını oku',
        onUse:({ui})=>ui.gozlemGoster('“El-Fâtiha · İbrahim oğlu Ali Çavuş · sene 1321.” Köyün en eski taşı bile adıyla duruyor. Dört yeni taşın adı ise daha dün kazınmış gibi.')}
    ]
  };
}
