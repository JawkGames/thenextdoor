import model from './el.bin?url&inline';
import * as T from 'three';
import {tenSssUygula} from './shaderler.js';

// Kesit merkezleri ve yarıçaplar milimetre cinsinden.
export function hand(grip,{mats,uniforms,registerMat}){
  const skin=registerMat(new T.MeshStandardMaterial({
    color:0xffffff,
    roughness:0.90,
    metalness:0.0,
    normalMap:mats.tenNormal,
    normalScale:new T.Vector2(0.78,0.78),
    roughnessMap:mats.tenRough,
    envMapIntensity:0.25,
    vertexColors:true
  }));
  tenSssUygula(skin,uniforms);

  const fabric=mats.kumas.clone();
  fabric.vertexColors=true;
  fabric.color.setHex(0xffffff);
  registerMat(fabric);

  const linen=mats.keten.clone();
  linen.vertexColors=true;
  linen.color.setHex(0xffffff);
  registerMat(linen);

  // Paralel taşınan kesitler parmak eklemlerinde dönmeyi önler; UV koordinatları kumaş dokusunu taşır.
  function form(material,rows,axis=[0,0,1]){
    const points=rows.map(r=>new T.Vector3(...r.slice(0,3)));
    const path=new T.CatmullRomCurve3(points,false,'catmullrom',0.4);
    const pos=[],uv=[],rgb=[],idx=[],n=28,end=(rows.length-1)*4;
    const side=new T.Vector3(...axis);
    for(let i=0;i<=end;i++){
      const t=i/end,center=path.getPoint(t),dir=path.getTangent(t);
      side.addScaledVector(dir,-side.dot(dir)).normalize();
      const up=dir.clone().cross(side);
      const j=Math.min(rows.length-2,Math.floor(i/4)),u=i/4-j;
      const val=k=>T.MathUtils.lerp(rows[j][k]??1,rows[j+1][k]??1,u);
      for(let a=0;a<n;a++){
        const angle=a*2*Math.PI/n;
        const v=center.clone().addScaledVector(side,val(3)*Math.cos(angle)).addScaledVector(up,val(4)*Math.sin(angle));
        pos.push(v.x*0.001,v.y*0.001,v.z*0.001);
        uv.push((a/n)*2.2,t*2.4);
        const fold=material===fabric?0.88+0.12*Math.sin(a*3+i*0.9):0.94+0.06*Math.sin(a*2);
        const shade=val(5)*fold;
        rgb.push(shade,shade,shade);
        const k=i*n+a,l=i*n+(a+1)%n;
        if(i<end)idx.push(k,l,k+n,l,l+n,k+n);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    grip.add(new T.Mesh(geo,material));
  }

  // Yün palto kolu (katlanmış manşet kıvrımıyla)
  form(fabric,[
    [94,-4,19,2,2,0.75],
    [95,-5,20,53,50,0.85],
    [99,-6,21,55,51,1.0],
    [104,-7,22,52,49,0.68],
    [112,-10,25,53,50,0.96],
    [126,-17,31,56,50,1.0],
    [136,-21,36,54,48,0.65],
    [142,-24,39,58,54,0.98],
    [158,-32,45,59,53,0.96],
    [169,-37,51,58,54,0.74],
    [183,-43,57,62,57,0.95],
    [348,-139,131,77,76,0.92]
  ]);

  // Palto kolu dış düğmesi
  const btn=new T.Mesh(new T.CylinderGeometry(0.008,0.008,0.0035,16),mats.koyuDemir);
  btn.position.set(0.118,-0.025,0.068);
  btn.rotation.set(0.7,0.2,0.4);
  grip.add(btn);

  // Keten gömlek manşeti
  form(linen,[
    [82,0,14,1,1,0.85],
    [84,0,14,36,34,0.96],
    [88,-1,15,38,36,1.0],
    [110,-8,24,42,39,0.82]
  ]);

  // Poz verilmiş el. Başlıkta köşe sayısı, ardından konumlar,
  // ortam gölgesi ve tırnak maskesi, en sonda üçgen indisleri var.
  const data=Uint8Array.from(atob(model.split(',')[1]),c=>c.charCodeAt(0)).buffer;
  const count=new Uint32Array(data,0,1)[0];
  const pos=Float32Array.from(new Int16Array(data,4,count*3),v=>v/180000);
  const masks=new Uint8Array(data,4+count*6,count*2);
  const colors=new Float32Array(count*3);
  const uvs=new Float32Array(count*2);
  const flesh=new T.Color(0xb67e63),nail=new T.Color(0xd6a597),color=new T.Color();
  for(let i=0;i<count;i++){
    const occlusion=masks[2*i]/255;
    color.copy(flesh).lerp(nail,masks[2*i+1]/255);
    color.multiplyScalar(0.18+0.82*occlusion**1.28).toArray(colors,i*3);
    const px=pos[i*3],py=pos[i*3+1],pz=pos[i*3+2];
    uvs[i*2]=px*13.0+pz*9.0;
    uvs[i*2+1]=py*13.0+px*3.0;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(pos,3));
  geometry.setAttribute('uv',new T.BufferAttribute(uvs,2));
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  geometry.setIndex(new T.BufferAttribute(new Uint16Array(data,4+count*8),1));
  geometry.computeVertexNormals();
  grip.add(new T.Mesh(geometry,skin));
}
