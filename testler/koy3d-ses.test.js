import {describe,it,expect} from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {yuzeyBul,adimParametreleri,ses3dKur} from '../src/koy3d/ses3d.js';

describe('3D Ses Motoru ve Yüzey Algısı (ses3d)',()=>{
  it('iç mekan, yanık ev, ıslak arnavut ve toprak yüzeylerini doğru ayırt eder',()=>{
    const sahteDunya={
      indoorBoxes:[
        {minX:-3.1,maxX:3.1,minZ:14.9,maxZ:22.1},
        {minX:4.2,maxX:10.4,minZ:4.6,maxZ:10.6}
      ]
    };
    expect(yuzeyBul(0,18.5,sahteDunya)).toBe('ahsap');
    expect(yuzeyBul(7.4,7.5,sahteDunya)).toBe('ahsap');
    expect(yuzeyBul(-7.9,-6.2,sahteDunya)).toBe('kul');
    expect(yuzeyBul(0.3,4.0,sahteDunya)).toBe('islak-tas');
    expect(yuzeyBul(-9.5,-15.6,sahteDunya)).toBe('toprak');
  });

  it('adım parametreleri topuk tıkırtısı yerine tok alçak frekans profili üretir',()=>{
    for(const yuzey of ['ahsap','toprak','islak-tas','kul']){
      const normal=adimParametreleri(yuzey,false);
      const yavas=adimParametreleri(yuzey,true);

      expect(normal.fBase).toBeLessThan(85);
      expect(normal.fDrop).toBeLessThan(50);
      expect(normal.gainScale).toBe(1);
      if(yuzey==='ahsap'||yuzey==='toprak'){
        expect(normal.lpCeiling).toBeLessThanOrEqual(1050);
      }else{
        expect(normal.lpCeiling).toBeLessThanOrEqual(1420);
      }

      expect(yavas.yavas).toBe(true);
      expect(yavas.gainScale).toBeLessThan(0.6);
      expect(yavas.lpCeiling).toBeLessThan(normal.lpCeiling);
      expect(yavas.subGain).toBeLessThan(normal.subGain);
    }
    expect(adimParametreleri('islak-tas',false).splashGain).toBeGreaterThan(0);
    expect(adimParametreleri('bilinmeyen',false).yuzey).toBe('toprak');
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
