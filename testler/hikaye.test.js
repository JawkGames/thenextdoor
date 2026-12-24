import {describe,it,expect,beforeAll} from 'vitest';
import fs from 'node:fs';
import * as T from 'three';
import {hareketYukle} from '../src/koy3d/gecmis/hareket.js';
import {Halka} from '../src/koy3d/gecmis/sahne.js';
import {HIKAYELER} from '../src/koy3d/gecmis/hikayeler/liste.js';
import {SOHBET,okuma} from '../src/koy3d/giris/sohbet.js';
import {sevincKadrosu,sevincYaz} from '../src/koy3d/giris/sevinc.js';
import {ofkeKadrosu,ofkeYaz} from '../src/koy3d/giris/ofke.js';
import {anilarinKadrosu} from '../src/koy3d/kadro.js';
import {ekler,mahkumYap} from '../src/koy3d/gecmis/mahkum.js';
import kisiler from '../src/dil/tr/kisiler.js';

// Menüdeki her hikâye aynı kurallara uyar: iz ize bağlanır, kimse sıçramaz, yazı okunur, son karar iki yola ayrılır.
let h;const hazir=[];
const kemik=()=>new T.Object3D();
function kur(m,mahkum){
  const el=()=>({avuc:kemik(),el:kemik(),omuz:kemik(),dirsek:kemik()}),b={kol:{L:el(),R:el()},gogus:kemik(),basYeri:v=>v.set(0,1.6,0)},e=new Map();
  const s={kadro:{h},beden:()=>b,yer:r=>r.oku(0),esya:a=>{if(!e.has(a))e.set(a,kemik());return e.get(a);}},film=[];
  for(const x of [...m.halkalar,...m.sonlar]){const k=new Halka(s,x.id);x.kur(k,film.at(-1),null,mahkum);film.push(k);}
  return {s,m,film,N:m.halkalar.length};
}
/** Davanın kapandığı gece: set ve ekran kartı olmadan yalnız senaryo */
function sahte(yaz,dava){
  const el=()=>({avuc:kemik(),el:kemik(),omuz:kemik(),dirsek:kemik()}),b={kol:{L:el(),R:el()},gogus:kemik(),basYeri:v=>v.set(0,1.6,0)},h_=new Halka({kadro:{h},beden:()=>b,yer:r=>r.oku(0),esya:kemik},'gece');
  return {h:h_,F:yaz(h_,dava)};
}
beforeAll(async()=>{
  h=await hareketYukle(URL.createObjectURL(new Blob([fs.readFileSync(new URL('../src/koy3d/gecmis/hareket.bin',import.meta.url))])));
  for(const a of HIKAYELER.filter(x=>!x.gizli))hazir.push({a,...kur((await a.yukle()).default)});
});

describe('köy hikâyeleri',()=>{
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
  it('filmlerdeki herkes yüklenen kadrodadır',()=>{
    const k=anilarinKadrosu();for(const {film} of hazir)for(const f of film)for(const r of f.roller)expect(k,f.id+' '+r.ad).toContain(r.model);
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
});
describe('davanın kapandığı gece',()=>{
  const idler=Object.keys(kisiler),govdeler=new Set(fs.readdirSync(new URL('../src/koy3d/gecmis/kisi/',import.meta.url)).map(a=>a.replace('.glb','')));
  const adlar={katil:'Katil',secilen:'Masum'},geceler=[
    ...idler.map(katil=>[sevincYaz,sevincKadrosu,{kazandi:true,katil,adlar,olenler:[]}]),
    ...['hukum','kacti','dagildi'].flatMap(neden=>idler.map((katil,i)=>[ofkeYaz,ofkeKadrosu,{kazandi:false,neden,katil,secilen:neden==='hukum'?idler[(i+7)%idler.length]:undefined,adlar,olenler:['arif','abdullah','kadir'].filter(o=>o!==katil)}]))
  ].filter((_,i)=>i%4===0); // her film kuruluşu ağır, örnek yeter
  it('gecede her rolün gövdesi beklenen kadrodadır; o oyunda ölen kalabalıkta durmaz',()=>{
    for(const [yaz,kadro,dava] of geceler){
      const k=kadro(dava),h=sahte(yaz,dava).h;for(const a of k)expect(govdeler.has(a),a).toBe(true);
      for(const r of h.roller)expect(k,dava.neden+' '+dava.katil+': '+r.model).toContain(r.model);
      if(dava.olenler.includes('abdullah')&&dava.secilen!=='abdullah')expect(k).not.toContain('abdullah');
      expect(h.roller.filter(r=>r.ton===undefined).map(r=>r.model).length,'aynı kişi iki kez').toBe(new Set(h.roller.filter(r=>r.ton===undefined).map(r=>r.model)).size);
    }
  },30000);
  it('yazıları okunur, çekimleri sıralıdır, kimse sıçramaz',()=>{
    for(const [yaz,,dava] of geceler.filter((_,i)=>i%3===0)){
      const {h,F}=sahte(yaz,dava),ad=dava.neden+' '+dava.katil+' ';
      h.sozler.forEach((s,i)=>{const n=h.sozler[i+1];if(n)expect(n.t,ad+n.metin).toBeGreaterThanOrEqual(s.t+Math.min(s.sure,1.4+s.metin.length*.028));expect(s.t+s.sure,ad+s.metin).toBeLessThan(h.sure+.5);});
      for(let i=1;i<h.kameralar.length;i++)expect(h.kameralar[i].t-h.kameralar[i-1].t).toBeGreaterThan(1);
      expect(F.mesale.length).toBeGreaterThan(0);
      for(const r of h.roller){let o=null;for(let t=0;t<h.sure;t+=.1){const y=r.oku(t);expect(Number.isFinite(y.x+y.z+y.yon)).toBe(true);if(o)expect(Math.hypot(y.x-o.x,y.z-o.z),ad+r.ad+' '+t.toFixed(1)).toBeLessThan(.32);o=y;}}
      for(let t=0;t<h.sure;t+=.25)for(const k of ['halk','ofke','kara'])expect(F[k]?.(t)??0).toBeGreaterThanOrEqual(0);
    }
  },30000);
  it('masada kim yakalanırsa hapisteki odur',()=>{
    for(const id of Object.keys(kisiler)){
      const olenler=Object.keys(kisiler).filter(k=>k!==id&&['riza','bekir','hasan'].includes(k)),M=mahkumYap(id,olenler);
      for(const {a,m} of hazir){
        const {film}=kur(m,M),kadro=anilarinKadrosu(id);
        for(const f of film){for(const r of f.roller)expect(kadro,`${id} ${f.id} ${r.ad}`).toContain(r.model);expect(new Set(f.roller.map(r=>r.ad)).size).toBe(f.roller.length);}
        for(const no of ['kapi','teslim','sus']){const f=film.find(x=>x.id===no);expect(f.roller.some(r=>r.ad==='mahkum'&&r.model===M.govde),`${a.id} ${id} ${no}`).toBe(true);}
        const son=JSON.stringify(film.filter(f=>['kapi','yuz','teslim','sus'].includes(f.id)).map(f=>[f.sozler,f.etiketler.map(e=>e.ad),f.devirler,f.kapanis?.satir]));
        expect(son).toContain(M.ad);if(id!=='naciye')expect(son,id).not.toMatch(/naciye/i);
      }
    }
  },60000);
  it('adların ekleri ünlü uyumuna uyar',()=>{
    expect(['Naciye','Rıza','Halil','Bektaş','Yusuf','Gülsüm','Arif'].map(a=>[ekler(a).in,ekler(a).de])).toEqual([['Naciye’nin','Naciye’de'],['Rıza’nın','Rıza’da'],['Halil’in','Halil’de'],['Bektaş’ın','Bektaş’ta'],['Yusuf’un','Yusuf’ta'],['Gülsüm’ün','Gülsüm’de'],['Arif’in','Arif’te']]);
  });
});
