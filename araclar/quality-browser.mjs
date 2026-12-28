// Gerçek WebGL ve oyun arayüzü: masa, fotoğraf, menü, sorgu ve kapıdan çıkış.
import {createServer} from 'vite';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const server=await createServer({server:{host:'127.0.0.1',port:5199}});await server.listen();
const browser=await chromium.launch({args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];await mkdir('qa-output',{recursive:true});
try{
 const page=await browser.newPage({viewport:{width:960,height:540}});page.setDefaultTimeout(60000);
 page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message);});page.on('console',m=>{if(m.type()==='error'&&/THREE.WebGLProgram|Shader Error/.test(m.text())){errors.push(m.text());console.error(m.text());}if(m.type()==='warning'&&m.text().includes('Olay yeri baskısı'))console.warn(m.text());});
 await page.addInitScript(()=>{localStorage.setItem('koy3d.grafik.v1',JSON.stringify({kalite:'dusuk'}));localStorage.setItem('7d7k-ayar',JSON.stringify({ses:false}));});
 await page.goto('http://127.0.0.1:5199/?tohum=4242',{waitUntil:'domcontentloaded'});
 const settled=()=>page.waitForFunction(()=>{const k=document.querySelector('#karartma');return k&&!k.classList.contains('kapali')&&Number(getComputedStyle(k).opacity)<.01;});
 const shot=async(ad,bekle=true)=>{if(bekle)await settled();await page.evaluate(()=>{window.oyun?.dunya.durdur(true);window.oyun?.dunya.ciz();});try{return await page.screenshot({path:`qa-output/${ad}.png`,timeout:60000});}finally{await page.evaluate(()=>window.oyun?.dunya.durdur(false));}};
 await page.locator('.yan-menu').waitFor({timeout:240000});await shot('01-menu');console.log('MENU',await page.evaluate(()=>window.oyun.dunya.istatistik()));
 await page.getByRole('button',{name:/Yeni dava/}).click({force:true});await page.locator('.zorluk-kart').first().click();
 await page.getByRole('button',{name:'Geç',exact:true}).click();await page.locator('.telgraf h2').filter({hasText:'1. GÜN SABAHI'}).waitFor();console.log('MORNING TELEGRAM');await page.getByRole('button',{name:'Masaya geç',exact:true}).click();console.log('OPEN DESK');
 const photo=page.locator('[data-belge=foto]');try{await photo.waitFor({timeout:240000});}catch(e){console.log('DESK DIAGNOSTIC',await page.evaluate(()=>({text:document.body.innerText.slice(0,1000),ekran:window.oyun?.oyun.ekran(),durak:window.oyun?.dunya.durak,photo:!!document.querySelector('[data-belge=foto]'),olay:window.oyun?.dunya.olayYeri.acik,olayDurum:window.oyun?.dunya.olayYeri.durum,stats:window.oyun?.dunya.istatistik()})));await shot('failure-desk',false);throw e;}await page.waitForFunction(()=>!window.oyun.dunya.geciste,{},{timeout:60000});
 assert.equal(await page.evaluate(()=>window.oyun.oyun.ekran()),'masa');
 const pixel=await page.evaluate(()=>{const g=window.oyun.dunya.masa.belgeler.belgeler.get('foto'),c=g.children[0].material.map.image,q=c.getContext('2d'),d=q.getImageData(60,60,520,360).data;let lo=255,hi=0;for(let i=0;i<d.length;i+=4){lo=Math.min(lo,d[i]);hi=Math.max(hi,d[i]);}return {lo,hi,w:c.width,h:c.height};});assert.ok(pixel.hi-pixel.lo>45,JSON.stringify(pixel));console.log('PHOTO PRINT',pixel);await shot('02-desk');
 await photo.click({force:true});await page.locator('.foto-baslik').waitFor({timeout:120000});await settled();assert.equal(await page.evaluate(()=>window.oyun.oyun.ekran()),'foto');await shot('03-crime-scene');console.log('CRIME SCENE OPEN');
 // A physical clue is picked from its actual projected position. Do not inject a game action.
 const clues=await page.evaluate(()=>{const O=window.oyun.oyun,d=O.durum(),foto=O.foto();return d.sahneler.at(-1).nesneler.map(n=>({id:n.id,...foto.ekranda(n.id)})).filter(p=>p.x>.06&&p.x<.94&&p.y>.14&&p.y<.80);});console.log('CLUE POSITIONS',clues);
 for(const p of clues){await page.mouse.click(p.x*960,p.y*540);if(await page.evaluate(()=>window.oyun.oyun.durum().bulunan.length>0))break;}
 assert.ok(await page.evaluate(()=>window.oyun.oyun.durum().bulunan.length>0),'visible physical clue not picked');console.log('CLUE FOUND');
 await page.getByRole('button',{name:'Fotoğrafı masaya bırak'}).click();await photo.waitFor();await settled();await page.waitForFunction(()=>!window.oyun.dunya.geciste);
 const before=await page.evaluate(()=>window.oyun.dunya.camera.quaternion.toArray());await page.keyboard.press('Escape');await page.locator('.yan-menu').waitFor();await page.waitForFunction(()=>!window.oyun.dunya.geciste);console.log('PAUSE MENU');await page.getByRole('button',{name:/Görüntü/}).click({force:true});await page.locator('.yan-alet.goruntu').waitFor();await page.waitForFunction(()=>!window.oyun.dunya.geciste);await page.getByRole('button',{name:'Geri',exact:true}).click();await page.waitForFunction(()=>!window.oyun.dunya.geciste);await page.getByRole('button',{name:/Masaya dön/}).click({force:true});await page.waitForFunction(()=>!window.oyun.dunya.geciste);await settled();const after=await page.evaluate(()=>window.oyun.dunya.camera.quaternion.toArray());assert.ok(Math.abs(before.reduce((s,x,i)=>s+x*after[i],0))>.98);await shot('04-menu-return');console.log('CAMERA RETURN');
 // Click real card centre, not a mocked game command.
 const card=await page.evaluate(()=>{const d=window.oyun.oyun.durum(),D=window.oyun.dunya;let hit;D.masa.grup.traverse(o=>{if(!hit&&o.userData.kart&&!d.olenler.some(x=>x.kisi===o.userData.kart)){const p=o.position.clone();o.getWorldPosition(p);p.project(D.camera);hit={id:o.userData.kart,x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2};}});return hit;});console.log('CALL CARD',card);await page.mouse.click(card.x,card.y);await page.waitForFunction(()=>['kapida','yuru','otur','oturuyor'].includes(window.oyun.dunya.kisi.asama),{},{timeout:120000});await page.waitForFunction(()=>window.oyun.dunya.kisi.asama==='oturuyor',{},{timeout:120000});await shot('05-interrogation');console.log('SITTING',card.id);
 const leave=page.locator('.sorgu-sorular .git');await leave.waitFor();await page.waitForFunction(()=>!document.querySelector('.sorgu-sorular .git')?.disabled,{},{timeout:60000});await leave.click();await page.waitForFunction(()=>['kalk','cikiyor'].includes(window.oyun.dunya.kisi.asama),{},{timeout:60000});await shot('06-exit');await page.waitForFunction(()=>window.oyun.oyun.ekran()==='masa'&&!window.oyun.dunya.kisi.acik,{},{timeout:120000});await shot('07-back-at-desk');console.log('EXIT COMPLETE');
 await page.setViewportSize({width:844,height:390});await page.waitForTimeout(1000);await shot('08-mobile-desk');assert.ok(await photo.isVisible());
 assert.deepEqual(errors,[]);console.log('All real browser checks passed.');
}finally{await browser.close();await server.close();}
