import {describe,it,expect,beforeEach,vi} from 'vitest';

// Menünün ayar ve kayıt tarafı: aletlerin yeri, parlaklık sınırı, köyde süren hikâyenin kaydı.
const depo=new Map();
beforeEach(()=>{depo.clear();vi.resetModules();globalThis.localStorage={getItem:k=>depo.get(k)??null,setItem:(k,v)=>void depo.set(k,String(v)),removeItem:k=>void depo.delete(k)};});

describe('menü',()=>{
  it('parlaklık sınırda kalır, bozuk kayıt varsayılana döner',async()=>{
    depo.set('7d7k-goruntu','{"titreme":false,"parlaklik":"çok"}');
    const {goruntu,goruntuAyarla,PARLAKLIK}=await import('../src/platform/goruntu.js');
    expect(goruntu).toEqual({titreme:false,parlaklik:1});
    goruntuAyarla('parlaklik',9);expect(goruntu.parlaklik).toBe(PARLAKLIK.cok);
    goruntuAyarla('parlaklik',0);expect(goruntu.parlaklik).toBe(PARLAKLIK.az);
    expect(JSON.parse(depo.get('7d7k-goruntu')).parlaklik).toBe(PARLAKLIK.az);
    expect(()=>goruntuAyarla('yok',1)).toThrow();
  });
  it('köydeki hikâye yeni dava açılana kadar "Devam" için saklanır',async()=>{
    const {koyOku,koyYaz,koySil}=await import('../src/arayuz/koy-vakasi.js');
    expect(koyOku()).toBeNull();
    const k={hikaye:'muhtarin-karisi',dava:{kazandi:true,katil:'halil',olenler:['arif'],gun:6},yeni:true};
    koyYaz(k);expect(koyOku()).toEqual(k);
    depo.set('7d7k-koy','{bozuk');expect(koyOku()).toBeNull();
    koyYaz(k);koySil();expect(koyOku()).toBeNull();
  });
  it('yan masa büyük masanın solunda ve onunla aynı yüksekliktedir',async()=>{
    const {yanda}=await import('../src/masa3d/yan/yer.js'),{MY,MGEN}=await import('../src/masa3d/olcu.js');
    expect(yanda(0,0,0)[1]).toBe(MY);expect(yanda(0,0,.415)[0]).toBeLessThanOrEqual(-MGEN/2);
    expect(yanda(1,0,0)[2]).toBeLessThan(yanda(-1,0,0)[2]); // ekranın sağı büyük masaya bakar
  });
});
