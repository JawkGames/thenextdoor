import * as T from 'three';
import {zar} from './geometri.js';
import {kiremitYuzey} from './cati.js';

// 1945: terk edilmiş köyün ortak yıkıntı parçaları. Hepsi verilen kite çizer; çağıran k.donem('SIMDI') demiş olmalıdır.
const pi=Math.PI,ADIM=2.5/21,SIRA=.31;

/** Çatı ve tavandaki delik planda tanımlıdır: [x,z,yarıçap], yapının merkezine göre. İkisi aynı deliği okur. */
export const delikli=(delik,tohum=1)=>(x,z,pay=1)=>delik.some(([a,b,R],i)=>{
  const u=Math.hypot(x-a,z-b),w=Math.atan2(z-b,x-a)+tohum+i;
  return u<pay*R*(1+.2*Math.sin(w*3)+.13*Math.sin(w*7+1.3)+.08*Math.sin(w*13));
});
const saki=(a,b,c)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v);};

/** Kiremit yüzünden kopanları çıkarır, kalanı çökertir. yer(u,v): yüz koordinatından plana. */
function eksilt(g,{kop,yer,egim,tohum,seyrek=.035,cokuk=()=>0}){
  const p=g.attributes.position,x=g.index.array,c=Math.cos(egim),kalan=[];
  for(let i=0;i<x.length;i+=3){
    const u=(p.getX(x[i])+p.getX(x[i+1])+p.getX(x[i+2]))/3,v=-(p.getZ(x[i])+p.getZ(x[i+1])+p.getZ(x[i+2]))/3/c;
    const a=Math.floor(u/ADIM),b=Math.max(0,Math.floor(v/SIRA)),[px,pz]=yer((a+.5)*ADIM,(b+.5)*SIRA);
    if(!kop(px,pz)&&saki(a,b,tohum)>seyrek)kalan.push(x[i],x[i+1],x[i+2]);
  }
  for(let i=0;i<p.count;i++){const [px,pz]=yer(p.getX(i),-p.getZ(i)/c);p.setY(i,p.getY(i)-cokuk(px,pz));}
  g.setIndex(kalan);g.computeVertexNormals();return g;
}
const cokme=(delik,güç=.2)=>(x,z)=>delik.reduce((t,[a,b,R])=>t+güç*Math.min(1.4,R)*Math.exp(-(((x-a)**2+(z-b)**2)/(R*R*2.2))),0);

/** Beşik çatının yıkık hâli: cati.besik ile aynı ölçü; delikler, eksik kiremitler, açığa çıkan mertek ve çıtalar. */
export function yikikBesik(k,m,x,y,z,w,d,{sacak=.5,egim=.5,on=.48,delik=[[0,0,1]],tohum=1}={}){
  const yari=w/2+sacak,cs=Math.cos(egim),boy=yari/cs,h=yari*Math.tan(egim),L=d+2*on,dus=sacak*Math.tan(egim),kop=delikli(delik,tohum),cok=cokme(delik),r=zar(tohum*41+9);
  const yy=(px,ek=0)=>y-dus+.05+(yari-Math.abs(px))*Math.tan(egim)+ek;
  for(const s of [-1,1]){
    const g=eksilt(kiremitYuzey(L,L,boy,egim,s*3,SIRA),{kop,yer:(u,v)=>[s*(yari-v*cs),-s*u],egim,tohum:tohum*2+s,cokuk:cok});
    g.translate(0,0,yari);g.rotateY(s*pi/2);k.batch(g,m.kiremit,x,y-dus+.05,z);
    // Mertekler: delikte kimi kırık, kimi hiç yok
    for(let q=-d/2+.12;q<=d/2;q+=.62){
      const uc=[];
      for(let v=0;v<=boy+.01;v+=.12)if(kop(s*(yari-v*cs),q,.96)){if(!uc.length)uc.push(v);uc[1]=v;}
      const parca=!uc.length?[[0,boy]]:r()<.42?[[0,boy]]:[[0,uc[0]+r()*.35],[uc[1]-r()*.3,boy]];
      for(const [p,t] of parca){const a=(p+t)/2,u=t-p;if(u<.15)continue;const px=s*(yari-a*cs);k.box(m.kirisAhsap,x+px,yy(px,-.13-cok(px,q)*.9),z+q,u,.1,.08,0,(r()-.5)*.03,-s*egim+(uc.length?(r()-.5)*.05:0),{yatay:true,uOff:r()*3});}
    }
    // Çıtalar yalnız deliğin çevresinde görünür
    for(let v=.2;v<boy;v+=SIRA)for(let q=-L/2+.4;q<L/2;q+=.8){
      const px=s*(yari-v*cs);if(!kop(px,q,1.25)||(kop(px,q,.8)&&r()<.62))continue;
      k.box(m.citAhsap,x+px,yy(px,-.05-cok(px,q)*.8),z+q+(r()-.5)*.2,.05,.025,.82,(r()-.5)*(kop(px,q)?.5:.05),(r()-.5)*.12,-s*egim);
    }
  }
  // Kalan mahya kiremitleri
  for(let q=-L/2+.17,i=0;q<L/2;q+=.33,i++){
    if(kop(0,q)||r()<.12)continue;
    const g=new T.CylinderGeometry(.088,.112,.37,8,1);g.rotateX(pi/2);k.batch(g,m.kiremit,x+(r()-.5)*.05,y+h-dus+.09-cok(0,q),z+q,(r()-.5)*.08,(r()-.5)*.14);
  }
}
/** Tek yüzlü sundurma çatısı; batch konumu cati.yuzey ile aynıdır. delik: yüz üstünde [u,v,R] */
export function yikikYuzey(k,m,L,boy,egim,x,y,z,ry,{delik=[],tohum=2,seyrek=.09}={}){
  k.batch(eksilt(kiremitYuzey(L,L,boy,egim,0,SIRA),{kop:delikli(delik,tohum),yer:(u,v)=>[u,v],egim,tohum,seyrek}),m.kiremit,x,y,z,0,ry);
}
/** Tahta tavanın bugünkü hâli: deliğin kenarında kırılmış, kimi aşağı sarkan tahtalar. */
export function yikikTavan(k,m,x,y,z,w,d,{delik=[[0,0,1]],tohum=1,kal=.05}={}){
  const kop=delikli(delik,tohum),r=zar(tohum*53+3),en=.205;
  for(let q=-d/2+en/2;q<d/2;q+=en){
    let bas=null;const pay=.92+r()*.3;
    for(let t=-w/2;t<=w/2+.001;t+=.1){
      const yok=kop(t,q,pay)||t+.1>w/2+.001;
      if(!yok&&bas===null)bas=t;
      if(yok&&bas!==null){
        const u=t-bas;
        if(u>.12&&r()>.02)k.box(m.kirisAhsap,x+bas+u/2,y+(r()-.5)*.012,z+q,u,kal,en-.012,0,0,(r()-.5)*.006,{yatay:true,uOff:r()*4,vOff:r()*3});
        if(t<w/2-.2&&r()<.34){const b=.3+r()*.7,e=.5+r()*.9;k.box(m.citAhsap,x+t+Math.cos(e)*b/2,y-Math.sin(e)*b/2,z+q,b,.025,en*.8,(r()-.5)*.2,0,-e,{yatay:true});}
        bas=null;
      }
    }
  }
}

/** İki nokta arasında kiriş ya da tahta. */
export function egik(k,mal,a,b,kl=.12,kd=kl){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),y=B.clone().sub(A),L=y.length(),o=A.add(B).multiplyScalar(.5);
  k.alt(o.x,o.y,o.z,Math.atan2(-y.z,y.x)).box(mal,0,0,0,L,kl,kd,0,0,Math.asin(y.y/L),{yatay:true});
}
/** Çatıdan inen döküntü: kiremit, sıva topağı, kırık tahta; istenirse yere uzanmış kirişler. */
export function dokuntu(k,m,x,z,R,{y=.07,n=60,tavan=0,kiris=3,tohum=1}={}){
  const r=zar(tohum*61+17),oluk=new T.CylinderGeometry(.08,.1,.34,8,1,true,0,pi);
  for(let i=0;i<n;i++){
    const a=r()*6.28,u=Math.sqrt(r())*R,t=1-u/R,px=x+Math.cos(a)*u,pz=z+Math.sin(a)*u;
    if(i%3===0){const g=oluk.clone();if(r()<.6)g.scale(1,.45+r()*.4,1);k.batch(g,m.kiremit,px,y+.04+t*r()*.2,pz,pi/2+(r()-.5)*.7,r()*6.28,(r()-.5)*.6);}
    else{const s=.04+r()*.09+t*.05;k.tas(i%3===1?m.siva:i%2?m.kiremit:m.tas,px,y+s*.3+t*r()*.14,pz,s*1.3,s*.6,s,r()*6);}
  }
  for(let i=0;i<R*7;i++)k.box(m.citAhsap,x+(r()-.5)*2*R,y+.03+r()*.09,z+(r()-.5)*2*R,.35+r()*.8,.022,.09+r()*.08,(r()-.5)*.16,r()*6.28,(r()-.5)*.2,{yatay:true,uOff:r()*3});
  if(tavan)for(let i=0;i<kiris;i++){const a=r()*6.28,b=a+2.2+r();egik(k,m.kirisAhsap,[x+Math.cos(a)*R*.9,y+.08,z+Math.sin(a)*R*.9],[x+Math.cos(b)*R*1.1,tavan-.1-r()*.4,z+Math.sin(b)*R*1.1],.11,.09);}
}

/** Devrilmiş, paslanmış soba: gövde yan yatmış, boruları dağılmış, külü dökülmüş. tavan: borunun koptuğu yer */
export function devrikSoba(k,m,x,z,ry,{y=.07,tavan=0}={}){
  const e=k.alt(x,y,z,ry),g=new T.LatheGeometry([[0,0],[.22,0],[.27,.04],[.25,.1],[.24,.58],[.28,.62],[.28,.66],[.19,.7],[.08,.73]].map(p=>new T.Vector2(...p)),22);
  e.batch(g,m.pasliDemir,.36,.27,0,.12,0,pi/2-.05);
  for(const [a,b,c] of [[-.62,.07,.52],[-.2,.62,1.9],[.55,.66,.2]]){e.cyl(m.pasliDemir,a,.08,b,.07,.072,.62,14,pi/2,c);}
  e.cyl(m.pasliDemir,-.78,.05,-.2,.17,.17,.03,20,.1);
  for(let i=0;i<26;i++){const a=i*2.4,u=.04+.36*Math.sqrt(i/26);e.tas(i%4?m.komur:m.cakil,-.45+Math.cos(a)*u,.012,Math.sin(a)*u*.8,.07,.018,.06,a);}
  if(tavan){k.cyl(m.pasliDemir,x,tavan-.24,z,.07,.072,.5,14,0,0,.08);}
}
/** Devrilmiş ya da ayağı kırık yuvarlak masa ve sandalye (taranmış modeller). */
export function devrikMasa(k,x,z,ry,s=.74,ek={}){k.model('round_wooden_table_01',x,.07+.54*s,z,ry,s,{rz:1.42,...ek});}
export function devrikSandalye(k,x,z,ry,s=.72,ek={}){k.model('painted_wooden_chair_02',x,.07+.24*s,z,ry,s,{rz:pi/2+.05,renk:0x5a4838,...ek});}

/** Dağılmış fıçı: çemberler ve yelpaze gibi açılmış tahtalar. */
export function kirikFici(k,m,x,z,{y=0,s=1,tohum=1}={}){
  const r=zar(tohum*19+5),e=k.alt(x,y,z,r()*6);
  for(let i=0;i<11;i++){const a=i*.571+r()*.3,u=.24+r()*.2,q=r()<.35?.75:.06;e.alt(Math.cos(a)*u,0,Math.sin(a)*u,-a).box(m.citAhsap,q>.5?.08:.18*s,q>.5?.36*s:.03+r()*.05,0,q>.5?.022:.82*s,q>.5?.8*s:.022,.1,0,0,q>.5?-.35-r()*.3:(r()-.5)*.1,{yatay:q<.5});}
  for(let i=0;i<3;i++)e.halka(m.pasliDemir,(r()-.5)*.3,.05+i*.05,(r()-.5)*.3,.3*s,.012,pi/2+(r()-.5)*.35,0);
  e.cyl(m.citAhsap,.1,.035,-.1,.27*s,.27*s,.03,18,.05);
}
/** Ezilmiş tahta sandık. */
export function kirikSandik(k,m,x,z,{y=0,s=1,tohum=1}={}){
  const r=zar(tohum*23+7),e=k.alt(x,y,z,r()*6);
  for(let i=0;i<4;i++)e.box(m.citAhsap,-.25*s+i*.16*s,.03,0,.13*s,.022,.5*s,0,(r()-.5)*.1);
  for(let i=0;i<3;i++)e.box(m.citAhsap,.33*s+i*.03,.1+i*.09,(r()-.5)*.06,.022,.1,.52*s,0,(r()-.5)*.15,-.3-r()*.3);
  for(let i=0;i<4;i++)e.box(m.citAhsap,(r()-.5)*.9,.05+r()*.03,(r()-.5)*.9,.6*s,.02,.1,(r()-.5)*.12,r()*6,(r()-.5)*.12,{yatay:true});
  e.box(m.kirisAhsap,-.3*s,.16,.22*s,.045,.32,.045,.15,0,.2);
}
/** Boşalmış, çürümüş çuval. */
export function bosCuval(k,m,x,z,{y=.07,s=1,tohum=1}={}){
  const r=zar(tohum*29+11),g=new T.SphereGeometry(1,30,14),p=g.attributes.position,u=g.attributes.uv,f=r()*9;
  for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),t=Math.atan2(c,a),v=1+.16*Math.sin(t*3+f)+.09*Math.sin(t*7-f)+.04*Math.sin(t*17);p.setXYZ(i,a*.36*s*v,Math.max(0,b)*.09*s*(1+.7*Math.sin(a*6+f)*Math.sin(c*7))+.004,c*.25*s*v);u.setXY(i,u.getX(i)*4,u.getY(i)*2);}
  g.computeVertexNormals();k.batch(g,m.cuval,x,y,z,0,r()*6);
}
/** Yere saçılmış cam kırığı. */
export function camKirigi(k,m,x,z,en=.6,n=18,{y=.075,tohum=1}={}){
  const r=zar(tohum*37+13);
  for(let i=0;i<n;i++){const g=new T.CircleGeometry(.02+r()*r()*.09,3);g.scale(1,.5+r()*.7,1);k.batch(g,m.sogukCam,x+(r()-.5)*2*en,y+r()*.012,z+(r()-.5)*2*en,-pi/2+(r()-.5)*.5,(r()-.5)*.4,r()*6);}
}
/** Kırık pencere: çerçevede kalan sivri cam parçaları. ry: cam düzleminin yönü */
export function kirikCam(k,m,x,y,z,ry,w,h,{tohum=1}={}){
  const r=zar(tohum*43+1),e=k.alt(x,y,z,ry);
  for(let i=0;i<11;i++){
    const yan=Math.floor(r()*4),b=.09+r()*.2,t=(r()-.5)*.9,g=new T.BufferGeometry(),q=(yan%2?h:w)/2,L=(yan%2?w:h)/2,o=t*q;
    const P=[[o-b*.5,0],[o+b*.5,0],[o+(r()-.5)*b,b*(.7+r())]].map(([a,c])=>yan===0?[a,-L+c]:yan===2?[-a,L-c]:yan===1?[L-c,a]:[-L+c,-a]);
    g.setAttribute('position',new T.Float32BufferAttribute(P.flatMap(([a,c])=>[a,c,0]),3));g.setAttribute('uv',new T.Float32BufferAttribute(P.flatMap(([a,c])=>[a,c]),2));g.computeVertexNormals();
    e.batch(g,m.sogukCam);
  }
}
/** Saçılmış, sararmış kâğıtlar. */
export function kagitlar(k,m,x,z,en=.8,n=9,{y=.076,tohum=1}={}){
  const r=zar(tohum*47+5);
  for(let i=0;i<n;i++){const g=new T.PlaneGeometry(.15+r()*.09,.22+r()*.08,4,4),p=g.attributes.position;for(let j=0;j<p.count;j++)p.setZ(j,.02*Math.sin(p.getX(j)*17+i)*Math.sin(p.getY(j)*13)+.012);g.computeVertexNormals();k.batch(g,i%4?m.kagit:m.hesap,x+(r()-.5)*2*en,y,z+(r()-.5)*2*en,-pi/2,0,r()*6);}
}
/** Köşe ağları: [x,y,z,ry,boy] */
export function aglar(k,m,liste){for(const [x,y,z,ry,s=.7] of liste)k.batch(new T.PlaneGeometry(s,s),m.orumcekAgi,x,y,z,.25,ry);}
/** Döşemeden ve eşikten süren ot. */
export function otlar(k,x,z,en,boy,n,{y=.02,tohum=1,s=1}={}){
  const r=zar(tohum*59+21);
  for(let i=0;i<n;i++){
    const px=x+(r()-.5)*en,pz=z+(r()-.5)*boy,t=i%3;
    k.model(t===0?'nettle_plant':t===1?'weed_plant_02':'fern_02',px,y,pz,r()*6,(t===0?1.6+r()*1.4:t===1?1.1+r()*.9:.6+r()*.5)*s,{parca:Math.floor(r()*(t===0?6:t===1?5:4)),renk:[0x8e8a66,0xa79a72,0x9a8c60][t],golge:false});
  }
}
/** Bir ucundan kopmuş tabela. Yüz ry yönüne bakar; sark>0: bakana göre sol ucu düşük. */
export function sarkikTabela(k,yazi,ahsap,x,y,z,ry,w,h,sark=.22,kal=.06){
  const e=k.alt(x,y-Math.abs(Math.sin(sark))*w*.46,z,ry);
  e.box(ahsap,0,0,-kal/2-.004,w+.2,h+.08,kal,0,0,sark,{yatay:true});e.batch(new T.PlaneGeometry(w,h),yazi,0,0,.002,0,0,sark);
}
/** Yarısı dökülmüş çini ya da kaplama: karolar tek tek durur. ic(x,y) çizilecek alanı söyler. */
export function dokukPano(k,mat,ic,{x0,x1,y0,y1,z=0,adim=.08,kalan=.55,tohum=1}){
  const r=zar(tohum*67+3);
  for(let x=x0;x<x1-.001;x+=adim)for(let y=y0;y<y1-.001;y+=adim){
    if(!ic(x+adim/2,y+adim/2)||.5+.27*Math.sin(x*5.3+tohum)+.27*Math.sin(y*6.1+x*2.7+tohum*2)+(r()-.5)*.3>kalan)continue;
    const g=new T.PlaneGeometry(adim*.99,adim*.99),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<4;i++)u.setXY(i,x+adim/2+p.getX(i),y+adim/2+p.getY(i));
    k.batch(g,mat,x+adim/2,y+adim/2,z);
  }
}
