import * as T from 'three';
import {tasGeo} from './geometri.js';
import {kirikSandik,egik} from './harabe.js';

const iri=Array.from({length:6},(_,i)=>tasGeo(i+1,2)),ufak=Array.from({length:6},(_,i)=>tasGeo(i+11,1));

// Ortak küçük parçalar. Sabit parçalar köyün malzeme gruplarına katılır.
export function atolye(batch){
  function torna(m,x,y,z,kesit,n=28){
    const geo=new T.LatheGeometry(kesit.map(([r,h])=>new T.Vector2(r,h)),n);
    batch(geo,m,x,y,z);
  }
  function halka(m,x,y,z,r,k,rx=Math.PI/2,ry=0,rz=0){
    batch(new T.TorusGeometry(r,k,8,32),m,x,y,z,rx,ry,rz);
  }
  function buk(m,points,r,n=12){
    const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
    batch(new T.TubeGeometry(path,n,r,6),m);
  }
  let sira=0;
  function tas(m,x,y,z,w,h,d,ry=0){
    // Küçük çakıl az, yakından bakılan taş çok köşeli
    const geo=(Math.max(w,h,d)>.06?iri:ufak)[sira++%6].clone();
    geo.scale(w,h,d);geo.computeVertexNormals();
    batch(geo,m,x,y,z,0,ry);
  }
  return {torna,halka,buk,tas};
}

export function masaDetay({tools,mats,box,cyl,mesh,registerMat,registerTex}){
  const {torna,halka,buk}=tools;
  const b=mats.bronz,w=mats.masaMese;
  // Cilalı masa kenarı, sabitleme pimleri ve anahtar delikleri
  for(const y of [.818,.888])box(w,-1.52,y,18.675,2.325,.014,.022,0,0,0,{yatay:true});
  for(const s of [-1,1]){
    for(const sy of [-1,1])cyl(b,-1.52+s*.581,.59+sy*.132,18.634,.011,.011,.008,10,Math.PI/2);
    for(const y of [.22,.45,.68]){
      const x=-1.52+s*.82;
      for(const k of [-1,1]){
        cyl(b,x+k*.075,y,18.638,.023,.023,.011,14,Math.PI/2);
        box(w,x+.202*k,y,18.628,.008,.145,.011);
        box(w,x,y+.074*k,18.628,.412,.008,.011);
      }
      buk(b,[[x-.073,y,18.65],[x-.056,y-.036,18.681],[x+.056,y-.036,18.681],[x+.073,y,18.65]],.006);
    }
  }
  // Çevirmeli mühür, mühür mumu ve ipli evrak destesi
  const x=-2.12,z=18.44;
  torna(b,x,.908,z,[[0,0],[.04,0],[.04,.012],[.021,.024],[.016,.042],[0,.042]]);
  torna(w,x,.946,z,[[0,0],[.018,0],[.014,.026],[.032,.072],[.029,.093],[.011,.102],[0,.103]]);
  for(const dx of [-.02,.02])box(mats.kirmiziRaptiye,x+.117+dx,.921,z,.016,.015,.135,0,-.27);
  for(let k=0;k<6;k++)box(k===5?mats.kemer:mats.kagit,2.38,1.146+.019*k,18.73,.37,.018,.48,0,.016*k);
  for(const k of [-1,1])box(mats.ip,2.38+k*.105,1.255,18.73,.008,.006,.49,0,.06);
  box(mats.ip,2.38,1.259,18.73,.38,.004,.01,0,.06);
  // Saat kadranı
  const c=document.createElement('canvas');c.width=c.height=512;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.translate(256,256);ctx.fillStyle='#d3b881';ctx.beginPath();ctx.arc(0,0,255,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=ctx.fillStyle='#291e14';ctx.textAlign='center';ctx.textBaseline='middle';
  for(let i=0;i<60;i++){
    ctx.lineWidth=i%5?2:5;ctx.beginPath();ctx.moveTo(0,-239);ctx.lineTo(0,i%5?-229:-214);ctx.stroke();ctx.rotate(Math.PI/30);
  }
  ctx.font='bold 40px Georgia';
  ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((v,i)=>ctx.fillText(v,178*Math.sin(i*Math.PI/6),-178*Math.cos(i*Math.PI/6)));
  ctx.font='18px Georgia';ctx.fillText('İSTANBUL',0,-69);
  const dial=registerMat(new T.MeshStandardMaterial({map:registerTex(new T.CanvasTexture(c),true),roughness:.68}));
  mesh(new T.CircleGeometry(.138,40),dial,-2.737,2.25,16.26).rotation.y=Math.PI/2;
  halka(b,-2.73,2.25,16.26,.144,.007,0,Math.PI/2);
  // Kahve fincanı, kaşık ve makas halkaları
  buk(mats.kagit,[[-.53,.959,17.88],[-.505,.967,17.88],[-.508,.94,17.88],[-.531,.932,17.88]],.0045);
  box(b,-.47,.913,17.89,.009,.006,.145,0,.18);
  cyl(b,-.46,.914,17.95,.014,.013,.005,14);
  for(const a of [.42,.72])halka(b,-.74+.09*Math.cos(a),.922,18.34-.09*Math.sin(a),.015,.0035);
  cyl(b,-.74,.923,18.34,.005,.006,.006,10);
  for(let j=0;j<12;j++)halka(b,-.74,1.163+j*.014,18.04,.0069,.0017,0,(j%2)*Math.PI/2);
}

export function dukkanDetay({bakkal,yanik,mats,tabelaUret}){
  // Dükkânın malı ve süsü 1936'ya aittir; bugün rafı da tezgâhı da soyulmuştur
  bakkal.donem('ESKI');
  const {box,cyl,tools}=bakkal,{torna,buk,halka}=tools;
  const bronze=mats.bronz,iron=mats.koyuDemir;
  // Eski mala ait aynı tenekeler hem raf dibinde hem yangın yerinde görülür.
  const label=tabelaUret('GAZYAĞI',{stil:'tabela',genislik:512,yukseklik:192});
  for(const [k,x,y,z,ry] of [[bakkal,9.1,.265,5.84,.18],[bakkal,8.76,.265,6.18,-.25],[yanik,-5.08,.253,-7.85,Math.PI+.36],[yanik,-8.77,.253,-4.12,Math.PI*.68]]){
    const {box,cyl,halka,buk,mesh}=k;
    const u=Math.cos(ry),v=Math.sin(ry);
    const p=(dx,dz)=>[x+u*dx+v*dz,z-v*dx+u*dz];
    box(mats.pasliDemir,x,y,z,.232,.38,.24,0,ry);
    for(const sy of [-.182,-.095,.095,.182])box(iron,x,y+sy,z,.24,.009,.247,0,ry);
    const [capX,capZ]=p(-.053,-.058);
    cyl(bronze,capX,y+.208,capZ,.031,.034,.043,14);
    for(const a of [.191,.214,.224])halka(iron,capX,y+a,capZ,.032,.003);
    buk(iron,[[-.063,.19],[-.055,.235],[.069,.235],[.073,.19]].map(([dx,h])=>{
      const [px,pz]=p(dx,.043);return [px,y+h,pz];
    }),.007);
    const [px,pz]=p(-.1175,0);
    const tag=mesh(new T.PlaneGeometry(.185,.088),label,px,y,pz);
    tag.rotation.y=ry-Math.PI/2;
  }
  // Yağmur oluğu, bilezikleri ve kırık tahliye dirseği
  cyl(iron,3.147,2.663,6.85,.048,.048,4.31,12,Math.PI/2);
  for(const z of [4.9,5.75,6.9,7.78,8.75])halka(bronze,3.147,2.663,z,.048,.005,0);
  buk(iron,[[3.15,2.66,8.91],[3.18,2.45,8.939],[3.36,2.24,8.87],[3.375,1.87,8.83],[3.37,.21,8.84],[3.213,.095,8.91]],.041,22);
  for(const y of [.36,1.62])halka(bronze,3.37,y,8.836,.042,.006);
  // Kışlık elmalar tek tek yerleştirilir. Kasalar, eşikten ve anının yolundan uzakta.
  for(const [x,z,base] of [[3.75,5.43,0],[3.75,6.08,0],[3.75,5.43,.307]]){
    box(mats.kirisAhsap,x,base+.03,z,.424,.055,.58);
    for(const s of [-1,1]){
      for(const k of [-1,1])box(mats.kirisAhsap,x+.193*s,base+.159,z+.269*k,.034,.305,.038);
      for(let j=0;j<3;j++){
        const h=base+.068+.094*j;
        box(mats.citAhsap,x+s*.219,h,z,.02,.079,.58);
        box(mats.citAhsap,x,h,z+s*.295,.437,.079,.018,0,0,0,{yatay:true});
        for(const k of [-1,1])cyl(iron,x+s*.232,h,z+.264*k,.006,.006,.008,6,0,0,Math.PI/2);
      }
    }
    box(mats.komur,x,base+.165,z,.385,.185,.519);
    if(!base&&z<6)continue;
    for(let k=0;k<23;k++){
      const ax=x-.15+.1*(k%4)+Math.cos(k*7)*.012,az=z-.23+.1*(Math.floor(k/4)%5);
      bakkal.model(z>6&&k%3===0?'food_pomegranate_01':'food_apple_01',ax,base+.255+.062*Math.floor(k/20),az,k*2.4,1+.08*Math.sin(k*5),{rx:.2*Math.sin(k*9)});
    }
  }
  // Yağmur başlıklı sundurma feneri ve tezgâh lambasının pirinç kafesleri
  for(const [x,y,z] of [[3.62,2.30,7.60],[7.42,1.16,6.12]]){
    torna(iron,x,y,z,[[0,.088],[.124,.088],[.122,.098],[.058,.142],[.034,.144],[.027,.161],[0,.164]],14);
    torna(bronze,x,y,z,[[0,-.131],[.084,-.126],[.098,-.108],[.093,-.088],[0,-.085]],14);
    for(const h of [-.095,.092])halka(bronze,x,y+h,z,.093,.006);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      cyl(iron,x+Math.cos(a)*.086,y,z+Math.sin(a)*.086,.005,.006,.188,7);
    }
  }
  buk(iron,[[3.63,2.45,7.6],[3.64,2.53,7.6],[3.88,2.60,7.6],[4.14,2.77,7.6]],.017);
  // Emaye soba kapağı, döküm ızgara ve küllük
  for(const [y,r] of [[.14,.29],[.243,.286],[.55,.274],[.81,.271],[.93,.247],[1.64,.078],[2.45,.078]]){
    halka(iron,9.35,y,9.55,r,.014);
  }
  box(iron,9.057,.172,9.55,.027,.099,.223);
  box(bronze,9.034,.175,9.55,.04,.017,.096);
  for(const h of [.294,.465])box(iron,9.053,h,9.55,.029,.023,.24);
  for(let i=0;i<7;i++)cyl(iron,9.047,.38,9.44+.037*i,.007,.009,.171,8);
  box(bronze,9.036,.427,9.687,.035,.024,.079);
  for(const h of [.19,.292]){
    box(iron,6.676,h,7.78,.016,.058,.61,0,.12);
    for(const dz of [-.21,.21])cyl(bronze,6.661+.12*dz,h,7.78+dz,.012,.012,.016,9,0,0,Math.PI/2);
  }
  halka(bronze,6.643,.225,7.78,.046,.007,0,Math.PI/2);
  // Tezgâh önündeki çıtalar ve parmak aşındırmış üst kenar
  for(let j=0;j<10;j++)box(mats.lambri,7.001,.49,5.79+j*.26,.031,.81,.242);
  for(const h of [.134,.865])box(mats.masaMese,6.98,h,6.95,.065,.08,2.65,0,0,0,{yatay:true});
  box(bronze,6.897,.979,6.95,.012,.014,2.726);
  for(const s of [-1,1]){
    for(const d of [-1,1]){
      buk(bronze,[[7.25,1.415,7.65+s*.15],[7.25+.071*d,1.284,7.65+s*.15]],.0025,2);
    }
    halka(bronze,7.25,1.289,7.65+s*.15,.09,.004);
  }
  for(let i=0;i<4;i++){
    const h=.035+i*.012;
    cyl(bronze,7.09,1.01+h/2,7.39+i*.1,.025,.036,h,12);
    cyl(iron,7.09,1.02+h,7.39+i*.1,.014,.01,.019,10);
  }
  const x=5.17,z=9.62;
  torna(bronze,x,.61,z,[[0,0],[.077,.013],[.096,.051],[.1,.09],[.081,.131],[.058,.14],[.061,.15],[.04,.164],[0,.166]]);
  cyl(iron,x,.79,z,.018,.012,.035,12);
  buk(bronze,[[x,.675,z-.06],[x,.688,z-.122],[x,.75,z-.171],[x,.762,z-.208]],.017);
  buk(iron,[[x,.74,z+.067],[x,.75,z+.123],[x,.687,z+.137],[x,.666,z+.081]],.012);
  halka(bronze,5.15,.616,9.65,.33,.009);
  bakkal.donem('SIMDI');
  for(let j=0;j<10;j++)if(![2,3,6].includes(j))box(mats.lambri,7.001-(j===5?.03:0),.49,5.79+j*.26,.031,.81,.242,0,0,j===5?.06:0);
  kirikSandik(bakkal,mats,3.72,5.5,{tohum:21});kirikSandik(bakkal,mats,3.66,6.2,{tohum:22,s:.8});
  // Yağmur oluğu saçaktan sıyrılmış, bir ucu yerde
  egik(bakkal,mats.pasliDemir,[3.12,2.6,8.9],[2.95,.1,11.7],.07,.07);
  bakkal.donem();
}
