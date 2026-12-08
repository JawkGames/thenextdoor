import {describe,it,expect} from 'vitest';
import {izgaraKur,enYakinKare,yerlesimKur,MASA} from '../src/arayuz/masa-ekrani.js';

describe('masa ekrani yerlesimi',()=>{
  it('kareler masadaki bos alanin icinde kalir ve herkese yer vardir',()=>{
    for(const n of [1,7,12,18,24,25]){
      const iz=izgaraKur(n);
      expect(iz.kareler.length).toBeGreaterThanOrEqual(n);
      for(const k of iz.kareler){
        expect(k.x-iz.w/2).toBeGreaterThanOrEqual(MASA.alan.x); expect(k.x+iz.w/2).toBeLessThanOrEqual(MASA.alan.x+MASA.alan.w);
        expect(k.y-iz.h/2).toBeGreaterThanOrEqual(MASA.alan.y); expect(k.y+iz.h/2).toBeLessThanOrEqual(MASA.alan.y+MASA.alan.h);
      }
    }
  });
  it('az kisi olunca kartlar buyur',()=>{ expect(izgaraKur(12).w).toBeGreaterThan(izgaraKur(24).w); });
  it('birakilan kart en yakin kareye oturur',()=>{
    const iz=izgaraKur(24), k=iz.kareler[9];
    expect(enYakinKare(iz.kareler,k.x+10,k.y-12)).toBe(9);
  });
  it('saklanan yerlesim korunur; gecersiz ve cakisan kareler yeniden dagitilir',()=>{
    const y=yerlesimKur(['a','b','c','d'],6,{a:4,b:4,c:99,x:1});
    expect(y.a).toBe(4);
    expect(new Set(Object.values(y)).size).toBe(4);
    expect(Object.keys(y).sort()).toEqual(['a','b','c','d']);
    for(const v of Object.values(y)){ expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(6); }
  });
});
