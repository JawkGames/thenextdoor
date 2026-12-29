// Every authentic crime-scene environment, using the largest clue footprints and a fuller victim.
import {createServer} from 'vite';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const server=await createServer({server:{host:'127.0.0.1',port:5291,hmr:false,watch:null}});await server.listen();
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:960,height:540}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('koy3d.grafik.v1',JSON.stringify({kalite:'dusuk'})));
 await page.goto('http://127.0.0.1:5291/?tohum=4242',{waitUntil:'domcontentloaded'});
 await page.locator('.yan-menu').waitFor({timeout:240000});console.log('MENU');
 const locations=await page.evaluate(async()=>Object.keys((await import('/src/masa3d/mekanlar.js')).MEKAN3D));
 for(const [i,mekan] of locations.entries()){
  const r=await page.evaluate(async({mekan,i})=>{
    const D=window.oyun.dunya;D.durdur(true);const k=await import('/src/koy3d/kadro.js');
    const keys=Object.keys(k.GOVDE),kisi=keys.find(x=>x.includes('naciye'))??keys[0];
    const nesneler=['cizme-izi','esek-izi','baston-izi'].map((anahtar,j)=>({anahtar,id:'n'+j}));
    const t=performance.now();
    const s=await D.olayYeri.ac({mekan,kisi,olum:true,yontem:'bogma',nesneler,tohum:202601,gun:i+1});
    D.adim(1);D.ciz();const p=nesneler.map(n=>s.ekranda(n.id)); D.olayYeri.kapat();
    return {mekan,p,ms:Math.round(performance.now()-t)};
  },{mekan,i});
  console.log(JSON.stringify(r));assert.ok(r.p.every(p=>p&&p.x>.03&&p.x<.97&&p.y>.08&&p.y<.87));
 }
 assert.deepEqual(errors,[]);console.log('All actual locations passed.');
}finally{await browser.close();await server.close();}
