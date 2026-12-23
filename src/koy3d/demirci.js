import {yasam} from './donem.js';
import * as T from 'three';

// Demirci Bekir'in açık atölyesi. Ön yüz -z'ye, sokağa bakar. Körük basılınca ocak harlar.
const pi=Math.PI;
export async function demirciKur({nefes,kit:k,mats:m,registerMat,dis,ridge,doga,esya:E,tabelaUret}){
  const X=3.4,Z=2.6,H=2.9,r=E.r;
  k.box(m.camur,0,.0,0,2*X,.05,2*Z);
  ridge(0,H,0,2*X,2*Z,m.citAhsap);
  for(const x of [-X+.1,0,X-.1]){k.box(m.kirisAhsap,x,H/2,-Z+.1,.2,H,.2);k.block(x,-Z+.1,.22,.22);k.box(m.kosetas,x,.12,-Z+.1,.36,.26,.36,0,0,0,{pah:.03});if(x)k.box(m.kirisAhsap,x-Math.sign(x)*.42,H-.42,-Z+.1,.1,1.05,.1,0,0,-Math.sign(x)*.8);}
  k.box(m.kirisAhsap,0,H-.06,-Z+.1,2*X+.1,.2,.2,0,0,0,{yatay:true});
  k.box(dis.yosunTas,0,1.42,Z,2*X,2.84,.34);k.block(0,Z,2*X,.34);
  k.box(dis.yosunTas,X,1.42,.6,.34,2.84,4);k.block(X,.6,.34,4);
  k.box(dis.yosunTas,-X,.62,.6,.34,1.24,4,0,0,0,{pah:.03});k.block(-X,.6,.34,4);k.box(m.kirisAhsap,-X,2.0,2.4,.18,1.7,.18);k.box(m.kirisAhsap,-X,H-.06,0,.2,.2,2*Z);

  await nefes();
  // Ocak: tuğla kürsü, davlumbaz, kor
  const ox=1.55,oz=1.55,o=k.alt(ox,0,oz);
  k.block(ox,oz,1.7,1.3);
  o.box(m.kosetas,0,.4,0,1.7,.8,1.3,0,0,0,{pah:.03});o.box(m.tuglaSiva,0,.84,0,1.76,.1,1.36,0,0,0,{pah:.02});
  o.box(m.komur,0,.89,-.05,1.1,.05,.8);
  for(let i=0;i<70;i++){const a=i*2.4,d=.05+.36*Math.sqrt(i/70);o.tas(i%4?m.komur:m.kozMat,Math.cos(a)*d*1.2,.93+.05*(1-d*2),-.05+Math.sin(a)*d*.85,.05,.04,.045,a);}
  {const g=new T.CylinderGeometry(.34,1.18,1.25,4,1,true,pi/4);g.scale(1,1,.76);o.batch(g,m.koyuDemir,0,2.25,.05);const f=g.clone();const x=f.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t;}f.computeVertexNormals();o.batch(f,m.komur,0,2.25,.05);}
  o.box(m.kosetas,0,3.7,.05,.6,1.9,.5,0,0,0,{pah:.03});o.box(m.kosetas,0,4.7,.05,.76,.12,.66,0,0,0,{pah:.03});
  for(const s of [-1,1])o.box(m.koyuDemir,s*.72,1.3,-.5,.05,.95,.05);
  await nefes();
  // Körük: iki ağaç kanat, deri körüklenme
  const koruk=k.alt(-.1,0,1.6,0);k.block(-.15,1.62,1.3,.7);
  for(const x of [-.5,.4]){koruk.box(m.kirisAhsap,x,.5,-.3,.09,1.0,.09);koruk.box(m.kirisAhsap,x,.5,.3,.09,1.0,.09);}
  koruk.box(m.citAhsap,-.05,.84,0,1.15,.05,.56,0,0,0,{yatay:true});
  const deri=new T.Group();deri.position.set(-.05,.87,0);koruk.scene.add(deri);
  const kat=[];for(let i=0;i<=6;i++)kat.push(new T.Vector2(i%2?.29:.235,i*.055));
  const dg=new T.LatheGeometry(kat,22);dg.scale(1.75,1,.98);const dm=new T.Mesh(dg,m.kemer);dm.castShadow=true;deri.add(dm);
  const ust=new T.Mesh(new T.BoxGeometry(1.12,.05,.54),m.citAhsap);ust.position.y=.35;ust.castShadow=true;deri.add(ust);
  const kol=new T.Mesh(new T.CylinderGeometry(.022,.026,1.5,9),m.masaMese);kol.rotation.z=pi/2;kol.position.set(-.75,.43,0);deri.add(kol);
  koruk.batch(new T.CylinderGeometry(.03,.09,.55,12),m.koyuDemir,.72,.92,0,0,0,-pi/2);

  await nefes();
  // Örs kütüğü, su teknesi, tezgâh
  k.cyl(m.kabuk,.35,.34,-.55,.3,.34,.64,14);k.cyl(m.ahsap,.35,.665,-.55,.29,.29,.012,14);k.block(.35,-.55,.6,.6);
  {const s=new T.Shape([[-.2,0],[.2,0],[.17,.05],[.08,.08],[.07,.15],[.17,.19],[.2,.27],[-.22,.27],[-.44,.255],[-.24,.2],[-.08,.15],[-.09,.08],[-.17,.05]].map(p=>new T.Vector2(...p)));
    k.batch(new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:true,bevelSize:.008,bevelThickness:.01,bevelSegments:2}).translate(0,0,-.06),m.koyuDemir,.35,.67,-.55,0,.5);}
  await nefes();
  // Örsün üstündeki çekiç: Bekir'in 1936 gecesi bıraktığı yerde durur (anı sahnesi onu eline verir)
  const cekic=new T.Group();cekic.position.set(.4,.955,-.5);cekic.rotation.set(0,.9,pi/2,'YXZ');cekic.scale.setScalar(1.2);k.scene.add(cekic);k.tak('cross_pein_hammer',cekic);
  k.model('wooden_bucket_02',-.75,.03,.35,.4,1.05);k.block(-.75,.35,.6,.6);k.batch(new T.CircleGeometry(.27,20),m.su,-.75,.3,.35,-pi/2);
  const tz=k.alt(-2.55,0,1.9,0);k.block(-2.55,2.0,1.3,.8);
  tz.box(m.masaMese,0,.82,0,1.5,.09,.72,0,0,0,{yatay:true});for(const x of [-.62,.62])for(const z of [-.27,.27])tz.box(m.kirisAhsap,x,.4,z,.11,.8,.11);tz.box(m.citAhsap,0,.22,0,1.3,.04,.6,0,0,0,{yatay:true});
  tz.model('cross_pein_hammer',.25,.875,.1,.4,1.1,{rz:pi/2});tz.model('handsaw_wood',-.3,.87,.06,1.4,.8,{rz:pi/2});tz.model('bench_vice_01',-.6,.865,-.2,pi/2,.16);tz.model('oil_tin',.58,.865,.16,.8,1.2);tz.model('can_rusted',.52,.865,-.16,.3,.9);
  for(let i=0;i<7;i++){const x=-.6+(i%4)*.15,z=.12+Math.floor(i/4)*.13;tz.box(m.koyuDemir,x,.876,z,.1,.014,.03,0,i*.7);tz.halka(m.koyuDemir,x+.06,.88,z,.018,.005);} // sürgü demirleri
  tz.box(m.deri,-.05,.876,-.12,.235,.014,.33,0,.22,0);tz.batch(new T.PlaneGeometry(.215,.31),m.siparis,-.05,.886,-.12,-pi/2,.22);tz.cyl(m.masaMese,.12,.878,-.06,.0045,.0045,.17,6,pi/2,.9);
  for(let i=0;i<9;i++)tz.box(m.pasliDemir,-.55+i*.12,.26+(i%3)*.02,(i%2-.5)*.2,.035,.03,.5,0,.1*(i%3-1));

  await nefes();
  // Duvarda aletler, nallar, orak ve saban demirleri
  k.box(m.kirisAhsap,-.4,2.05,Z-.2,3.2,.1,.06,0,0,0,{yatay:true});
  for(let i=0;i<9;i++)k.batch(new T.TorusGeometry(.065,.013,6,20,pi*1.45),m.koyuDemir,-1.9+i*.19,1.93-(i%2)*.03,Z-.17,0,0,-pi*.225);
  k.model('wooden_axe',-.02,1.42,Z-.22,0,.95);k.model('picke_dirty_01',.45,.95,Z-.24,0,1.0);k.model('rusted_spade_01',-2.15,.03,Z-.32,.2,1.15,{rx:.12});
  for(let i=0;i<4;i++){const x=-1.75+i*.33;for(const s of [-1,1])k.buk(m.koyuDemir,[[x+s*.02,1.78,Z-.19],[x+s*.028,1.4,Z-.19],[x-s*.015,1.28,Z-.19],[x+s*.035,1.16,Z-.19]],.008,10);}
  await nefes();
  // Dayalı araba tekeri
  {const e=k.alt(-3.05,.62,-.9,.42);
    e.batch(new T.TorusGeometry(.55,.05,8,40),m.kirisAhsap);e.batch(new T.TorusGeometry(.6,.018,6,44),m.pasliDemir);e.cyl(m.kirisAhsap,0,0,0,.1,.12,.24,14,pi/2);
    for(let i=0;i<10;i++)e.box(m.citAhsap,Math.cos(i*pi/5)*.32,Math.sin(i*pi/5)*.32,0,.45,.05,.05,0,0,i*pi/5,{yatay:true});}
  k.model('wine_barrel_01',2.95,.02,-1.9,1,.85);k.block(2.95,-1.9,.62,.62);k.model('wooden_crate_01',2.9,.02,-.9,pi/2,1);k.block(2.9,-.9,.45,.85);
  for(let i=0;i<34;i++)k.tas(m.komur,2.3+r()*.8,.04+r()*.16,.35+r()*.5,.05+r()*.05,.05,.06,r()*6);
  k.box(m.citAhsap,-1.2,H+.02-.3,-Z-.02,2.2,.42,.05,0,0,0,{yatay:true});
  k.batch(new T.PlaneGeometry(2.05,.34),tabelaUret('DEMİRCİ BEKİR',{stil:'tahta'}),-1.2,H-.28,-Z-.05,0,pi);
  doga.sarmasik(k,X+.2,.05,.8,pi/2,3.4,2.7,.7);

  const l=k.lamba(0xff8436,15,9.5,ox,1.35,oz-.35),on=k.lamba(0xffa256,9,7.5,-.6,2.1,-1.4);
  await nefes();
  // Kıvılcımlar
  const N=90,p=new Float32Array(N*3),f=Array.from({length:N},()=>[r(),r()*6.28,.4+r()*.9]);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
  const kiv=new T.Points(g,registerMat(new T.PointsMaterial({size:.022,color:new T.Color(4,1.7,.4),transparent:true,depthWrite:false,blending:T.AdditiveBlending})));
  kiv.frustumCulled=false;k.scene.add(kiv);yasam.gorunur(kiv);
  let harla=0,bas=0;
  await nefes();
  return {
    cekic,harlat:v=>{harla=Math.max(harla,v);},
    update(t,dt){
      harla=Math.max(0,harla-dt*.28);bas=Math.max(0,bas-dt*1.5);
      const b=Math.sin(Math.min(1,bas)*pi);
      deri.children[0].scale.y=1-.62*b;ust.position.y=.35-.21*b;kol.position.y=.43-.21*b;kol.rotation.z=pi/2-.1*b;
      const n=1+.12*Math.sin(t*9)+.08*Math.sin(t*17.3);
      l.intensity=(14+26*harla)*n;on.intensity=(8+9*harla)*n;
      kiv.material.opacity=.25+.75*Math.min(1,harla*1.6);
      f.forEach(([o0,a,v],i)=>{const u=(o0+t*.42*v)%1,q=(.1+.42*u)*(.4+.6*harla);p[i*3]=ox+Math.cos(a+u*2.2)*q;p[i*3+1]=.98+u*(.5+1.7*harla);p[i*3+2]=oz-.05+Math.sin(a+u*1.7)*q*.7;});
      g.attributes.position.needsUpdate=true;
    },
    interactables:[
      {id:'demirci-koruk',pos:new T.Vector3(-.9,1.1,1.5),maxDist:2.4,minDot:.6,getLabel:()=>'E &ensp; Körüğü bas',onUse:({ses,ui})=>{bas=1;harla=Math.min(1,harla+.5);ses('koruk');if(yasam.v<.5)ui.gozlemGoster('Körük hâlâ nefes alıyor. Ocaktan yalnız kül kalktı.');}},
      {id:'demirci-surgu',pos:new T.Vector3(-2.6,.95,1.75),maxDist:2.4,minDot:.68,getLabel:()=>'E &ensp; Tezgâhtaki sipariş defterine bak',onUse:({ui})=>ui.belgeAc('demirci-siparis')},
      {id:'demirci-ors',pos:new T.Vector3(.35,.95,-.55),maxDist:2.2,minDot:.74,getLabel:()=>'E &ensp; Örse vur',onUse:({ses})=>{ses('ors');harla=Math.min(1,harla+.12);}}
    ]
  };
}
