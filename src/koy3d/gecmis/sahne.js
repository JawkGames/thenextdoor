import * as T from 'three';
import {Rol,tabanY} from './rol.js';
import {yuzeyBul} from '../ses3d.js';

// Zincirin bir halkası: kimler var, ne yapıyorlar, ne el değiştiriyor, nereden bakılıyor.
// Senaryo bu nesneyi doldurur; oyna(t) her anı baştan kurar, bu yüzden film ileri geri sarılabilir.
const kis=(v,a,b)=>Math.min(b,Math.max(a,v));
export const yum=(a,b,t)=>{const u=kis((t-a)/(b-a),0,1);return u*u*(3-2*u);};
const V=T.Vector3,Q=T.Quaternion,e=new T.Euler(0,0,0,'YXZ'),q=new Q(),v=new V(),v2=new V(),Y=new V(0,1,0);

export class Halka{
  constructor(sahne,id){
    this.s=sahne;this.id=id;this.roller=[];this.sozler=[];this.sesler=[];this.kameralar=[];this.esyalar=[];this.bulut=[];this.her=[];this.etiketler=[];this.devirler=[];this.nefesler=[];this.lekeler=[];this.vurgular=[];this.kapilar={};this.isik=null;this.sure=0;
  }
  rol(kim,o){
    const {ad=kim,...k}=o,r=new Rol(this.s.kadro.h,ad,k);r.ad=ad;r.model=kim;r.ton=o.ton;this.roller.push(r);return r;
  }
  soz(t,metin,sure=4.6){this.sozler.push({t,metin,sure});return this;}
  ses(t,tur,ek={}){this.sesler.push({t,tur,...ek});return this;}
  kam(t,def){this.kameralar.push({t,...def});return this;}
  etiket(rol,t0,t1,ad,alt=''){this.etiketler.push({rol,t0,t1,ad,alt});return this;}
  /** Zincirin düğümü: bir şey el değiştirir. */
  devir(t,kimden,kime,ne,yer){this.devirler.push({t,kimden,kime,ne,yer});return this;}
  /** Delil ışıması: küçük bir nesne düşerken göz onu bulsun. yer: [x,y,z] ya da (t,s)=>Vector3 */
  vurgu(t0,t1,yer,boy=.16){this.vurgular.push({t0,t1,yer,boy});return this;}
  kapi(ad,f){this.kapilar[ad]=f;return this;}
  surekli(f){this.her.push(f);return this;}
  /** nesne: tür adı. yol: [[t,yer işlevi],...] ; ilk andan önce görünmez. */
  esya(tur,yol,{boy=1,son=1e9}={}){
    const o={tur,yol,boy,son,nesne:null};this.esyalar.push(o);return o;
  }
  bitir(sure){
    this.sure=sure;this.sozler.sort((a,b)=>a.t-b.t);this.kameralar.sort((a,b)=>a.t-b.t);
    // islak: 1943 yağmurunda yürüyen kişi; karda iz bırakmaz, bastığı yerin sesini çıkarır
    this.izler=this.roller.filter(r=>r.izBirakir!==false).flatMap(r=>r.izler.filter(i=>i.t<=sure&&r.gorunum(i.t)>.3).map(i=>({...i,rol:r,ic:i.ic||Boolean(r.islak)})));
    for(const r of this.roller)r.izle(sure+.5);
    // Soğukta soluk
    for(const {r,t,guc} of this.nefesler){
      if(t>sure||r.gorunum(t)<.6)continue;const y=r.nerede(t),n=Math.sin(y.yon),c=Math.cos(y.yon),b=r.olcek;
      for(let i=0;i<4;i++)this.bulut.push({t:t+i*.09,omur:1.5+i*.12,p:[y.x+n*.15*b,y.y+1.575*b-(r.kayBas??0),y.z+c*.15*b],v:[n*(.42-.05*i)+.05,.09+.03*i,c*(.42-.05*i)+.03],b0:.05,b1:.30+.05*i,a:.17*guc,renk:[2.1,2.3,2.7]});
    }
    // Adım sesleri ve koşarken savrulan kar
    for(const i of this.izler){
      this.sesler.push({t:i.t,tur:'adim',yuzey:i.ic?yuzeyBul(i.x,i.z):'kar',yer:[i.x,.1,i.z],guc:i.kos?1:.7});
      if(i.kos&&!i.ic)for(let k=0;k<4;k++)this.bulut.push({t:i.t+k*.012,omur:.62+k*.09,p:[i.x,tabanY(i.x,i.z)+.03,i.z],v:[-Math.sin(i.yon)*.5+.4*Math.sin(k*2.6+i.t*7),.65+.22*k,-Math.cos(i.yon)*.5+.4*Math.cos(k*2.1+i.t*5)],g:-3.4,b0:.05,b1:.30,a:.30,renk:[1.5,1.7,2.1]});
    }
    this.sesler.sort((a,b)=>a.t-b.t);return this;
  }
}

// --- Eşyanın yeri: her biri (t,p,q)->görünür ---
export const elde=(rol,y,{kay=[0,0,0],don=null,dik=false,sal=0}={})=>(t,p,qq,s)=>{
  const b=s.beden(rol),a=b.kol[y].avuc;a.updateWorldMatrix(true,false);
  if(dik){
    p.set(...kay).applyMatrix4(a.matrixWorld);v.setFromMatrixColumn(a.matrixWorld,2);const yon=Math.atan2(v.x,v.z)-Math.PI/2;
    qq.setFromEuler(e.set(sal*Math.sin(t*5.2),yon+(don?.[1]??0),sal*Math.sin(t*4.1+1)));
  }else{p.set(...kay).applyMatrix4(a.matrixWorld);a.getWorldQuaternion(qq);if(don)qq.multiply(q.setFromEuler(e.set(...don)));}
  return true;
};
export const yerde=(yer,don=[0,0,0])=>(t,p,qq)=>{p.set(...yer);qq.setFromEuler(e.set(...don));return true;};
export const gizli=()=>()=>false;
/** a yerinden b yerine; yay: yükseliş (m). Sekme verilirse yere değince zıplar. */
export const gecis=(a,b,t0,t1,{yay=0,takla=0,duz=false}={})=>{
  const pa=new V(),pb=new V(),qa=new Q(),qb=new Q();
  return (t,p,qq,s)=>{
    a(t0,pa,qa,s);b(t,pb,qb,s);const u=kis((t-t0)/(t1-t0),0,1),w=duz?u:u*u*(3-2*u);
    p.lerpVectors(pa,pb,w);p.y+=yay*4*u*(1-u);qq.slerpQuaternions(qa,qb,w);
    if(takla)qq.multiply(q.setFromAxisAngle(v.set(.6,.3,.74).normalize(),takla*(1-u)));
    return true;
  };
};
/** Elden kopup yere düşen şey: serbest düşüş, iki kısa sekme. */
export const dusus=(a,yer,t0,{don=[0,0,0],sekme=.09,sure=null}={})=>{
  const pa=new V(),qa=new Q(),qb=new Q();
  return (t,p,qq,s)=>{
    a(t0,pa,qa,s);const h=Math.max(.02,pa.y-yer[1]),td=sure??Math.sqrt(2*h/9.8),u=t-t0;qb.setFromEuler(e.set(...don));
    const w=kis(u/(td*1.9),0,1);p.set(pa.x+(yer[0]-pa.x)*Math.min(1,w*1.25),yer[1],pa.z+(yer[2]-pa.z)*Math.min(1,w*1.25));
    if(u<td)p.y=pa.y-h*(u/td)**2;
    else{let r=u-td,g=sekme;for(let i=0;i<3;i++){const s1=2*Math.sqrt(2*g/9.8);if(r<s1){const k=r/s1;p.y+=g*4*k*(1-k);break;}r-=s1;g*=.28;}}
    qq.slerpQuaternions(qa,qb,Math.min(1,w*1.1));const k=Math.max(0,1-w);if(k>0)qq.multiply(q.setFromAxisAngle(v2.set(.8,.2,.56).normalize(),k*k*11));
    return true;
  };
};

/** Kişinin kendi ekseninde bir nokta: ileri, sol yan, yükseklik. */
export const yanimda=(rol,{ileri=.25,yan=.28,yuk=1,sal=0})=>(t,s)=>{
  const y=s.yer(rol),a=y.yon,c=Math.cos(a),n=Math.sin(a),k=sal*Math.sin(t*5.9);
  return new V(y.x+n*(ileri+k)+c*yan,y.y+yuk+Math.abs(k)*.2,y.z+c*(ileri+k)-n*yan);
};

export function sahneKur({grup,kadro,atolye,golge}){
  const beden=new Map(),esya=new Map(),yerler=new Map(),acikta=new Set();let etkin=null;
  const bedenAl=r=>{
    if(!beden.has(r.ad)){
      const b=kadro.kur(r.model,{olcek:r.olcek,ton:r.ton});grup.add(b.kok);b.kok.visible=false;
      for(const a of b.aglar){const g=golge.ekle(a);g.visible=false;}
      beden.set(r.ad,b);
    }
    return beden.get(r.ad);
  };
  const s={
    kadro,atolye,grup,
    beden:r=>bedenAl(r),
    yer:r=>yerler.get(r)??r.oku(0),
    /** Halkanın bütün nesnelerini hazırla (ilk oynatmada takılma olmasın). */
    hazirla(h){
      for(const r of h.roller)bedenAl(r);
      for(const o of h.esyalar)o.nesne=esyaAl(o.tur);
    },
    sec(h){
      if(etkin===h)return;
      for(const b of beden.values()){b.kok.visible=false;for(const a of b.aglar)a.userData.golge.visible=false;}
      for(const n of esya.values())n.visible=false;
      etkin=h;if(h)s.hazirla(h);
    },
    oyna(h,t){
      s.sec(h);yerler.clear();
      const acik=[];
      for(const r of h.roller){
        const b=bedenAl(r),g=r.gorunum(t);b.kok.visible=g>.002;for(const a of b.aglar)a.userData.golge.visible=g>.35;
        if(!b.kok.visible)continue;
        const y=r.oku(t);yerler.set(r,y);b.u.uVar.value=g;
        b.kok.position.set(y.x,y.y+(r.kayY?.(t)??0),y.z);b.kok.rotation.set(r.egim?.(t)??0,y.yon,0,'YXZ');b.pozla(r.p);b.guncelle();acik.push([r,b]);
      }
      for(const [r,b] of acik){
        for(const k of r.bakis){
          const w=k.guc*yum(k.t0,k.t0+k.gir,t)*(1-yum(k.t1,k.t1+k.gir,t));if(w<=.001)continue;
          b.bak(hedefBul(k.hedef,t,1.6),w);
        }
        for(const k of r.eller){
          const w=k.guc*yum(k.t0,k.t0+k.gir,t)*(1-yum(k.t1,k.t1+k.cik,t));if(w<=.001)continue;
          const kutup=k.kutup?v2.set(...k.kutup).applyAxisAngle(Y,yerler.get(r).yon).clone():null;
          const yon=k.yon?new Q().setFromEuler(e.set(k.yon[0],yerler.get(r).yon+k.yon[1],k.yon[2])):null;
          b.uzan(k.y,hedefBul(k.hedef,t,1.1),w,{kutup,yon});
        }
        for(const k of r.kavra_){const w=k.guc*yum(k.t0,k.t0+.3,t)*(1-yum(k.t1,k.t1+.3,t));if(w>.001)b.kavra(k.y,w,k.ac);}
        r.son?.(t,b,s);
      }
      const kul=new Set();
      for(const o of h.esyalar){
        const n=o.nesne??=esyaAl(o.tur);let f=null;for(const [a,g] of o.yol)if(t>=a)f=g;
        const var_=f&&t<o.son&&f(t,n.position,n.quaternion,s);
        if(var_){n.visible=true;n.scale.setScalar(typeof o.boy==='function'?o.boy(t):o.boy);kul.add(n);}else if(!kul.has(n))n.visible=false;
      }
      for(const f of h.her)f(t,s);
    },
    esya:esyaAl,
    /** Donmuş karede yalnız ışığın değdiği kişi ve eşya çizilir. Dönen: görünen kişi sayısı. */
    sinirla(x,z,R){
      let k=0;const d=o=>Math.hypot(o.x-x,o.z-z);
      for(const b of beden.values()){const v=b.u.uVar.value>.002&&acikta.has(b.kok)&&d(b.kok.position)<R+.8;b.kok.visible=v;for(const a of b.aglar)a.userData.golge.visible=v;k+=v;}
      for(const n of esya.values())n.visible=acikta.has(n)&&d(n.position)<R+.1;
      return k;
    },
    dondur(){acikta.clear();for(const b of beden.values())if(b.kok.visible)acikta.add(b.kok);for(const n of esya.values())if(n.visible)acikta.add(n);},
    kapat(){s.sec(null);},
    yakin(p,r=20){let k=0;for(const b of beden.values())if(b.kok.visible&&b.kok.position.distanceTo(p)<r)k++;return k;},
    temizle(){for(const b of beden.values())for(const a of b.aglar)a.skeleton.dispose();}
  };
  function hedefBul(h,t,yuk){
    if(typeof h==='function')return h(t,s);
    if(Array.isArray(h))return new V(...h);
    const b=bedenAl(h);if(b.kok.visible)return b.basYeri(new V()).add(v.set(0,.05,0));
    const y=h.oku(t);return new V(y.x,y.y+yuk,y.z);
  }
  function esyaAl(tur){
    if(!esya.has(tur)){
      const [ad]=tur.split('#'),n=atolye.ozel?.[ad]?.()??atolye.yap[ad]?.()??atolye.model(ad);
      if(!n)throw new Error('Eksik eşya: '+tur);
      n.visible=false;grup.add(n);esya.set(tur,n);
    }
    return esya.get(tur);
  }
  return s;
}
