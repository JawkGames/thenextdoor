import * as T from 'three'

// Kesit merkezleri ve yarıçaplar milimetre cinsinden.
export function hand(grip){
 const skin=new T.MeshStandardMaterial({color:0xd48c68,roughness:.69,vertexColors:true})
 const nail=new T.MeshStandardMaterial({color:0xe5b599,roughness:.43,vertexColors:true})
 const fabric=new T.MeshStandardMaterial({color:0x37383b,roughness:.94,vertexColors:true})
 const linen=new T.MeshStandardMaterial({color:0xb6ab91,roughness:1,vertexColors:true})
 // Paralel taşınan kesitler parmak eklemlerinde dönmeyi önler.
 function form(material,rows,axis=[0,0,1]){
  const points=rows.map(r=>new T.Vector3(...r.slice(0,3)))
  const path=new T.CatmullRomCurve3(points,false,'catmullrom',.4)
  const pos=[],rgb=[],idx=[],n=24,end=(rows.length-1)*4
  let side=new T.Vector3(...axis)
  for(let i=0;i<=end;i++){
   const t=i/end,center=path.getPoint(t),dir=path.getTangent(t)
   side.addScaledVector(dir,-side.dot(dir)).normalize()
   const up=dir.clone().cross(side)
   const j=Math.min(rows.length-2,Math.floor(i/4)),u=i/4-j
   const val=k=>T.MathUtils.lerp(rows[j][k]??1,rows[j+1][k]??1,u)
   for(let a=0;a<n;a++){
    const angle=a*2*Math.PI/n
    const v=center.clone().addScaledVector(side,val(3)*Math.cos(angle)).addScaledVector(up,val(4)*Math.sin(angle))
    pos.push(v.x*.001,v.y*.001,v.z*.001)
    const shade=val(5)*(material===fabric?1+.04*Math.sin(a*5+i):1)
    rgb.push(shade,shade,shade)
    const k=i*n+a,l=i*n+(a+1)%n
    if(i<end)idx.push(k,l,k+n,l,l+n,k+n)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);geo.computeVertexNormals()
  grip.add(new T.Mesh(geo,material))
 }
 form(fabric,[[94,-4,19,2,2],[96,-5,20,51,48],[100,-6,21,54,50],[103,-7,22,52,49,.65],[111,-10,25,52,50],[126,-17,31,56,50],[136,-21,36,54,48,.6],[142,-24,39,58,54],[158,-32,45,59,53],[169,-37,51,58,54,.7],[183,-43,57,62,57],[348,-139,131,77,76]])
 form(linen,[[83,0,14,1,1],[84,0,14,40,37],[87,-1,15,41,38],[109,-8,24,42,39]])
 form(skin,[[-41,9,-5,1,1],[-37,10,-5,14,17],[-24,12,-5,23,26],[2,11,-4,28,30],[25,9,-3,30,31],[43,8,0,28,29],[63,5,6,25,26],[84,0,13,28,27,.81],[106,-5,21,32,30]])
 for(let i=0;i<4;i++){
  const x=[-31,-10,11,31][i],r=[10.4,11.2,10.6,9.1][i],y=[1,3,0,-5][i],z=[1,3,1,-4][i]
  const rows=[[16,-10,.95],[26,3,1.05],[26,13,1],[21,21,.91],[15,26,.92],[12,27,.98,.79],[10,28,.93],[7,28,.99,.86],[0,28,.94],[-10,26,.87],[-14,24,.86,.76],[-16,23,.91],[-20,18,.86],[-22,10,.81],[-19,2,.77],[-15,-3,.56],[-12,-5,.05]]
  form(skin,rows.map(([a,b,f,c=1],j)=>[x+(j>8?(j-8)*.42:0),a+y,b+z,r*f,r*f*.97,c*(j>12?.63:1)]),[1,0,0])
 }
 // Başparmak işaret parmağının üzerine kapanır.
 form(skin,[[64,7,2,9,10],[58,9,13,17,20],[47,10,24,18,17],[33,9,35,15,14],[24,7,39,13,13],[19,6,40,12,12,.87],[15,5,41,12,12],[6,2,42,11,11],[-3,-1,42,10,10],[-9,-3,42,7,7],[-12,-4,42,1,1]])
 form(nail,[[-10,-3,47,1,.4],[-7,-2,50,6,1],[1,1,52,6.8,1.2],[5,2,52.5,5.5,.8],[7,3,52,1,.3]],[0,1,0])
}
