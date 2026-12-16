import model from './el.bin?url&inline'
import * as T from 'three'

// Kesit merkezleri ve yarıçaplar milimetre cinsinden.
export function hand(grip){
 const skin=new T.MeshStandardMaterial({color:0xffffff,roughness:.69,vertexColors:true})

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
 form(linen,[[83,0,14,1,1],[84,0,14,36,34],[87,-1,15,37,35],[109,-8,24,42,39]])

 // Poz verilmiş el. Başlıkta köşe sayısı, ardından konumlar,
 // ortam gölgesi ve tırnak maskesi, en sonda üçgen indisleri var.
 const data=Uint8Array.from(atob(model.split(',')[1]),c=>c.charCodeAt(0)).buffer
 const count=new Uint32Array(data,0,1)[0]
 const pos=Float32Array.from(new Int16Array(data,4,count*3),v=>v/180000)
 const masks=new Uint8Array(data,4+count*6,count*2)
 const colors=new Float32Array(count*3)
 const flesh=new T.Color(0xc89379),nail=new T.Color(0xe1aba0),color=new T.Color()
 for(let i=0;i<count;i++){
  const occlusion=masks[2*i]/255
  color.copy(flesh).lerp(nail,masks[2*i+1]/255)
  color.multiplyScalar(.13+.87*occlusion**1.35).toArray(colors,i*3)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(pos,3))
 geometry.setAttribute('color',new T.BufferAttribute(colors,3))
 geometry.setIndex(new T.BufferAttribute(new Uint16Array(data,4+count*8),1))
 geometry.computeVertexNormals()
 grip.add(new T.Mesh(geometry,skin))
}
