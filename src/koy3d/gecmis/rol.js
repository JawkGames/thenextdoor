import * as T from 'three';
import {zeminY,bolgeBul} from '../yerlesim.js';
import {pozKur,ornekle,karistir} from './hareket.js';

// Bir kişinin gece boyunca yaptıkları: ardışık adımlar. Her an, adım listesinden doğrudan hesaplanır.
const kis=(v,a,b)=>Math.min(b,Math.max(a,v)),yum=u=>{u=kis(u,0,1);return u*u*(3-2*u);};
const aci=a=>Math.atan2(Math.sin(a),Math.cos(a)),lerpAci=(a,b,w)=>a+aci(b-a)*w;
export const yonu=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);

const TARZ={
  yuru:{b:'yuruBas',d:'yuru',s:'yuruDur'},hizli:{b:'yuruBas',d:'hizli',s:'yuruDur'},agir:{d:'agir'},sendele:{d:'sendele'},
  kos:{b:'kosBas',d:'kos',s:'kosDur'},yarali:{b:'kosBas',d:'yarali',s:'kosDur'}
};
// Döşeme ve eşik yükseklikleri: ayak tahtaya basar, içine girmez.
const DOSEME=[[-3.1,3.1,14.75,22.1,.07],[-.9,.9,14.5,14.76,.06],[9.7,16,4.6,10.6,.07],[10,17.2,-14.2,-6.2,.07],[6.75,10,-14,-6.4,.09],[-24,-17,3.8,9,.025],[-12.96,-12.33,-10.15,-8.25,.15],[-19.4,-12.96,-11.8,-6.6,.3]];
export function tabanY(x,z){
  for(const [a,b,c,d,h] of DOSEME)if(x>=a&&x<=b&&z>=c&&z<=d)return h;
  return zeminY(x,z);
}

/** Verilen noktalardan geçen yumuşak yol: uzunlukla sorulur, yer ve yön döner. */
function yolKur(nokta,yon0,yon1){
  const e=new T.CatmullRomCurve3(nokta.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal'),kaba=e.getLength(),n=Math.max(8,Math.ceil(kaba/.12));
  const P=e.getSpacedPoints(n),L=[0];for(let i=1;i<=n;i++)L.push(L[i-1]+P[i].distanceTo(P[i-1]));
  const boy=L[n],yer=s=>{
    s=kis(s,0,boy);const u=s/boy*n,i=Math.min(n-1,Math.floor(u)),f=u-i;
    return [P[i].x+(P[i+1].x-P[i].x)*f,P[i].z+(P[i+1].z-P[i].z)*f];
  };
  const teget=s=>{const a=yer(s-.42),b=yer(s+.42);return yonu(a,b);};
  return {boy,yer,yon(s){
    let y=teget(kis(s,.05,boy-.05));const g=Math.min(.9,boy*.3);
    if(yon0!==null)y=lerpAci(yon0,y,yum(s/g));
    if(yon1!==null)y=lerpAci(y,yon1,yum((s-boy+g)/g));
    return y;
  }};
}

export class Rol{
  constructor(h,kim,{x,z,yon=0,t=0,klip='dur',olcek=1}){
    this.h=h;this.kim=kim;this.olcek=olcek;this.adim=[];this.an=t;this.x=x;this.z=z;this.yon=yon;this.izler=[];
    this.bakis=[];this.eller=[];this.kavra_=[];this.gorunur=[[-1e9,1e9]];
    this.p=pozKur(h);this.p2=pozKur(h);this.ek(.0001,{tur:'klip',klip,hiz:1});
  }
  ek(sure,a){
    const s={t0:this.an,t1:this.an+sure,x:this.x,z:this.z,yon:this.yon,gir:.34,...a};
    this.adim.push(s);this.an=s.t1;return s;
  }
  /** Yerinde bekle. bas: klibin başlayacağı saniye. */
  dur(sure,klip='dur',{bas=0,hiz=1,gir=.45}={}){this.ek(sure,{tur:'klip',klip,bas,hiz,gir});return this;}
  kadar(t,klip,o){return t>this.an+.02?this.dur(t-this.an,klip,o):this;}
  /** Bir klibi baştan sona (ya da bas-son arası) oyna. ters: geriye. */
  oyna(klip,{bas=0,son=null,hiz=1,ters=false,gir=.34}={}){
    const k=this.h.klip.get(klip);if(!k)throw new Error('Eksik klip: '+klip);
    const e=son??k.sure,s=this.ek((e-bas)/hiz,{tur:'klip',klip,bas:ters?e:bas,hiz:ters?-hiz:hiz,gir});
    if(Math.abs(k.adim)>.02&&!k.dongu){
      ornekle(this.h,k,e,this.p);const b=this.p.ilerle;ornekle(this.h,k,bas,this.p);const d=(b-this.p.ilerle)*(ters?-1:1)*this.olcek;
      s.iler=true;this.x+=Math.sin(this.yon)*d;this.z+=Math.cos(this.yon)*d;
    }
    return this;
  }
  don(hedef,{hiz=1.25}={}){
    const y=Array.isArray(hedef)?yonu([this.x,this.z],hedef):hedef,f=aci(y-this.yon),a=Math.abs(f);
    if(a<.12)return this;
    if(a<.5){this.ek(.55,{tur:'don',klip:'dur',f});this.yon+=f;return this;}
    const d=[60,90,120,180].reduce((x,b)=>Math.abs(b-a*57.3)<Math.abs(x-a*57.3)?b:x),k=this.h.klip.get((f>0?'sol':'sag')+d);
    this.ek(k.sure/hiz,{tur:'don',klip:k.ad,f,hiz,gir:.2});this.yon+=f;return this;
  }
  /** Noktalardan geçerek yürü ya da koş. yon: varışta bakılacak yön. */
  git(nokta,tarz='yuru',{hiz=1,yon=null,bas=true,dur=true,geri=false}={}){
    const N=[[this.x,this.z],...nokta],T_=TARZ[tarz],K=this.h.klip,o=this.olcek,ilk=yonu(N[0],N[1]);
    if(!geri&&Math.abs(aci(ilk-this.yon))>1.0)this.don(ilk,{hiz:1.5});
    const y=yolKur(N,geri?null:this.yon,geri?null:yon),d=K.get(T_.d),b=bas&&T_.b?K.get(T_.b):null,s=dur&&T_.s?K.get(T_.s):null;
    const Lb=b?b.adim*o:0,Ls=s?s.adim*o:0,Ld=d.adim*o,kisa=geri||y.boy<Lb+Ls+Ld*.6;
    const a={tur:'git',yol:y,hiz,d,o,gir:.22};
    if(kisa){a.kisa=true;a.geri=geri;if(geri)a.bakis=this.yon;a.sure=y.boy/(Ld/d.sure*.72)/hiz+.35;a.n=y.boy/Ld;}
    else{
      const n=Math.max(1,Math.round((y.boy-Lb-Ls)/Ld));
      Object.assign(a,{b,s,n,k:y.boy/(Lb+Ls+n*Ld),Lb,Ls,Ld,sure:((b?.sure??0)+(s?.sure??0)+n*d.sure)/hiz});
    }
    const e=this.ek(a.sure,a);
    this.izBirak(e);
    [this.x,this.z]=y.yer(y.boy);if(!geri)this.yon=y.yon(y.boy);return this;
  }
  isinla(x,z,yon=this.yon){this.x=x;this.z=z;this.yon=yon;return this;}
  gorun(...aralik){this.gorunur=aralik;return this;}
  /** hedef: [x,y,z], başka bir Rol ya da t=>Vector3 */
  bak(hedef,t0,t1=1e9,{guc=1,gir=.6}={}){this.bakis.push({hedef,t0,t1,guc,gir});return this;}
  el(y,hedef,t0,t1,{gir=.45,cik=.5,guc=1,kutup=null,yon=null}={}){this.eller.push({y,hedef,t0,t1,gir,cik,guc,kutup,yon});return this;}
  kavra(y,t0=-1e9,t1=1e9,{guc=.8,ac=false}={}){this.kavra_.push({y,t0,t1,guc,ac});return this;}

  /** Adımın t anındaki yolu ve klip zamanı */
  konum(a,t,p){
    const h=this.h,u=t-a.t0;
    if(a.tur==='git'){
      let s;
      if(a.kisa){
        const w=yum(kis(u/a.sure,0,1));s=w*a.yol.boy;ornekle(h,a.d,(a.geri?-1:1)*s/(a.d.adim*a.o)*a.d.sure,p);
        const e=Math.min(1,Math.min(u,a.sure-u)/.3);if(e<1){ornekle(h,h.klip.get('dur'),u,this.p3??=pozKur(h));karistir(p,this.p3,1-yum(e));}
      }else{
        let r=kis(u,0,a.sure)*a.hiz;const tb=a.b?.sure??0,td=a.n*a.d.sure;
        if(r<tb){ornekle(h,a.b,r,p);s=p.ilerle*a.o;}
        else if(r<tb+td||!a.s){r-=tb;const q=r/a.d.sure,i=Math.min(a.n-1,Math.floor(q));ornekle(h,a.d,(q-i)*a.d.sure*.99999,p);s=a.Lb+(i+p.ilerle/a.d.adim)*a.Ld;}
        else{ornekle(h,a.s,r-tb-td,p);s=a.Lb+a.n*a.Ld+p.ilerle*a.o;}
        s*=a.k;
      }
      const [x,z]=a.yol.yer(s);return {x,z,yon:(a.geri?a.bakis:a.yol.yon(s))+p.yon};
    }
    const k=h.klip.get(a.klip);let c=(a.bas??0)+u*(a.hiz??1);
    if(!k.dongu)c=kis(c,0,k.sure);
    ornekle(h,k,c,p);
    if(a.tur==='don'){
      const w=k.donus?p.yon/k.donus:yum(u/(a.t1-a.t0));p.yon=0;return {x:a.x,z:a.z,yon:a.yon+a.f*kis(w,0,1.1)};
    }
    const y=p.yon;p.yon=0;let x=a.x,z=a.z;
    if(a.iler){const i=p.ilerle;ornekle(h,k,a.bas??0,this.p3??=pozKur(h));const d=(i-this.p3.ilerle)*this.olcek;x+=Math.sin(a.yon)*d;z+=Math.cos(a.yon)*d;}
    return {x,z,yon:a.yon+y};
  }
  bul(t){const l=this.adim;let i=l.length-1;while(i>0&&l[i].t0>t)i--;return i;}
  /** t anındaki poz this.p içinde; dönen değer köydeki yer. */
  oku(t){
    const i=this.bul(t),a=this.adim[i],s=this.konum(a,Math.min(t,a.t1+30),this.p);
    if(i>0&&t<a.t0+a.gir){
      const o=this.adim[i-1],w=yum((t-a.t0)/a.gir),r=this.konum(o,o.tur==='git'?Math.min(t,o.t1-.001):t,this.p2);
      this.p.yon=0;this.p2.yon=0;karistir(this.p2,this.p,w);[this.p,this.p2]=[this.p2,this.p];
      if(o.tur!=='git'&&a.tur!=='git'&&Math.hypot(r.x-s.x,r.z-s.z)<.4){s.x=r.x+(s.x-r.x)*w;s.z=r.z+(s.z-r.z)*w;}
      s.yon=lerpAci(r.yon,s.yon,w);
    }
    s.y=(tabanY(s.x-.16*Math.sin(s.yon),s.z-.16*Math.cos(s.yon))+tabanY(s.x+.16*Math.sin(s.yon),s.z+.16*Math.cos(s.yon))+tabanY(s.x,s.z))/3;
    return s;
  }
  yer(t){return this.oku(t);}
  /** Kökün zaman içindeki yeri: kamera ve yazılar bu ince tablodan okur. */
  izle(sure){
    const n=Math.ceil(sure*20)+2,a=this.tablo=new Float32Array(n*4);
    for(let i=0;i<n;i++){const y=this.oku(i/20);a.set([y.x,y.y,y.z,y.yon],i*4);}
    return this;
  }
  nerede(t,o={}){
    const a=this.tablo,n=a.length/4,u=kis(t*20,0,n-1.001),i=Math.floor(u),f=u-i,b=i*4;
    o.x=a[b]+(a[b+4]-a[b])*f;o.y=a[b+1]+(a[b+5]-a[b+1])*f;o.z=a[b+2]+(a[b+6]-a[b+2])*f;o.yon=lerpAci(a[b+3],a[b+7],f);return o;
  }
  gorunum(t,sure=.7){let g=0;for(const [a,b] of this.gorunur)g=Math.max(g,Math.min(yum((t-a)/sure),1-yum((t-b)/sure)));return g;}
  izBirak(a){
    if(a.kisa||!a.d.iz)return;
    const tb=a.b?.sure??0;
    for(let i=a.b?0:0;i<a.n;i++)for(const [y,[faz,x,z]] of a.d.iz.entries()){
      const t=a.t0+(tb+(i+faz)*a.d.sure)/a.hiz,s=(a.Lb+(i+faz)*a.Ld)*a.k,p=a.yol.yer(s),yon=a.yol.yon(s),c=Math.cos(yon),n=Math.sin(yon);
      const X=p[0]+(x*c+z*n)*a.o,Z=p[1]+(-x*n+z*c)*a.o;
      this.izler.push({t,x:X,z:Z,yon:yon+(y?-.12:.12),sag:y===1,o:a.o,kos:a.d.ad==='kos'||a.d.ad==='yarali',ic:Boolean(bolgeBul(X,Z).ic)});
    }
  }
}
