import {yasam} from './donem.js';
import * as T from 'three';
import {dokuntu,egik,kirikFici,kirikSandik,sarkikTabela,otlar,aglar} from './harabe.js';

// Demirci Bekir'in açık atölyesi. Ön yüz -z'ye, sokağa bakar. Körük basılınca ocak harlar.
const pi=Math.PI;
export async function demirciKur({nefes,kit:k,mats:m,registerMat,dis,ridge,doga,esya:E,tabelaUret}){
  const X=3.4,Z=2.6,H=2.9,r=E.r;
  k.box(m.camur,0,.0,0,2*X,.05,2*Z);
  const eskide=()=>k.donem('ESKI'),bugun=()=>k.donem('SIMDI'),hep=()=>k.donem();
  ridge(0,H,0,2*X,2*Z,m.citAhsap,[[-1.5,.1,1.45],[1.7,-1.1,.8]]);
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
  eskide();
  for(let i=0;i<70;i++){const a=i*2.4,d=.05+.36*Math.sqrt(i/70);o.tas(i%4?m.komur:m.kozMat,Math.cos(a)*d*1.2,.93+.05*(1-d*2),-.05+Math.sin(a)*d*.85,.05,.04,.045,a);}
  {const g=new T.CylinderGeometry(.34,1.18,1.25,4,1,true,pi/4);g.scale(1,1,.76);o.batch(g,m.koyuDemir,0,2.25,.05);const f=g.clone();const x=f.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t;}f.computeVertexNormals();o.batch(f,m.komur,0,2.25,.05);}
  o.box(m.kosetas,0,3.7,.05,.6,1.9,.5,0,0,0,{pah:.03});o.box(m.kosetas,0,4.7,.05,.76,.12,.66,0,0,0,{pah:.03});
  for(const s of [-1,1])o.box(m.koyuDemir,s*.72,1.3,-.5,.05,.95,.05);
  bugun();
  // Davlumbaz kopup ocağın önüne düşmüş, baca çatının üstünden yıkılmış
  {const g=new T.CylinderGeometry(.34,1.18,1.25,4,1,true,pi/4);g.scale(1,1,.76);g.rotateZ(1.02);g.rotateY(-.5);o.batch(g,m.pasliDemir,-.35,1.32,-.62);const f=g.clone(),x=f.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t;}f.computeVertexNormals();o.batch(f,m.komur,-.35,1.32,-.62);}
  for(let i=0;i<4;i++)o.box(m.kosetas,(r()-.5)*.06,2.95+i*.2,.05,.6-i*.05,.21,.5-i*.04,0,(r()-.5)*.14,0,{pah:.03});
  for(let i=0;i<26;i++){const s=.07+r()*.13;o.tas(i%3?m.kosetas:m.tuglaSiva,(r()-.5)*1.5,.92+r()*.16,(r()-.5)*1.0,s,s*.7,s*.85,r()*6);}
  for(let i=0;i<14;i++){const s=.08+r()*.12;o.tas(m.kosetas,(r()-.5)*2,s*.4,-.9-r()*.5,s,s*.7,s*.85,r()*6);}
  o.box(m.pasliDemir,.72,1.2,-.5,.05,.75,.05,.12,0,.2);
  await nefes();
  // Körük: iki ağaç kanat, deri körüklenme
  const koruk=k.alt(-.1,0,1.6,0);hep();k.block(-.15,1.62,1.3,.7);eskide();
  for(const x of [-.5,.4]){koruk.box(m.kirisAhsap,x,.5,-.3,.09,1.0,.09);koruk.box(m.kirisAhsap,x,.5,.3,.09,1.0,.09);}
  koruk.box(m.citAhsap,-.05,.84,0,1.15,.05,.56,0,0,0,{yatay:true});
  const deri=new T.Group();deri.position.set(-.05,.87,0);koruk.scene.add(deri);
  // Bugün körük: çürümüş deri yere serilmiş, üst kapağı bir ayağa yaslanmış
  const kat=[];for(let i=0;i<=6;i++)kat.push(new T.Vector2(i%2?.29:.235,i*.055));
  const dg=new T.LatheGeometry(kat,22);dg.scale(1.75,1,.98);const dm=new T.Mesh(dg,k.mal(m.kemer));dm.castShadow=true;deri.add(dm);
  const ust=new T.Mesh(new T.BoxGeometry(1.12,.05,.54),k.mal(m.citAhsap));ust.position.y=.35;ust.castShadow=true;deri.add(ust);
  const kol=new T.Mesh(new T.CylinderGeometry(.022,.026,1.5,9),k.mal(m.masaMese));kol.rotation.z=pi/2;kol.position.set(-.75,.43,0);deri.add(kol);
  koruk.batch(new T.CylinderGeometry(.03,.09,.55,12),m.koyuDemir,.72,.92,0,0,0,-pi/2);
  bugun();
  for(const [x,z,e] of [[-.5,-.3,.03],[-.5,.3,-.05],[.4,.3,.09]])koruk.box(m.kirisAhsap,x+e*.5,.5,z,.09,1.0,.09,0,0,-e);
  koruk.alt(.05,.5,-.05,.12).box(m.citAhsap,0,0,0,1.15,.05,.56,.1,0,-.62,{yatay:true});
  {const g=new T.SphereGeometry(1,32,16),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),t=Math.atan2(c,a),v=1+.13*Math.sin(t*5)+.07*Math.sin(t*11);p.setXYZ(i,a*.55*v,Math.max(-.05,b)*.17*(1+.6*Math.sin(a*9)*Math.sin(c*5)),c*.34*v);}g.computeVertexNormals();koruk.batch(g,m.kemer,-.35,.05,-.62,0,.4);}
  koruk.cyl(m.kirisAhsap,-1.2,.05,-.35,.022,.026,1.5,9,0,.5,pi/2);
  hep();

  await nefes();
  // Örs kütüğü, su teknesi, tezgâh
  k.cyl(m.kabuk,.35,.34,-.55,.3,.34,.64,14);k.cyl(m.ahsap,.35,.665,-.55,.29,.29,.012,14);k.block(.35,-.55,.6,.6);
  for(const z of ['ESKI','SIMDI']){k.donem(z);const s=new T.Shape([[-.2,0],[.2,0],[.17,.05],[.08,.08],[.07,.15],[.17,.19],[.2,.27],[-.22,.27],[-.44,.255],[-.24,.2],[-.08,.15],[-.09,.08],[-.17,.05]].map(p=>new T.Vector2(...p)));
    k.batch(new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:true,bevelSize:.008,bevelThickness:.01,bevelSegments:2}).translate(0,0,-.06),z==='ESKI'?m.koyuDemir:m.pasliDemir,...(z==='ESKI'?[.35,.67,-.55,0,.5]:[-.12,.2,-1.12,.12,.9,1.42]));}
  hep();k.block(-.2,-1.1,.5,.4);eskide();
  await nefes();
  // Örsün üstündeki çekiç: Bekir'in 1936 gecesi bıraktığı yerde durur (anı sahnesi onu eline verir)
  const cekic=new T.Group();cekic.position.set(.4,.955,-.5);cekic.rotation.set(0,.9,pi/2,'YXZ');cekic.scale.setScalar(1.2);k.scene.add(cekic);k.tak('cross_pein_hammer',cekic);
  k.model('wooden_bucket_02',-.75,.03,.35,.4,1.05);k.batch(new T.CircleGeometry(.27,20),m.su,-.75,.3,.35,-pi/2);
  bugun();kirikFici(k,m,-.8,.45,{s:.7,tohum:31});hep();
  const tz=k.alt(-2.55,0,1.9,0);k.block(-2.55,2.0,1.3,.8);
  tz.box(m.masaMese,0,.82,0,1.5,.09,.72,0,0,0,{yatay:true});for(const x of [-.62,.62])for(const z of [-.27,.27])tz.box(m.kirisAhsap,x,.4,z,.11,.8,.11);eskide();tz.box(m.citAhsap,0,.22,0,1.3,.04,.6,0,0,0,{yatay:true});
  tz.model('cross_pein_hammer',.25,.875,.1,.4,1.1,{rz:pi/2});tz.model('handsaw_wood',-.3,.87,.06,1.4,.8,{rz:pi/2});tz.model('bench_vice_01',-.6,.865,-.2,pi/2,.16);tz.model('oil_tin',.58,.865,.16,.8,1.2);tz.model('can_rusted',.52,.865,-.16,.3,.9);
  for(let i=0;i<7;i++){const x=-.6+(i%4)*.15,z=.12+Math.floor(i/4)*.13;tz.box(m.koyuDemir,x,.876,z,.1,.014,.03,0,i*.7);tz.halka(m.koyuDemir,x+.06,.88,z,.018,.005);} // sürgü demirleri
  hep();
  tz.box(m.deri,-.05,.876,-.12,.235,.014,.33,0,.22,0);tz.batch(new T.PlaneGeometry(.215,.31),m.siparis,-.05,.886,-.12,-pi/2,.22);tz.cyl(m.masaMese,.12,.878,-.06,.0045,.0045,.17,6,pi/2,.9);
  bugun();egik(tz,m.citAhsap,[-.62,.22,.1],[.55,.03,-.2],.04,.55);tz.model('can_rusted',.5,.9,.18,.3,1,{rz:pi/2});tz.model('oil_tin',-.55,.93,.12,.8,1.1,{rz:pi/2,renk:0x7a5a44});for(let i=0;i<9;i++)tz.box(m.pasliDemir,(r()-.5)*1.3,.872,(r()-.5)*.55,.09,.012,.024,0,r()*6);
  eskide();for(let i=0;i<9;i++)tz.box(m.pasliDemir,-.55+i*.12,.26+(i%3)*.02,(i%2-.5)*.2,.035,.03,.5,0,.1*(i%3-1));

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
  k.model('wine_barrel_01',2.95,.02,-1.9,1,.85);k.model('wooden_crate_01',2.9,.02,-.9,pi/2,1);
  for(let i=0;i<34;i++)k.tas(m.komur,2.3+r()*.8,.04+r()*.16,.35+r()*.5,.05+r()*.05,.05,.06,r()*6);
  k.box(m.citAhsap,-1.2,H+.02-.3,-Z-.02,2.2,.42,.05,0,0,0,{yatay:true});
  k.batch(new T.PlaneGeometry(2.05,.34),tabelaUret('DEMİRCİ BEKİR',{stil:'tahta'}),-1.2,H-.28,-Z-.05,0,pi);
  bugun();yikik();hep();
  doga.sarmasik(k,X+.2,.05,.8,pi/2,3.4,2.7,.7);

  // Bugün: duvardaki aletler götürülmüş, çatının kirişi içeri inmiş, avludan ot yürümüş
  function yikik(){
    k.box(m.kirisAhsap,-.9,1.9,Z-.2,2.1,.1,.06,0,0,-.13,{yatay:true});
    for(const [x,y,a] of [[-1.75,1.98,0],[-1.2,1.78,.5]])k.batch(new T.TorusGeometry(.065,.013,6,20,pi*1.45),m.pasliDemir,x,y,Z-.16,0,0,-pi*.225+a);
    for(let i=0;i<6;i++)k.batch(new T.TorusGeometry(.065,.013,6,20,pi*1.45),m.pasliDemir,-2+r()*2.6,.045,Z-.5-r()*.6,pi/2+.1,0,r()*6);
    k.model('picke_dirty_01',.8,.12,Z-.5,.5,1,{rz:1.45});
    egik(k,m.kirisAhsap,[-2.6,2.9,-1.6],[-.9,.08,.7],.17,.17);egik(k,m.kirisAhsap,[-1.6,2.75,1.9],[-2.3,.1,-.5],.12,.12);egik(k,m.citAhsap,[1.2,2.6,-2.2],[2.2,.08,-1.0],.1,.1);
    dokuntu(k,m,-1.5,-.1,1.5,{y:.03,n:110,tohum:33});dokuntu(k,m,1.7,-1.4,.8,{y:.03,n:36,tohum:34});
    // Araba tekeri: yarısı kopmuş, ispitleri dağınık
    {const e=k.alt(-3.0,.05,-1.2,.4);e.batch(new T.TorusGeometry(.55,.05,8,24,pi*1.1),m.kirisAhsap,0,0,0,pi/2-.06);e.batch(new T.TorusGeometry(.6,.018,6,44),m.pasliDemir,.1,.05,.06,pi/2+.09);e.cyl(m.kirisAhsap,.05,.08,0,.1,.12,.24,14,.15);for(let i=0;i<5;i++)e.box(m.citAhsap,Math.cos(i*.7)*.32,.03,-Math.sin(i*.7)*.32,.45,.05,.05,0,i*.7,(r()-.5)*.1,{yatay:true});}
    k.block(-3.0,-1.2,.7,.7);
    kirikFici(k,m,2.9,-1.85,{tohum:35});kirikSandik(k,m,2.8,-.85,{tohum:36});
    sarkikTabela(k,tabelaUret('DEMİRCİ BEKİR',{stil:'tahta'}),m.citAhsap,-1.2,H-.28,-Z-.04,pi,2.05,.34,.3,.05);
    otlar(k,-1.4,-.4,3.2,2.6,14,{tohum:37});otlar(k,2.4,-1.4,1.6,1.8,7,{tohum:38});otlar(k,-2.6,-2.8,1.6,.8,6,{tohum:39});
    aglar(k,m,[[3.15,2.6,2.3,-pi*.75,1],[.9,2.7,2.35,pi,.8]]);
  }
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
      {id:'demirci-koruk',pos:new T.Vector3(-.9,1.1,1.5),maxDist:2.4,minDot:.6,getLabel:()=>'E &ensp; Çökmüş körüğe bak',onUse:({ses,ui})=>{ses('tahta');ui.gozlemGoster('Derisi çürüyüp yere serilmiş. Bu körük bir daha nefes alamaz.');}},
      {id:'demirci-surgu',pos:new T.Vector3(-2.6,.95,1.75),maxDist:2.4,minDot:.68,getLabel:()=>'E &ensp; Tezgâhtaki sipariş defterine bak',onUse:({ui})=>ui.belgeAc('demirci-siparis')},
      {id:'demirci-ors',pos:new T.Vector3(-.12,.3,-1.12),maxDist:2.4,minDot:.72,getLabel:()=>'E &ensp; Devrilmiş örse bak',onUse:({ses,ui})=>{ses('ors');ui.gozlemGoster('Kütüğünden yuvarlanmış, pas tutmuş. Tekmeleyince hâlâ çınlıyor.');}}
    ]
  };
}
