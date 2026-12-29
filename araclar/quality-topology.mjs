// Actual WebGL shader topology: the world materials must retain their existing
// shader cache keys through LOW -> ULTRA -> LOW, while effect passes change.
import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {chromium} from 'playwright';
const server=await createServer({server:{host:'127.0.0.1',port:5292}});await server.listen();
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try{
 const page=await browser.newPage({viewport:{width:160,height:120}});
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE.WebGLProgram|Shader Error/.test(m.text()))errors.push(m.text());});
 await page.goto('http://127.0.0.1:5292/araclar/quality-topology-fixture.html');
 const r=await page.evaluate(async()=>{
  const T=await import('/node_modules/.vite/deps/three.js'),{renderSistemiKur}=await import('/src/koy3d/render.js'),{presetUygula}=await import('/src/koy3d/ayarlar.js');
  const scene=new T.Scene();scene.background=new T.Color(0x31435a);scene.fog=new T.FogExp2(0x31353a,.005);
  const camera=new T.PerspectiveCamera(45,1,.05,30);camera.position.set(0,2,5);camera.lookAt(0,.2,0);
  const moon=new T.DirectionalLight(0xc9e2ff,2);moon.position.set(-3,5,2);moon.castShadow=true;scene.add(moon,moon.target,new T.AmbientLight(0xffffff,.45));
  const spot=new T.SpotLight(0xffc88a,12,8,1,.6,1.5);spot.position.set(2,4,2);scene.add(spot,spot.target);
  const materials=[];
  for(let i=0;i<8;i++){
   const mat=i%2?new T.MeshPhysicalMaterial({color:new T.Color().setHSL(i/8,.6,.5),clearcoat:.5,roughness:.3}):new T.MeshStandardMaterial({color:new T.Color().setHSL(i/8,.7,.5),metalness:i/8,roughness:.4});
   const mesh=new T.Mesh(new T.SphereGeometry(.33,12,8),mat);mesh.position.set((i%4-1.5)*.66,Math.floor(i/4)*.75,0);mesh.castShadow=mesh.receiveShadow=true;materials.push(mat);scene.add(mesh);
  }
  const lamp={scene:new T.Scene(),camera:new T.PerspectiveCamera(),light:spot,golgeAcik:true};
  const p=renderSistemiKur({scene,camera,lamp,moon,dokuLib:{anisotropyUygula(){},*anisotropyParca(){}},baslangicAyar:presetUygula('dusuk')});document.body.append(p.canvas);p.boyutlandir(160,120);p.renderFrame(0);
  const keys=()=>materials.map(m=>p.renderer.properties.get(m).currentProgram?.cacheKey);
  const base=keys(),trace=[];
  for(const ad of ['ultra','dusuk']){
   p.kaliteUygula(presetUygula(ad));let n=0;
   while(p.kaliteGecisi&&n++<200){const start=performance.now();if(p.kaliteAdim(120)){p.renderFrame(n*.05);trace.push({ms:performance.now()-start,stage:p.kaliteGecisi?.ad,...p.getStats(),same:JSON.stringify(keys())===JSON.stringify(base)});}}
   if(p.getStats().quality!==ad||p.kaliteGecisi)throw Error('Transition did not finish: '+ad);
  }
  const result={base:base.every(Boolean),trace,final:p.getStats(),lowShadow:spot.shadow.intensity,lowShadowAuto:spot.shadow.autoUpdate};p.temizle();return result;
 });
 assert.equal(r.base,true);assert.ok(r.trace.length>=12);assert.ok(r.trace.every(t=>t.same),JSON.stringify(r.trace));assert.equal(r.final.quality,'dusuk');assert.equal(r.lowShadow,0);assert.equal(r.lowShadowAuto,false);assert.deepEqual(errors,[]);
 console.log('Stable shader variants, real rendered phases:',r.trace.map(t=>[t.stage,Math.round(t.ms),t.quality,t.post,t.programs]));
}finally{await browser.close();await server.close();}
