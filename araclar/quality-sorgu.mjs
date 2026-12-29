// Real browser: pending quality UI, frame-by-frame GPU settings and seated bones.
import {createServer} from 'vite';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const server=await createServer({server:{host:'127.0.0.1',port:5287}});await server.listen();
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];await mkdir('qa-sorgu',{recursive:true});
try{
 const page=await browser.newPage({viewport:{width:680,height:420},deviceScaleFactor:1.5});page.setDefaultTimeout(120000);
 page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message);});
 page.on('console',m=>{if(m.type()==='error'&&/THREE.WebGLProgram|Shader Error/.test(m.text()))errors.push(m.text());});
 await page.addInitScript(()=>{localStorage.setItem('koy3d.grafik.v1',JSON.stringify({kalite:'dusuk'}));localStorage.setItem('7d7k-ayar',JSON.stringify({ses:false}));});
 await page.goto('http://127.0.0.1:5287/?tohum=4242',{waitUntil:'domcontentloaded'});
 await page.locator('.yan-menu').waitFor({timeout:240000});console.log('GAME LOADED');
 await page.getByRole('button',{name:/Görüntü/}).click({force:true});await page.locator('.yan-alet.goruntu').waitFor();await page.waitForFunction(()=>!window.oyun.dunya.geciste);
 const quality=page.getByRole('button',{name:'Kalite',exact:true}),apply=page.getByRole('button',{name:'Uygula',exact:true});
 await quality.focus();await page.keyboard.press('ArrowLeft'); // low -> ultra
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('koy3d.grafik.v1')).kalite),'dusuk');
 assert.equal(await page.evaluate(()=>window.oyun.dunya.istatistik().quality),'dusuk');
 assert.equal(await apply.isEnabled(),true);
 await apply.click();console.log('APPLIED ULTRA');
 // On software WebGL the production animation loop can be under 1 FPS.
 // Step the exact same transition/render pipeline deterministically: render
 // each changed phase separately instead of timing out on idle slow frames.
 const advance=async()=>page.evaluate(()=>{const D=window.oyun.dunya;D.durdur(true);const a=[{at:performance.now(),...D.istatistik()}];for(let i=0;i<160&&D.istatistik().transition;i++){D.adim(.05);if(D.kaliteTestAdim(120)){D.ciz();a.push({at:performance.now(),...D.istatistik()});}}D.durdur(false);return a;});
 const up=await advance();assert.equal(await page.evaluate(()=>window.oyun.dunya.istatistik().quality),'ultra');
 assert.ok(up.some(s=>s.transition?.ad.includes('Fener'))&&up.some(s=>s.transition?.ad==='Görüntü ışıkları')&&up.some(s=>s.transition?.ad==='Çözünürlük'),JSON.stringify(up));assert.equal(await page.evaluate(()=>window.oyun.dunya.istatistik().post),true);
 console.log('UP',up.map(s=>[Math.round(s.at-up[0].at),s.transition?.ad,s.dpr,s.post,s.lanternShadow]));
 await quality.focus();await page.keyboard.press('ArrowRight'); // ultra -> low
 assert.equal(await page.evaluate(()=>window.oyun.dunya.istatistik().quality),'ultra');await apply.click();
 await advance();assert.equal(await page.evaluate(()=>window.oyun.dunya.istatistik().quality),'dusuk');
 assert.equal(await page.evaluate(()=>window.oyun.dunya.istatistik().post),false);console.log('DOWN',await page.evaluate(()=>window.oyun.dunya.istatistik()));
 await page.getByRole('button',{name:'Geri',exact:true}).click();await page.waitForFunction(()=>!window.oyun.dunya.geciste);
 // Use actual room and interrogation animation, with deterministic time steps
 // so the test observes the same poses even on a software WebGL implementation.
 const samples=await page.evaluate(async()=>{
  const D=window.oyun.dunya;D.odada('sorgu',{sure:.5});
  await D.kisi.ac({kisi:'bektas',mizac:'sert'});D.durdur(true);
  const b=await D.kisi.beden('bektas'),v=b.kok.position.clone(),a=[];
  for(let i=0;i<200&&D.kisi.asama!=='oturuyor';i++){
   D.adim(.05);if(D.kisi.asama==='yuru'&&i%5===0){b.basYeri(v);v.project(D.camera);a.push({t:i*.05,x:v.x,y:v.y});}
  }
  for(let i=0;i<10;i++)D.adim(.05);D.ciz();return {a,asama:D.kisi.asama};
 });
 assert.equal(samples.asama,'oturuyor');assert.ok(samples.a.length>4);assert.ok(samples.a.slice(-4).every(q=>Math.abs(q.x)<.45&&Math.abs(q.y)<.65),JSON.stringify(samples));console.log('FACE FOLLOW',samples);
 await page.screenshot({path:'qa-sorgu/01-seated-game.png',timeout:60000});
 const r=await page.evaluate(async()=>{
  const T=await import('/node_modules/.vite/deps/three.js'),{kadroKur}=await import('/src/koy3d/gecmis/kisiler.js'),{GOVDE,BOY}=await import('/src/koy3d/kadro.js'),{pozKur,ornekle}=await import('/src/koy3d/gecmis/hareket.js'),{sorguMizaci,elleriOtur}=await import('/src/masa3d/sorgu-hareketi.js'),k=kadroKur(),results=[];
  const scene=new T.Scene();scene.background=new T.Color(0x55524a);scene.fog=new T.FogExp2(0,1e-6);
  const ra=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ra.setSize(480,600);ra.setPixelRatio(1);ra.toneMapping=T.ACESFilmicToneMapping;const cam=new T.PerspectiveCamera(32,480/600,.05,20);cam.position.set(.42,1.34,2.7);cam.lookAt(0,.76,.13);
  const hemi=new T.HemisphereLight(0xffebcc,0x72635a,2.4),light=new T.DirectionalLight(0xffdfb6,3.4);light.position.set(-2,3,3);scene.add(hemi,light);
  const V=T.Vector3,ids=Object.keys(GOVDE),profiles=['korkak','saf','sakin','ofkeli','sert','gururlu','kurnaz','dedikoducu'];
  for(let i=0;i<ids.length;i++){
   const id=ids[i],[ad]=GOVDE[id],m=sorguMizaci(id,profiles[i%profiles.length]);await k.yukle([ad]);const b=k.kur(ad,{olcek:BOY[id]??1});scene.add(b.kok);scene.updateMatrixWorld(true);
   const klip=k.h.klip.get(m.durus),p=pozKur(k.h);ornekle(k.h,klip,klip.sure*(.23+.09*Math.sin(m.faz)),p);p.yon=0;b.pozla(p);b.guncelle();b.yasla(m.egim);b.guncelle();elleriOtur(b,m,1);
   const arms=['L','R'].map(y=>{
    const a=b.kol[y],w=a.el.getWorldPosition(new V()),e=a.dirsek.getWorldPosition(new V()),s=a.omuz.getWorldPosition(new V()),hip=b.K(y+'_Thigh').getWorldPosition(new V()),knee=b.K(y+'_Calf').getWorldPosition(new V()),n=w.clone().sub(hip),d=knee.clone().sub(hip),q=Math.max(0,Math.min(1,n.dot(d)/d.lengthSq())),dist=w.distanceTo(hip.clone().addScaledVector(d,q));return {near:dist,elbow:e.toArray(),wrist:w.toArray(),shoulder:s.toArray(),hip:hip.toArray(),knee:knee.toArray()};
   });
   if(arms.some(a=>!Number.isFinite(a.near)||a.near>.26||a.elbow[1]>a.shoulder[1]+.02))throw Error('unsupported posture '+id+': '+JSON.stringify(arms));
   let png=null;if(['bektas','arif','emine','naciye'].includes(id)){ra.render(scene,cam);png=ra.domElement.toDataURL('image/png');}
   results.push({id,profile:m.oturus,arms,png});scene.remove(b.kok);for(const a of b.aglar)a.skeleton.dispose();
  }
  ra.dispose();k.temizle();return results;
 });
 for(const person of r){console.log('SUPPORTED ARMS',person.id,person.profile,person.arms.map(a=>a.near.toFixed(3)));if(person.png)await writeFile('qa-sorgu/'+person.id+'.png',Buffer.from(person.png.split(',')[1],'base64'));}
 assert.equal(r.length,24);assert.deepEqual(errors,[]);console.log('Real browser quality UI, face tracking, 24 seated models passed.');
}finally{await browser.close();await server.close();}
