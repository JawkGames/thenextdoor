import {describe,it,expect} from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {yuzeyBul,adimParametreleri,ses3dKur} from '../src/koy3d/ses3d.js';
import {YER,BOLGE,SINIR,TERAS,zeminY,bolgeBul} from '../src/koy3d/yerlesim.js';
import {BELGELER,BELGE_SIRASI} from '../src/koy3d/belgeler.js';

describe('3D Ses Motoru ve Yüzey Algısı (ses3d)',()=>{
  it('iç mekan, yanık ev, ıslak arnavut ve toprak yüzeylerini doğru ayırt eder',()=>{
    const yer=(id,x,z)=>yuzeyBul(x+YER[id][0],z+YER[id][1]);
    expect(yer('ofis',0,18.5)).toBe('ahsap');
    expect(yer('bakkal',7.4,7.5)).toBe('ahsap');
    expect(yer('kahve',0,0)).toBe('ahsap');
    expect(yer('cami',0,0)).toBe('hali');
    expect(yer('yanik',-7.9,-6.2)).toBe('kul');
    expect(yer('mezarlik',-9.5,-15.6)).toBe('toprak');
    expect(yuzeyBul(0.3,4.0)).toBe('islak-tas');
    expect(yuzeyBul(30,-15)).toBe('toprak');
  });

  it('adım parametreleri iç mekan ahşap, dış mekan ıslak taş ve toprak için belirgin farklı profiller üretir',()=>{
    const ahsap=adimParametreleri('ahsap',false);
    const tas=adimParametreleri('islak-tas',false);
    const toprak=adimParametreleri('toprak',false);
    const kul=adimParametreleri('kul',false);

    // İç mekan ahşap: en güçlü derin gövde vuruşu ve rezonans
    expect(ahsap.subGain).toBeGreaterThan(tas.subGain);
    expect(ahsap.subGain).toBeGreaterThan(toprak.subGain);
    expect(ahsap.resGain).toBeGreaterThan(toprak.resGain*4);

    // Dış mekan ıslak taş: kısa sert vuruş + belirgin su sıçraması
    expect(tas.thumpDur).toBeLessThan(ahsap.thumpDur);
    expect(tas.splashGain).toBeGreaterThan(0.25);
    expect(tas.gritFreq).toBeGreaterThan(toprak.gritFreq);

    // Dış mekan toprak: uzun çakıl/toprak ezilmesi, rezonanssız yumuşak basış
    expect(toprak.gritDur).toBeGreaterThan(tas.gritDur*2);
    expect(toprak.gritGain).toBeGreaterThan(ahsap.gritGain*3);
    expect(toprak.splashGain).toBe(0);

    for(const yuzey of ['ahsap','toprak','islak-tas','kul']){
      const normal=adimParametreleri(yuzey,false);
      const yavas=adimParametreleri(yuzey,true);
      expect(normal.fBase).toBeLessThan(85);
      expect(normal.fDrop).toBeLessThan(50);
      expect(normal.gainScale).toBe(1);
      expect(yavas.yavas).toBe(true);
      expect(yavas.gainScale).toBeLessThan(0.6);
      expect(yavas.lpCeiling).toBeLessThan(normal.lpCeiling);
      expect(yavas.subGain).toBeLessThan(normal.subGain);
    }
    expect(kul.gritGain).toBeGreaterThan(ahsap.gritGain*2);
    expect(adimParametreleri('bilinmeyen',false).yuzey).toBe('toprak');
  });

  it('halı en sessiz ve en yumuşak basılan zemindir',()=>{
    const hali=adimParametreleri('hali',false),ahsap=adimParametreleri('ahsap',false);
    expect(hali.lpCeiling).toBeLessThan(ahsap.lpCeiling);
    expect(hali.splashGain).toBe(0);
  });

  it('yerleşim planında mekânlar sınır içindedir ve üst üste binmez',()=>{
    const kapali=BOLGE.filter(b=>!['soncemaat','avlu'].includes(b.id));
    for(const b of kapali){
      expect(b.minX).toBeGreaterThan(SINIR.minX);expect(b.maxX).toBeLessThan(SINIR.maxX);
      expect(b.minZ).toBeGreaterThan(SINIR.minZ);expect(b.maxZ).toBeLessThan(SINIR.maxZ);
      expect(bolgeBul((b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2).id).toBe(b.id);
      for(const a of kapali)if(a!==b)expect(a.minX<b.maxX&&a.maxX>b.minX&&a.minZ<b.maxZ&&a.maxZ>b.minZ).toBe(false);
    }
    expect(zeminY(0,0)).toBe(0);
    expect(zeminY(YER.cami[0],YER.cami[1])).toBeGreaterThan(TERAS);
    expect(zeminY(YER.cami[0],YER.cami[1]+12)).toBe(TERAS);
  });

  it('her köy mekânının okunacak bir delili vardır',()=>{
    expect(new Set(BELGE_SIRASI).size).toBe(12);
    for(const id of BELGE_SIRASI){
      const b=BELGELER[id];
      expect(b.satirlar.length).toBeGreaterThan(0);
      expect(Boolean(b.foto||b.evrak)).toBe(true);
    }
  });

  it('Node ortamında Web Audio yoksa güvenli sessiz yedek ile çalışır',()=>{
    const ses3d=ses3dKur();
    expect(ses3d.getAudioState().supported).toBe(false);
    expect(()=>{
      ses3d.etkinlestir();
      ses3d.ayarYenile();
      ses3d.cal('adim',{yuzey:'ahsap',yavas:false});
      ses3d.cal('kapi-cal');
      ses3d.cal('cikrik');
      ses3d.cal('ipucu');
      ses3d.guncelle({inside:true,inBakkal:false,inYanik:false,rainEnabled:true,dt:0.016});
      ses3d.temizle();
    }).not.toThrow();
  });

  it('ses3d.js deterministik tohum kullanır ve Math.random içermez',()=>{
    const dosya=fs.readFileSync(path.resolve('src/koy3d/ses3d.js'),'utf8');
    expect(dosya).not.toMatch(/Math\.random/);
  });
});
