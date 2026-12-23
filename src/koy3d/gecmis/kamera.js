import * as T from 'three';
import {GOK,gokDoku} from './zaman.js';

// Film kamerası. Her çekim zamanın işlevidir. Takip çekimi yolunu önceden arar: duvarın ve ağacın arkasına düşmez.
const V=T.Vector3,kis=(v,a,b)=>Math.min(b,Math.max(a,v)),yum=u=>{u=kis(u,0,1);return u*u*(3-2*u);},aci=a=>Math.atan2(Math.sin(a),Math.cos(a));
const RAD=Math.PI/180;
export function gokYuk(x,z){
  const i=Math.floor((x-GOK.x0)/GOK.boy*GOK.n),j=Math.floor((z-GOK.z0)/GOK.boy*GOK.n);
  return i<0||j<0||i>=GOK.n||j>=GOK.n?0:T.DataUtils.fromHalfFloat(gokDoku.image.data[j*GOK.n+i]);
}

export function kameraKur({bos,ekEngel=()=>false}){
  const engel=(x,y,z)=>ekEngel(x,y,z)||!bos(x,z)&&gokYuk(x,z)>y-.12;
  function acik(a,b){
    const n=Math.max(3,Math.ceil(a.distanceTo(b)/.22));let e=0;
    for(let i=0;i<n;i++){const u=i/n;if(engel(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,a.z+(b.z-a.z)*u))e+=i<2?2.5:1;}
    return e;
  }
  const o={},o2={};
  // Yürüyüşün yumuşatılmış yeri ve yönü
  function odak(r,t,pay=.55){
    let x=0,y=0,z=0,w=0;for(let i=-2;i<=2;i++){const k=3-Math.abs(i);r.nerede(t+i*pay*.5,o);x+=o.x*k;y+=o.y*k;z+=o.z*k;w+=k;}
    return [x/w,y/w,z/w];
  }
  function gidis(r,t){
    r.nerede(t-.9,o);r.nerede(t+.9,o2);const dx=o2.x-o.x,dz=o2.z-o.z,u=Math.hypot(dx,dz);r.nerede(t,o);
    const w=yum((u-.25)/.9);return o.yon+aci(Math.atan2(dx,dz)-o.yon)*w;
  }
  /** Takip çekiminin açı yolu: istenen açıdan en az sapan, önü açık, sarsıntısız rota (dinamik programlama). */
  function rotaBul(k,t1){
    const dt=.2,n=Math.max(2,Math.ceil((t1-k.t)/dt)+1),A=[-165,-140,-115,-90,-70,-50,-35,-20,-10,0,10,20,35,50,70,90,115,140,165],U=[1,.72,.5],S=[];
    for(const a of A)for(const u of U)S.push([a,u]);
    const p=new V(),h=new V(),geri=[];let once=null;
    let yon=0;const Y=[];for(let i=0;i<n;i++){const g=gidis(k.kim,k.t+i*dt);yon=i?yon+aci(g-yon)*.5:g;Y.push(yon);}
    for(let i=n-2;i>=0;i--)Y[i]+=aci(Y[i+1]-Y[i])*.35;
    for(let i=0;i<n;i++){
      const t=k.t+i*dt,[x,y,z]=odak(k.kim,t);h.set(x,y+(k.bakYuk??1.35),z);
      const c=S.map(([a,u])=>{
        const b=Y[i]+Math.PI+((k.aci??0)+(k.don??0)*(t-k.t)+a)*RAD,d=k.uzak*u;p.set(x+Math.sin(b)*d,y+k.yuk,z+Math.cos(b)*d);
        return (Math.abs(a)/60)**1.5+(1-u)*2.2+acik(p,h)*3.4;
      });
      if(!once){once=c;geri.push(null);continue;}
      const g=new Int16Array(S.length),y2=S.map((s,j)=>{
        let en=1e9;for(let q=0;q<S.length;q++){const m=once[q]+Math.abs(S[q][0]-s[0])*.030+Math.abs(S[q][1]-s[1])*2.4;if(m<en){en=m;g[j]=q;}}
        return en+c[j];
      });
      once=y2;geri.push(g);
    }
    let j=once.indexOf(Math.min(...once));const yol=[];for(let i=n-1;i>=0;i--){yol[i]=[S[j][0],S[j][1]];if(i)j=geri[i][j];}
    const yumusat=(f)=>{let a=yol.map(f);for(let r=0;r<7;r++)a=a.map((v,i)=>(a[Math.max(0,i-1)]+2*v+a[Math.min(n-1,i+1)])/4);return a;};
    return {dt,n,Y,a:yumusat(s=>s[0]),u:yumusat(s=>s[1])};
  }
  const lin=(a,x)=>{const i=kis(Math.floor(x),0,a.length-2),f=kis(x-i,0,1);return a[i]+(a[i+1]-a[i])*f;};
  const linAci=(a,x)=>{const i=kis(Math.floor(x),0,a.length-2),f=kis(x-i,0,1);return a[i]+aci(a[i+1]-a[i])*f;};
  function bakilan(b,t,yuk,c){
    if(Array.isArray(b))return c.set(...b);
    if(typeof b==='function')return b(t,c);
    const [x,y,z]=odak(b,t,.35);return c.set(x,y+(yuk??1.4),z);
  }
  function cekim(h,i,t,c){
    const k=h.kameralar[i],t1=h.kameralar[i+1]?.t??h.sure;
    c.fov=k.fov?.length?k.fov[0]+(k.fov[1]-k.fov[0])*yum((t-k.t)/(t1-k.t)):k.fov??46;c.yat=k.yat??0;
    if(k.tur==='takip'){
      k.rota??=rotaBul(k,t1+(h.kameralar[i+1]?.gecis??0)+.4);
      const u=(t-k.t)/k.rota.dt,b=linAci(k.rota.Y,u)+Math.PI+((k.aci??0)+(k.don??0)*(t-k.t)+lin(k.rota.a,u))*RAD,d=(k.uzak+(k.yaklas??0)*(t-k.t))*lin(k.rota.u,u),[x,y,z]=odak(k.kim,t);
      c.p.set(x+Math.sin(b)*d,y+k.yuk+(k.yuksel??0)*(t-k.t),z+Math.cos(b)*d);
      const [hx,hy,hz]=odak(k.kim,t+(k.on??.18),.4);c.h.set(hx,hy+(k.bakYuk??1.35),hz);
      if(k.kay){const s=k.kay;c.h.x+=Math.cos(b)*s;c.h.z-=Math.sin(b)*s;}
    }else if(k.tur==='omuz'){ // omuz üstünden karşıya
      k.kim.nerede(t,o);const s=o.yon,y=k.yan??.42,g=k.geri??.9;
      c.p.set(o.x-Math.sin(s)*g+Math.cos(s)*y,o.y+(k.yuk??1.62),o.z-Math.cos(s)*g-Math.sin(s)*y);bakilan(k.bak,t,k.bakYuk,c.h);
    }else{
      const a=k.a??k.yer,b=k.b??a,w=k.duz?kis((t-k.t)/(t1-k.t),0,1):yum((t-k.t)/(t1-k.t));
      c.p.set(a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w,a[2]+(b[2]-a[2])*w);
      bakilan(k.bak,t,k.bakYuk,c.h);
      if(k.bak2){bakilan(k.bak2,t,k.bakYuk2??k.bakYuk,c.ek);c.h.lerp(c.ek,yum((t-k.t-(k.bakT??0))/(k.bakS??(t1-k.t))));}
    }
    // Elde tutulan makinenin soluğu
    const s=k.sars??1,g=.011*s;
    c.p.x+=g*(Math.sin(t*1.13)+.5*Math.sin(t*2.71+1));c.p.y+=g*(Math.sin(t*1.37+2)+.4*Math.sin(t*3.1));c.p.z+=g*Math.sin(t*.97+4);
    c.h.x+=g*1.2*Math.sin(t*.83+1);c.h.y+=g*1.2*Math.sin(t*1.21+3);
    return c;
  }
  const yeni=()=>({p:new V(),h:new V(),ek:new V(),fov:46,yat:0}),A=yeni(),B=yeni();
  return {
    engel,odak,
    /** t anındaki kamera: konum, bakılan nokta, görüş açısı */
    oku(h,t){
      const l=h.kameralar;let i=l.length-1;while(i>0&&l[i].t>t)i--;
      cekim(h,i,t,A);const g=l[i].gecis??0;
      if(i&&g&&t<l[i].t+g){cekim(h,i-1,t,B);const w=1-yum((t-l[i].t)/g);A.p.lerp(B.p,w);A.h.lerp(B.h,w);A.fov+=(B.fov-A.fov)*w;A.yat+=(B.yat-A.yat)*w;}
      return A;
    }
  };
}
