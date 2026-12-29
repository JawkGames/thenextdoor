import {describe,it,expect} from 'vitest';
import {TERZI,bedenKalibi} from '../src/koy3d/gecmis/terzi.js';
import {GOVDE} from '../src/koy3d/kadro.js';

describe('1943 köylülerin bağımsız giysi kalıpları',()=>{
 it('24 kişinin ayrı vücut profili ve işine uygun farklı başlıkları var',()=>{const adlar=Object.values(GOVDE).map(([a])=>a);expect(adlar.every(a=>TERZI[a])).toBe(true);expect(new Set(adlar.map(a=>JSON.stringify(TERZI[a]))).size).toBe(24);expect(TERZI.ismail.baslik).toBe('kasket');expect(TERZI.mahmut.baslik).toBe('kalpak');expect(TERZI.abdullah.baslik).toBe('sarik');});
 it('Naciye dolgun, İsmail ince; el, baş ve düşey boy korunur',()=>{const n=bedenKalibi(.15,.18,.12,TERZI.naciye),i=bedenKalibi(.15,.18,.12,TERZI.ismail);expect(n[0]).toBeGreaterThan(.18);expect(n[2]).toBeGreaterThan(.135);expect(i[0]).toBeLessThan(.15);for(const p of Object.values(TERZI)){expect(bedenKalibi(.7,.55,.05,p)).toEqual([.7,.55,.05]);expect(bedenKalibi(.06,.95,.08,p)).toEqual([.06,.95,.08]);for(let y=-1;y<=1;y+=.05){const q=bedenKalibi(.17,y,.1,p);expect(q.every(Number.isFinite)).toBe(true);expect(q[1]).toBe(y);}}});
 it('dört yaşlı kadın örtülü; dört genç kadın kendi saçıyla ve Emine sarı yazmayı cebinde taşır',()=>{const a=['hatice','naciye','sultan','zeliha'].map(id=>TERZI[id]);expect(a.every(p=>p.ortu)).toBe(true);expect(new Set(a.map(p=>p.ortu.renk)).size).toBe(4);expect(['elif','emine','fadime','gulsum'].every(id=>!TERZI[id].ortu)).toBe(true);expect(TERZI.emine.yazma.renk).toBe('#a28442');});
});
