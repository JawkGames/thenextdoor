// Görsel oyun arayüzünün saf parçaları: üç boyutlu dünyanın içerikle eşleşmesi ve sahne yöneticisi.
import {describe,it,expect} from 'vitest';
import fs from 'node:fs';
import {sahneYoneticisi} from '../src/arayuz/sahne-yoneticisi.js';
import {ESYA} from '../src/tek/esyalar.js';
import {koy} from '../src/icerik/index.js';
import {GOVDE,BOY} from '../src/koy3d/kadro.js';
import {MEKAN3D} from '../src/masa3d/mekanlar.js';

const {kisiler,mekanlar}=koy;
const var_=yol=>fs.existsSync(new URL('../'+yol,import.meta.url));

describe('üç boyutlu dünya içerikle eksiksiz eşleşir',()=>{
  it('her köylünün gövdesi ve o gövdeden çekilmiş kart fotoğrafı var; kimse gövdesini paylaşmaz',()=>{
    for(const id of Object.keys(kisiler)){
      expect(GOVDE[id],id).toBeTruthy();
      expect(var_(`src/koy3d/gecmis/kisi/${GOVDE[id][0]}.glb`),id).toBe(true);
      expect(var_(`varliklar/gorsel/portre/${id}.webp`),id).toBe(true);
    }
    expect(new Set(Object.values(GOVDE).map(([a])=>a)).size).toBe(Object.keys(GOVDE).length);
    for(const id of Object.keys(BOY)) expect(GOVDE[id],id).toBeTruthy();
  });
  it('olay yeri ve kayıp filmi açılabilecek her mekân üç boyutlu kurulu',()=>{
    const yerler=new Set(Object.values(kisiler).flatMap(k=>[k.ev,k.kayip?.mekan??k.ev]));
    for(const id of yerler){ expect(mekanlar[id],id).toBeTruthy(); expect(MEKAN3D[id],id).toBeTypeOf('function'); }
  });
  it('her eşyanın bıraktığı izin modeli var',()=>{
    const kaynak=fs.readFileSync(new URL('../src/masa3d/nesneler.js',import.meta.url),'utf8');
    for(const e of Object.values(ESYA)) expect(new RegExp(`(^|[\\s,{])'?${e.iz}'?[(:]`,'m').test(kaynak),e.iz).toBe(true);
  });
});

describe('sahne yöneticisi',()=>{
  const sahte=(kayit,ad)=>({baslat:()=>kayit.push('+'+ad),durdur:()=>kayit.push('-'+ad)});
  it('aynı anda tek sahne çalışır: geçişte eskisi durur, yenisi başlar',()=>{
    const k=[], y=sahneYoneticisi();
    y.gec('a',sahte(k,'a')); y.gec('b',sahte(k,'b')); y.durdur();
    expect(k).toEqual(['+a','-a','+b','-b']);
    expect(y.ad).toBeNull();
  });
  it('sahnenin hatası öbürünü engellemez',()=>{
    const k=[], hatalar=[], y=sahneYoneticisi({hata:(e,ad)=>hatalar.push(ad)});
    y.gec('a',{baslat(){}, durdur(){throw new Error('x');}});
    y.gec('b',sahte(k,'b'));
    expect(k).toEqual(['+b']); expect(hatalar).toEqual(['a']); expect(y.ad).toBe('b');
  });
});
