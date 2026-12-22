import * as T from 'three';

// Çatalın iki dalı gövde çemberinin yarılarını ve ortadaki ortak sırtı kullanır.
// Önce bağlı yüzeyin normalleri hesaplanır, doku dikişleri en son ayrılır.
// uclar verilirse dal uçlarının yeri ve yönü toplanır: ince dal kartları oraya asılır.
export function kisAgaci(base,direction,rand,{kok=.27,kat=5,uclar=null}={}){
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
    for(const t of depth===kat?[.058,.135,.31,.55,.78,.92,1]:depth>2?[.07,.18,.45,.78,.92,1]:[.09,.35,.78,1]){
      const c=p.clone().addScaledVector(d,t).addScaledVector(bend,4*t*(1-t));
      const tangent=axis.clone().addScaledVector(bend,4*(1-2*t)/len).normalize();
      const radius=T.MathUtils.lerp(r,tip,t)+(depth===kat?r*.43*Math.exp(-18*t):0);
      const next=ring(c,tangent,side,radius);
      join(last,next,y+prev*len*.58,y+t*len*.58,r);
      last=next;prev=t;
    }
    if(uclar&&depth<2)uclar.push({p:end.clone(),d:axis.clone(),boy:len});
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
  grow(base,direction,kok,kat,null,0);
  const g=new T.BufferGeometry().setFromPoints(points);
  g.setIndex(indices);g.computeVertexNormals();
  const result=g.toNonIndexed();
  result.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.dispose();return result;
}

/** Dal uçlarına çapraz iki kart: tacın ince dalları. */
export function dalKartlari(uclar,rand,olcek=1){
  const V=T.Vector3,pos=[],nor=[],uv=[],idx=[],yan=new V(),dik=new V(),q=new T.Quaternion();
  for(const {p,d,boy} of uclar){
    const s=(boy*1.15+.42)*olcek*(.8+.5*rand());
    yan.set(rand()-.5,rand()-.5,rand()-.5).projectOnPlane(d).normalize();
    for(let k=0;k<2;k++){
      if(k)yan.applyQuaternion(q.setFromAxisAngle(d,1.45));
      dik.copy(d);dik.y+=.12;dik.normalize();
      const o=pos.length/3,n=d.clone().multiplyScalar(.5).add(new V(0,.8,0)).normalize();
      for(const [a,b] of [[-.5,0],[.5,0],[-.5,1],[.5,1]]){
        const v=p.clone().addScaledVector(yan,a*s*1.15).addScaledVector(dik,(b*1.05-.06)*s);
        pos.push(v.x,v.y,v.z);nor.push(n.x,n.y,n.z);uv.push(a+.5,b);
      }
      idx.push(o,o+1,o+2,o+2,o+1,o+3);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
  return g;
}

/** Köknar: her katta sarkan dal kartları. Normaller tacın dışına ve yukarıya bakar. */
export function koknar(h,rand,{dar=false}={}){
  const pos=[],nor=[],uv=[],idx=[],V=T.Vector3;
  const govde=new T.CylinderGeometry(.012*h**.6,.03*h**.8+.03,h*.97,8,6);govde.translate(0,h*.485,0);
  let a=rand()*6;
  const kat=dar?.24:.34;
  for(let y=h*(dar?.045:.13);y<h*.985;y+=kat*(1-.35*y/h)){
    const t=y/h,uzun=dar?h*(.085+.055*Math.sin(Math.min(1,t*1.25)*Math.PI))*(1-t**5)+.16:h*.235*(1-t)**.82+.16,adet=t>.86?4:dar?7:6;
    for(let i=0;i<adet;i++){
      a+=2.39996+rand()*.35;
      const b=uzun*(.78+.44*rand()),en=b*(dar?.62:.56),kalk=dar?1.15:.28-.75*(1-t)+.7*t,don=(rand()-.5)*.8;
      const x=Math.cos(a),z=Math.sin(a),yx=-z,yz=x,o=pos.length/3;
      for(let j=0;j<=3;j++){
        const u=j/3,r=b*u*Math.cos(kalk*.8),dy=b*(u*Math.sin(kalk*.8)-(dar?0:.34)*u*u+(dar?0:.10)*u**4);
        for(const k of [-1,1]){
          const e=en*.5*k,c=Math.cos(don),s=Math.sin(don);
          pos.push(x*r+yx*e*c,y+dy+e*s*.8,z*r+yz*e*c);
          const n=new V(x*(.35+u*.6),.62+.3*t,z*(.35+u*.6)).normalize();nor.push(n.x,n.y,n.z);uv.push(k*.5+.5,.02+u*.97);
        }
        if(j){const q=o+j*2;idx.push(q-2,q-1,q,q,q-1,q+1);}
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
  return {govde,tac:g};
}
