// Her gerçek 3D hikâye setini ve iki sonu kendi kamera/karakterleriyle örnekle.
import {createServer} from 'vite';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const server=await createServer({server:{host:'127.0.0.1',port:5200}});await server.listen();
const browser=await chromium.launch({args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
await mkdir('qa-village',{recursive:true});const errors=[];
try{
 const page=await browser.newPage({viewport:{width:960,height:540},reducedMotion:'reduce'});page.setDefaultTimeout(90000);
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE.WebGLProgram|Shader Error/.test(m.text()))errors.push(m.text());});
 await page.addInitScript(()=>{localStorage.setItem('koy3d.grafik.v1',JSON.stringify({kalite:'dusuk'}));localStorage.setItem('7d7k-ayar',JSON.stringify({ses:false}));localStorage.setItem('7d7k-koy',JSON.stringify({hikaye:'muhtarin-karisi',dava:{kazandi:true,neden:'hukum',katil:'naciye',secilen:'naciye',olenler:['arif'],gun:7},yeni:false}));localStorage.setItem('sarikuyu.hikaye.v1.muhtarin-karisi','1');});
 await page.goto('http://127.0.0.1:5200/',{waitUntil:'domcontentloaded'});await page.locator('.yan-menu').waitFor({timeout:240000});await page.getByRole('button',{name:/Devam/}).click({force:true});await page.waitForFunction(()=>window.__koy3dDebug?.koyHazir&&window.__koy3dDebug.getMetrics().ready,{},{timeout:540000});
 const stats=await page.evaluate(()=>{const d=window.__koy3dDebug;d.freeze(true);d.renderOnce();return d.getMetrics()});console.log('VILLAGE READY',stats);assert.ok(stats.triangles>0&&stats.pos.every(Number.isFinite));await page.screenshot({path:'qa-village/00-village.png',timeout:60000});
 for(let n=0;n<9;n++){
   const result=await page.evaluate(async n=>{const d=window.__koy3dDebug,f=d.ani.film[n];if(!f)throw Error('Missing film '+n);const t=f.kameralar[Math.min(2,f.kameralar.length-1)].t+.8;const plan=await d.ani.git(n,t);d.renderOnce(4);return {id:f.id,seconds:plan.sure,metrics:d.getMetrics()};},n);
   assert.ok(result.seconds>0&&result.metrics.triangles>0&&result.metrics.pos.every(Number.isFinite),JSON.stringify(result));console.log('FILM',n,result.id,result.seconds,result.metrics.triangles);await page.screenshot({path:`qa-village/${String(n+1).padStart(2,'0')}-${result.id}.png`,timeout:60000});
 }
 assert.deepEqual(errors,[]);console.log('Nine real story sets rendered, including both endings.');
}finally{await browser.close();await server.close()}
