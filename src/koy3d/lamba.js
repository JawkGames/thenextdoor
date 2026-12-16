import {hand} from './el.js'
import * as T from 'three'
export function lantern(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.01,3),rig=new T.Group()
 scene.add(rig)
 const metal=(color,metalness=.54,roughness=.35)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const iron=metal(0x46382b),gold=metal(0xb58448)
 function put(g,m,x=0,y=0,z=0,parent=rig){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o
 }
 function turn(profile,m){
  return put(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),48),m)
 }
 function wire(coords,r,m){
  return put(new T.TubeGeometry(new T.CatmullRomCurve3(coords.map(p=>new T.Vector3(...p))),32,r,9),m)
 }
 const grip=new T.Group();scene.add(grip)
 hand(grip)
 wire([[-.092,-.165,0],[-.108,-.09,0],[-.073,-.014,0],[0,0,0],[.073,-.014,0],[.108,-.09,0],[.092,-.165,0]],.0038,gold)
 turn([[0,-.35],[.079,-.35],[.084,-.342],[.082,-.333],[.072,-.33],[.074,-.31],[.067,-.294],[.042,-.285],[.04,-.27],[0,-.27]],iron)
 turn([[0,-.153],[.075,-.153],[.077,-.144],[.052,-.128],[.051,-.108],[.04,-.101],[.046,-.092],[.044,-.086],[.013,-.08],[0,-.08]],iron)
 for(const [y,r] of [[-.34,.083],[-.31,.074],[-.286,.055],[-.272,.04],[-.15,.076],[-.128,.053],[-.091,.046]]){
  put(new T.TorusGeometry(r,.0026,8,48),gold,0,y).rotation.x=Math.PI/2
 }
 for(const s of [-1,1]){
  wire([[s*.053,-.311,0],[s*.094,-.27,0],[s*.094,-.153,0],[s*.08,-.115,0],[s*.043,-.112,0]],.012,iron)
  put(new T.SphereGeometry(.008),gold,s*.094,-.165,.01)
  wire([[s*.06,-.29,.01],[s*.045,-.25,.054],[-s*.035,-.17,.044],[-s*.049,-.147,0]],.0023,iron)
 }
 const glass=new T.MeshPhongMaterial({color:0xffd499,transparent:true,opacity:.16,specular:0xffffff,shininess:38,side:T.DoubleSide,depthWrite:false})
 turn([[.038,-.284],[.058,-.266],[.065,-.246],[.063,-.222],[.046,-.15]],glass)
 const flame=turn([[0,-.271],[.013,-.263],[.016,-.247],[.01,-.223],[0,-.191]],new T.MeshBasicMaterial({color:0xfff6c2,side:T.DoubleSide}))
 flame.geometry.translate(0,.27,0);flame.position.y=-.27
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [p,a] of [[0,1],[.14,.84],[.37,.31],[.7,.054],[1,0]])gradient.addColorStop(p,'rgba(255,145,40,'+a+')')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
 const glow=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),blending:T.AdditiveBlending,depthWrite:false}))
 rig.add(glow);glow.position.set(0,-.232,.068);glow.scale.set(.34,.39,1)
 const fire=new T.PointLight(0xff9238,.15,.63);fire.position.set(0,-.225,.04);rig.add(fire)
 const rim=new T.DirectionalLight(0xb4dfff,2.3);rim.position.set(-1,2,-1)
 scene.add(rim,new T.HemisphereLight(0xadd7fe,0xffaa76,.85))
 const light=new T.PointLight(0xff963f,13,8)
 function update(t,bob,step,on,aspect){
  if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
  const flicker=1+.037*Math.sin(t*17)+.026*Math.cos(t*29)+.04*Math.sin(t*5)
  grip.position.set(Math.min(.39,aspect*.227)+step*.016,-.014+bob*.018+Math.sin(t*1.9)*.004,-.706)
  rig.position.copy(grip.position);rig.rotation.z=-.067*step+.018*Math.sin(t*2);rig.rotation.y=-.32
  glow.visible=flame.visible=on;flame.scale.y=flicker
  glow.material.opacity=1.08*flicker;fire.intensity=on?.146*flicker:0;light.intensity=on?17*flicker:0
 }
 return {scene,camera,update,light}
}
