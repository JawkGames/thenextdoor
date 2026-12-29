import {createServer} from 'vite';
import {chromium} from 'playwright';
import {kartGorunur} from './kart-qa.mjs';
import assert from 'node:assert/strict';
const server=await createServer({server:{host:'127.0.0.1',port:5288}});await server.listen();
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try{
 const page=await browser.newPage({viewport:{width:800,height:500}});
 page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message);});
 page.on('console',m=>{if(m.type()==='error'&&/THREE.WebGLProgram|Shader Error/.test(m.text()))errors.push(m.text());});
 const block=/\/varliklar\/gorsel\/(?:portre\/.*\.webp|masa\/kisi-karti\.webp)(?:\?.*)?$/;
 await page.route(block,r=>r.request().resourceType()==='image'?r.abort():r.continue());
 await page.goto('http://127.0.0.1:5288/araclar/quality-card-fixture.html');await page.waitForFunction(()=>!!window.fixture,{},{timeout:120000});
 // All portrait and frame downloads deliberately fail; names + physical card
 // sheets must still exist in the actual GPU image, not just in the model tree.
 await page.waitForFunction(()=>window.fixture.masa.kartDurumlari().every(k=>!k.bekliyor),{},{timeout:120000});
 assert.ok(await page.evaluate(()=>window.fixture.masa.kartDurumlari().every(k=>!k.tamam)));
 await kartGorunur(page,'blocked-image-fallback',{tamam:false});
 await page.unroute(block);await page.evaluate(()=>window.fixture.goster());
 await kartGorunur(page,'recovered-real-portraits');
 assert.deepEqual(errors,[]);console.log('Real GPU fallback cards and recovered portraits passed.');
}finally{await browser.close();await server.close();}
