import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {YER,tasMaske,yapiIci} from './yerlesim.js';

const [bx,bz]=YER.bakkal,[ax,az]=YER.yanik;
// Temas kararmaları. Malzemeler, geometri ve gölge haritası sabit kalır.
export function temaslar({mesh,registerMat,registerTex}){
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d',{willReadFrequently:true}),grad=ctx.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'#170f0bef');grad.addColorStop(.48,'#110b08a8');grad.addColorStop(1,'#08050700');
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  const mat=registerMat(new T.MeshBasicMaterial({map:registerTex(new T.CanvasTexture(c),true),transparent:true,depthWrite:false,opacity:.72}));
  const patches=[];
  for(const [x,y,z,w,h] of [
    [-1.52,.064,18.14,3.6,1.95],[2.45,.064,17.9,1.45,3.5],[-2.36,.908,18,.65,.79],
    [-1.08,.922,18.22,.23,.18],[-.56,.908,17.88,.22,.21],[1.15,.048,-1.55,3.9,3.6],
    [7.42+bx,.083,6.98+bz,1.69,3.75],[9.33+bx,.083,9.54+bz,1.78,1.61],
    [-10.69+ax,.064,-6.21+az,2.29,3.38],[-7.65+ax,.064,-5.39+az,1.54,1.03],
    ...[-1,1].flatMap(s=>[[s*2.82,.064,18.5,.69,11],[s*1.54,.064,15.18,4,.62]]),
    ...[[-3.85,2.2],[4.25,3.5],[3.8,13.6],[9.6,-3.3],[-10.2,-14.6],[8.6,-15.2]].map(([x,z])=>[x,.022,z,2.1,1.72])
  ]){
    patches.push(new T.PlaneGeometry(w,h).rotateX(-Math.PI/2).translate(x,y,z));
  }
  mesh(mergeGeometries(patches),mat).renderOrder=1;
  for(const g of patches)g.dispose();
}

// Kenardaki kuru yapraklar. Omurga çizgisi boyunca katlanan geometri, üstünde ince damarlar.
export function yapraklar({mesh,registerMat,registerTex}){
  const c=document.createElement('canvas');c.width=128;c.height=256;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  let seed=101;
  const r=()=>(seed=seed*16807%2147483647)/2147483647;
  const g=ctx.createLinearGradient(0,0,128,0);
  for(const [t,v] of [[0,'#533119'],[.32,'#b87939'],[.5,'#936032'],[.57,'#b9914e'],[1,'#623a19']])g.addColorStop(t,v);
  ctx.fillStyle=g;ctx.fillRect(0,0,128,256);
  for(let j=0;j<11;j++){
    for(const s of [-1,1]){
      ctx.strokeStyle='rgba(235,184,100,.41)';ctx.lineWidth=1.4;
      ctx.beginPath();ctx.moveTo(64,267-j*22);
      ctx.quadraticCurveTo(64+47*s,244-j*22,64+64*s,198-j*22);ctx.stroke();
    }
  }
  ctx.fillStyle='#c9995b';ctx.fillRect(63,0,2,256);
  for(let i=0;i<3600;i++){
    ctx.fillStyle=i%2?'rgba(46,26,8,.24)':'rgba(255,207,105,.15)';
    ctx.fillRect(r()*128,r()*256,r()**5*6+1,r()**5*9+1);
  }
  const material=registerMat(new T.MeshStandardMaterial({map:registerTex(new T.CanvasTexture(c),true),
    roughness:.59,side:T.DoubleSide,vertexColors:true}));
  const xyz=[],uv=[],rgb=[],ix=[];
  function leaf(x,z,y,len,angle,tint,bend){
    const a=Math.cos(angle),b=Math.sin(angle),offset=xyz.length/3;
    for(let k=0;k<7;k++){
      const t=k/6,edge=Math.sin(t*Math.PI)**.77*(k%2?.25:.21)+.004;
      for(const s of [-1,0,1]){
        const l=len*t,w=len*(s*edge+.038*Math.sin(t*4.5)),shade=tint*(.78+.22*r());
        xyz.push(x+a*l-b*w,y+len*(edge*Math.abs(s)*.32+bend*t*t+.017*Math.sin(k*2.1+s)),z+b*l+a*w);
        uv.push(.5+s*.5,t);rgb.push(shade,shade*.87,shade*.74);
        const v=offset+k*3+s+1;
        if(k&&s<1)ix.push(v-3,v-2,v,v,v-2,v+1);
      }
    }
  }
  for(const [ax,az] of [[-4.5,8.4],[8.2,3.6],[-3.75,2.2],[-8.4,-12.4],[-7.4,-14.2],[-9.6,-14.4],[3.8,13.6],[-2.3,13.4],[9.4,-3.4],[1.91,-.58],[8.4,-15],[-10,-14.4],[-15,-16],[17.4,12.4],[-17.6,12.2],[3,-18]]){
    for(let j=0;j<44;j++){
      const a=r()*6.28,d=.14+r()**2*2.4,x=ax+Math.cos(a)*d,z=az+Math.sin(a)*d;
      if(yapiIci(x,z,-.2))continue;
      leaf(x,z,tasMaske(x,z)>.4?.036:.009,.056+r()*.111,r()*6.28,.37+r()*.65,r()*.18);
    }
  }
  const geo=new T.BufferGeometry();
  for(const [name,values,n] of [['position',xyz,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(name,new T.Float32BufferAttribute(values,n));
  geo.setIndex(ix);geo.computeVertexNormals();
  mesh(geo,material).receiveShadow=true;
}
