// Gerçek WebGL ve oyun arayüzü: masa, fotoğraf, menü, sorgu ve kapıdan çıkış.
import {createServer} from 'vite';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {kartGorunur} from './kart-qa.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5199}});await server.listen();
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
// Accept the two deliberate dark strip states and their short CSS transition.
const darkStrip=bg=>{
 const m=/^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)$/.exec(bg);
 if(!m)return false;
 const [r,g,b,a]=m.slice(1).map(Number);
 return r>=5&&r<=33&&g>=4&&g<=26&&b>=3&&b<=16&&a>=.75&&a<=.92;
};
const errors=[];await mkdir('qa-output',{recursive:true});
try{
 const page=await browser.newPage({viewport:{width:960,height:540}});page.setDefaultTimeout(60000);
 page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message);});page.on('console',m=>{if(m.type()==='error'&&/THREE.WebGLProgram|Shader Error/.test(m.text())){errors.push(m.text());console.error(m.text());}if(m.type()==='warning'&&m.text().includes('Olay yeri baskısı'))console.warn(m.text());});
 await page.addInitScript(()=>{localStorage.setItem('koy3d.grafik.v1',JSON.stringify({kalite:'dusuk'}));localStorage.setItem('7d7k-ayar',JSON.stringify({ses:false}));});
 await page.goto('http://127.0.0.1:5199/?tohum=4242',{waitUntil:'domcontentloaded'});
 const settled=()=>page.waitForFunction(()=>{const k=document.querySelector('#karartma');return k&&!k.classList.contains('kapali')&&Number(getComputedStyle(k).opacity)<.01;});
 const shot=async(ad,bekle=true)=>{if(bekle)await settled();await page.evaluate(()=>{window.oyun?.dunya.durdur(true);window.oyun?.dunya.ciz();});try{return await page.screenshot({path:`qa-output/${ad}.png`,timeout:60000});}finally{await page.evaluate(()=>window.oyun?.dunya.durdur(false));}};
 await page.locator('.yan-menu').waitFor({timeout:240000});await shot('01-menu');console.log('MENU',await page.evaluate(()=>window.oyun.dunya.istatistik()));
 await page.getByRole('button',{name:/Yeni dava/}).click({force:true});await page.locator('.zorluk-kart').first().waitFor();
 const zstyle=await page.locator('.zorluk-kart').first().evaluate(b=>({bg:getComputedStyle(b).backgroundColor,img:getComputedStyle(b).backgroundImage,font:getComputedStyle(b).fontStyle}));assert.ok(darkStrip(zstyle.bg)&&zstyle.img==='none'&&zstyle.font==='italic',JSON.stringify(zstyle));await shot('01a-cinematic-difficulty',false);await page.locator('.zorluk-kart').first().click();
 await page.getByRole('button',{name:'Geç',exact:true}).click();await page.locator('.telgraf h2').filter({hasText:'1. GÜN SABAHI'}).waitFor();console.log('MORNING TELEGRAM');await page.getByRole('button',{name:'Olay yerine bak',exact:true}).click();await page.locator('.foto-baslik').waitFor({timeout:240000});await settled();await shot('01b-first-crime-scene');assert.equal(await page.evaluate(()=>window.oyun.oyun.ekran()),'foto');await page.getByRole('button',{name:'Masaya geç',exact:true}).click();console.log('FIRST SCENE TO DESK');
 const photo=page.locator('[data-belge=foto]');try{await photo.waitFor({timeout:240000});}catch(e){console.log('DESK DIAGNOSTIC',await page.evaluate(()=>({text:document.body.innerText.slice(0,1000),ekran:window.oyun?.oyun.ekran(),durak:window.oyun?.dunya.durak,photo:!!document.querySelector('[data-belge=foto]'),olay:window.oyun?.dunya.olayYeri.acik,olayDurum:window.oyun?.dunya.olayYeri.durum,stats:window.oyun?.dunya.istatistik()})));await shot('failure-desk',false);throw e;}await page.waitForFunction(()=>!window.oyun.dunya.geciste,{},{timeout:60000});
 assert.equal(await page.evaluate(()=>window.oyun.oyun.ekran()),'masa');await kartGorunur(page,'first-desk');
 const pixel=await page.evaluate(()=>{const g=window.oyun.dunya.masa.belgeler.belgeler.get('foto'),c=g.children[0].material.map.image,q=c.getContext('2d'),d=q.getImageData(60,60,520,360).data;let lo=255,hi=0;for(let i=0;i<d.length;i+=4){lo=Math.min(lo,d[i]);hi=Math.max(hi,d[i]);}return {lo,hi,w:c.width,h:c.height};});assert.ok(pixel.hi-pixel.lo>45,JSON.stringify(pixel));console.log('PHOTO PRINT',pixel);await shot('02-desk');
 const desk=await page.evaluate(()=>{const D=window.oyun.dunya,mat=[];D.masa.grup.traverse(o=>{if(o.userData.kart)mat.push({type:o.material.type,tone:o.material.toneMapped});});return {cards:mat,hukum:D.masa.belgeler.belgeler.get('hukum').children.length,gece:D.masa.belgeler.belgeler.get('gece').children.length};});assert.ok(desk.cards.length>15&&desk.cards.every(m=>m.type==='MeshBasicMaterial'&&!m.tone));assert.ok(desk.hukum>=5&&desk.gece>=1);console.log('DESK LEGIBILITY AND PROPS',desk.cards.length,desk.hukum,desk.gece);
 const hb=page.locator('[data-belge=hukum]');await hb.click();await page.getByRole('button',{name:/Vazgeç/}).click();await photo.waitFor();await settled();
 await photo.click({force:true});await page.locator('.foto-baslik').waitFor({timeout:120000});await settled();assert.equal(await page.evaluate(()=>window.oyun.oyun.ekran()),'foto');await shot('03-crime-scene');console.log('CRIME SCENE OPEN');const halkalar0=await page.evaluate(()=>window.oyun.oyun.foto().halkaDurumlari());assert.ok(halkalar0.length>0&&halkalar0.every(h=>!h.gorunur),JSON.stringify(halkalar0));
 // Gerçek örtü tıklaması: sahnenin en üst geometrisi görünür, sonra baş açılır.
 const cover=await page.evaluate(()=>window.oyun.oyun.foto().ortununEkrani?.());assert.ok(cover&&cover.x>0&&cover.x<1&&cover.y>0&&cover.y<1,JSON.stringify(cover));console.log('COVER POSITION',cover);if(cover){await page.mouse.click(cover.x*960,cover.y*540);await page.waitForFunction(()=>window.oyun.oyun.foto().ortuDurumu?.()===1,{},{timeout:60000});await shot('03b-cover-open');console.log('COVER OPEN');
 const ilkAnlatim=await page.locator('.foto-ileti').innerText();assert.ok(ilkAnlatim.startsWith('Örtüyü kaldırdın.'),ilkAnlatim);
 const record=await page.evaluate(()=>window.oyun.oyun.durum().ortuAcilan);assert.equal(record.length,1);
 const body=await page.evaluate(()=>window.oyun.oyun.foto().kurbanEkrani());await page.mouse.click(body.x*960,body.y*540);
 assert.deepEqual(await page.evaluate(()=>window.oyun.oyun.durum().ortuAcilan),record);assert.equal(await page.locator('.foto-ileti').innerText(),ilkAnlatim);
 await page.getByRole('button',{name:'Yakınlaştır',exact:true}).click();await page.getByRole('button',{name:'Uzaklaştır',exact:true}).click();await page.waitForFunction(()=>window.oyun.dunya.camera.fov>55.8,{},{timeout:60000});}
 // A physical clue is picked from its actual projected position. Do not inject a game action.
 const clues=await page.evaluate(()=>{const O=window.oyun.oyun,d=O.durum(),foto=O.foto();return d.sahneler.at(-1).nesneler.map(n=>({id:n.id,...foto.ekranda(n.id)})).filter(p=>p.x>.06&&p.x<.94&&p.y>.14&&p.y<.80);});console.log('CLUE POSITIONS',clues);
 for(const p of clues){await page.mouse.click(p.x*960,p.y*540);if(await page.evaluate(()=>window.oyun.oyun.durum().bulunan.length>0))break;}
 assert.ok(await page.evaluate(()=>window.oyun.oyun.durum().bulunan.length>0),'visible physical clue not picked');console.log('CLUE FOUND');const ring=await page.evaluate(()=>({halka:window.oyun.oyun.foto().halkaDurumlari(),found:window.oyun.oyun.durum().bulunan}));assert.deepEqual(ring.halka.filter(h=>h.gorunur).map(h=>h.id).sort(),ring.found.sort());
 await shot('03c-found-ring');
 await page.getByRole('button',{name:'Fotoğrafı masaya bırak'}).click();await photo.waitFor();await settled();await page.waitForFunction(()=>!window.oyun.dunya.geciste);
 await photo.click({force:true});await page.locator('.foto-baslik').waitFor({timeout:120000});await settled();const reopened=await page.evaluate(()=>({halka:window.oyun.oyun.foto().halkaDurumlari(),found:window.oyun.oyun.durum().bulunan,opened:window.oyun.oyun.foto().ortuDurumu()}));assert.deepEqual(reopened.halka.filter(h=>h.gorunur).map(h=>h.id).sort(),reopened.found.sort());assert.equal(reopened.opened,1);
 assert.ok(!(await page.locator('.foto-ileti').innerText()).startsWith('Örtüyü kaldırdın.'));
 await page.getByRole('button',{name:'Fotoğrafı masaya bırak'}).click();await photo.waitFor();await settled();await page.waitForFunction(()=>!window.oyun.dunya.geciste);

 const before=await page.evaluate(()=>window.oyun.dunya.camera.quaternion.toArray());await page.keyboard.press('Escape');await page.locator('.yan-menu').waitFor();await page.waitForFunction(()=>!window.oyun.dunya.geciste);console.log('PAUSE MENU');await page.getByRole('button',{name:/Görüntü/}).click({force:true});await page.locator('.yan-alet.goruntu').waitFor();await page.waitForFunction(()=>!window.oyun.dunya.geciste);const kvalitet=page.getByRole('button',{name:'Kalite',exact:true});await kvalitet.focus();await page.keyboard.press('ArrowRight');
 await page.getByRole('button',{name:'Uygula',exact:true}).click();
 await page.evaluate(()=>{const D=window.oyun.dunya;D.durdur(true);for(let i=0;i<160&&D.istatistik().transition;i++){D.adim(.05);if(D.kaliteTestAdim(120))D.ciz();}D.durdur(false);});
 assert.equal(await page.evaluate(()=>window.oyun.dunya.istatistik().quality),'orta');
 await page.getByRole('button',{name:'Geri',exact:true}).click();await page.waitForFunction(()=>!window.oyun.dunya.geciste);await page.getByRole('button',{name:/Masaya dön/}).click({force:true});await page.waitForFunction(()=>!window.oyun.dunya.geciste);await settled();const after=await page.evaluate(()=>window.oyun.dunya.camera.quaternion.toArray());assert.ok(Math.abs(before.reduce((s,x,i)=>s+x*after[i],0))>.98);await kartGorunur(page,'quality-menu-return');await shot('04-menu-return');console.log('CAMERA RETURN');
 // Click real card centre, not a mocked game command.
 const card=await page.evaluate(()=>{const d=window.oyun.oyun.durum(),D=window.oyun.dunya;let hit;D.masa.grup.traverse(o=>{if(!hit&&o.userData.kart&&!d.olenler.some(x=>x.kisi===o.userData.kart)){const p=o.position.clone();o.getWorldPosition(p);p.project(D.camera);hit={id:o.userData.kart,x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2};}});return hit;});console.log('CALL CARD',card);await page.mouse.click(card.x,card.y);await page.waitForFunction(()=>['kapida','yuru','otur','oturuyor'].includes(window.oyun.dunya.kisi.asama),{},{timeout:120000});await page.keyboard.press('Space');console.log('SPACE ARRIVAL SKIP');await page.waitForFunction(()=>window.oyun.dunya.kisi.asama==='oturuyor',{},{timeout:120000});await page.locator('.sorgu-sorular .soru').first().waitFor();
 const soruDugme=page.locator('.sorgu-sorular .soru').first();
 await page.waitForFunction(()=>!document.querySelector('.sorgu-sorular .soru')?.disabled,{},{timeout:120000});
 const soruStili=await soruDugme.evaluate(b=>({bg:getComputedStyle(b).backgroundColor,img:getComputedStyle(b).backgroundImage,font:getComputedStyle(b).fontStyle,group:getComputedStyle(b.parentElement).backgroundColor,left:b.parentElement.getBoundingClientRect().left/innerWidth}));
 assert.ok(darkStrip(soruStili.bg)&&soruStili.img==='none'&&soruStili.font==='italic'&&soruStili.group==='rgba(0, 0, 0, 0)'&&soruStili.left>.64,JSON.stringify(soruStili));
 await soruDugme.focus();await page.keyboard.press('ArrowDown');assert.ok(await page.evaluate(()=>document.activeElement?.closest('.sorgu-sorular')&&!document.activeElement.classList.contains('soru')||document.activeElement!==document.querySelector('.sorgu-sorular .soru')));
 await shot('05-interrogation');
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(700);
 const mob=await page.locator('.sorgu-sorular').evaluate(e=>{const r=e.getBoundingClientRect(),a=document.querySelector('.sorgu-alt').getBoundingClientRect();return {top:r.top/innerHeight,bottom:r.bottom/innerHeight,caps:a.bottom<=r.top+2};});
 assert.ok(mob.top>.58&&mob.bottom<=1&&mob.caps,JSON.stringify(mob));await shot('05a-cinematic-mobile');
 await page.setViewportSize({width:960,height:540});await page.waitForTimeout(700);await soruDugme.click();
 // The selected question remains an accessible button with a crossed used state.
 await page.waitForFunction(()=>document.querySelector('.sorgu-sorular .soru.soruldu')!==null,{},{timeout:120000});
 await page.waitForFunction(()=>!document.querySelector('.sorgu-sorular .git')?.disabled,{},{timeout:120000});
 const crossed=await page.locator('.sorgu-sorular .soru.soruldu').first().evaluate(b=>getComputedStyle(b).textDecorationLine);assert.ok(crossed.includes('line-through'));
 console.log('CINEMATIC CHOICES',soruStili,mob,'crossed',crossed);console.log('SITTING',card.id);
 const leave=page.locator('.sorgu-sorular .git');await leave.waitFor();await page.waitForFunction(()=>!document.querySelector('.sorgu-sorular .git')?.disabled,{},{timeout:60000});await leave.click();await page.waitForFunction(()=>['kalk','cikiyor'].includes(window.oyun.dunya.kisi.asama),{},{timeout:60000});await page.waitForFunction(()=>window.oyun.oyun.ekran()==='masa'&&window.oyun.dunya.kisi.asama==='cikiyor',{},{timeout:60000});console.log('DESK BEFORE EXIT COMPLETE');await shot('06-exit');await page.waitForFunction(()=>window.oyun.oyun.ekran()==='masa'&&!window.oyun.dunya.kisi.acik,{},{timeout:120000});await kartGorunur(page,'interrogation-return');await shot('07-back-at-desk');console.log('EXIT COMPLETE');
 await page.setViewportSize({width:844,height:390});await page.waitForTimeout(1000);await shot('08-mobile-desk');assert.ok(await photo.isVisible());await kartGorunur(page,'mobile-desk');
 await page.setViewportSize({width:820,height:500});await page.reload({waitUntil:'domcontentloaded'});await page.locator('.yan-menu').waitFor({timeout:240000});
 await page.locator('.yan-menu').getByRole('button',{name:/Devam/}).click({force:true});await page.locator('.masa-ekran').waitFor({timeout:240000});await page.waitForFunction(()=>!window.oyun.dunya.geciste,{},{timeout:120000});await settled();await kartGorunur(page,'saved-case-reopened');await shot('09-saved-case');
 await page.keyboard.press('Escape');await page.locator('.yan-menu').waitFor();await page.waitForFunction(()=>!window.oyun.dunya.geciste);await page.getByRole('button',{name:/Yeni dava/}).click({force:true});
 const dialog=page.getByRole('dialog');await dialog.waitFor();const dstyle=await dialog.locator('.sinema-secim-metin').evaluate(e=>({bg:getComputedStyle(e).backgroundColor,font:getComputedStyle(e).fontStyle}));assert.ok(darkStrip(dstyle.bg)&&dstyle.font==='italic');assert.equal(await dialog.locator('.kagit').count(),0);await shot('10-dark-confirmation',false);await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
 assert.deepEqual(errors,[]);console.log('All real browser checks passed.');
}finally{await browser.close();await server.close();}
