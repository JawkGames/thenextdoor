import {describe,it,expect,beforeAll} from 'vitest';
import fs from 'node:fs';
import * as T from 'three';
import {hareketYukle} from '../src/koy3d/gecmis/hareket.js';
import {Halka} from '../src/koy3d/gecmis/sahne.js';
import {HALKALAR} from '../src/koy3d/gecmis/senaryo.js';

// Dokuz halka uç uca eklenir: biri bittiği yerde ve anda ötekine devreder.
const ROTA={kadir:2,riza:26,arif:1,dursun:7,hatice:11,bekir:3}; // dört kaçış yolu, üniformalı ve kadın katil
let h,vakalar;
const kemik=()=>{const o=new T.Object3D();return o;};
const sahte=()=>{
  const el=()=>({avuc:kemik(),el:kemik(),omuz:kemik(),dirsek:kemik()}),b={kol:{L:el(),R:el()},gogus:kemik(),basYeri:v=>v.set(0,1.6,0)},e=new Map();
  return {kadro:{h},beden:()=>b,yer:r=>r.oku(0),esya:a=>{if(!e.has(a))e.set(a,kemik());return e.get(a);}};
};
const kur=vaka=>{
  const s=sahte(),liste=HALKALAR.map(x=>x.vakaya?{...x,...x.vakaya(vaka)}:x),film=[];
  for(const x of liste){const k=new Halka(s,x.id);x.kur(k,film.at(-1),vaka);film.push(k);}
  return {s,liste,film};
};

beforeAll(async()=>{
  globalThis.location={search:''};
  const {vakaSec}=await import('../src/koy3d/izler.js');
  vakalar=Object.entries(ROTA).map(([katil,tohum])=>vakaSec({katil,tohum,deneme:true}));
  h=await hareketYukle(URL.createObjectURL(new Blob([fs.readFileSync(new URL('../src/koy3d/gecmis/hareket.bin',import.meta.url))])));
});

describe('1936 zinciri',()=>{
  it('dört rotanın hepsini kapsar',()=>{expect(new Set(vakalar.map(v=>v.route)).size).toBe(4);});

  it('her halka bir öncekinin bıraktığı eşyadan başlar',()=>{
    const p=new T.Vector3(),q=new T.Quaternion();
    for(const v of vakalar){
      const {s,liste,film}=kur(v);
      for(let i=0;i<film.length-1;i++){
        const f=film[i],hedef=liste[i+1];
        if(f.sonEsya)p.set(...f.sonEsya.yer);
        else{
          const o=f.esyalar.find(e=>e.tur===hedef.tur);expect(o,`${f.id}: ${hedef.tur} düşmüyor`).toBeTruthy();
          let y=null;for(const [t,fn] of o.yol)if(f.sure>=t)y=fn;expect(y(f.sure,p,q,s)).toBeTruthy();
        }
        expect(Math.hypot(p.x-hedef.yer[0],p.y-hedef.yer[1],p.z-hedef.yer[2]),`${f.id} → ${hedef.id}`).toBeLessThan(.08);
      }
    }
  });

  it('aynı kişi iki halka arasında yer değiştirmez',()=>{
    for(const v of vakalar){
      const {film}=kur(v);
      for(let i=1;i<film.length;i++)for(const r of film[i].roller){
        const o=film[i-1].roller.find(k=>k.ad===r.ad);if(!o||r.gorunum(0)<.5)continue;
        const a=o.oku(film[i-1].sure),b=r.oku(0);expect(Math.hypot(a.x-b.x,a.z-b.z),`${film[i].id}: ${r.ad}`).toBeLessThan(.12);
      }
    }
  });

  it('görünen kimse sıçramaz; yer değiştirme yalnız kesmede olur',()=>{
    for(const v of vakalar)for(const f of kur(v).film)for(const r of f.roller){
      const a={},b={};
      for(let t=.1;t<f.sure;t+=.05){
        r.nerede(t-.05,a);r.nerede(t,b);if(r.gorunum(t)<.3||Math.hypot(a.x-b.x,a.z-b.z)<.35)continue;
        expect(f.kameralar.some(k=>Math.abs(k.t-t)<.16),`${f.id}: ${r.ad} ${t.toFixed(2)} sn`).toBe(true);
      }
    }
  });

  it('çekimler baştan başlar, birbirini ezmez',()=>{
    for(const v of vakalar)for(const f of kur(v).film){
      expect(f.sure).toBeGreaterThan(20);expect(f.sure).toBeLessThan(62);expect(f.kameralar[0].t).toBe(0);
      f.kameralar.forEach((k,i)=>{const s=f.kameralar[i+1]?.t??f.sure;expect(s-k.t,`${f.id}: çekim ${i}`).toBeGreaterThan(.45);expect(k.t).toBeLessThan(f.sure);});
    }
  });

  it('anlatıcı okunacak kadar ekranda kalır, üst üste binmez',()=>{
    for(const v of vakalar)for(const f of kur(v).film)f.sozler.forEach((s,i)=>{
      const son=Math.min(s.t+s.sure,f.sozler[i+1]?.t??1e9,f.kapanis?1e9:f.sure+1.1);
      expect(s.metin.length/(son-s.t),`${f.id}: ${s.metin}`).toBeLessThan(24);
    });
  });

  it('her halkada bir şey el değiştirir',()=>{
    const {film}=kur(vakalar[0]);
    for(const f of film.slice(0,-1)){expect(f.devirler.length,f.id).toBeGreaterThan(0);for(const d of f.devirler)expect(d.t).toBeLessThan(f.sure);}
  });
});
