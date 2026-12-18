import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ruzgarUygula} from './shaderler.js';

// İnce yapraklar ve tohum başakları tek bir atlası ve bir çizim çağrısını paylaşır.
function ibreDokusu(registerTex,rand){
  const c=document.createElement('canvas');c.width=c.height=512;
  const b=c.getContext('2d');
  function twig(x,y,u,v,w,col){
    b.strokeStyle=col;b.lineWidth=w;b.beginPath();b.moveTo(x,y);b.lineTo(u,v);b.stroke();
  }
  twig(255,514,256,35,9,'#534b32');
  for(let j=0;j<43;j++){
    const side=j%2?1:-1,y=485-10.6*j;
    const x=255+side*(37+(y/512)*160)*(.72+rand()*.42);
    const h=y-42-rand()*33;
    twig(256,y,x,h,3,'#5c5a3c');
    for(let k=0;k<60;k++){
      const t=k/60,px=256+(x-256)*t,py=y+(h-y)*t;
      twig(px,py,px+side*(6+rand()*20),py-(k%2?1:-1)*(4+rand()*28),1.6+rand()*2,
        ['#848967','#49573a','#596147','#3a4832'][k%4]);
    }
  }
  return registerTex(new T.CanvasTexture(c),true);
}

export function peyzaj({mats,mesh,batch,path,registerMat,registerTex,uniforms}){
  let seed=1907;
  const r=()=>(seed=seed*16807%2147483647)/2147483647;
  const ot=mats.ot;
  ruzgarUygula(ot,uniforms);
  const points=[],tex=[],rgb=[],indices=[];
  function blade(x,z,height,lean,width,angle,tone){
    const a=Math.cos(angle),b=Math.sin(angle),base=points.length/3;
    for(let row=0;row<3;row++){
      const t=row*.5,w=width*[1,.71,.016][row],offset=t*t*lean;
      const brightness=tone*(.32+.68*t);
      for(const side of [-1,1]){
        points.push(x+a*offset-side*b*w,height*t-.009,z+b*offset+side*a*w);
        tex.push(side<0?0:1,t);
        rgb.push(brightness,brightness*(1.03-.12*tone),brightness*.85);
      }
    }
    for(const k of [0,2])indices.push(base+k,base+k+1,base+k+2,base+k+2,base+k+1,base+k+3);
  }
  const clear=(x,z)=>Math.abs(x)<3.2&&z>14.7||x>4&&x<10.58&&z>4.35&&z<10.9||
    x>-11.67&&x<-4.14&&z>-9.44&&z<-2.95||Math.abs(x-1.15)<1.3&&Math.abs(z+1.55)<1.3;
  for(let j=0;j<4550;j++){
    const x=r()*42-21,z=r()*48-24;
    if(clear(x,z)||Math.abs(x-path(z))<2.04+r()*.34||Math.abs(z+path(x))<2.08+r()*.35)continue;
    const h=.09+r()**2*.4,tone=.52+r()*.68;
    for(let k=0;k<7;k++)blade(x+r()*.14,z+r()*.14,h*(.5+r()*.69),.03+h*r()*.61,.006+r()*.013,r()*6.28,tone);
  }
  // Yol kenarındaki seyrek kümeler, kırık taşlar ve yapraklar
  for(let j=0;j<590;j++){
    const z=r()*42-21,x=path(z)+(j%2?-1:1)*(1.98+r()*.83);
    if(clear(x,z)||Math.abs(z+path(x))<2.17)continue;
    const size=.019+r()**3*.11;
    const rock=new T.DodecahedronGeometry(size,0);
    rock.scale(.62+r(),.28+r()*.42,1.3);
    batch(rock,mats.cakil,x,.006,z,r()*.43,r()*6,.15);
    if(j%3===0)for(let k=0;k<15;k++)blade(x+.12*r(),z+.1*r(),.08+.32*r(),.06+.17*r(),.009,k*2.4,.46+r()*.55);
  }
  // Duvar, tekerlek ve çit diplerinde daha uzun kalan ayrık otları.
  for(const [cx,cz,length,xStep] of [[-2.72,7.29,4.95,0],[-2.85,2.3,1.8,0],[2.83,-6.82,4.95,0],[2.84,-16.22,4.67,0],[3.26,5.07,1.33,0],[3.21,9.46,1.72,0],[-2.23,13.98,1.43,1],[-3.8,-4.07,1.32,0],[-3.76,-8.37,1.6,0]]){
    for(let j=0;j<length*9;j++){
      const d=(r()-.5)*length;
      const x=cx+(xStep?d:(r()-.5)*.71),z=cz+(xStep?(r()-.5)*.5:d);
      const spread=.124+r()**1.5*.43;
      for(let k=0;k<13;k++){
        const a=k*2.4,offset=r()*.102;
        blade(x+Math.cos(a)*offset,z+Math.sin(a)*offset,spread*(.41+r()*.69),spread*(.2+r()*.64),.006+r()*.012,a,.85+r()*.97);
      }
      if(j%3===0){
        const h=spread*1.24;
        blade(x,z,h,.06,.005,.4,1.73);
        for(let k=0;k<5;k++)blade(x+.05,z+.024,h*(1-.053*k),.012,.008,k*1.45,1.45);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);g.computeVertexNormals();
  const field=mesh(g,ot);field.receiveShadow=true;

  const pine=registerMat(new T.MeshLambertMaterial({map:ibreDokusu(registerTex,r),color:0x7f9387,alphaTest:.34,side:T.DoubleSide}));
  const pp=[],uv=[],ii=[];
  for(let j=0;j<145;j++){
    const a=j*2.4,d=25.5+r()*19,x=Math.cos(a)*d,z=Math.sin(a)*d,h=5.2+r()*8.5;
    batch(new T.CylinderGeometry(.045,.24,h*.96,7),mats.kabuk,x,h*.48,z);
    for(let k=0;k<32;k++){
      const t=k/32,angle=k*2.4+j,y=h*(.99-.66*t),u=Math.cos(angle),v=Math.sin(angle);
      const len=h*(.038+.17*t)*(.87+.3*r()),w=len*.66,idx=pp.length/3;
      for(const e of [-1,1]){
        pp.push(x+e*v*w*.46,y,z-e*u*w*.46,x+len*u+e*v*w,y-len*.82,z+len*v-e*u*w);
        uv.push(e<0?0:1,0,e<0?0:1,1);
      }
      ii.push(idx,idx+1,idx+2,idx+2,idx+1,idx+3);
    }
  }
  const branches=new T.BufferGeometry();
  branches.setAttribute('position',new T.Float32BufferAttribute(pp,3));
  branches.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  branches.setIndex(ii);branches.computeVertexNormals();
  mesh(branches,pine);
}

// Temas kararmaları. Malzemeler, geometri ve gölge haritası sabit kalır.
export function temaslar({mesh,registerMat,registerTex}){
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'#170f0bef');grad.addColorStop(.48,'#110b08a8');grad.addColorStop(1,'#08050700');
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  const mat=registerMat(new T.MeshBasicMaterial({map:registerTex(new T.CanvasTexture(c),true),transparent:true,depthWrite:false,opacity:.72}));
  const patches=[];
  for(const [x,y,z,w,h] of [
    [-1.52,.064,18.14,3.6,1.95],[2.45,.064,17.9,1.45,3.5],[-2.36,.908,18,.65,.79],
    [-1.08,.922,18.22,.23,.18],[-.56,.908,17.88,.22,.21],[1.15,.048,-1.55,3.9,3.6],
    [5.15,.081,9.65,1.86,1.9],[7.42,.083,6.98,1.69,3.75],[9.33,.083,9.54,1.78,1.61],
    [-10.69,.064,-6.21,2.29,3.38],[-7.65,.064,-5.39,1.54,1.03],
    ...[-1,1].flatMap(s=>[[s*2.82,.064,18.5,.69,11],[s*1.54,.064,15.18,4,.62]]),
    ...[[-3.85,2.2],[4.25,3.5],[-4.1,-10.5],[3.8,13.6],[-10.8,-1.2],[10.8,1.2]].map(([x,z])=>[x,.022,z,2.1,1.72])
  ]){
    patches.push(new T.PlaneGeometry(w,h).rotateX(-Math.PI/2).translate(x,y,z));
  }
  mesh(mergeGeometries(patches),mat).renderOrder=1;
  for(const g of patches)g.dispose();
}

// Kenardaki kuru yapraklar. Omurga çizgisi boyunca katlanan geometri, üstünde ince damarlar.
export function yapraklar({mesh,registerMat,registerTex,path}){
  const c=document.createElement('canvas');c.width=128;c.height=256;
  const ctx=c.getContext('2d');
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
  for(const [ax,az] of [[-2.5,8.82],[2.55,6.07],[-3.75,2.2],[4.25,3.5],[-4,-10.5],[3.8,13.6],[-2.3,14.1],[-3.47,-4.32],[1.91,-.58],[-5.38,-12.3]]){
    for(let j=0;j<30;j++){
      const a=r()*6.28,d=.14+r()**2*1.64,x=ax+Math.cos(a)*d,z=az+Math.sin(a)*d;
      const edge=Math.min(Math.abs(x-path(z)),Math.abs(z+path(x)));
      if(z>14.63||x>4.04&&z>4.42&&z<10.9||x<-4.28&&z<-3&&z>-9.3)continue;
      leaf(x,z,edge<2.14?.033:.009,.056+r()*.111,r()*6.28,.37+r()*.65,r()*.18);
    }
  }
  const geo=new T.BufferGeometry();
  for(const [name,values,n] of [['position',xyz,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(name,new T.Float32BufferAttribute(values,n));
  geo.setIndex(ix);geo.computeVertexNormals();
  mesh(geo,material).receiveShadow=true;
}
