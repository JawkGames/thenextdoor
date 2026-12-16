import * as T from 'three'
import a from '../../varliklar/gorsel/portre/abdullah.webp'
import b from '../../varliklar/gorsel/portre/fadime.webp'
import c from '../../varliklar/gorsel/portre/arif.webp'

export function office({scene,loader,box,cyl,mesh,block,wood,plaster,dark,ridge}){
 const basic=(color,metalness=0)=>new T.MeshStandardMaterial({color,metalness,roughness:.62})
 const brass=basic(0xc28a48,.54),oak=basic(0x43281a),paper=basic(0xe6cb94),green=basic(0x18332c)
 const red=basic(0x992421),black=basic(0x131414)
 function label(text,w,h,x,y,z,ink='#e7c893',bg='#22241c'){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=Math.round(1024*h/w)
  const ctx=canvas.getContext('2d')
  ctx.fillStyle=bg;ctx.fillRect(0,0,1024,canvas.height)
  ctx.strokeStyle=ctx.fillStyle=ink;ctx.lineWidth=5;ctx.strokeRect(10,10,1004,canvas.height-20)
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold '+Math.min(canvas.height*.57,1550/text.length)+'px Georgia'
  ctx.fillText(text,512,canvas.height*.53,954)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map}),x,y,z)
 }
 // Dış duvarlar, pencere açıklıkları ve ahşap lambri
 box(wood,0,.025,18.5,6,.08,7)
 box(wood,0,3.27,18.5,6.42,.17,7.35);ridge(0,3.42,18.5,6,7)
 box(plaster,0,1.62,22,6,3.24,.21);block(0,22,6,.21)
 for(const s of [-1,1]){
  box(plaster,3*s,1.62,18.5,.2,3.24,7);block(3*s,18.5,.2,7)
  box(wood,2.87*s,.56,18.5,.09,1.1,7)
  box(oak,2.81*s,1.1,18.5,.14,.08,7)
  const x=s*1.85
  block(x,15,2.3,.2)
  box(wood,x,.54,15,2.3,1.08,.21);box(plaster,x,2.92,15,2.3,.58,.21)
  for(const k of [-1,1]){
   box(plaster,x+k*.93,1.85,15,.44,1.56,.2)
   box(wood,x+k*.72,1.86,15,.11,1.62,.31)
   box(wood,x,1.86+k*.78,15,1.61,.12,.36)
  }
  for(const j of [-1,0,1])box(wood,x+j*.35,1.85,15,.046,1.46,.1)
  for(const y of [1.59,2.1])box(wood,x,y,15,1.46,.05,.1)
  box(wood,s*.71,1.24,15,.14,2.48,.32)
  box(wood,s*2.77,1.6,15.18,.18,3.2,.2)
 }
 for(let z=15.5;z<22;z+=1.55)box(wood,0,3.1,z,6,.21,.17)
 box(plaster,0,2.84,15,1.4,.78,.2);box(wood,0,2.45,15,1.66,.16,.36)
 label('MÜFETTİŞLİK',1.13,.26,0,2.77,15.12)
 // Kapı menteşesi dışarı doğru açılır.
 const hinge=new T.Group();scene.add(hinge);hinge.position.set(-.65,0,15)
 function panel(m,x,y,z,w,h,d){
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),m)
  o.castShadow=true;o.position.set(x,y,z);hinge.add(o)
 }
 panel(wood,.65,1.22,0,1.3,2.4,.092)
 for(const s of [-1,1]){
  for(const x of [.11,.65,1.19])panel(oak,x,1.22,s*.056,.115,2.38,.035)
  for(const y of [.18,1.08,2.26])panel(oak,.65,y,s*.06,1.27,.14,.04)
  panel(brass,1.17,1.07,s*.09,.09,.28,.03)
  panel(brass,1.1,1.11,s*.14,.22,.035,.07)
 }
 // Müfettişin masası
 const dx=-1.64,dz=18.14
 box(wood,dx,.85,dz,2.24,.12,1.03);block(dx,dz,2.24,1.03)
 box(wood,dx,.55,dz+.404,1.17,.56,.09)
 box(green,dx,.916,dz+.08,1.18,.012,.69)
 for(const s of [-1,1]){
  const x=dx+s*.81
  box(oak,x,.45,dz,.51,.79,.88)
  for(const y of [.23,.46,.69]){
   box(wood,x,y,dz+.45,.47,.205,.054);box(brass,x,y,dz+.49,.15,.038,.048)
  }
 }
 for(let i=0;i<6;i++){
  box(paper,dx+.12*Math.sin(i*3.4),.927+i*.003,dz+.12,.29,.003,.39,0,i*.35)
 }
 for(let i=0;i<4;i++)box(i%2?oak:green,-2.42,.96+i*.08,18,.32,.078,.42,0,.12*i)
 cyl(black,-1.18,.99,18.25,.056,.074,.14)
 box(black,-1.37,.95,18.39,.014,.012,.21,0,.6)
 // Yeşil camlı masa lambası
 cyl(brass,-.89,.945,18,.12,.16,.06);cyl(brass,-.89,1.17,18,.017,.026,.44)
 box(brass,-.89,1.38,18,.38,.023,.034)
 const shade=new T.MeshStandardMaterial({color:0x155c3c,emissive:0x0c4827,roughness:.25})
 const lamp=mesh(new T.CylinderGeometry(.121,.121,.373,32,1,false,0,Math.PI),shade,-.89,1.375,18.09)
 lamp.rotation.z=Math.PI/2
 box(new T.MeshBasicMaterial({color:0xffedb5}),-.89,1.364,18.09,.35,.014,.2)
 const light=new T.PointLight(0xffb45c,4.7,4.6)
 light.position.set(-.91,1.29,18.13);scene.add(light)
 // Dosya dolabı ve panodaki köylü fotoğrafları
 box(wood,2.46,.56,17.88,.71,1.04,2.45);block(2.46,17.88,.71,2.45)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  const y=.25+j*.32,z=17+i*.58
  box(oak,2.073,y,z,.08,.29,.54);box(brass,2.016,y,z,.04,.05,.18)
 }
 box(wood,2.78,2.04,17.88,.14,1.53,2.64)
 for(const [i,url] of [a,b,c].entries()){
  const z=17.16+i*.72,y=2.14-(i%2)*.31
  box(paper,2.69,y,z,.02,.61,.49)
  const map=loader.load(url);map.colorSpace=T.SRGBColorSpace
  mesh(new T.PlaneGeometry(.42,.48),new T.MeshBasicMaterial({map,color:0xb49876,transparent:true}),2.67,y+.025,z).rotation.y=-Math.PI/2
  box(red,2.64,y+.26,z,.055,.044,.044)
 }
 label('SARIKUYU   •   1943',1.25,.28,-1.6,.62,18.61)
 return hinge
}
