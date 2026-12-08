// Köylü sözleri: her köylünün dosyası tam, kalıplar doğru, kurulan cümlelerde boşluk ya da yer tutucu kalmıyor.
import {describe,it,expect} from 'vitest';
import {kisiler,iyelik} from '../src/dil/tr/sozler/index.js';
import {sozleriKur} from '../src/diyalog/soz-kur.js';
import {koy} from '../src/icerik/index.js';

const S=sozleriKur({kisiler,iyelik});
const ALANLAR=['selam','yine','neredeOn','ev','gecti','bilmem','benimGecti','benimKorku','yanimda','sahipKalip','ikinci','veda','kurtuldu','itiraf'];

describe('köylü sözleri',()=>{
  it('her köylünün dosyası ve tamlaması var',()=>{
    for(const id of Object.keys(koy.kisiler)){ expect(kisiler[id],id).toBeTruthy(); expect(iyelik[id],id).toBeTruthy(); }
  });
  it('alanlar eksiksiz',()=>{
    for(const [id,s] of Object.entries(kisiler)){
      for(const a of ALANLAR) expect(s[a],id+'.'+a).toBeDefined();
      expect(s.sahipKalip.length,id).toBe(3);
      for(const k of s.sahipKalip) expect(k.startsWith('{kimin}'),id+': '+k).toBe(true);
      for(const k of s.ikinci) expect(k.match(/\{kimin\}/g)?.length,id+': '+k).toBe(1);
      if(koy.kisiler[id].is&&koy.kisiler[id].is!==koy.kisiler[id].ev) expect(s.is,id+'.is').toBeTruthy();
    }
  });
  it('kurulan sözlerde yer tutucu kalmaz, kimlikler kişi içinde tektir',()=>{
    for(const id of Object.keys(kisiler)){
      const l=S.butunSozler(id), g=new Set();
      for(const s of l){ expect(s.metin,id+'/'+s.id).toMatch(/\S/); expect(s.metin).not.toMatch(/\{|\}|undefined|null/); g.add(s.id); }
      expect(g.size,id).toBe(l.length);
    }
  });
  it('“de” eki tamlamaya uyar',()=>{
    const l=S.kiminSozu('dursun',{cevap:'yaninda',kimler:['abdullah']});
    expect(l[1].metin).toMatch(/Hocanın da/);
  });
});
