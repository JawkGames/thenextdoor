import * as T from 'three';
import {elde,yanimda,yum} from './sahne.js';

// Senaryonun el aletleri: taşınan fener, kıvılcım, soluk, kapıya inen yumruk.
export const V=T.Vector3,pi=Math.PI,D=pi/2;
export const lerp=(a,b,u)=>a+(b-a)*u,nokta=(a,b,u)=>new V(lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u));
/** Önceki halkanın son karesindeki kişi, aynı yerde ve aynı yönde. */
export const kaldigi=(once,ad)=>{const r=once.roller.find(k=>k.ad===ad),y=r.oku(once.sure);return {x:y.x,z:y.z,yon:y.yon};};
export const fener=(h,baba,ek=[])=>{
  h.esya('fener',[[-1,elde(baba,'L',{dik:true,kay:[0,.004,0],sal:.045})],...ek]);
  h.isik=(t,s)=>{const f=s.esya('fener');if(!f.visible)return null;const y=s.yer(baba).yon;return {p:f.position.clone().add(new V(.14*Math.cos(y)+.10*Math.sin(y),-.19,-.14*Math.sin(y)+.10*Math.cos(y))),guc:1};};
};
export const tasi=(r,t0,t1,o={})=>r.el('L',yanimda(r,{ileri:.20,yan:.32,yuk:.98,sal:.05,...o}),t0,t1,{gir:.5,guc:.86,kutup:[.5,-.3,-.8]}).kavra('L',t0,t1,{guc:.95});
export const kivilcim=(h,t,yer,n=14,g=1)=>{for(let i=0;i<n;i++){const a=i*2.4+t*3,u=.5+.5*Math.sin(i*7.1+t*11);h.bulut.push({t,omur:.35+.5*u,p:yer,v:[Math.cos(a)*(.8+1.6*u)*g,1.2+2.3*u*g,Math.sin(a)*(.8+1.6*u)*g],g:-9,b0:.016,b1:.006,tur:1,renk:[1.5,.72,.2],a:1});}};
export const nefes=(h,r,t0,t1,ara=2.7,guc=1)=>{for(let t=t0+.4;t<t1;t+=ara*(.86+.28*Math.abs(Math.sin(t*3))))h.nefesler.push({r,t,guc});};


/** Kapıya inen yumruk. P: vuruş noktası, yon: kapıdan kişiye birim yön [dx,dz], zaman: değme anları */
export function yumruk(h,r,y,P,yon,zaman,{guc=1,geri=.24,t0=zaman[0]-.8,t1=zaman.at(-1)+.5,tur='vur',kutup=[-.7,-.5,-.3],yuk=.10}={}){
  const uz=t=>{let d=.075,k=0;for(const v of zaman){const u=t-v;
    if(u>-.34&&u<=-.12){const w=yum(-.34,-.12,u);d=lerp(.075,geri,w);k=w;}else if(u>-.12&&u<=0){const w=1-((u+.12)/.12)**2;d=geri*w;k=w;}else if(u>0&&u<.2){d=.075*yum(0,.2,u);k=0;}}return [d,k];};
  r.el(y,t=>{const [d,k]=uz(t);return new V(P[0]+yon[0]*(d+.035),P[1]+yuk*k,P[2]+yon[1]*(d+.035));},t0,t1,{gir:.4,cik:.5,kutup}).kavra(y,t0,t1+.4,{guc:1});
  for(const v of zaman)h.ses(v,tur,{yer:P,guc});
}
/** Vuruşlarla titreyen kapı kanadı */
export const sarsinti=(zaman,g=.014)=>t=>{let a=0;for(const v of zaman){const u=t-v;if(u>0&&u<.5)a+=g*Math.exp(-u*11)*Math.sin(u*70);}return a;};
/** Yere serpilen ıslak lekeler: yürünen yol boyunca damlar */
export function damlat(h,r,t0,t1,{ara=.34,boy=.075,yan=-.24}={}){
  let once=null;
  for(let t=t0;t<t1;t+=.05){
    const y=r.oku(t);if(once&&Math.hypot(y.x-once.x,y.z-once.z)<ara)continue;once={x:y.x,z:y.z};
    const k=Math.sin(t*37.1),c=Math.cos(y.yon),n=Math.sin(y.yon);h.lekeler.push({t:t+.1,x:y.x+c*(yan+k*.05)+n*.05*k,z:y.z-n*(yan+k*.05)+c*.05*k,boy:boy*(.7+.6*Math.abs(Math.sin(t*19))),uz:1+.5*Math.abs(k),yon:y.yon});
    if(Math.sin(t*53)>.2)h.lekeler.push({t:t+.16,x:y.x+c*(yan+.07)-n*.12,z:y.z-n*(yan+.07)-c*.12,boy:boy*.4,yon:t});
  }
}

/** Sıra numarasından 0..1: aynı sahne her oynatışta aynı görünür. */
export const rast=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s);};
/** Evin yangını: alev, duman sütunu, havaya karışan kor ve uzağa düşen uzun ışık. g: t→0..1 */
export function yangin(h,g,{ic=()=>0,kapi=()=>1}={}){
  h.ates=t=>[g(t),ic(t),kapi(t)];
  const r=rast;
  for(let i=0;i<54;i++){
    const o=7+3.4*r(i),p=[-16.4+(r(i+.1)-.5)*4.6,3.4+1.6*r(i+.2),-9.2+(r(i+.3)-.5)*5];
    h.bulut.push({t:-o*r(i+.4)-1,omur:o,son:1e6,p,v:[1.9+1.2*r(i+.5),4.2+1.6*r(i+.6),.5+.5*(r(i+.7)-.5)],g:.11,b0:1.5,b1:5.4+1.8*r(i+.8),a:.46,renk:[.30,.265,.25]});
  }
  for(let i=0;i<120;i++){
    const o=1.9+2.6*r(i+.9),p=[-15.4+(r(i+.15)-.5)*5.4,.6+3.4*r(i+.25),-9.2+(r(i+.35)-.5)*6.2];
    h.bulut.push({t:-o*r(i+.45)-1,omur:o,son:1e6,p,v:[.5+1.3*r(i+.55),1.7+2.2*r(i+.65),.2+.9*(r(i+.75)-.5)],g:-.12,b0:.034,b1:.010,tur:1,renk:[1.5,.62,.16],a:1});
  }
  return t=>({p:new V(-10.9,2.1+.15*Math.sin(t*8),-9.2),guc:3.4+4.4*(g(t)-.3),renk:0xff7e34,erim:46});
}
/** Kendi kendine dönen parıltısız ışık: oda lambası, aralanan kapı. */
export const lamba=(p,guc=1,renk=0xffb066,erim=12)=>({p:new V(...p),guc,renk,erim});
