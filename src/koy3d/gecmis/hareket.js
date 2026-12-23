// Hareket arşivi. Oyuncudan kaydedilmiş klipler zamanın saf işlevi olarak örneklenir: ileri, geri, duraklat hep aynı kareyi verir.
const kis=(v,a,b)=>v<a?a:v>b?b:v;

export async function hareketYukle(url){
  const ham=await (await fetch(url)).arrayBuffer();
  const n=new DataView(ham).getUint32(0,true),bas=JSON.parse(new TextDecoder().decode(new Uint8Array(ham,4,n)));
  const akis=new Blob([new Uint8Array(ham,4+n)]).stream().pipeThrough(new DecompressionStream('gzip'));
  const bayt=new Uint8Array(await new Response(akis).arrayBuffer()),adet=bas.adet;
  const K=bas.kemik.length,O=bas.oteleme.length,klip=new Map();
  let y=0;
  for(const k of bas.klip){
    const C=K*4+k.y*3+5,d=new Int16Array(k.n*C);
    // Dosyada kanal kanal zaman farkı durur; bellekte kare kare mutlak değer.
    for(let c=0;c<C;c++)for(let i=0,s=0;i<k.n;i++,y++){
      s=(s+(bayt[y]|bayt[y+adet]<<8))<<16>>16;d[i*C+c]=s;
    }
    klip.set(k.ad,{ad:k.ad,n:k.n,sure:k.s,dongu:Boolean(k.d),adim:k.a,donus:k.w,yuz:k.y,iz:k.iz,C,d});
  }
  return {klip,kemik:bas.kemik,oteleme:bas.oteleme,K,O};
}
export const pozKur=h=>({q:new Float32Array(h.K*4),o:new Float32Array(h.O*3),x:0,y:0,z:0,yon:0,ilerle:0});

/** Klibin t anındaki pozu. Döngüler başa sarar, tek seferlikler son karede bekler. */
export function ornekle(h,k,t,p){
  const {d,C,n}=k,K=h.K;
  const u=k.dongu?((t/k.sure)%1+1)%1*(n-1):kis(t/k.sure,0,1)*(n-1);
  const i=Math.min(n-2,Math.floor(u)),f=u-i,a=i*C,b=a+C;
  for(let j=0;j<K*4;j+=4){
    let q=0;for(let c=0;c<4;c++)q+=d[a+j+c]*d[b+j+c];
    const g=q<0?-f:f,e=1-f;let s=0;
    for(let c=0;c<4;c++){const v=d[a+j+c]*e+d[b+j+c]*g;p.q[j+c]=v;s+=v*v;}
    s=1/Math.sqrt(s||1);for(let c=0;c<4;c++)p.q[j+c]*=s;
  }
  const y=k.yuz*3,o=K*4;
  for(let j=0;j<p.o.length;j++)p.o[j]=j<y?(d[a+o+j]*(1-f)+d[b+o+j]*f)*1e-5:0;
  const r=o+y,l=c=>(d[a+r+c]*(1-f)+d[b+r+c]*f)*1e-4;
  p.x=l(0);p.y=l(1);p.z=l(2);p.yon=l(3);p.ilerle=l(4);
  return p;
}
/** a pozunu b'ye doğru w kadar taşır. */
export function karistir(a,b,w){
  if(w<=0)return a;
  for(let j=0;j<a.q.length;j+=4){
    let q=0;for(let c=0;c<4;c++)q+=a.q[j+c]*b.q[j+c];
    const g=q<0?-w:w,e=1-w;let s=0;
    for(let c=0;c<4;c++){const v=a.q[j+c]*e+b.q[j+c]*g;a.q[j+c]=v;s+=v*v;}
    s=1/Math.sqrt(s||1);for(let c=0;c<4;c++)a.q[j+c]*=s;
  }
  for(let j=0;j<a.o.length;j++)a.o[j]+=(b.o[j]-a.o[j])*w;
  a.x+=(b.x-a.x)*w;a.y+=(b.y-a.y)*w;a.z+=(b.z-a.z)*w;a.yon+=(b.yon-a.yon)*w;
  return a;
}
