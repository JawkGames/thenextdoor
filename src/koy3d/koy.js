import {office} from './ofis.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const files=import.meta.glob('./*.webp',{eager:true,query:'?url',import:'default'})
const V=T.Vector3, pi=Math.PI
export function village(scene,loader){
 let seed=1943
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const walls=[], batches=new Map()
 function block(x,z,w,d){walls.push([x,z,w/2+.29,d/2+.29])}
 function tex(name,repeat=1,color=false){
  const t=loader.load(files['./'+name+'.webp'])
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.repeat.setScalar(repeat);t.anisotropy=2
  if(color)t.colorSpace=T.SRGBColorSpace
  return t
 }
 function surface(name,color,repeat=1,roughness=.86){
  const m=new T.MeshStandardMaterial({color,map:tex(name+'_Diffuse',repeat,true),normalMap:tex(name+'_nor_gl',repeat),roughness})
  if(files['./'+name+'_Rough.webp'])m.roughnessMap=tex(name+'_Rough',repeat)
  return m
 }
 const plaster=surface('damaged_plaster',0xb7aaa0),wood=surface('old_planks_02',0x624736),roof=surface('clay_roof_tiles',0x795548)
 const stone=surface('old_stone_wall',0x999383),dark=new T.MeshStandardMaterial({color:0x211a16})
 const lit=new T.MeshBasicMaterial({color:0xffad54}),glass=new T.MeshStandardMaterial({color:0x14232a,roughness:.19})
 function mesh(g,m,x=0,y=0,z=0){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o
 }
 function batch(g,m,x,y,z,rx=0,ry=0,rz=0){
  g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
  if(!batches.has(m))batches.set(m,[])
  batches.get(m).push(g)
 }
 function box(m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv
  for(let i=0;i<24;i++)uv.setXY(i,uv.getX(i)*(i<8?d:w)/2.6,uv.getY(i)*(i>=8&&i<16?d:h)/2.6)
  batch(g,m,x,y,z,rx,ry,rz)
 }
 function cyl(m,x,y,z,a,b,h,n=16){batch(new T.CylinderGeometry(a,b,h,n),m,x,y,z)}
 const sky=mesh(new T.SphereGeometry(95,64,32,0,2*pi,0,pi/2),new T.MeshBasicMaterial({map:tex('gece',1,true),side:T.BackSide,fog:false,depthWrite:false}))
 sky.renderOrder=-1
 scene.background=new T.Color(0x344d59)
 scene.fog=new T.FogExp2(0x344d59,.041)
 scene.add(new T.HemisphereLight(0x9dc6ef,0x67564b,.68))
 const moon=new T.DirectionalLight(0xb0d8ff,1.85)
 moon.position.set(-9,15,-19);moon.castShadow=true
 Object.assign(moon.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:.2,far:70})
 moon.shadow.mapSize.set(2048,2048);moon.shadow.normalBias=.035
 scene.add(moon)
 const floor=mesh(new T.PlaneGeometry(130,130),surface('forest_ground_04',0x978c79,34))
 floor.rotation.x=-pi/2;floor.receiveShadow=true
 const road=surface('cobblestone_floor_08',0x99938a,1,.42)
 road.transparent=true;road.vertexColors=true
 const path=z=>Math.sin((z-7)*.23)*.78
 function lane(cross){
  const g=new T.PlaneGeometry(6,60,32,180),p=g.attributes.position,colors=[]
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=-p.getY(i)
   colors.push(1,1,1,T.MathUtils.clamp((2.25-Math.abs(x)+rand()*.6)*1.7,0,1))
   p.setXYZ(i,x+path(z),-z,cross?.008:.015)
   g.attributes.uv.setXY(i,x/3,z/3)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,4));g.rotateX(-pi/2)
  if(cross)g.rotateY(pi/2)
  mesh(g,road).receiveShadow=true
 }
 lane(false);lane(true)
 function warm(x,y,z,power){
  const l=new T.PointLight(0xff8a38,power,6);l.position.set(x,y,z);scene.add(l)
 }
 function ridge(x,y,z,w,d){
  const angle=.49,s=w*.5+.48
  for(const side of [-1,1]){
   box(roof,x+side*s/2,y+(s/2-.48)*Math.tan(angle),z,s/Math.cos(angle),.18,d+.94,0,0,-side*angle)
   box(wood,x+side*s,y-.29,z,.14,.22,d+1)
  }
  box(wood,x,y+w*.27,z,.17,.16,d+1)
  for(let i=0;i<9;i++)box(wood,x,y+.12+i*w*.029,z,w*(1-i/9),w*.032,d)
 }
 function house(x,z,levels,w=6,d=5){
  const h=levels*2.85,front=z+d/2
  block(x,z,w+.35,d+.55)
  box(stone,x,1.42,z,w,2.84,d)
  if(levels===2)box(plaster,x,4.25,z,w+.36,2.85,d+.36)
  for(let i=0;i<levels;i++){
   const a=w/2+i*.18,b=d/2+i*.18,y=i*2.85
   for(const s of [-1,1]){
    for(const t of [-1,1])box(wood,x+s*a,y+1.42,z+t*b,.18,2.85,.18)
    box(wood,x+s*a,y+2.72,z,.23,.24,2*b+.2)
    box(wood,x,y+2.72,z+s*b,2*a,.24,.23)
    if(i)box(wood,x+s*1.03,y+1.4,z+b,.15,2.8,.14)
    for(const side of [true,false]){
     const X=x+s*(side?a+.04:w*.29),Z=z+(side?0:b+.04),Y=y+1.55
     const on=rand()<.31
     function panel(m,u,v,f,width,height,depth){
      if(side)box(m,X+s*f,Y+v,Z+u,depth,height,width)
      else box(m,X+u,Y+v,Z+f,width,height,depth)
     }
     panel(wood,0,0,0,1.19,1.57,.14)
     panel(on?lit:glass,0,0,.08,.95,1.31,.04)
     panel(wood,0,0,.12,.068,1.4,.06)
     for(const t of [-1,1])panel(wood,0,t*.22,.12,1,.052,.05)
     panel(wood,0,-.78,.09,1.42,.12,.34)
     if(!side)panel(wood,.84,0,.01,.44,1.53,.09)
    }
   }
  }
  box(dark,x,1.14,front+.05,1.51,2.32,.19)
  box(wood,x,1.06,front+.16,1.21,2.12,.1)
  for(let j=-2;j<=2;j++)box(dark,x+j*.23,1.05,front+.22,.016,2,.02)
  for(const y of [.36,1.78])box(dark,x,y,front+.24,1.17,.08,.03)
  box(stone,x,.09,front+.32,1.8,.18,.79)
  box(roof,x,2.53,front+.43,2,.13,1.08,.23)
  box(stone,x+w*.27,h+.85,z-.73,.67,2.65,.7)
  box(wood,x+w*.27,h+2.18,z-.73,.8,.16,.85)
  ridge(x,h,z,w+(levels-1)*.36,d+(levels-1)*.36)
 }
 for(const s of [-1,1]){
  house(s*7,8,s<0?2:1)
  house(s*8,-6,s<0?1:2,7)
  house(s*6.6,-16,2)
  house(s*8,19,2,7)
  for(const z of [-16,-6,7,17])house(16*s,z,rand()<.55?2:1)
 }
 house(0,-24,2,8);const door=office({scene,loader,box,cyl,mesh,block,wood,plaster,dark,ridge})
 warm(-3.65,1.9,8,14);warm(5.95,2,-2.9,22)
 // Meydan kuyusu
 const wx=1.45,wz=-1.6
 block(wx,wz,2.2,2.2)
 for(let i=0;i<16;i++){
  const a=i*pi/8
  box(stone,wx+Math.sin(a),.49,wz+Math.cos(a),.42,.98,.29,0,a)
  box(stone,wx+Math.sin(a),1,wz+Math.cos(a),.45,.15,.42,0,a)
 }
 cyl(dark,wx,.75,wz,.9,.9,.05,32)
 for(const s of [-1,1])box(wood,wx+s,1.72,wz,.16,2.45,.16)
 ridge(wx,2.82,wz,2.4,1.55)
 box(wood,wx,2,wz,2.7,.14,.14);cyl(wood,wx,1.52,wz,.024,.024,.92)
 cyl(lit,wx-.83,1.93,wz+.63,.095,.1,.25);warm(wx-.83,1.92,wz+.8,21)
 // Minare
 const mx=5,mz=-22
 block(mx,mz,2,2)
 cyl(plaster,mx,6,mz,.74,1.18,12)
 cyl(stone,mx,10,mz,1.27,.76,.69)
 cyl(plaster,mx,12,mz,.59,.65,4)
 for(let i=0;i<18;i++)cyl(wood,mx+1.1*Math.cos(i*pi/9),10.69,mz+1.1*Math.sin(i*pi/9),.04,.04,.84,6)
 cyl(wood,mx,11.1,mz,1.24,1.24,.12);cyl(roof,mx,15.6,mz,.02,.82,3.4)
 // Çitler
 for(const s of [-1,1])for(const z of [7.3,-7,18,-16]){
  const x=s*3.15
  block(x,z,.16,5)
  for(let i=0;i<12;i++)box(wood,x,.48,z-2.4+i*.43,.11,.89+rand()*.47,.31,rand()*.15)
  for(const y of [.32,.78])box(wood,x-s*.09,y,z,.1,.12,5.2)
 }
 // Meydan levhası
 const sign=document.createElement('canvas');sign.width=512;sign.height=128
 const ink=sign.getContext('2d')
 ink.fillStyle='#302b22';ink.fillRect(0,0,512,128)
 ink.strokeStyle=ink.fillStyle='#e2d3b2';ink.lineWidth=4;ink.strokeRect(9,9,494,110)
 ink.font='bold 77px Georgia';ink.textAlign='center';ink.fillText('SARIKUYU',256,91)
 for(let i=0;i<4600;i++){
  ink.fillStyle=i%4?'#00000034':'#dfcf9c18'
  ink.fillRect(rand()*512,rand()*128,rand()*16,rand()*3)
 }
 const paint=new T.CanvasTexture(sign);paint.colorSpace=T.SRGBColorSpace
 box(wood,-2.87,.93,8.7,.13,1.86,.15)
 box(wood,-2.87,1.6,8.7,1.72,.47,.1,0,.38)
 mesh(new T.PlaneGeometry(1.66,.41),new T.MeshStandardMaterial({map:paint}),-2.83,1.6,8.79).rotation.y=.38
 block(-2.87,8.7,.2,.2)
 // Telgraf hattı
 for(let z=-22;z<=22;z+=11){
  const x=-3.36
  cyl(wood,x,3.7,z,.087,.16,7.4);block(x,z,.28,.28)
  box(wood,x,7,z,1.8,.13,.15)
  for(const dx of [-.72,0,.72]){
   cyl(glass,x+dx,7.2,z,.09,.09,.31)
   if(z<22)batch(new T.TubeGeometry(new T.QuadraticBezierCurve3(new V(x+dx,7.29,z),new V(x+dx,5.25,z+5.5),new V(x+dx,7.29,z+11)),16,.019,4),dark,0,0,0)
  }
 }
 vegetate()
 function vegetate(){
  const leaf=new T.MeshBasicMaterial({color:0x0b171b,side:T.DoubleSide})
  const grass=new T.MeshLambertMaterial({color:0x665f39,side:T.DoubleSide})
  const blades=[],needles=[]
  function tuft(buffer,x,y,z,r,h,count){
   for(let j=0;j<count;j++){
    const a=rand()*pi*2,b=Math.cos(a),c=Math.sin(a),w=r*(h<0?.49:.08+rand()*.18)
    buffer.push(x-c*w,y,z+b*w,x+c*w,y,z-b*w,x+b*r,y+h*(.5+rand()),z+c*r)
   }
  }
  for(let j=0;j<6800;j++){
   const x=rand()*46-23,z=rand()*54-27
   if(Math.abs(x)<3.2&&z>14.8)continue
   if(Math.abs(x-path(z))<2+rand()*.7||Math.abs(z+path(x))<2.3)continue
   tuft(blades,x,0,z,.15,.08+rand()*.38,7)
  }
  function branch(p,dir,r,n){
   const end=p.clone().add(dir)
   const g=new T.CylinderGeometry(r*.56,r,dir.length(),6)
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),dir.clone().normalize()))
   const mid=p.clone().lerp(end,.5)
   batch(g,wood,mid.x,mid.y,mid.z)
   if(n)for(const side of [-1,1]){
    const d=dir.clone().multiplyScalar(.66).add(new V(side*dir.length()*(.24+rand()*.4),rand()*.33,(rand()-.5)*dir.length()))
    branch(end,d,r*.63,n-1)
   }
  }
  for(const [x,z] of [[-3.8,2],[4.3,3.6],[-4,-11],[3.7,14],[-11,-1],[11,1]]){
   branch(new V(x,0,z),new V(rand()-.5,2.7,0),.31,6);block(x,z,.43,.43)
  }
  for(let j=0;j<160;j++){
   const a=j*2.4,r=23+rand()*20,x=Math.cos(a)*r,z=Math.sin(a)*r,h=6+rand()*11
   cyl(wood,x,h*.45,z,.05,.28,h*.9,6)
   for(let i=1;i<11;i++)tuft(needles,x,h*(1-i*.064),z,h*.018*i,-h*.16,14)
  }
  for(const [points,m] of [[blades,grass],[needles,leaf]]){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();mesh(g,m)
  }
 }
 for(const [m,parts] of batches){
  const obj=mesh(mergeGeometries(parts),m);obj.castShadow=obj.receiveShadow=true
  for(const g of parts)g.dispose()
 }
 return {sky,door,free:(x,z)=>{
  if(Math.abs(z-15)<.39&&Math.abs(x)<.8&&door.rotation.y<1.48)return false
  if(door.rotation.y>1.48&&x>-.99&&x<-.32&&z<15.28&&z>13.42)return false
  return Math.abs(x)<21&&Math.abs(z)<23&&!walls.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
 }}
}
