import * as T from 'three';
import {zar} from './geometri.js';

// 1945: boşalmış köyün yıkık evleri. evler.js'teki evin tabanına oturur; duvar, kiriş, kiremit ve moloz aynı malzemedendir.
// tur 0: yalnız duvar dipleri ve baca. 1: zemin kat ayakta, üst katın iskeleti eğilmiş. 2: yarısı çökmüş, çatı yere inmiş.
const pi=Math.PI;
export function yikintiKur(k,m,{w,d,tas,siva,tur=0,tohum=1,cati}){
  const r=zar(tohum*97+13),on=d/2,kal=.44,ahsap=m.kirisAhsap;
  k.block(0,0,w+.3,d+.4);
  k.box(m.camur,0,.02,0,w+1.4,.09,d+1.4,0,0,0,{pah:.03});
  /** Üst kenarı ufalanmış duvar parçası. bos: [merkez,genişlik] kapı ya da pencere boşluğu */
  const duvar=(x0,z0,x1,z1,h0,h1,bos=[])=>{
    const u=Math.hypot(x1-x0,z1-z0),a=Math.atan2(-(z1-z0),x1-x0),n=Math.max(2,Math.round(u/.34)),b=k.alt((x0+x1)/2,0,(z0+z1)/2,a),faz=r()*6;
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,x=-u/2+u*t,q=bos.find(([c,g])=>Math.abs(x-c)<g/2);
      const h=Math.max(.22,h0+(h1-h0)*t+.26*Math.sin(t*u*1.9+faz)+.17*Math.sin(t*u*4.7+faz*2)+(r()-.5)*.2);
      if(q){const alt=q[2]??0;if(alt>0)b.box(tas,x,Math.min(h,alt)/2,0,u/n+.01,Math.min(h,alt),kal,0,0,0,{uOff:x,pah:.008});if(h>q[3])b.box(tas,x,(h+q[3])/2,0,u/n+.01,h-q[3],kal,0,0,0,{uOff:x,pah:.008});if(h<=q[3])continue;}
      else b.box(tas,x,h/2,0,u/n+.01,h,kal,0,0,0,{uOff:x,pah:.008});
      for(let j=0;j<2;j++)b.tas(r()<.4?m.kosetas:tas,x+(r()-.5)*.2,h+.03,(j-.5)*kal*.55,.13+r()*.06,.075+r()*.05,.11+r()*.04,r()*6);
      if(r()<.45){const s=.08+r()*.13;b.tas(r()<.5?m.kosetas:tas,x,s*.4,(r()<.5?-1:1)*(kal*.7+r()*.8),s,s*.7,s*.9,r()*6);}
    }
  };
  const egik=(a,b,kl=.16,mal=ahsap)=>{
    const A=new T.Vector3(...a),B=new T.Vector3(...b),y=B.clone().sub(A),L=y.length(),yaw=Math.atan2(-y.z,y.x),pit=Math.asin(y.y/L),o=A.add(B).multiplyScalar(.5);
    k.alt(o.x,o.y,o.z,yaw).box(mal,0,0,0,L,kl,kl*1.1,0,0,pit,{yatay:true});
  };
  const H=tur===1?[2.6,2.8]:tur===2?[2.7,1.0]:[.9,1.6],W=w/2-kal/2,D=d/2-kal/2;
  const pen=[[-w*.32,.78,1.0,2.25],[w*.32,.78,1.0,2.25]];
  duvar(-w/2,D,w/2,D,H[0],H[1],[[0,1.3,0,tur?2.2:9],...(tur?pen:[])]);
  duvar(-w/2,-D,w/2,-D,tur===0?1.9:H[0],tur===0?.6:H[1]+.1);
  duvar(-W,-d/2,-W,d/2,H[0]+.2,tur===2?2.4:H[0]-.2);duvar(W,-d/2,W,d/2,tur===0?.5:H[1],tur===2?.5:H[1]-.1);
  for(const [sx,sz,h] of [[-1,1,H[0]+.3],[1,1,H[1]*.8],[-1,-1,H[0]+.5],[1,-1,H[1]]])for(let i=0;i<h/.295;i++){
    const u=i%2,a=u?.5:.27,b=u?.27:.5;k.box(m.kosetas,sx*(w/2-a/2+.03),.16+i*.295,sz*(d/2-b/2+.03),a,.282,b,0,(r()-.5)*.05,0,{pah:.02,uOff:r()*3});
  }
  // Çökmüş çatı: kiremit öbekleri, içeri inen mertekler
  for(let i=0;i<(tur===1?5:11);i++){
    const x=(r()-.5)*(w-1.4),z=(r()-.5)*(d-1.4),b=1.0+r()*1.3,g=cati.yuzey(b,b*.8,.7+r()*.7,.08+r()*.32);
    k.alt(x,.16+r()*.5,z,r()*6.28).batch(g,m.kiremit,0,.1,0);
  }
  for(let i=0;i<70;i++){const s=.05+r()*.11,a=r()*6.28,u=.7+r()*.62;k.tas(i%3?m.kiremit:tas,Math.cos(a)*w*.5*u,s*.4,Math.sin(a)*d*.5*u,s*1.3,s*.5,s,r()*6);}
  for(let i=0;i<46;i++){const s=.10+r()*.18;k.tas(i%2?tas:m.kosetas,(r()-.5)*(w-1),.12+r()*.34,(r()-.5)*(d-1),s,s*.7,s*.85,r()*6);}
  for(let i=0;i<7;i++){const x=-w*.4+i*w*.13,y=H[0]+.1;egik([x,y+(r()-.5)*.3,-D],[x+(r()-.5)*1.4,.15+r()*.5,D*(.1+r()*.7)],.12+r()*.06);}
  egik([-W,H[0]+.25,-D*.4],[W*.7,.3,D*.6],.2);
  if(tur===1){
    // Üst katın kalan dikmeleri ve sarkan çatı kaburgası
    const y=2.75;for(let i=0;i<9;i++)k.box(ahsap,-w/2+.35+i*(w-.7)/8,y,(r()-.5)*.1,.13,.15,d-.1,(r()-.5)*.06);
    for(const [x,z,h,e] of [[-W,D,2.6,.05],[-W,0,2.5,-.03],[-W,-D,2.7,.02],[-W*.33,-D,2.6,.04],[W*.33,-D,1.9,.12],[W,-D,1.2,-.16],[-W*.33,D,1.7,.10]])k.box(ahsap,x+e*h*.5,y+h/2,z,.16,h,.16,0,0,-e);
    egik([-W,y+2.55,D],[-W,y+2.6,-D],.16);egik([-W,y+2.6,-D],[W*.35,y+2.35,-D],.16);egik([-W,y+2.6,0],[W*.5,y+.1,-.2],.14);
    k.box(siva,-W+.02,y+1.15,-D*.5,.12,2.2,D*.86,0,0,.02);k.box(siva,-W*.62,y+1.0,-D+.02,W*.62,1.9,.12);
    for(let i=0;i<4;i++)egik([-W-.3,y+2.7,-D+i*D*.55],[-W*.15+.2*i,y+3.5-.35*i,-D+i*D*.55+.1],.1);
    k.alt(-W*.55,y+3.0,-D*.45,pi/2).batch(cati.yuzey(D*1.1,D*1.0,1.5,.5),m.kiremit,0,0,0);
  }
  // Ayakta kalan ocak bacası: evin mezar taşı
  const bx=w*.27,bz=-d*.24,bh=tur===2?5.2:tur===1?6.6:4.3+r();
  for(let i=0;i<bh/.42;i++)k.box(i%3?tas:m.kosetas,bx+(r()-.5)*.05,.21+i*.42,bz+(r()-.5)*.05,.84-i*.018,.43,.72-i*.016,0,(r()-.5)*.09,0,{pah:.03,uOff:r()*3,vOff:r()*3});
  k.box(m.komur,bx,.6,bz+.38,.5,.7,.06);
  // Yere düşmüş kapı kanadı ve kepenk
  k.box(m.disKapi,w*.12,.13,on+.75,.62,.06,2.1,.03,.5+r(),.02);
  k.box(m.citAhsap,-w*.3,.10,on+.6,.42,.03,1.1,.02,r()*3,.05);
}

/** Ayakta ama boş ev ve dükkân: pencereye çapraz çakılmış tahtalar, eşikte moloz. liste: [x,y,z,yön,en,boy] */
export function tahtaCak(k,m,liste,tohum=5){
  const r=zar(tohum);
  for(const [x,y,z,ry,w,h] of liste){
    const e=k.alt(x,0,z,ry);
    for(let i=0;i<3;i++)e.box(m.citAhsap,(r()-.5)*.08,y-h*.32+i*h*.32,.06+i*.012,w+.34,.15+r()*.05,.028,0,0,(r()-.5)*.34,{yatay:true,uOff:r()*3});
    for(const s of [-1,1])e.cyl(m.pasliDemir,s*(w/2+.08),y,.09,.012,.012,.014,8,pi/2);
  }
}
export function moloz(k,m,x,z,{en=1.6,n=26,tohum=3}={}){
  const r=zar(tohum*31+7);
  for(let i=0;i<n;i++){const s=.05+r()*.13,a=r()*6.28,u=Math.sqrt(r())*en;k.tas(i%3===0?m.kiremit:i%3===1?m.tas:m.kosetas,x+Math.cos(a)*u,s*.35,z+Math.sin(a)*u,s*1.2,s*.62,s,r()*6);}
  for(let i=0;i<3;i++)k.box(m.kirisAhsap,x+(r()-.5)*en,.09+i*.07,z+(r()-.5)*en,1.1+r()*1.2,.10,.11,0,r()*3,(r()-.5)*.12,{yatay:true});
}
