import * as T from 'three';

// Delikli duvar, sivri kemer ve almaşık kemer taşları. Cami, çeşme ve kahve aynı araçları kullanır.
/** İki merkezli sivri kemer eğrisi. Soldan sağa n+1 nokta. */
export function sivri(w,h,n=18,x0=0,y0=0){
  const c=(h*h-w*w/4)/w,R=w/2+c,p=[];
  for(let i=0;i<=n;i++){
    const x=-w/2+i/n*w,y=Math.sqrt(Math.max(0,R*R-(Math.abs(x)+c)**2));
    p.push([x0+x,y0+y]);
  }
  return p;
}
/** Açıklık çevresi (saat yönünün tersi). tip: dik | kemer | daire. y tabandır; h kemeri de kapsar. */
export function aciklik({x,y,w,h,tip='dik',yay=w*.62}){
  if(tip==='daire')return Array.from({length:28},(_,i)=>[x+Math.cos(i*Math.PI/14)*w/2,y+Math.sin(i*Math.PI/14)*w/2]);
  if(tip==='kemer')return [[x-w/2,y],[x+w/2,y],...sivri(w,yay,16,x,y+h-yay).reverse()];
  return [[x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]];
}
export function duvarYuzu(cevre,delikler,karo=2){
  const s=new T.Shape(cevre.map(p=>new T.Vector2(...p)));
  for(const d of delikler)s.holes.push(new T.Path(aciklik(d).map(p=>new T.Vector2(...p))));
  const g=new T.ShapeGeometry(s,1),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/karo,uv.getY(i)/karo);
  return g;
}
/** Açıklığın iç yanakları: z0 ön, z1 arka düzlem. */
export function yanak(d,z0,z1,karo=2){
  const c=aciklik(d),pos=[],uv=[],ix=[];
  let L=0;
  for(let i=0;i<c.length;i++){
    const a=c[i],b=c[(i+1)%c.length],o=pos.length/3,l=Math.hypot(b[0]-a[0],b[1]-a[1]);
    pos.push(a[0],a[1],z0,b[0],b[1],z0,a[0],a[1],z1,b[0],b[1],z1);
    uv.push(L/karo,0,(L+l)/karo,0,L/karo,Math.abs(z1-z0)/karo,(L+l)/karo,Math.abs(z1-z0)/karo);
    L+=l;
    if(z0>z1)ix.push(o,o+1,o+2,o+2,o+1,o+3);else ix.push(o,o+2,o+1,o+2,o+3,o+1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(ix);g.computeVertexNormals();
  return g;
}
/** Almaşık kemer taşları: iki malzeme sırayla. z ortası verilir. */
export function kemerTaslari(k,m1,m2,{w,h,x=0,y=0,z=0,kalin=.4,derin=.5,n=13}){
  const ic=sivri(w,h,n*2),dis=ic.map(([a,b],i)=>{
    const p=ic[Math.max(0,i-1)],q=ic[Math.min(ic.length-1,i+1)],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;
    return [a-(q[1]-p[1])/l*kalin,b+(q[0]-p[0])/l*kalin];
  });
  dis[0]=[-w/2-kalin,0];dis[ic.length-1]=[w/2+kalin,0];
  for(let i=0;i<n;i++){
    const s=new T.Shape([ic[2*i],ic[2*i+1],ic[2*i+2],dis[2*i+2],dis[2*i+1],dis[2*i]].map(p=>new T.Vector2(...p)));
    const g=new T.ExtrudeGeometry(s,{depth:derin-.03,bevelEnabled:true,bevelSize:.012,bevelThickness:.015,bevelSegments:1,bevelOffset:-.013});
    const uv=g.attributes.uv;for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)/1.5+i*.37,uv.getY(j)/1.5+i*.21);
    g.translate(x,y,z-derin/2+.015);
    k.batch(g,i%2?m2:m1);
  }
}
/** Eğri boyunca şerit (kalem işi, çini bordür). noktalar [x,y]; en aşağıya/içeriye doğru genişlik. */
export function serit(noktalar,en,z,karo){
  const pos=[],uv=[],ix=[];let L=0;
  noktalar.forEach((p,i)=>{
    const a=noktalar[Math.max(0,i-1)],b=noktalar[Math.min(noktalar.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
    if(i)L+=Math.hypot(p[0]-noktalar[i-1][0],p[1]-noktalar[i-1][1]);
    const nx=(b[1]-a[1])/l,ny=-(b[0]-a[0])/l;
    pos.push(p[0],p[1],z,p[0]+nx*en,p[1]+ny*en,z);uv.push(L/karo,1,L/karo,0);
    if(i){const o=2*i;ix.push(o-2,o-1,o,o,o-1,o+1);}
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(ix);g.computeVertexNormals();
  return g;
}
export const dikdortgen=(x,y,w,h)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]];
