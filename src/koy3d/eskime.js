import * as T from 'three';
import {YER} from './yerlesim.js';

const D=(x,z)=>`vec2(${(x+YER.bakkal[0]).toFixed(3)},${(z+YER.bakkal[1]).toFixed(3)})`;

// Kenar uzaklıkları metre cinsinden, yüzler birleştirilmeden önce hesaplanır.
// Dinamik nesnelerde menteşe veya çekmece ekseni kullanılır. İzler nesneyle döner.
export function parcaIzleri(g,m,x,y,z,moving=false){
  const spec=m.userData.wood;
  if(!spec||g.hasAttribute('aEdge'))return;
  const pos=g.attributes.position,uv=g.attributes.uv;
  const border=new Float32Array(pos.count*4).fill(1),offset=new Float32Array(pos.count*3);
  if(moving)for(let i=0;i<pos.count;i++){
    offset[3*i]=x;offset[3*i+1]=y;offset[3*i+2]=z;
  }
  if(g.type==='BoxGeometry'||g.type==='PahliKutu'){
    const {width:w,height:h,depth:d}=g.parameters;
    const hash=n=>{const f=Math.sin(x*17.1+y*67.38+z*38.775+n)*13274.74;return f-Math.floor(f);};
    const du=spec.door?0:hash(13),dv=spec.door?0:hash(31);
    // 24'ten sonraki köşeler kenar pahıdır: aşınma oradan başlar, doku yüzle birlikte kayar.
    for(let i=24;i<pos.count;i++){
      border.set([0,w,0,h],i*4);
      let s=uv.getX(i),t=uv.getY(i);
      if(spec.rotate)[s,t]=[t,-s];
      if(spec.door){s=(spec.shop?z+pos.getZ(i):x+pos.getX(i))*.58;t=(y+pos.getY(i))*.58;}
      uv.setXY(i,s+du,t+dv);
    }
    for(let i=0;i<24;i++){
      const a=w*.5+pos.getX(i),b=h*.5+pos.getY(i),c=d*.5+pos.getZ(i);
      const u=i<8?c:a,v=i>=8&&i<16?c:b;
      const width=i<8?d:w,height=i>=8&&i<16?d:h;
      border.set([u,width-u,v,height-v],i*4);
      let s=uv.getX(i),t=uv.getY(i);
      if(spec.rotate)[s,t]=[t,-s];
      if(spec.door){
        // Tek parça ve camlı kapıların kesimleri iki tarafta da birbirini tutar.
        s=(spec.shop?z+pos.getZ(i):x+pos.getX(i))*.58;
        t=(y+pos.getY(i))*.58;
      }
      uv.setXY(i,s+du,t+dv);
    }
  }
  g.setAttribute('aEdge',new T.BufferAttribute(border,4));
  g.setAttribute('aLocalShift',new T.BufferAttribute(offset,3));
}

// Tek maske içinde su lekeleri, lif/toz ve çizikler. Dünya konumu ile yerel
// yüzey koordinatları farklı açılarda örneklenir, belirgin lekeler karo oluşturmaz.
export function eskit(material,map,kind,rotate=false){
  const door=kind==='door'||kind==='shopDoor';
  material.userData.wood={rotate,door,shop:kind==='shopDoor'};
  material.customProgramCacheKey=()=> 'patina-4-'+kind;
  material.onBeforeCompile=shader=>{
    shader.uniforms.uPatina={value:map};
    shader.vertexShader=`
      attribute vec4 aEdge;
      attribute vec3 aLocalShift;
      varying vec4 vLimit;
      varying vec3 vTimber;
      varying float vUp;
    `+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vTimber=position+aLocalShift;
      vLimit=aEdge;
      vUp=max(0.,normal.y);`);
    shader.fragmentShader=`
      uniform sampler2D uPatina;
      varying vec4 vLimit;
      varying vec3 vTimber;
      varying float vUp;
      float smudge(vec2 p,vec2 scale){
        vec2 d=p/scale;
        return exp(-dot(d,d));
      }
      float cup(vec2 p,float r,float grit){
        float delta=abs(length(p)-r+.0017*(grit-.5));
        return (1.-smoothstep(.0009,.005,delta))*smoothstep(.15,.68,grit);
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 wp=vTimber;
      vec2 plane=vec2(wp.x+.68*wp.z,wp.y-.85*wp.z+.24*wp.x);
      vec3 slow=texture2D(uPatina,plane*.217).rgb;
      vec3 fine=texture2D(uPatina,mat2(.81,.59,-.59,.81)*plane*1.071+slow.r*.008).rgb;
      float grit=clamp(.34*slow.g+.66*fine.g,0.,1.);
      float edge=max(.0,min(min(vLimit.x,vLimit.y),min(vLimit.z,vLimit.w)));
      float nick=(1.-smoothstep(.0007,.009,edge))*smoothstep(.22,.71,grit+.32*slow.r);
      float damp=1.-smoothstep(.025,.39,wp.y+.18*(slow.r-.45));
      float stain=smoothstep(.48,.87,slow.r*.73+fine.r*.34+.28*(grit-.5));
      float trail=0.,dirt=0.,polish=0.;
      float dust=vUp*(.12+.4*slow.r+.22*fine.g);
      float rub=nick*.71${kind==='floor'?'':'+fine.b*.16'};
      ${kind==='floor'?`
        damp=0.;
        float office=smudge(wp.xz-vec2(.11,15.69),vec2(.65,1.23));
        float shop=smudge(wp.xz-${D(4.86,7.62)},vec2(1.48,.59));
        trail=max(office,shop);
        trail=max(trail,.65*smudge(wp.xz-${D(6.4,6.83)},vec2(.54,1.58)));
        dirt=trail*smoothstep(.33,.75,fine.r*.72+grit*.6);
        polish=trail*(.35+.59*grit);
        dust*=1.-.89*trail;
        dust+=.55*(1.-smoothstep(.03,.42,edge));
        rub+=trail*.2; // yerde çizik izi yok
      `:door?`
        vec2 q=vec2(${kind==='shopDoor'?'wp.z-1.37':'wp.x-1.126'},wp.y-1.095);
        float contact=smudge(q,vec2(.165,.21));
        polish=contact*.94;
        dirt=contact*(.42+grit)+.4*damp;
        rub+=.67*contact*smoothstep(.28,.76,fine.g+fine.b);
        rub+=damp*.42*smoothstep(.33,.7,fine.r);
      `:kind==='furniture'?`
        float top=vUp*smoothstep(.74,.89,wp.y);
        float counter=top*smudge(wp.xz-${D(7.28,6.94)},vec2(.72,1.93));
        float desk=top*smudge(wp.xz-vec2(-1.52,18.14),vec2(1.4,.77));
        dirt+=top*(cup(wp.xz-${D(7.156,7.184)},.048,grit)+cup(wp.xz-${D(7.413,6.575)},.056,fine.r)
          +cup(wp.xz-vec2(-.602,18.213),.045,grit));
        dirt+=desk*.79*smudge(wp.xz-vec2(-1.092,18.239),vec2(.145,.093))*smoothstep(.32,.61,fine.r);
        polish=counter*(1.-smoothstep(6.95+${YER.bakkal[0].toFixed(2)},7.36+${YER.bakkal[0].toFixed(2)},wp.x))+desk*smoothstep(18.31,18.69,wp.z);
        dust+=top*(1.-smoothstep(.0,.12,edge))*.28;
        rub+=polish*(.16+fine.b);
        dust*=1.-.85*polish;
      `:kind==='cabinet'?`
        float handle=smudge(vec2(vLimit.x-vLimit.y,vLimit.z-vLimit.w),vec2(.24,.13));
        polish=handle;
        dirt+=.77*handle*grit;
        dust+=.37*(1.-smoothstep(.0,.045,vLimit.z))*(.38+fine.r);
      `:`
        dirt+=damp*.38;
        dust+=.14*smoothstep(.48,.82,slow.r+fine.g*.23);
      `}
      vec3 woodBase=diffuseColor.rgb;
      float value=dot(woodBase,vec3(.26,.61,.13));
      woodBase=mix(woodBase,vec3(value),.19);
      woodBase*=1.12-.54*stain-.33*damp-.49*min(1.,dirt);
      woodBase=mix(woodBase,vec3(.295,.188,.098),clamp(rub*(.39+.33*grit),0.,.72));
      woodBase=mix(woodBase,vec3(.183,.155,.121),clamp(dust*(.17+.32*grit),0.,.43));
      diffuseColor.rgb=woodBase;`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
       roughnessFactor=clamp(roughnessFactor+.17*dust+.11*rub-.23*polish-.08*stain,.28,.99);`);
  };
  return material;
}
