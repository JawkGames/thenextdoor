import {describe,it,expect,beforeAll} from 'vitest';
import fs from 'node:fs';
import * as T from 'three';
import {hareketYukle} from '../src/koy3d/gecmis/hareket.js';
import {Halka} from '../src/koy3d/gecmis/sahne.js';
import {HIKAYELER} from '../src/koy3d/gecmis/hikayeler/liste.js';
import {SOHBET,okuma} from '../src/koy3d/giris/sohbet.js';
import {sevincKadrosu} from '../src/koy3d/giris/sevinc.js';
import kisiler from '../src/dil/tr/kisiler.js';

// Menüdeki her hikâye aynı kurallara uyar: iz ize bağlanır, kimse sıçramaz, yazı okunur, son karar iki yola ayrılır.
let h;const hazir=[];
const kemik=()=>new T.Object3D();
function kur(m){
  const el=()=>({avuc:kemik(),el:kemik(),omuz:kemik(),dirsek:kemik()}),b={kol:{L:el(),R:el()},gogus:kemik(),basYeri:v=>v.set(0,1.6,0)},e=new Map();
  const s={kadro:{h},beden:()=>b,yer:r=>r.oku(0),esya:a=>{if(!e.has(a))e.set(a,kemik());return e.get(a);}},film=[];
  for(const x of [...m.halkalar,...m.sonlar]){const k=new Halka(s,x.id);x.kur(k,film.at(-1));film.push(k);}
  return {s,m,film,N:m.halkalar.length};
}
beforeAll(async()=>{
  h=await hareketYukle(URL.createObjectURL(new Blob([fs.readFileSync(new URL('../src/koy3d/gecmis/hareket.bin',import.meta.url))])));
  for(const a of HIKAYELER.filter(x=>!x.gizli))hazir.push({a,...kur((await a.yukle()).default)});
});

describe('3D Köy hikâyeleri',()=>{
  it('listedeki sayı film sayısıdır; son karar iki sona açılır',()=>{
    expect(hazir.length).toBeGreaterThan(0);
    for(const {a,m} of hazir){expect(m.halkalar.length,a.id).toBe(a.adet);expect(m.sonlar.length).toBe(2);expect(m.karar.soru).toBeTruthy();expect(kisiler[a.mahkum],a.mahkum).toBeTruthy();expect(m.halkalar.at(-1).tur).toBe('kisi');}
  });
  it('her film sonraki izi yerine bırakır',()=>{
    const p=new T.Vector3(),q=new T.Quaternion();
    for(const {m,film,s,N} of hazir)for(let i=0;i<N-2;i++){
      const d=m.halkalar[i+1],o=film[i].esyalar.find(e=>e.tur===d.tur);expect(o,`${film[i].id}: ${d.tur} düşmüyor`).toBeTruthy();
      let y=null;for(const [t,f] of o.yol)if(film[i].sure>=t)y=f;expect(y(film[i].sure,p,q,s)).toBeTruthy();
      if(d.tur==='kupe'&&m.halkalar[i].id==='laf')continue;
      expect(Math.hypot(p.x-d.yer[0],p.y-d.yer[1],p.z-d.yer[2]),`${film[i].id} → ${d.id}`).toBeLessThan(.08);
    }
  });
  it('görünen kimse sıçramaz',()=>{
    const hata=[];
    for(const {film} of hazir)for(const f of film)for(const r of f.roller){
      const a={},b={};
      for(let t=.1;t<f.sure;t+=.05){r.nerede(t-.05,a);r.nerede(t,b);if(r.gorunum(t)<.3||Math.hypot(a.x-b.x,a.z-b.z)<.35)continue;if(!f.kameralar.some(k=>Math.abs(k.t-t)<.16))hata.push(`${f.id}: ${r.ad} ${t.toFixed(2)}`);}
    }
    expect(hata).toEqual([]);
  });
  it('çekim süreleri ve altyazılar izlenebilir',()=>{
    const hata=[];
    for(const {film} of hazir)for(const f of film){
      if(f.sure<20||f.sure>66||f.kameralar[0].t!==0)hata.push(`${f.id}: süre ${f.sure}`);
      f.kameralar.forEach((k,i)=>{const s=(f.kameralar[i+1]?.t??f.sure)-k.t;if(s<.8)hata.push(`${f.id}: çekim ${i} ${s.toFixed(2)} sn`);});
      f.sozler.forEach((s,i)=>{const son=Math.min(s.t+s.sure,f.sozler[i+1]?.t??1e9,f.kapanis?1e9:f.sure+1.1),v=s.metin.length/(son-s.t);if(v>20)hata.push(`${f.id}: ${v.toFixed(0)} harf/sn “${s.metin}”`);if(f.sozler[i+1]&&s.t+s.sure>f.sozler[i+1].t+.7)hata.push(`${f.id}: üst üste “${s.metin}”`);});
      if(!f.devirler.length&&!f.simdi&&!f.hapis)hata.push(`${f.id}: el değiştiren yok`);
    }
    expect(hata).toEqual([]);
  });
  it('sabit kamera kimsenin içinde durmaz',()=>{
    const hata=[],o={};
    for(const {film} of hazir)for(const f of film)f.kameralar.forEach((k,i)=>{
      if(k.tur==='takip')return;const son=f.kameralar[i+1]?.t??f.sure;
      for(let t=k.t+.1;t<son;t+=.2){const u=(t-k.t)/(son-k.t),x=k.a[0]+(k.b[0]-k.a[0])*u,z=k.a[2]+(k.b[2]-k.a[2])*u;
        for(const r of f.roller){if(r.gorunum(t)<.5)continue;r.nerede(t,o);if(Math.hypot(o.x-x,o.z-z)<.42){hata.push(`${f.id}: çekim ${i} ${r.ad} ${t.toFixed(1)}`);return;}}}
    });
    expect(hata).toEqual([]);
  });
});
describe('taksi',()=>{
  it('sohbet hiçbir köylünün adını anmaz ve her seçim karşılık bulur',()=>{
    const metin=SOHBET.flatMap(a=>Array.isArray(a)?[a[1]]:a.sec?a.sec.flatMap(([m,c])=>[m,...c]):[]).join(' ');
    for(const k of Object.values(kisiler)){const ad=(k.ad??'').split(' ')[0];if(ad)expect(metin.includes(ad),ad).toBe(false);}
    for(const a of SOHBET)if(a.sec){expect(a.sec.length).toBe(3);for(const [m,c] of a.sec){expect(m).toBeTruthy();expect(c.length).toBeGreaterThan(0);}}
    expect(okuma('Merhaba beyim')).toBeGreaterThan(1.5);
  });
  it('kazanma sahnesinde her suçlunun gövdesi vardır; o oyunda ölen kalabalıkta durmaz',()=>{
    const var_=new Set(fs.readdirSync(new URL('../src/koy3d/gecmis/kisi/',import.meta.url)).map(a=>a.replace('.glb','')));
    for(const id of Object.keys(kisiler))for(const a of sevincKadrosu(id))expect(var_.has(a),id+': '+a).toBe(true);
    expect(sevincKadrosu('naciye',['arif','abdullah'])).not.toEqual(expect.arrayContaining(['arif']));
    expect(sevincKadrosu('naciye',['arif','abdullah'])).not.toContain('imam');
  });
});
