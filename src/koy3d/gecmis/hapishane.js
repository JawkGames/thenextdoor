import * as T from 'three';
import {kitKur} from '../kit.js';
import {zar} from '../geometri.js';

// Vilayet hapishanesi: bir koridor, demir parmaklıklı tek hücre. Köyün çok uzağında durur, yalnız son filmlerde çizilir.
const pi=Math.PI;
export const HAPIS={x:-240,z:-240}; // hücre -z yanında, koridor x boyunca
export function hapishaneKur({scene,lib,havuz}){
  const m=lib.mats,r=zar(1945),grup=new T.Group();grup.position.set(HAPIS.x,0,HAPIS.z);grup.visible=false;scene.add(grup);
  const kk=kitKur({scene:grup,modeller:{koy(){},tak(){}},isikHavuz:{ekle:l=>l},duvarlar:[]}),k=kk.kit();
  const siva=lib.registerMat(m.icSiva.clone());siva.color.set(0x7d8078);const alt=lib.registerMat(m.icSiva.clone());alt.color.set(0x3f4c46);
  const H=2.9,CZ=-1.25,CB=-4.35,X0=-1.75,X1=1.75;
  for(let x=-8;x<6;x+=1)for(let z=-4.5;z<1.4;z+=1)k.box(m.avluTas,x+.5,-.04+(r()-.5)*.008,z+.5,.99,.08,.99,0,0,0,{pah:.012,uOff:r()*3,vOff:r()*3});
  k.box(siva,-1,H+.05,-1.5,14.4,.1,6.2);
  // Koridor duvarları: altı yağlı boya, üstü badana
  const duvar=(x,z,w,ry=0)=>{const e=k.alt(x,0,z,ry);e.box(siva,0,H/2+.65,0,w,H-1.3,.22);e.box(alt,0,.65,.004,w,1.3,.228);e.box(m.koyuDemir,0,1.31,.118,w,.018,.006);};
  duvar(-1,1.36,14.2,pi);duvar(-4.95,CZ-.11,6.4);duvar(3.95,CZ-.11,4.4);duvar(6.1,0,3,-pi/2);
  // Hücre
  duvar(0,CB-.1,3.6);duvar(X0-.11,(CZ+CB)/2,3.1,pi/2);duvar(X1+.11,(CZ+CB)/2,3.1,-pi/2);
  // Pencere: yüksekte, parmaklıklı; ay ve yağmur
  k.box(m.kesmeTas,.35,2.26,CB+.03,.86,.10,.18);k.box(m.kesmeTas,.35,1.74,CB+.04,.9,.09,.24);for(const s of [-1,1])k.box(m.kesmeTas,.35+s*.40,2.0,CB+.03,.10,.50,.18);
  for(let i=0;i<5;i++)k.cyl(m.pasliDemir,.35-.26+i*.13,2.0,CB+.06,.011,.011,.5,10);
  const gok=new T.Mesh(new T.PlaneGeometry(.72,.46),lib.registerMat(new T.MeshBasicMaterial({color:new T.Color(.20,.31,.46),fog:false})));gok.position.set(.35,2.0,CB+.018);grup.add(gok);
  // Demir ön cephe
  const cubuk=(e,x0,x1,m2=m.koyuDemir)=>{const n=Math.round((x1-x0)/.115);for(let i=0;i<=n;i++)e.cyl(m2,x0+(x1-x0)*i/n,1.18,0,.0105,.0105,2.36,9);for(const y of [.06,1.0,2.34])e.box(m2,(x0+x1)/2,y,0,x1-x0+.05,.05,.026,0,0,0,{pah:.003});};
  const on=k.alt(0,0,CZ);cubuk(on,X0,.30);cubuk(on,1.26,X1);on.box(m.koyuDemir,0,2.44,0,3.5,.09,.05);k.box(siva,0,2.70,CZ,3.5,.42,.2);
  const kapi=new T.Group();kapi.position.set(1.24,0,CZ);grup.add(kapi);
  {const kk2=kitKur({scene:kapi,modeller:{koy(){}},isikHavuz:{ekle:l=>l},duvarlar:[]}),e=kk2.kit();cubuk(e,-.92,0);for(const x of [-.92,0])e.box(m.koyuDemir,x,1.18,0,.045,2.36,.035,0,0,0,{pah:.004});e.box(m.koyuDemir,-.84,1.0,.0,.16,.22,.05,0,0,0,{pah:.008});e.box(m.pasliDemir,-.84,1.0,.03,.05,.07,.02);e.halka(m.pasliDemir,-.70,1.12,.03,.035,.007,0);kk2.bitir();}
  // Ranza, battaniye, kova, tas, duvardaki çentikler
  k.box(m.citAhsap,-1.28,.44,-3.15,.82,.05,2.0,0,0,0,{tile:1.3});for(const z of [-4.05,-2.25])for(const x of [-1.62,-.94])k.box(m.citAhsap,x,.21,z,.07,.42,.07);
  {const g=new T.PlaneGeometry(.80,1.5,24,30);g.rotateX(-pi/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getZ(i);p.setY(i,.03+.014*Math.sin(u*15+v*6)+.018*Math.sin(v*11-u*5)+.03*Math.exp(-((v+.6)**2)*30));}g.computeVertexNormals();k.batch(g,m.kumas,-1.28,.475,-2.98);}
  k.box(m.keten,-1.28,.52,-3.92,.56,.10,.30,0,.05,0,{pah:.04});
  k.torna(m.pasliDemir,1.42,0,-4.05,[[0,.01],[.11,.01],[.14,.28],[.132,.28],[.104,.02],[0,.02]],24);k.torna(m.pirinc,1.05,.0,-4.1,[[0,0],[.05,0],[.07,.035],[.064,.035],[.046,.006],[0,.006]],22);
  for(let i=0;i<61;i++){const c=i%7,s=Math.floor(i/7);k.box(m.kagit,X0+.012,1.30+(s%3)*-.11+.0,-2.0-(Math.floor(s/3)*.34+c*.036),.003,.065,.006,(r()-.5)*.12+(c===6?.9:0));}
  for(let i=0;i<8;i++)k.box(m.saman,-.9+r()*1.8,.012,-3.9+r()*2.2,.22,.008,.012,0,r()*3);
  // Koridor lambası ve gardiyan masası
  k.cyl(m.koyuDemir,.4,2.72,.05,.008,.008,.34,8);k.torna(m.koyuDemir,.4,2.42,.05,[[.02,.14],[.05,.12],[.17,.04],[.176,.03],[.05,.10],[.02,.11]],26);
  const ampul=new T.Mesh(new T.SphereGeometry(.036,14,10),lib.registerMat(new T.MeshBasicMaterial({color:new T.Color(4.2,3.0,1.5)})));ampul.position.set(.4,2.44,.05);grup.add(ampul);
  k.box(m.masaMese,-3.4,.74,.95,1.1,.05,.6,0,0,0,{yatay:true});for(const a of [-1,1])for(const b of [-1,1])k.box(m.masaMese,-3.4+a*.48,.36,.95+b*.24,.06,.72,.06);k.box(m.kitapLacivert,-3.5,.785,.9,.26,.03,.34,0,.2,0,{pah:.004});
  k.box(m.kapiAhsap,-7.0,1.1,.05,.09,2.2,1.05);duvar(-7.1,.0,3,pi/2);
  kk.bitir();
  const lamba=new T.PointLight(0xffcb86,9,9,1.6),ay=new T.PointLight(0x7fa6d6,3.4,5,1.5),uc=new T.PointLight(0xffc27a,4,6,1.7);lamba.position.set(.4,2.30,.05);ay.position.set(.35,2.0,CB+.55);uc.position.set(-4.6,2.3,.1);
  grup.add(lamba,ay,uc);for(const l of [lamba,ay,uc])havuz.ekle(l,null,true,2);
  const acikMi=()=>grup.visible,guc=[lamba,ay,uc].map(l=>l.intensity);
  return {grup,kapi:a=>{kapi.rotation.y=a;},
    /** Işıklar yalnız sahne görünürken havuza girer. */
    isik(t,kis=1){const v=acikMi()?1:0;[lamba,uc].forEach((l,i)=>{l.intensity=guc[i*2]*v*kis*(1+.02*Math.sin(t*9)+.012*Math.sin(t*23));});ay.intensity=guc[1]*v;}};
}
