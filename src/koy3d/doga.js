import * as T from 'three';
import {kisAgaci,dalKartlari,koknar} from './agac.js';
import {ornekle} from './modeller.js';
import {zar,tasGeo} from './geometri.js';
import {zeminUygula} from './shaderler.js';
import {SINIR,YER,tasMaske,patikaMaske,yapiIci,yolX,yolZ,TERAS} from './yerlesim.js';

const pi=Math.PI,V=T.Vector3;
const yumusak=T.MathUtils.smoothstep;
// Gezilen alan düzdür; dışarıda arazi yükselir ve köyü çanak gibi sarar.
export function tepe(x,z){
  const dx=Math.max(SINIR.minX-1.5-x,0,x-SINIR.maxX-1.5),dz=Math.max(SINIR.minZ-1.5-z,0,z-SINIR.maxZ-2.5),d=Math.hypot(dx,dz);
  if(!d)return 0;
  const n=.5+.3*Math.sin(x*.083+1.3)*Math.cos(z*.071)+.2*Math.sin(x*.19+z*.13);
  return yumusak(d,0,42)*(7+13*n)+.35*yumusak(d,0,6)*Math.sin(x*.6)*Math.cos(z*.55);
}

export async function dogaKur({nefes,scene,kit,mats,uniforms,registerMat}){
  const r=zar(1907);
  await nefes();
  // --- Arazi ---
  const zemin=registerMat(mats.yaprakli.clone());
  zeminUygula(zemin,uniforms,{camur:mats.camur.map,camurNormal:mats.camur.normalMap,cim:mats.kuruCim});
  const g=new T.PlaneGeometry(210,210,210,210);g.rotateX(-pi/2);g.translate(0,0,-10);
  const p=g.attributes.position,iz=new Float32Array(p.count);
  for(let i=0;i<p.count;i++){
    if((i&1023)===0)await nefes();
    const x=p.getX(i),z=p.getZ(i);
    p.setY(i,tepe(x,z)-(tasMaske(x,z)>.6?.03:0));
    iz[i]=Math.max(patikaMaske(x,z),.55*tasMaske(x,z),yapiIci(x,z,1.1)?.62:0);
  }
  g.setAttribute('aPatika',new T.BufferAttribute(iz,1));g.computeVertexNormals();
  const yer=new T.Mesh(g,zemin);yer.receiveShadow=true;scene.add(yer);

  await nefes();
  // --- Taş döşeme: maske neresiyse orada ---
  const adim=.29,pos=[],uv=[],mas=[],ix=[],no=new Map();
  const kose=(i,j)=>{
    const k=i+','+j;
    if(!no.has(k)){
      const x=i*adim,z=j*adim,a=tasMaske(x,z);
      no.set(k,pos.length/3);
      pos.push(x,.012+.016*a+Math.sin(x*5.2)*Math.cos(z*4.8)*.006*a,z);uv.push(x/2.8,-z/2.8);mas.push(a);
    }
    return no.get(k);
  };
  for(let i=Math.floor(-37/adim);i<37/adim;i++,i&7||await nefes())for(let j=Math.floor(-21/adim);j<16/adim;j++){
    const x=(i+.5)*adim,z=(j+.5)*adim;
    if(tasMaske(x,z)<=0&&tasMaske(x+adim,z)<=0&&tasMaske(x,z+adim)<=0&&tasMaske(x-adim,z)<=0&&tasMaske(x,z-adim)<=0)continue;
    const a=kose(i,j),b=kose(i+1,j),c=kose(i,j+1),d=kose(i+1,j+1);
    ix.push(a,c,b,b,c,d);
  }
  const yol=new T.BufferGeometry();
  yol.setAttribute('position',new T.Float32BufferAttribute(pos,3));yol.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  yol.setAttribute('aRoad',new T.Float32BufferAttribute(mas,1));yol.setIndex(ix);yol.computeVertexNormals();
  const dose=new T.Mesh(yol,mats.arnavut);dose.receiveShadow=true;scene.add(dose);

  await nefes();
  // --- Ağaçlar ---
  function ciplak(yon,ayar,kabuk,liste,kart=1){
    const uclar=[],govde=kisAgaci(new V(),new V(...yon),r,{...ayar,uclar}),dal=dalKartlari(uclar,r,kart);
    ornekle(scene,govde,kabuk,liste);ornekle(scene,dal,mats.dalcik,liste);
  }
  const A=[[-3.85,0,2.2,0,1],[3.8,0,13.6,2.1,.92],[9.6,0,-3.3,4,1.04],[-10.2,0,-14.6,1,1.1],[8.6,0,-15.2,5.2,1.05],[-15.4,0,-16.2,2.6,.95],[20.4,0,2.9,3.3,1],[-26.4,0,-4.6,.4,1.12],[30.6,0,-9.4,2.2,1.08],[17.6,0,12.6,5.5,.9],[-17.8,0,12.4,3.6,1.02],[-31,0,8.4,1.7,1],[31.5,0,10.8,4.4,.95],[-6.6,0,13.8,2.9,.86]];
  A.forEach(([x,,z])=>kit.block(x,z,.44,.44));
  ciplak([.5,2.95,.2],{},mats.kabuk,A.filter((_,i)=>i%3===0));
  await nefes();ciplak([-.45,3.2,-.3],{},mats.kabuk,A.filter((_,i)=>i%3===1));
  await nefes();ciplak([.15,2.5,.55],{kok:.3},mats.kabuk,A.filter((_,i)=>i%3===2));
  // Ulu çınar: kahvenin ve çeşmenin gölgesi
  await nefes();ciplak([.35,3.7,-.25],{kok:.92,kat:6},mats.cinarKabuk,[[-8.6,-.08,-13.2,.6,1.12]],1.25);
  kit.block(-8.6,-13.2,2.3,2.3);

  // Köknarlar: köyün içinde birkaç, çevrede orman
  const orman=[[],[],[]];
  for(const [x,z,s] of [[-33,-20,1],[33.5,-24,1.1],[-33.6,16,.9],[14.8,24.6,.8],[-20.6,23.4,.95],[33.4,22,1],[12.2,-43.6,1.05],[-12.6,-44.4,1.1],[33,-40,1.2],[-33.6,-42,1.1]]){orman[Math.floor(r()*3)].push([x,-.05,z,r()*6,s]);kit.block(x,z,.5,.5);}
  for(let j=0;j<330;j++){
    const a=j*2.39996,d=.12+.88*r()**.8,x=Math.cos(a)*(37+d*46),z=-10+Math.sin(a)*(38.5+d*46);
    if(x>SINIR.minX-1.4&&x<SINIR.maxX+1.4&&z>SINIR.minZ-1.4&&z<SINIR.maxZ+2.4)continue;
    orman[j%3].push([x,tepe(x,z)-.25,z,r()*6.28,.72+r()*.75]);
  }
  for(const [i,h] of [8.5,10.4,7].entries()){
    await nefes();const {govde,tac}=koknar(h,r);
    ornekle(scene,govde,mats.kabuk,orman[i],{hucre:26});ornekle(scene,tac,mats.ibre,orman[i],{hucre:26});
  }

  await nefes();
  // --- Kuru otlar: çapraz kartlar, yapı ve yol dışında ---
  const kart=new T.BufferGeometry();
  {
    const P=[],N=[],U=[],I=[];
    for(let k=0;k<3;k++){
      const a=k*pi/3+.2,c=Math.cos(a)*.5,s=Math.sin(a)*.5,o=P.length/3;
      for(const [u,v] of [[-1,0],[1,0],[-1,1],[1,1]]){P.push(u*c+(v?.07*s:0),v*.82-.03,u*s-(v?.07*c:0));N.push(0,1,0);U.push(u*.5+.5,v);}
      I.push(o,o+1,o+2,o+2,o+1,o+3);
    }
    kart.setAttribute('position',new T.Float32BufferAttribute(P,3));kart.setAttribute('normal',new T.Float32BufferAttribute(N,3));
    kart.setAttribute('uv',new T.Float32BufferAttribute(U,2));kart.setIndex(I);
  }
  const ot=[];
  const otEkle=(x,z,s)=>{
    const t=.62+r()*.5;
    ot.push([x,0,z,r()*6.28,[s*(.8+r()*.5),s*(.6+r()*.8),s*(.8+r()*.5)],new T.Color(t,t*(.92+r()*.1),t*.82).getHex(),(r()-.5)*.2,(r()-.5)*.2]);
  };
  const genislik=SINIR.maxX-SINIR.minX+5,derin=SINIR.maxZ-SINIR.minZ+5;
  for(let j=0;j<9200;j++){
    if((j&511)===0)await nefes();
    const x=SINIR.minX-2.5+r()*genislik,z=SINIR.minZ-2.5+r()*derin;
    const kume=.5+.5*Math.sin(x*.43+2*Math.sin(z*.21))*Math.cos(z*.39);
    if(r()>.18+.9*kume||yapiIci(x,z,.1)||tasMaske(x,z)>.02||patikaMaske(x,z)>.24)continue;
    otEkle(x,z,.22+.42*kume*r());
  }
  // Yol kenarı ve duvar dibi: ezilmeyen yerde ot uzar
  for(let j=0;j<1500;j++){
    const yan=r()<.5?-1:1,cadde=r()<.55,u=cadde?-20+r()*35:-35+r()*70;
    const x=cadde?yolX(u)+yan*(2.95+r()*.6):u,z=cadde?u:yolZ(u)+yan*(2.4-1.3*yumusak(Math.abs(u),11,31)+r()*.6);
    if(yapiIci(x,z,.1)||tasMaske(x,z)>.12||patikaMaske(x,z)>.3)continue;
    otEkle(x,z,.2+r()*.24);
  }
  ornekle(scene,kart,mats.otObek,ot,{golge:false,hucre:12});

  await nefes();
  // --- Taşlar: taranmış yosunlu kayalar ve yol kenarı çakılı ---
  const ufak=[1,2,3].map(i=>tasGeo(i+40,1)),cakil=[[],[],[]];
  for(let j=0;j<1300;j++){
    if((j&255)===0)await nefes();
    const x=SINIR.minX+r()*(genislik-5),z=SINIR.minZ+r()*(derin-5),a=tasMaske(x,z),b=patikaMaske(x,z);
    if(yapiIci(x,z)||a>.35||(a<.01&&b<.1&&r()<.72))continue;
    const s=.018+r()**4*.085;
    cakil[j%3].push([x,s*.12,z,r()*6.28,[s*1.2,s*(.55+r()*.3),s]]);
  }
  ufak.forEach((geo,i)=>ornekle(scene,geo,mats.cakil,cakil[i],{golge:false,hucre:12}));
  for(let j=0;j<120;j++){
    const x=SINIR.minX+r()*(genislik-5),z=SINIR.minZ+r()*(derin-5);
    if(yapiIci(x,z,.4)||tasMaske(x,z)>0||patikaMaske(x,z)>.1)continue;
    const b=r()**2;
    kit.model(j%2?'rock_moss_set_01':'rock_moss_set_02',x,-.03-.06*b,z,r()*6.28,.09+b*.26,{parca:Math.floor(r()*6)});
    if(b>.5)kit.block(x,z,.5,.5);
  }
  for(let j=0;j<72;j++){
    const x=SINIR.minX+r()*(genislik-5),z=SINIR.minZ+r()*(derin-5);
    if(yapiIci(x,z,.5)||tasMaske(x,z)>0||patikaMaske(x,z)>.1)continue;
    const t=j%4;
    if(t===0)kit.model('fern_02',x,-.02,z,r()*6,1+r()*.6,{parca:Math.floor(r()*4),renk:0xa98f63,golge:false});
    else if(t===1)kit.model('nettle_plant',x,-.02,z,r()*6,2+r()*1.4,{parca:Math.floor(r()*6),renk:0x9a9068,golge:false});
    else if(t===2)for(let i=0;i<4;i++)kit.model('weed_plant_02',x+(r()-.5)*.7,-.01,z+(r()-.5)*.7,r()*6,1.3+r()*.9,{parca:Math.floor(r()*5),renk:0xa79a72,golge:false});
    else kit.model('dry_branches_medium_01',x,.02,z,r()*6,.8+r()*.6,{parca:Math.floor(r()*3)});
  }
  for(const [x,z,ry,s] of [[-29.6,3.8,.4,1],[27.4,-14.6,2,1],[-13.6,-18.4,1,.8]]){kit.model('tree_stump_01',x,-.1,z,ry,s*.55);kit.block(x,z,1,1);}
  kit.model('dead_tree_trunk_02',-22.6,-.12,-16.4,.7,.55);kit.block(-22.6,-16.4,2.6,1);

  await nefes();
  // --- Duvar sarmaşığı ---
  const yapragi=[],plan=new T.PlaneGeometry(1,1,1,1);
  {const n=plan.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,.0,.35,.94);}
  function sarmasik(k,x,y,z,ry,w,h,sik=1){
    // Duvar düzlemi: yerel x boyunca w, yukarı h. Kökten yukarı seyrelir.
    const e=k.alt(x,y,z,ry);
    for(let i=0;i<w*h*7*sik;i++){
      const v=r()**1.35,u=(r()-.5)*(1-.45*v),q=e.dunya(u*w,v*h,.03+r()*.10),s=.42+r()*.42*(1-.4*v),t=.62+.55*r();
      const o=e.dunya(0,0,1).sub(e.dunya(0,0,0));
      yapragi.push([q.x,q.y,q.z,Math.atan2(o.x,o.z)+(r()-.5)*.5,s,new T.Color(t,t,t*.94).getHex(),-(r()*.35),(r()-.5)*1.4]);
    }
  }
  function bitir(){ornekle(scene,plan,mats.sarmasik,yapragi,{golge:false,hucre:12});}

  await nefes();
  // --- Selviler ---
  const selviler=[];
  const selvi=(x,z,s)=>{selviler.push([x,-.05,z,r()*6,s]);kit.block(x,z,.55,.55);};
  const [mx,mz]=YER.mezarlik,[cx,cz]=YER.cami;
  for(const [x,z,s] of [[mx-17.6,mz-12.4,1],[mx-17.4,mz-19.6,1.12],[mx-12.4,mz-23.8,1.05],[mx-6,mz-23.9,.95],[mx-5.6,mz-20.4,1.02],[cx-9,cz+15.6,.86]])selvi(x,z,s);
  const s=koknar(8.6,r,{dar:true});
  selviler.forEach(a=>{if(a[2]>cz+5.6&&Math.abs(a[0]-cx)<10)a[1]+=TERAS;});
  ornekle(scene,s.govde,mats.kabuk,selviler);ornekle(scene,s.tac,mats.servi,selviler);
  await nefes();
  return {sarmasik,bitir};
}
