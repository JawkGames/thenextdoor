// Real browser: clothing profiles, all 24 poses and the matching portrait cards.
import {createServer} from 'vite';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const server=await createServer({server:{host:'127.0.0.1',port:5279}});await server.listen();
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const hatalar=[];await mkdir('qa-cast',{recursive:true});
try{
 const page=await browser.newPage();page.setDefaultTimeout(120000);page.on('pageerror',e=>hatalar.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE.WebGLProgram|Shader Error/.test(m.text()))hatalar.push(m.text());});
 await page.goto('http://127.0.0.1:5279/araclar/vesikalik.html?indir=0');await page.waitForFunction(()=>typeof window.cek==='function');
 const ids=await page.evaluate(()=>window.kisiler);assert.equal(ids.length,24);
 for(const id of ids){const data=await page.evaluate(id=>window.cek(id),id);const bytes=Buffer.from(data.split(',')[1],'base64');assert.ok(bytes.length>15000,id+' empty portrait');await writeFile(`qa-cast/${id}.webp`,bytes);console.log('PORTRAIT',id,bytes.length);}
 // Check physical models, not static portraits.  The same posed skin positions
 // are used by the investigation's draping mesh; all new clothing is tested.
 const r=await page.evaluate(async()=>{
   const T=await import('/node_modules/.vite/deps/three.js'),{kadroKur}=await import('/src/koy3d/gecmis/kisiler.js'),{GOVDE,BOY}=await import('/src/koy3d/kadro.js'),{pozKur,ornekle}=await import('/src/koy3d/gecmis/hareket.js'),{bedenYuzeyi,ortuYuzeyi}=await import('/src/masa3d/ortu.js');
   const k=kadroKur(),result=[],scene=new T.Scene();scene.background=new T.Color(0x665e50);scene.fog=new T.FogExp2(0,1e-6);
   const ra=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ra.setSize(480,650);ra.setPixelRatio(1);ra.toneMapping=T.ACESFilmicToneMapping;ra.toneMappingExposure=1;const cam=new T.PerspectiveCamera(30,480/650,.05,20);cam.position.set(0,1.0,3.8);cam.lookAt(0,.97,0);
   const h=new T.HemisphereLight(0xffebcc,0x72635a,2.4),l=new T.DirectionalLight(0xffdfb6,3.4),f=new T.DirectionalLight(0xc9d8e7,1.1);l.position.set(-2,3,3);f.position.set(2,1,2);scene.add(h,l,f);
   for(const [id,[ad]] of Object.entries(GOVDE)){
     await k.yukle([ad]);const b=k.kur(ad,{olcek:BOY[id]??1}),p=pozKur(k.h);ornekle(k.h,k.h.klip.get('dur'),0,p);p.yon=0;b.pozla(p);scene.add(b.kok);scene.updateMatrixWorld(true);b.guncelle();b.u.uKenar.value.setScalar(0);b.u.uTon.value=1;
     const box=new T.Box3().setFromObject(b.kok),size=box.getSize(new T.Vector3());if(![size.x,size.y,size.z].every(Number.isFinite)||size.y<1.25||size.y>2.6)throw Error('Invalid standing body '+id+': '+size.toArray());
     ra.render(scene,cam);const png=ra.domElement.toDataURL('image/png');scene.remove(b.kok);
     const yat=new T.Group(),ic=new T.Group();yat.position.set(-100,0,60);yat.rotation.y=1.3;ic.rotation.x=-Math.PI/2;ic.position.set(0,.105,1.75*(BOY[id]??1));yat.add(ic);ic.add(b.kok);
     const shape=bedenYuzeyi(yat,b.aglar),sheet=ortuYuzeyi(shape);let min=100,count=0;for(const {a} of shape.yuzler)for(let i=0;i<a.length;i+=3){min=Math.min(min,sheet.yuk(a[i],a[i+2])-a[i+1]);count++;}
     if(!(min>0&&count>3000))throw Error('Cloth penetrates '+id+' '+min);result.push({id,size:size.toArray(),min,count,png});
     for(const a of b.aglar)a.skeleton.dispose();
   }ra.dispose();k.temizle();return result;
 });
 for(const x of r){assert.ok(x.min>0);await writeFile(`qa-cast/${x.id}-body.png`,Buffer.from(x.png.split(',')[1],'base64'));console.log('BODY',x.id,x.size.map(n=>n.toFixed(3)),x.count,'clearance',x.min.toFixed(4));}assert.equal(r.length,24);assert.deepEqual(hatalar,[]);console.log('24 real models, portraits and fitted coverings passed.');
}finally{await browser.close();await server.close();}
