import * as T from 'three';

// 1943 Sarıkuyu: giysi kalıbı, ağırlık dağılımı ve başlık ayrı profildir.
// Rakamlar kemik ölçeği değil, gövdenin dinlenme pozundaki kumaş paylarıdır.
// Baş, el, bilek, iskelet, animasyon ve yüzün kimliği değişmez.
const P=(omuz,bel,kalca,derin,ton=[1,1,1],baslik=null,ortu=null)=>({omuz,bel,kalca,derin,ton,baslik,ortu});
const O=(renk,desen,gevsek,uzun,yan,aksan)=>({renk,desen,gevsek,uzun,yan,aksan});
export const TERZI={
  abdullah:P(-.025,.06,.025,.025,[.83,.89,.77],'sarik'),
  arif:P(.055,.18,.09,.17,[.93,.90,.80]),
  bekir:P(.13,.04,.035,.05,[.90,.85,.82]),
  bektas:P(-.07,-.14,-.07,-.07,[.87,.85,.79]),
  cemil:P(.08,-.035,.01,.045,[.92,.86,.79]),
  dursun:P(.10,.16,.07,.13,[.78,.85,.85]),
  elif:P(-.07,-.15,-.095,-.06,[1,.96,.92]),
  emine:{...P(-.025,-.03,.025,-.025,[.91,.92,.83]),yazma:O('#a28442','yaprak',0,0,0,'#d0ba83')},
  fadime:P(.025,.10,.08,.06,[.88,.91,1]),
  gulsum:P(-.045,-.075,-.045,-.035,[.86,.92,.99]),
  halil:P(.08,.02,.03,.015,[.92,.88,.82]),
  hasan:P(-.035,-.12,-.085,-.055,[.86,.89,.78]),
  hatice:P(.005,.18,.16,.145,[.96,.84,.92],null,O('#6a485a','dal',.055,-.055,.09,'#b6a08b')),
  ismail:P(-.09,-.16,-.09,-.065,[.82,.9,.78],'kasket'),
  aga4:P(.125,.11,.08,.095,[.89,.87,.84]), // kâhya Kadir
  kazim:P(.045,.08,.035,.06,[.88,.86,.78]),
  mahmut:P(.105,.25,.15,.235,[.46,.56,.64],'kalpak'),
  naciye:P(.14,.34,.29,.30,[.92,.83,.91],null,O('#62435f','dal',.035,-.045,.045,'#baa0ab')),
  nihat:P(-.065,-.12,-.04,-.075,[.90,.94,.98]),
  riza:P(.145,.055,.045,.08,[.94,.97,.9]),
  aga2:P(.035,.16,.09,.13,[.85,.85,.77]), // çerçi Süleyman
  sultan:P(-.07,.05,.12,.08,[.82,.83,.84],null,O('#b8afa0','ince',.025,-.065,.12,'#80766c')),
  yusuf:P(.04,-.09,-.035,-.03,[.88,.89,.83]),
  zeliha:P(.035,.19,.12,.15,[.88,.85,.92],null,O('#64533d','geometri',-.01,-.025,.04,'#b29b73')),
};
const sm=(a,b,x)=>T.MathUtils.smoothstep(x,a,b),bell=(x,c,w)=>Math.exp(-(((x-c)/w)**2)),V=T.Vector3;

/** Dinlenme pozundaki quantize edilmiş [-1,1] giysi uzayında anatomik kalıp. */
export function bedenKalibi(x,y,z,p){
  const orta=1-sm(.22,.49,Math.abs(x)),boyun=1-sm(.63,.76,y);
  const omuz=bell(y,.52,.21),bel=bell(y,.17,.27),kalca=bell(y,-.14,.34),bacak=bell(y,-.52,.26);
  const sx=1+boyun*(orta*(p.omuz*omuz+p.bel*bel+p.kalca*kalca+p.kalca*.18*bacak)+(1-orta)*p.omuz*.20*omuz*(1-sm(.40,.68,Math.abs(x))));
  const sz=1+boyun*orta*p.derin*(.38*omuz+.98*bel+.49*kalca+.13*bacak);
  // Omuz ağırlığı ile karın hacmi ayrı; yüz ve avuç bağları yerinde kalır.
  return [x*sx,y,z*sz+boyun*orta*p.derin*.042*bel*Math.max(0,z/.13)];
}
const veri=g=>{const a=g.attributes.position;return Array.from({length:a.count},(_,i)=>[a.getX(i),a.getY(i),a.getZ(i)]);};
function govdeUygula(ag,p){
  const g=ag.geometry,a=g.attributes.position,n=g.attributes.normal,poz=new Float32Array(a.count*3),nor=new Float32Array(a.count*3),renk=new Float32Array(a.count*3);
  const v=new V();for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i),q=bedenKalibi(x,y,z,p);poz.set(q,i*3);
    // Normalin doğrultusunu yerel ölçekle düzelt; orijinal UV dikişindeki ortak normal korunur.
    v.set(n.getX(i)/(Math.abs(x)>.001?q[0]/x:1),n.getY(i),n.getZ(i)/(Math.abs(z)>.001?q[2]/z:1)).normalize().toArray(nor,i*3);
    const giysi=(1-sm(.54,.69,Math.abs(x)))*(1-sm(.65,.76,y));for(let j=0;j<3;j++)renk[i*3+j]=T.MathUtils.lerp(1,p.ton[j],giysi);
  }
  g.setAttribute('position',new T.BufferAttribute(poz,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(renk,3));ag.material.vertexColors=true;g.computeBoundingBox();g.computeBoundingSphere();
}

// Başlıkları bağlı oldukları eski baş kemiğiyle yeniden kur: aynı skinned mesh, aynı
// atlas, yalnız yeni kumaş kalıbı. Kalpak ile işçi kasketi farklı siluetlerdir.
function baslikGeo(bas,eski,tip){
  const ust=bas.filter(p=>p[1]>.81),maxY=Math.max(...ust.map(p=>p[1])),minZ=Math.min(...ust.map(p=>p[2])),maxZ=Math.max(...ust.map(p=>p[2])),rx=Math.max(...ust.map(p=>Math.abs(p[0])))*1.06,rz=(maxZ-minZ)*.53,cz=(maxZ+minZ)/2;
  const base=maxY-(tip==='sarik'?.083:.073),N=48,ps=[],uv=[],ix=[];
  const hucre=tip==='kasket'?[3,2]:tip==='kalpak'?[0,0]:[1,1];
  function nokta(x,y,z){const i=ps.length/3;ps.push(x,y,z);const f=t=>1-Math.abs(((t%2)+2)%2-1);uv.push((hucre[0]+.08+.84*f(x/.21+.5+z*.2))*.25,(hucre[1]+.08+.84*f((y+z*.65)/.22+.5))*.25);return i;}
  function halka(liste,dalga=.014){const off=ps.length/3;for(let j=0;j<liste.length;j++){const [y,w,d,tilt=0]=liste[j];for(let i=0;i<N;i++){const a=i/N*2*Math.PI,k=1+dalga*Math.cos(a*8+j*.54);nokta(Math.sin(a)*rx*w*k,y+tilt*Math.sin(a)+.0014*Math.sin(6*a+j),cz+Math.cos(a)*rz*d*k);}}for(let j=0;j<liste.length-1;j++)for(let i=0;i<N;i++){const a=off+j*N+i,b=off+j*N+(i+1)%N,c=a+N,d=b+N;ix.push(a,b,c,b,d,c);}}
  if(tip==='kasket'){
    halka([[base,1.01,1.02],[base+.011,1.06,1.06],[base+.024,1.12,1.12],[base+.038,1.15,1.14],[maxY-.009,1.04,.99],[maxY+.009,.56,.57],[maxY+.013,.035,.035]],.009);
    // Ön siperlik: ince kalınlık, hafif aşağı eğimli ve yuvarlatılmış dış uç.
    const o=ps.length/3,M=32,Q=5;for(let side=0;side<2;side++)for(let j=0;j<=Q;j++)for(let i=0;i<=M;i++){const a=-Math.PI*.47+i/M*Math.PI*.94,f=j/Q,u=Math.cos(a);
      const x=Math.sin(a)*rx*(.99+.19*f),z=cz+u*rz*(.91+.63*f);nokta(x,base+.004-.016*f*u+.008*Math.abs(Math.sin(a))-.003*side,z);}
    const stride=(Q+1)*(M+1);for(let side=0;side<2;side++)for(let j=0;j<Q;j++)for(let i=0;i<M;i++){const a=o+side*stride+j*(M+1)+i,b=a+1,c=a+M+1,d=c+1;if(!side)ix.push(a,c,b,b,c,d);else ix.push(a,b,c,b,d,c);}
    for(let i=0;i<M;i++){const a=o+Q*(M+1)+i,b=a+1,c=a+stride,d=c+1;ix.push(a,b,c,b,d,c);}
  }else if(tip==='kalpak'){
    halka([[base,1.00,1.04],[base+.014,1.10,1.07],[maxY-.004,1.10,1.06],[maxY+.027,1.04,1.00],[maxY+.044,.88,.85],[maxY+.052,.24,.24],[maxY+.052,.01,.01]],.018);
  }else{
    halka([[base,1.02,1.03],[base+.016,1.10,1.08],[maxY-.020,1.07,1.04],[maxY+.006,.68,.66],[maxY+.017,.08,.08]],.01);
    for(let j=0;j<3;j++){const y=base+.012+j*.024,r=1.12-j*.025;halka([[y-.010,r*.91,r*.92,.006],[y-.006,r,r,.006],[y+.007,r*1.01,r*1.01,.006],[y+.012,r*.94,r*.94,.006]],.009);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const n=ps.length/3,si=new Uint16Array(n*4),sw=new Float32Array(n*4),head=eski.skeleton.bones.findIndex(b=>b.name.replace(/ /g,'_')==='Bip01_Head');
  for(let i=0;i<n;i++){si[i*4]=Math.max(0,head);sw[i*4]=1;}g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.computeBoundingBox();g.computeBoundingSphere();return g;
}

// Yazma / şal kalıpları: aynı başlık orantısını kopyalamak yerine, yan ve ense
// dökümünü, iki bağ ucunu ve kumaş kıvrımlarını kişiye göre değiştir.
// Radial ray against the actual posed-garment source triangles. This works on the
// wrap/neck too: no new scarf tail can be pushed underneath the coat or face.
function disYuzey(g,govde=false){
  const a=g.attributes.position,ix=g.index?.array??Array.from({length:a.count},(_,i)=>i),v=veri(g).map(p=>new V(...p)),uc=[];
  for(let i=0;i<ix.length;i+=3){const A=v[ix[i]],B=v[ix[i+1]],C=v[ix[i+2]];uc.push({A,B,C,alt:Math.min(A.y,B.y,C.y),ust:Math.max(A.y,B.y,C.y)});}
  const ray=new T.Ray(),hit=new V(),yon=new V();return (p,cz,pay,fit=0)=>{const x=p.x,z=p.z-cz,k=Math.hypot(x,z);if(k<.0001)return;yon.set(x/k,0,z/k);ray.origin.set(0,p.y,cz);ray.direction.copy(yon);let r=govde?Infinity:0;for(const t of uc)if(p.y>=t.alt&&p.y<=t.ust&&ray.intersectTriangle(t.A,t.B,t.C,false,hit)){const h=hit.distanceTo(ray.origin);if(govde){if(h>.045&&Math.abs(hit.x)<.34)r=Math.min(r,h);}else r=Math.max(r,h);}if(Number.isFinite(r)&&r>0){const R=Math.max(r+pay,T.MathUtils.lerp(k,r+pay,fit));p.x=yon.x*R;p.z=cz+yon.z*R;}};
}
function anaOrtuParcasi(g){
  const a=veri(g),n=a.length,k=Array.from({length:n},(_,i)=>i),f=i=>k[i]===i?i:(k[i]=f(k[i])),es=new Map();for(let i=0;i<n;i++){const key=a[i].map(x=>Math.round(x*10000)).join(',');if(es.has(key))k[f(i)]=f(es.get(key));else es.set(key,i);}const ix=g.index.array;for(let i=0;i<ix.length;i+=3){k[f(ix[i])]=f(ix[i+1]);k[f(ix[i+2])]=f(ix[i+1]);}const m=new Map();for(let i=0;i<n;i++){const r=f(i);m.set(r,(m.get(r)??0)+1);}const ana=[...m].sort((a,b)=>b[1]-a[1])[0][0];return a.map((_,i)=>f(i)===ana);
}
function ortuKalibi(ag,bas,govde,p){
  const g=ag.geometry,a=g.attributes.position,n=g.attributes.normal,head=veri(bas.geometry),xyz=new Float32Array(a.count*3),uv=new Float32Array(a.count*2),eskiN=new Float32Array(a.count*3),v=new V(),cz=(Math.min(...head.map(p=>p[2]))+Math.max(...head.map(p=>p[2])))*.5,ana=anaOrtuParcasi(g);
  const yuzDis=disYuzey(bas.geometry),govdeDis=govde?disYuzey(govde.geometry,true):()=>{};
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i),r=z-cz,ust=sm(.77,.96,y),alt=1-sm(.58,.82,y),yan=sm(.065,.17,Math.abs(x)),ac=Math.atan2(x,r),kat=.003*Math.sin(ac*9+y*41)*alt;
    const yuz=1-sm(.050,.13,Math.abs(x)),k=1+p.gevsek*ust*(1-yuz*.8)+p.yan*alt*yan,uc=1-sm(.57,.68,y),on=sm(.075,.145,z);
    if(ana[i]){
      // Main headscarf ends near the neck; no starched, horizontal shoulder wings.
      const hem=1-sm(.60,.81,y),yukari=hem*(.026+Math.max(0,p.uzun)*.18),kisa=1-hem*yan*.15;
      const dar=1-.075*sm(.73,.90,y)-.10*hem;
      v.set((x*k*kisa+Math.sign(x||1)*kat*yan)*dar,y+yukari+p.uzun*alt*.10,cz+(r*(1+p.gevsek*ust*.75+p.yan*alt*.12)+kat*Math.cos(ac))*dar);
    }else{
      // Two sewn tie ends remain free and differ in length / overlap.
      const uz=p.uzun*alt*(x<0?.70:1.05);v.set(x*(.86-.10*uc)+(p.yan*.12)*uc*on,y+uz+.045,cz+r*.91+kat*Math.cos(ac));
    }
    if(v.y>.68)yuzDis(v,cz,.014,ana[i]?sm(.69,.79,v.y)*.30*(1-sm(.87,.93,v.y)):0);if(v.y<.81)govdeDis(v,0,.009);
    v.toArray(xyz,i*3);uv[i*2]=ac/(2*Math.PI)*1.55+.5;uv[i*2+1]=(1-y)*2.45;eskiN.set([n.getX(i),n.getY(i),n.getZ(i)],i*3);
  }
  // Smooth the local displacement, not the original pattern's seams or silhouette.
  const ix=g.index.array,komsu=Array.from({length:a.count},()=>new Set());for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){const k=ix[i+j];komsu[k].add(ix[i+(j+1)%3]);komsu[k].add(ix[i+(j+2)%3]);}
  const yumusak=new Float32Array(xyz);for(let i=0;i<a.count;i++){if(!ana[i]||a.getY(i)>.82||!komsu[i].size)continue;const y=a.getY(i),pay=.42*(1-sm(.69,.82,y));let dx=0,dy=0,dz=0,k=0;for(const j of komsu[i])if(ana[j]){dx+=xyz[j*3]-a.getX(j);dy+=xyz[j*3+1]-a.getY(j);dz+=xyz[j*3+2]-a.getZ(j);k++;}if(!k)continue;v.set(T.MathUtils.lerp(xyz[i*3],a.getX(i)+dx/k,pay),T.MathUtils.lerp(xyz[i*3+1],a.getY(i)+dy/k,pay),T.MathUtils.lerp(xyz[i*3+2],a.getZ(i)+dz/k,pay));if(v.y>.68)yuzDis(v,cz,.014,ana[i]?sm(.69,.79,v.y)*.30*(1-sm(.87,.93,v.y)):0);if(v.y<.81)govdeDis(v,0,.009);v.toArray(yumusak,i*3);}
  xyz.set(yumusak);
  g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.deleteAttribute('normal');g.computeVertexNormals();const yeni=g.attributes.normal;for(let i=0;i<a.count;i++){v.fromBufferAttribute(yeni,i).lerp(new V().fromArray(eskiN,i*3),.42).normalize();yeni.setXYZ(i,v.x,v.y,v.z);}yeni.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();
}
function yuzDolgunlastir(ag){const g=ag.geometry,p=g.attributes.position,a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=bell(y,.75,.08)*sm(.015,.065,Math.abs(x));a.set([x*(1+.085*w),y,z+.008*w*sm(-.025,.075,z)],i*3);}g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeBoundingBox();g.computeBoundingSphere();}

// Dokunmuş mat pamuk/yün kumaş: ince iplik ve boya aşınması, az sayıda özgün
// kırsal motif. Doku küçük bir tekrar karo; her kadının rengi ve deseni ayrıdır.
function kumasDoku(p,anisotropy){
  const c=document.createElement('canvas');c.width=c.height=384;const x=c.getContext('2d'),w=384;
  x.fillStyle=p.renk;x.fillRect(0,0,w,w);let rnd=19;
  // Subtle thread irregularity on top of the chosen physical pigment.
  for(let i=0;i<w;i++){x.fillStyle=`rgba(${i%2?255:0},${i%2?255:0},${i%2?255:0},${i%3===0?.045:.027})`;x.fillRect(i,0,1,w);x.fillRect(0,i,w,1);}
  x.strokeStyle= p.aksan;x.fillStyle=p.aksan;x.lineWidth=1.5;x.globalAlpha=.78;
  const yaprak=(a,b,a2,b2)=>{x.beginPath();x.moveTo(a,b);x.quadraticCurveTo((a+a2)/2+6,(b+b2)/2-5,a2,b2);x.quadraticCurveTo((a+a2)/2-5,(b+b2)/2+5,a,b);x.fill();};
  const cicek=(a,b,s)=>{for(let j=0;j<5;j++){const q=j/5*Math.PI*2;x.beginPath();x.ellipse(a+Math.cos(q)*s*.68,b+Math.sin(q)*s*.68,s*.48,s*.26,q,0,Math.PI*2);x.fill();}x.beginPath();x.arc(a,b,s*.23,0,Math.PI*2);x.fill();};
  if(['cicek','dal','yaprak'].includes(p.desen))for(let j=-1;j<=4;j++)for(let i=-1;i<=4;i++){
    const a=i*100+(j%2)*48+30,b=j*100+25;x.save();x.translate(a,b);x.rotate((i%2?-.36:.46));
    if(p.desen!=='cicek'){x.beginPath();x.moveTo(-12,24);x.quadraticCurveTo(12,4,0,-20);x.stroke();yaprak(-4,10,-21,-4);yaprak(2,0,19,-13);}
    if(p.desen!=='yaprak'){cicek(0,-17,p.desen==='dal'?13:11);if(p.desen==='cicek'){cicek(13,7,5);yaprak(-2,-2,-11,6);}}x.restore();}
  if(p.desen==='geometri'){x.lineWidth=1.4;for(let j=-1;j<5;j++)for(let i=-1;i<5;i++){const a=i*96+(j%2)*48,b=j*96+26;x.beginPath();x.moveTo(a,b-9);x.lineTo(a+6,b);x.lineTo(a,b+9);x.lineTo(a-6,b);x.closePath();x.stroke();}}
  if(p.desen==='ince'){x.lineWidth=1;for(let j=0;j<7;j++)for(let i=0;i<7;i++){const a=i*58+(j%2)*26+4,b=j*58+7;x.beginPath();x.moveTo(a-2,b);x.lineTo(a+2,b);x.moveTo(a,b-2);x.lineTo(a,b+2);x.stroke();}}
  if(p.desen==='kenar'){x.globalAlpha=.36;x.lineWidth=2;for(const y of [12,18,366,372]){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke();}for(let i=0;i<8;i++)cicek(i*48+24,27,3);}
  x.globalAlpha=1;const im=x.getImageData(0,0,w,w);for(let i=0;i<im.data.length;i+=4){rnd=(rnd*1664525+1013904223)>>>0;const v=(rnd/4294967296-.5)*9;for(let j=0;j<3;j++)im.data[i+j]=im.data[i+j]+v;}x.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=anisotropy;t.flipY=false;return t;
}

// A young woman may carry a folded yazma without wearing it on her head. The
// yellow clue remains attached to Emine's jacket; the original scanned hair is intact.
function yazmaCebi(govde,eski){
  const pos=[],uv=[],ix=[],N=12,M=6,dis=disYuzey(govde.geometry,true),v=new V();
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
    const t=j/M,k=i/N;
    v.set(.115+(k-.5)*.068,.532+t*(.052+.010*k),.15+.004*Math.sin(k*Math.PI*3));
    dis(v,0,.009);pos.push(v.x,v.y,v.z);uv.push(k,t);
  }
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;ix.push(a,b,c,b,d,c);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const n=pos.length/3,si=new Uint16Array(n*4),sw=new Float32Array(n*4),i=eski.skeleton.bones.findIndex(b=>b.name.replace(/ /g,'_')==='Bip01_Spine2');
  for(let j=0;j<n;j++){si[j*4]=Math.max(0,i);sw[j*4]=1;}g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function kumasMalzeme(o,p,anisotropy){
  const t=kumasDoku(p,anisotropy),m=o.material;m.name='ortu';m.map=t;m.normalMap=null;m.roughnessMap=null;m.metalnessMap=null;m.metalness=0;m.roughness=.94;m.color.setScalar(1);m.side=T.DoubleSide;return t;
}

/** Called once on each loaded model before it is cloned for all scenes. */
export function terziUygula(scene,ad,anisotropy=8){
  const p=TERZI[ad];if(!p)return [];const aglar=[];scene.traverse(o=>{if(o.isSkinnedMesh)aglar.push(o);});const bas=aglar.find(m=>m.material.name==='bas'),govde=aglar.find(m=>m.material.name==='govde'),aks=aglar.find(m=>m.material.name==='aks');if(govde)govdeUygula(govde,p);if(ad==='naciye'&&bas)yuzDolgunlastir(bas);
  if(p.baslik&&aks&&bas){const eski=aks.geometry;aks.geometry=baslikGeo(veri(bas.geometry),aks,p.baslik);eski.dispose();aks.material.side=T.DoubleSide;}
  const ortu=aglar.find(m=>m.material.name==='ortu')??(p.ortu?aks:null);
  if(p.ortu&&bas&&ortu){ortuKalibi(ortu,bas,govde,p.ortu);return [kumasMalzeme(ortu,p.ortu,anisotropy)];}
  if(ortu){if(p.yazma&&govde){const eski=ortu.geometry;ortu.geometry=yazmaCebi(govde,ortu);eski.dispose();return [kumasMalzeme(ortu,p.yazma,anisotropy)];}
    ortu.removeFromParent();ortu.geometry.dispose();ortu.material.dispose();
  }
  return [];
}
