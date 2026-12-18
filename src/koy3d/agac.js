import * as T from 'three';

// Çatalın iki dalı gövde çemberinin yarılarını ve ortadaki ortak sırtı kullanır.
// Önce bağlı yüzeyin normalleri hesaplanır, doku dikişleri en son ayrılır.
export function kisAgaci(base,direction,rand){
  const V=T.Vector3,N=10,H=N/2,points=[],indices=[],uv=[];
  const point=p=>{points.push(p);return points.length-1;};
  function ring(center,axis,side,r){
    const u=side.clone().projectOnPlane(axis).normalize(),v=axis.clone().cross(u);
    return Array.from({length:N},(_,i)=>{
      const a=i*Math.PI*2/N,b=r*(1+.046*Math.sin(3*a+.5*center.y)+.025*Math.cos(5*a));
      return point(center.clone().addScaledVector(u,Math.cos(a)*b).addScaledVector(v,Math.sin(a)*b));
    });
  }
  function join(a,b,y,z,r){
    for(let j=0;j<N;j++){
      const k=(j+1)%N,l=j/N*r*5,h=(j+1)/N*r*5;
      indices.push(a[j],a[k],b[j],a[k],b[k],b[j]);
      uv.push(l,y,h,y,l,z,h,y,h,z,l,z);
    }
  }
  function grow(p,d,r,depth,start,y){
    const len=d.length(),axis=d.clone().normalize(),end=p.clone().add(d);
    const bend=new V(rand()-.5,.26,rand()-.5).multiplyScalar(len*.126).projectOnPlane(axis);
    let last=start??ring(p,axis,new V(1,0,0),r*1.43);
    const side=points[last[0]].clone().sub(points[last[H]]).normalize();
    const tip=depth?r*.78:r*.043;
    let prev=0;
    for(const t of depth===5?[.058,.135,.31,.55,.78,.92,1]:depth>2?[.07,.18,.45,.78,.92,1]:[.09,.35,.78,1]){
      const c=p.clone().addScaledVector(d,t).addScaledVector(bend,4*t*(1-t));
      const tangent=axis.clone().addScaledVector(bend,4*(1-2*t)/len).normalize();
      const radius=T.MathUtils.lerp(r,tip,t)+(depth===5?r*.43*Math.exp(-18*t):0);
      const next=ring(c,tangent,side,radius);
      join(last,next,y+prev*len*.58,y+t*len*.58,r);
      last=next;prev=t;
    }
    if(!depth)return;
    const split=axis.clone().cross(new V(1,0,(rand()-.5)*1.7)).normalize();
    let offset=0,best=-Infinity;
    for(let i=0;i<N;i++){
      const score=points[last[i]].clone().sub(end).dot(split);
      if(score>best){best=score;offset=i;}
    }
    const loop=last.slice(offset).concat(last.slice(0,offset));
    const ridge=[];
    for(let j=1;j<H;j++){
      const t=j/H;
      ridge.push(point(points[loop[H]].clone().lerp(points[loop[0]],t).addScaledVector(axis,tip*.74*Math.sin(Math.PI*t))));
    }
    for(const k of [0,1]){
      const arc=k?[...loop.slice(H),loop[0],...ridge.slice().reverse()]:[...loop.slice(0,H+1),...ridge];
      const out=points[arc[2]].clone().sub(end).projectOnPlane(axis).normalize();
      const child=axis.clone().multiplyScalar(.72).addScaledVector(out,.33+rand()*.31)
        .addScaledVector(split,(rand()-.5)*.22);
      child.y+=.14;
      child.setLength(len*(.63+.18*rand()));
      grow(end,child,r*(k?.52:.585),depth-1,arc,y+len*.58);
    }
  }
  grow(base,direction,.27,5,null,0);
  const g=new T.BufferGeometry().setFromPoints(points);
  g.setIndex(indices);g.computeVertexNormals();
  const result=g.toNonIndexed();
  result.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.dispose();return result;
}
