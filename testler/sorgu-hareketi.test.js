import {describe,it,expect} from 'vitest';
import {readFile} from 'node:fs/promises';
import {GOVDE,BOY} from '../src/koy3d/kadro.js';
import {hareketYukle} from '../src/koy3d/gecmis/hareket.js';
import {Rol} from '../src/koy3d/gecmis/rol.js';
import {sorguMizaci,cikisNoktalari,SANDALYE_POZ} from '../src/masa3d/sorgu-hareketi.js';
import {BELGELER,belgeKoseleri} from '../src/masa3d/masa-belgeleri.js';
import {OX,KAPI} from '../src/masa3d/olcu.js';
import {MASA,oluKartYeri} from '../src/arayuz/masa-duzeni.js';
const m=['korkak','saf','sakin','ofkeli','sert','gururlu','kurnaz','dedikoducu'];
describe('sorgu hareketi ve masa belgeleri',()=>{
 it('24 köylünün farklı, tekrarlanabilir giriş temposu ve jestleri vardır',()=>{
 const profiller=Object.keys(GOVDE).map((id,i)=>sorguMizaci(id,m[i%m.length]));expect(new Set(profiller.map(p=>p.faz)).size).toBe(24);expect(new Set(profiller.map(p=>p.el)).size).toBe(2);expect(new Set(profiller.map(p=>p.durus)).size).toBe(3);expect(profiller.every(p=>p.hiz>.7&&p.hiz<1.4)).toBe(true);expect(sorguMizaci('arif','sakin')).toEqual(sorguMizaci('arif','sakin'));
 });
 it('gerçek hareket arşivinde bütün 24 çıkış rotası kapının ardında ve sonlu pozda biter',async()=>{
 const bytes=await readFile(new URL('../src/koy3d/gecmis/hareket.bin',import.meta.url));const h=await hareketYukle('data:application/octet-stream;base64,'+bytes.toString('base64'));
 for(const [i,id] of Object.keys(GOVDE).entries()){const p=sorguMizaci(id,m[i%m.length]),r=new Rol(h,id,{x:OX+SANDALYE_POZ.x,z:-.33,yon:0,olcek:BOY[id]??1});r.git(cikisNoktalari(OX,KAPI),'yuru',{hiz:p.hiz*.94,yon:Math.PI});for(let t=0;t<=r.an;t+=.05){const a=r.oku(t);expect(Object.values(a).every(Number.isFinite)).toBe(true);expect(a.x).toBeGreaterThanOrEqual(OX-.1);expect(a.x).toBeLessThan(OX+1.4);expect(a.z).toBeLessThan(.02);}const son=r.oku(r.an);expect(son.x).toBeCloseTo(OX+KAPI.x,1);expect(son.z).toBeLessThan(KAPI.z-.5);}
 },30000);
 it('fotoğraf, telgraf, hüküm ve gece raporu kartların ve kutuların alanına taşmaz',()=>{
 for(const [ad,b] of Object.entries(BELGELER)){const k=belgeKoseleri(ad);expect(k.length).toBe(4);expect(k.flat().every(Number.isFinite)).toBe(true);expect(b.x-b.w/2).toBeGreaterThan(0);expect(b.x+b.w/2).toBeLessThan(MASA.w);expect(b.y-b.h/2).toBeGreaterThanOrEqual(0);expect(b.y+b.h/2).toBeLessThan(MASA.h);expect(b.y+b.h/2<=MASA.alan.y||b.x-b.w/2>=MASA.alan.x+MASA.alan.w).toBe(true);}
 });
 it('tek üst tepsi yedi ölüyü ve altında dört büyük etkileşimi çakıştırmadan barındırır',()=>{
  expect(MASA.kutu).toHaveLength(1);const k=MASA.kutu[0];for(let i=0;i<7;i++){const p=oluKartYeri(i);expect(p.x-p.w/2).toBeGreaterThan(k.x);expect(p.x+p.w/2).toBeLessThan(k.x+k.w);expect(p.y-p.w*.61).toBeGreaterThan(k.y);expect(p.y+p.w*.61).toBeLessThan(k.y+k.h);}
  const a=Object.values(BELGELER);for(const b of a)expect(b.y-b.h/2).toBeGreaterThan(k.y+k.h);for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const p=a[i],q=a[j];expect(Math.abs(p.x-q.x)>(p.w+q.w)/2||Math.abs(p.y-q.y)>(p.h+q.h)/2).toBe(true);}
  expect(BELGELER.foto.w).toBeGreaterThan(250);
 });
});
