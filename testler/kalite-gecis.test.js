import {describe,it,expect} from 'vitest';
import {kaliteGecisiKur} from '../src/koy3d/kalite-gecis.js';
import {presetUygula} from '../src/koy3d/ayarlar.js';
describe('grafik kademeli geçiş',()=>{
 function kur(ad){
  let c=presetUygula(ad),frame=0,son=null;const iz=[];
  const g=kaliteGecisiKur({oku:()=>({...c}),uygula(k,v,h){iz.push({k,v,frame});c[k]=v;if(h)c={...h};},*doku(){yield;yield;},bitir(v){son=v;},bekleme:2});
  return {g,iz,get c(){return c;},get son(){return son;},adim(){frame++;g.kare();},bitir(){for(let i=0;i<200&&g.durum;i++)this.adim();expect(g.durum).toBeNull();}};
 }
 it('düşük → ultra: önce gölge, ayrı karelerde HDR ve dokular, sonra çözünürlük',()=>{
  const r=kur('dusuk'),h=presetUygula('ultra');r.g.basla(h);expect(r.iz).toEqual([]);r.adim();expect(r.iz).toEqual([]);r.bitir();
  expect(r.iz.slice(0,3).map(a=>a.k)).toEqual(['golgeBoyut','fenerGolgeBoyut','fenerGolge']);
  expect(r.iz.filter(a=>a.k==='olcek').map(a=>a.v)).toEqual([1.25,1.5,1.75,2]);
  expect(r.iz.every((a,i)=>i===0||a.frame-r.iz[i-1].frame>=3)).toBe(true);
  expect(r.c).toEqual(h);expect(r.son).toEqual(h);
 });
 it('ultra → orta ve sonra düşük, iptal edilen hedefi değil, son seçimi kullanır',()=>{
  const r=kur('ultra');r.g.basla(presetUygula('orta'));for(let i=0;i<6;i++)r.adim();
  r.g.basla(presetUygula('dusuk'));r.bitir();expect(r.c).toEqual(presetUygula('dusuk'));
  expect(r.son.kalite).toBe('dusuk');
 });
 it('bekleyen bir doku kademesi geri alındığında yarım dokuları da düzeltir',()=>{
  const r=kur('dusuk');r.g.basla(presetUygula('ultra'));while(r.g.durum?.ad!=='Doku süzme')r.adim();r.g.basla(presetUygula('dusuk'));r.bitir();expect(r.iz.some(x=>x.k==='anisotropy'&&x.v===2)).toBe(true);
 });
});
