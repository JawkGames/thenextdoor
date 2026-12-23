import model from './el.bin?url&inline';
import * as T from 'three';
import {tenSssUygula} from './shaderler.js';

// Kesit merkezleri ve yarıçaplar milimetre cinsinden.
export function hand(grip,{mats,uniforms,registerMat}){
  const skin=registerMat(new T.MeshStandardMaterial({
    color:0xffffff,
    map:mats.tenRenk,
    roughness:0.93,
    metalness:0.0,
    normalMap:mats.tenNormal,
    normalScale:new T.Vector2(0.43,0.43),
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
    const pos=[],uv=[],rgb=[],idx=[],n=56,end=(rows.length-1)*4;
    const side=new T.Vector3(...axis);
    let distance=0;
    const last=points[0].clone();
    for(let i=0;i<=end;i++){
      const t=i/end,center=path.getPoint(t),dir=path.getTangent(t);
      distance+=center.distanceTo(last);last.copy(center);
      side.addScaledVector(dir,-side.dot(dir)).normalize();
      const up=dir.clone().cross(side);
      const j=Math.min(rows.length-2,Math.floor(i/4)),u=i/4-j;
      const val=k=>T.MathUtils.lerp(rows[j][k]??1,rows[j+1][k]??1,u);
      for(let a=0;a<n;a++){
        const angle=a*2*Math.PI/n;
        // Kumaş bilekten dirseğe doğru sıkışır. Kırışıklıklar ön kolu çevreler.
        const cloth=material===fabric;
        const ripple=cloth?Math.sin(5*angle+distance*.044)+.56*Math.cos(angle*9-distance*.036):0;
        const crease=cloth?Math.max(0,Math.cos(angle*3.0+distance*.092))**6:0;
        const shift=cloth?Math.min(1,distance/62)*(1.34*ripple-3.6*crease):0;
        const v=center.clone().addScaledVector(side,(val(3)+shift)*Math.cos(angle)).addScaledVector(up,(val(4)+shift)*Math.sin(angle));
        pos.push(v.x*0.001,v.y*0.001,v.z*0.001);
        uv.push(a/n,distance/340);
        const fold=material===fabric?1.0+.08*ripple-.33*crease:0.94+0.06*Math.sin(a*2);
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

  // Yün palto kolu: katlanmış manşet, ön kol, dirsek ve omza çıkan üst kol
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
    [236,-68,79,66,61,0.97],
    [292,-103,103,70,66,0.96],
    // Dirsek burada kırılır. Üst kol aşağı iner; geniş, dar ve dik ekranların hepsinde kenardan taşar.
    [346,-151,129,75,71,0.8],
    [398,-217,158,79,76,0.94],
    [452,-306,192,83,80,0.95],
    [512,-420,233,88,85,0.95],
    [592,-570,288,94,90,0.94]
  ]);

  // Sık dikişli biye ve ilik ipliği
  const thread=new T.LineBasicMaterial({color:0x574d3e});
  registerMat(thread);
  const seam=[];
  for(let j=0;j<74;j++){
    for(const k of [0,.61]){
      const a=(j+k)*Math.PI*2/74;
      seam.push(new T.Vector3(.101+.017*Math.cos(a)-.016*Math.sin(a),-.006+.049*Math.cos(a),.021+.051*Math.sin(a)));
    }
  }
  grip.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(seam),thread));
  // Palto kolu dış düğmesi
  const btnGeo=new T.LatheGeometry([[0,-.0016],[.008,-.0016],[.009,0],[.008,.0019],[.0064,.0022],[.005,.0011],[0,.0011]].map(a=>new T.Vector2(...a)),22);
  for(let j=0;j<2;j++){
    const btn=new T.Mesh(btnGeo,mats.bronz);
    btn.position.set(.104+j*.024,-.015-j*.012,.073+j*.012);
    btn.rotation.set(1.69,-.14,.49);
    grip.add(btn);
    const knot=new T.Mesh(new T.BoxGeometry(.005,.0009,.001),mats.kumas);
    knot.position.y=.0017;btn.add(knot);
  }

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
  const nails=new Float32Array(count);
  const flesh=new T.Color(0xd5997c),nail=new T.Color(0xe7b6a5),color=new T.Color();
  for(let i=0;i<count;i++){
    nails[i]=masks[2*i+1]/255;
    const occlusion=masks[2*i]/255;
    color.copy(flesh).lerp(nail,masks[2*i+1]/255);
    color.multiplyScalar(0.18+0.82*occlusion**1.28).toArray(colors,i*3);
    const px=pos[i*3],py=pos[i*3+1],pz=pos[i*3+2];
    const x=1000*(px+.52*pz),y=1000*py;
    // Boğumların kızarıklığı ve bilekten başparmağa inen ince damarlar.
    const knuckle=Math.exp(-(((x+9)/12)**2+((y+10)/11)**2));
    const vein=Math.exp(-(((y-11-2*Math.sin(x*.155)-.09*x)/1.4)**2+((x-55)/22)**2));
    // Avuç kıvrımında ve manşet altında temas gölgesi.
    const occlude=1-.27*Math.exp(-(((x-89)/11)**2))-.11*Math.exp(-(((1000*pz)/13)**2+(y/7)**2+(x/25)**2));
    colors[i*3]*=occlude*(1-.16*vein);
    colors[i*3+1]*=occlude*(1-.19*knuckle);
    colors[i*3+2]*=occlude*(1-.14*knuckle);
    uvs[i*2]=px*13.0+pz*9.0;
    uvs[i*2+1]=py*13.0+px*3.0;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('aNail',new T.BufferAttribute(nails,1));
  geometry.setAttribute('position',new T.BufferAttribute(pos,3));
  geometry.setAttribute('uv',new T.BufferAttribute(uvs,2));
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  geometry.setIndex(new T.BufferAttribute(new Uint16Array(data,4+count*8),1));
  geometry.computeVertexNormals();
  grip.add(new T.Mesh(geometry,skin));
}
