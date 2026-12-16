import * as T from 'three'
import {village} from './koy.js'
import {lantern} from './lamba.js'
import './koy.css'

export function koySahnesi({ses,cikis,ortam=()=>{}}){
 const root=document.createElement('section')
 root.className='gece3d'
 root.innerHTML=`<div class="pus"></div><div class="kapi" hidden>E &ensp; Kapıyı aç</div><div class="rehber">W A S D&ensp; Yürü&ensp; ·&ensp; Fare&ensp; Bak&ensp; ·&ensp; Shift&ensp; Koş&ensp; ·&ensp; F&ensp; Gaz lambası&ensp; ·&ensp; Esc&ensp; Duraklat</div>
 <div class="dur"><small>SARIKUYU&ensp; /&ensp; 1943</small><h2>Gece yürüyüşü</h2><button>Devam et</button><button>Ana menü</button></div>
 <div class="yukle">Sarıkuyu’ya giriliyor…</div>`
 const hint=root.querySelector('.kapi')
 const pause=root.querySelector('.dur'),help=root.querySelector('.rehber'),loading=root.querySelector('.yukle')
 const [resume,exit]=root.querySelectorAll('button')
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 const canvas=renderer.domElement
 root.prepend(canvas)
 renderer.autoClear=false;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.045,130)
 camera.position.set(0,1.64,20.2);camera.rotation.order='YXZ';camera.rotation.x=-.095
 const manager=new T.LoadingManager(),world=village(scene,new T.TextureLoader(manager)),lamp=lantern()
 scene.add(lamp.light)
 const events=new AbortController(),keys=new Set()
 const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:events.signal})
 let opening=false,inside=true
 let active=true,ready=false,locked=false,on=true,t=0,last=0,distance=0,nextStep=0,motion=0
 function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.35,1720/innerWidth))
  renderer.setSize(innerWidth,innerHeight)
 }
 function lock(){
  active=true;pause.hidden=true
  canvas.requestPointerLock?.()?.catch(()=>{})
 }
 function stop(){
  if(!active)return
  active=false;keys.clear();pause.hidden=false;resume.focus()
  if(document.pointerLockElement===canvas)document.exitPointerLock()
 }
 manager.onLoad=()=>{ready=true;loading.remove()}
 function frame(ms){
  const dt=Math.min(.06,(ms-last)*.001);last=ms
  if(!active||!ready)return
  t+=dt
  const down=k=>Number(keys.has(k))
  camera.rotation.y+=(down('ArrowLeft')-down('ArrowRight'))*dt*1.8
  const dir=new T.Vector3(down('KeyD')-down('KeyA'),0,down('KeyS')-down('KeyW')).normalize()
  dir.applyAxisAngle(new T.Vector3(0,1,0),camera.rotation.y).multiplyScalar(dt*(keys.has('ShiftLeft')?4.6:2.4))
  const p=camera.position,x=p.x,z=p.z
  if(world.free(x+dir.x,z))p.x+=dir.x
  if(world.free(p.x,z+dir.z))p.z+=dir.z
  const indoors=p.z>15&&p.z<22&&Math.abs(p.x)<3
  if(inside!==indoors){inside=indoors;ortam(inside?'sorgu-odasi':'gece-koy',{gecis:1})}
  hint.hidden=opening||Math.abs(p.x)>.94||Math.abs(p.z-15)>1.85
  if(opening&&world.door.rotation.y<Math.PI/2){
   world.door.rotation.y=Math.min(Math.PI/2,world.door.rotation.y+dt*2.4)
   if(world.door.rotation.y===Math.PI/2)renderer.shadowMap.needsUpdate=true
  }
  const moved=Math.hypot(x-p.x,z-p.z)
  distance+=moved
  if(distance>nextStep){ses('adim');nextStep=distance+.84}
  motion=T.MathUtils.damp(motion,moved>0?1:0,8,dt)
  const step=Math.sin(distance*3.74)*motion,bob=Math.cos(distance*7.48)*motion
  p.y=1.64+(inside?.06:0)+.026*bob+.005*Math.sin(t*2)
  world.sky.position.copy(p)
  lamp.update(t,bob,step,on,camera.aspect)
  lamp.light.position.set(.26+.06*step,-.38,-.35).applyQuaternion(camera.quaternion).add(p)
  help.style.opacity=t<6?1:0
  renderer.clear();renderer.render(scene,camera);renderer.clearDepth();renderer.render(lamp.scene,lamp.camera)
 }
 return {
  baslat(){
   document.body.append(root);resize();lock();ortam('sorgu-odasi',{gecis:1})
   listen(window,'resize',resize)
   listen(document,'pointerlockchange',()=>{
    const was=locked;locked=document.pointerLockElement===canvas
    if(was&&!locked)stop()
   })
   listen(canvas,'click',lock)
   listen(resume,'click',lock);listen(exit,'click',cikis)
   listen(window,'blur',stop)
   listen(window,'keydown',e=>{
    if(e.code==='Escape'){stop();return}
    if(!active)return
    keys.add(e.code)
    if(e.code==='KeyE'&&!e.repeat&&!hint.hidden&&!opening){
     opening=true;ses('kapi-ac')
    }
    if(e.code==='KeyF'&&!e.repeat){on=!on;ses(on?'dugme':'ufle')}
   })
   listen(window,'keyup',e=>keys.delete(e.code))
   listen(document,'mousemove',e=>{
    if(!active||(!locked&&!(e.buttons&1)))return
    camera.rotation.y-=e.movementX*.0022
    camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-e.movementY*.0022,-1.35,1.35)
   })
   renderer.setAnimationLoop(frame)
  },
  durdur(){
   events.abort();renderer.setAnimationLoop(null)
   if(document.pointerLockElement===canvas)document.exitPointerLock()
   root.remove()
   const resources=new Set()
   for(const s of [scene,lamp.scene])s.traverse(o=>{
    if(o.geometry)resources.add(o.geometry)
    if(o.material){
     resources.add(o.material)
     for(const v of Object.values(o.material))if(v?.isTexture)resources.add(v)
    }
    o.shadow?.dispose()
   })
   for(const r of resources)r.dispose()
   renderer.dispose()
  }
 }
}
