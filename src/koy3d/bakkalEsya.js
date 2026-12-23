import * as T from 'three';
import {zar} from './geometri.js';

// Bakkal ve kahvenin raf malları. Hepsi kit malzemelerine birleşir; etiketler tek atlastan okunur.
const pi=Math.PI;
export const MAL={cay:0,nar:1,sabun:2,kahve:3,gaz:4,kibrit:5,un:6,kolonya:7,helva:8,tutun:9,lokum:10,tuz:11,nisasta:12,mercimek:13,iplik:14,peynir:15};

export function esyaKur({mats:m,registerMat,pbr}){
  const r=zar(1942);
  // Tane dokusu: bakliyat ve şeker aynı kabartmayı, farklı rengi kullanır
  const c=document.createElement('canvas');c.width=c.height=256;
  const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#4a4a4a';x.fillRect(0,0,256,256);
  for(let i=0;i<1500;i++){
    const a=r()*256,b=r()*256,g=5+r()*3,t=150+r()*100;
    for(const ox of [-256,0,256])for(const oy of [-256,0,256]){
      if(a+ox<-12||a+ox>268||b+oy<-12||b+oy>268)continue;
      const d=x.createRadialGradient(a+ox-2,b+oy-2,0,a+ox,b+oy,g);
      d.addColorStop(0,`rgb(${t},${t},${t})`);d.addColorStop(.7,`rgb(${t*.72},${t*.72},${t*.72})`);d.addColorStop(1,'rgba(30,30,30,0)');
      x.fillStyle=d;x.beginPath();x.ellipse(a+ox,b+oy,g,g*.74,r()*3,0,pi*2);x.fill();
    }
  }
  const taneHam=pbr(c,{strength:3.2,roughBase:.66,roughVar:.16,envMapIntensity:.4,normalScale:.9});
  const boyali=new Map();
  const tane=renk=>{
    if(!boyali.has(renk)){const y=registerMat(taneHam.clone());y.color.setHex(renk);boyali.set(renk,y);}
    return boyali.get(renk);
  };
  const duz=new Map();
  const boya=(renk,ruf=.6,met=0)=>{
    const k=renk+'/'+ruf+'/'+met;
    if(!duz.has(k))duz.set(k,registerMat(new T.MeshStandardMaterial({color:renk,roughness:ruf*1.25,roughnessMap:m.kir,metalness:met,envMapIntensity:met?1.1:.4})));
    return duz.get(k);
  };
  const kes=(g,i,su=1,sv=1)=>{ // UV'yi atlasın i. etiketine taşı
    const u=g.attributes.uv;
    for(let j=0;j<u.count;j++)u.setXY(j,(i%4+.02+.96*Math.min(1,Math.max(0,.5+(u.getX(j)-.5)*su)))/4,(3-Math.floor(i/4)+.02+.96*(.5+(u.getY(j)-.5)*sv))/4);
    return g;
  };
  const lathe=(p,n=22)=>new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),n);

  function kavanoz(k,X,Y,Z,s=1,renk=0xb58a4a,{kapak=true,dolu=.8}={}){
    const R=.068*s,h=.2*s;
    k.batch(lathe([[0,.003],[R*.92,.003],[R,.012],[R,h*.8],[R*.82,h*.9],[R*.82,h],[R*.78,h]]),m.sirCam,X,Y,Z);
    k.batch(lathe([[0,.006],[R*.9,.006],[R*.94,.014],[R*.94,h*dolu*.86],[R*.6,h*dolu*.93],[0,h*dolu*.95]],18),tane(renk),X,Y,Z);
    if(kapak)k.batch(lathe([[0,h*.93],[R*.9,h*.93],[R*.92,h*1.05],[R*.8,h*1.08],[R*.2,h*1.09],[R*.24,h*1.16],[0,h*1.18]]),boya(0x8a7a5c,.4,.75),X,Y,Z);
  }
  function teneke(k,X,Y,Z,w,h,d,no,ry=0){
    const e=k.alt(X,Y,Z,ry);
    e.box(boya(0x9a8c70,.45,.7),0,h/2,0,w,h,d,0,0,0,{pah:.004});
    e.batch(lathe([[0,h],[w*.28,h],[w*.29,h+.008],[w*.24,h+.012],[0,h+.012]],18),boya(0xb8a270,.35,.85),0,0,0);
    for(const a of [0,pi/2,pi,-pi/2]){const q=Math.abs(Math.sin(a))>.5?d:w,o=Math.abs(Math.sin(a))>.5?w:d;e.batch(kes(new T.PlaneGeometry(q*.96,h*.95),no),m.etiket,Math.sin(a)*(o/2+.0012),h/2,Math.cos(a)*(o/2+.0012),0,a);}
  }
  function silindir(k,X,Y,Z,R,h,no,ry=0){
    k.batch(lathe([[0,0],[R,0],[R,.004],[R*.97,.007],[R*.97,h-.007],[R,h-.004],[R,h],[R*.94,h],[R*.93,h-.004],[0,h-.004]],26),boya(0xb0a588,.35,.85),X,Y,Z);
    const g=new T.CylinderGeometry(R*.985,R*.985,h*.84,26,1,true);const u=g.attributes.uv;for(let j=0;j<u.count;j++)u.setX(j,(u.getX(j)*2)%1.0001);
    k.batch(kes(g,no),m.etiket,X,Y+h/2,Z,0,ry);
  }
  function sise(k,X,Y,Z,s=1,renk=0,no=-1){
    const h=.27*s,R=.036*s,cam=renk?boya(renk,.12,0):m.sirCam;
    k.batch(lathe([[0,.002],[R*.95,.002],[R,.01],[R,h*.56],[R*.86,h*.66],[R*.36,h*.76],[R*.34,h*.93],[R*.44,h*.95],[R*.44,h]],20),cam,X,Y,Z);
    k.cyl(m.ahsap,X,Y+h*1.01,Z,R*.3,R*.27,h*.09,9);
    if(!renk)k.batch(lathe([[0,.006],[R*.9,.006],[R*.93,h*.52],[0,h*.53]],16),boya(0x6d3a12,.2),X,Y,Z);
    if(no>=0){const g=new T.CylinderGeometry(R*1.012,R*1.012,h*.3,20,1,true,-1,2);k.batch(kes(g,no),m.etiket,X,Y+h*.32,Z,0,-pi/2);}
  }
  function koli(k,X,Y,Z,w,h,d,no,ry=0){const e=k.alt(X,Y,Z,ry);e.box(boya(0xb9a277,.9),0,h/2,0,w,h,d,0,0,0,{pah:.003});e.batch(kes(new T.PlaneGeometry(w*.97,h*.97),no),m.etiket,0,h/2,d/2+.001);e.batch(kes(new T.PlaneGeometry(w*.97,d*.97),no),m.etiket,0,h+.001,0,-pi/2);}
  /** Ağzı kıvrık açık çuval, içi mal dolu. */
  function cuval(k,X,Y,Z,s=1,renk=0xd9cfb4,{kapali=false,ry=r()*6}={}){
    const R=.25*s,h=(kapali?.62:.52)*s,p=kapali?[[0,0],[R*.86,.01],[R*1.05,h*.14],[R*1.06,h*.42],[R*.92,h*.72],[R*.5,h*.86],[R*.2,h*.9],[R*.32,h*.99],[R*.38,h*1.04],[0,h*.97]]
      :[[0,0],[R*.86,.01],[R*1.03,h*.16],[R*1.04,h*.5],[R*.97,h*.84],[R*1.02,h*.9],[R*1.14,h*.95],[R*1.17,h],[R*1.08,h*1.04],[R*.98,h*1.0],[R*.94,h*.86]];
    const g=lathe(p.map(([a,b])=>[a,b]),40),a=g.attributes.position,u=g.attributes.uv,f=r()*9;
    for(let i=0;i<a.count;i++){
      const px=a.getX(i),py=a.getY(i),pz=a.getZ(i),t=Math.atan2(pz,px),v=1+.035*Math.sin(t*3+f+py*4)+.022*Math.sin(t*7-f)+.018*Math.sin(t*17+py*26)*(py/h);
      a.setXYZ(i,px*v,py*(1+.02*Math.sin(t*2+f)),pz*v);u.setXY(i,u.getX(i)*5.6,py*3.8);
    }
    g.computeVertexNormals();k.batch(g,m.cuval,X,Y,Z,0,ry);
    if(kapali)k.batch(new T.TorusGeometry(R*.21,.011*s,7,20),m.ip,X,Y+h*.905,Z,pi/2);
    else k.batch(lathe([[R*.96,h*.86],[R*.7,h*.93],[R*.35,h*1.0],[0,h*1.03]],30),tane(renk),X,Y,Z);
  }
  function kumasTopu(k,X,Y,Z,L,R,renk,ry=0){
    const e=k.alt(X,Y,Z,ry),y=boya(renk,.95);
    e.batch(lathe([[0,0],[.018,0],[.018,.0],[R,.0],[R*1.02,.01],[R,L-.01],[R*.98,L],[.018,L],[0,L]],22),y,-L/2,R,0,0,0,-pi/2);
    e.cyl(m.ahsap,0,R,0,.014,.014,L+.05,8,0,0,pi/2);
  }
  /** Tavandan sarkan dizi: kuru biber, sarımsak, soğan ya da sucuk. */
  function dizi(k,X,Y,Z,boy,tur){
    k.cyl(m.ip,X,Y-boy/2,Z,.004,.004,boy,5);
    if(tur==='sucuk'){for(let i=0;i<Math.floor(boy/.2);i++)k.batch(new T.TorusGeometry(.075,.018,8,20,pi*1.55),boya(0x5a1f16,.5),X+(i%2-.5)*.03,Y-.12-i*.2,Z,0,i*1.1,-pi*.28);return;}
    const n=Math.floor(boy/(tur==='biber'?.012:.026));
    for(let i=0;i<n;i++){
      const a=i*2.4,y=Y-boy*i/n-.02,q=.032+.012*r();
      if(tur==='biber')k.batch(new T.ConeGeometry(.0105,.085,6).translate(0,-.042,0),boya([0x7c1712,0x92221a,0x5f110e][i%3],.42),X+Math.cos(a)*.014,y,Z+Math.sin(a)*.014,Math.sin(a)*.95,0,Math.cos(a)*.95);
      else k.batch(lathe([[0,0],[.017,.004],[.024,.016],[.018,.03],[.006,.044],[.003,.06],[0,.06]],10),boya(tur==='sarimsak'?0xcfc3ae:0x96521f,.6),X+Math.cos(a)*q,y,Z+Math.sin(a)*q,Math.sin(a)*1.2,0,-Math.cos(a)*1.2);
    }
  }
  const TANE=[0xb98d52,0x8c4a22,0xd8c9a0,0x5f6a34,0x9c3a22,0xe6dcc4,0x3b2417,0xc99a3e,0xb7572c,0x86745a];
  /** Rafı uçtan uca doldurur. Yüz +z; x0..x1 boyunca, derinlik d. */
  function raf(k,x0,x1,y,h,d,tur=0){
    let x=x0+.03;
    while(x<x1-.05){
      const t=(tur+Math.floor(r()*6))%6,kal=x1-x;
      if(t===0){const s=.95+r()*.35,n=1+Math.floor(r()*3);for(let i=0;i<n&&x<x1-.16;i++){kavanoz(k,x+.07*s,y,d*(.06+r()*.06),s,TANE[Math.floor(r()*TANE.length)]);x+=.155*s;}}
      else if(t===1){const w=.13+r()*.05,hh=Math.min(h-.05,.17+r()*.1),no=[0,3,6,8,11,15][Math.floor(r()*6)],n=1+Math.floor(r()*2);for(let i=0;i<n&&x+w<x1;i++){teneke(k,x+w/2,y,0,w,hh,w*.8,no,(r()-.5)*.16);if(hh<h*.42)teneke(k,x+w/2,y+hh+.013,0,w,hh,w*.8,no,(r()-.5)*.2);x+=w+.012;}}
      else if(t===2){const R=.042+r()*.014,hh=.1+r()*.03,no=[1,10,13,3][Math.floor(r()*4)];for(let i=0;i<3&&x+2*R<x1;i++){for(let j=0;j<(hh*2.2<h?2:1);j++)silindir(k,x+R,y+j*hh,(j?.0:.03)+(r()-.5)*.02,R,hh,no,(r()-.5)*.9);x+=R*2+.006;}}
      else if(t===3){for(let i=0;i<4&&x+.09<x1;i++){const q=[0x1d3a2a,0x3a2410,0][Math.floor(r()*3)];sise(k,x+.042,y,(r()-.5)*.06,.85+r()*.3,q,q?(r()<.6?7:1):7);x+=.084+r()*.014;}}
      else if(t===4&&kal>.26){const w=.2,no=[2,5,12,14][Math.floor(r()*4)],n=Math.floor((h-.06)/.075);for(let j=0;j<n;j++)for(const q of [0,1])koli(k,x+.052+q*.104+(r()-.5)*.006,y+j*.072,.02,.1,.07,.16,no,(r()-.5)*.06);x+=w+.03;}
      else if(kal>.3){k.model(['ceramic_pot','brass_pot_01','metal_jug','brass_pot_02'][Math.floor(r()*4)],x+.13,y,0,r()*6,Math.min(1,.62*h/.4));x+=.27;}
      else x+=.05;
      x+=.012+r()*.03;
    }
  }
  return {kavanoz,teneke,silindir,sise,koli,cuval,kumasTopu,dizi,raf,tane,boya,r};
}
