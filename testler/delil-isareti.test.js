import {describe,it,expect} from 'vitest';
import * as T from 'three';
import {tekOrtuAc,ortuAcildiMi} from '../src/tek/motor.js';
import {delilHalkasi,delilHalkalariGuncelle} from '../src/masa3d/delil-isareti.js';
describe('delil işareti ve örtü anlatımı',()=>{
 it('halka delil merkezindedir; keşfedilmemiş nesnelere hiçbir halka gösterilmez',()=>{
  const mat=new T.MeshBasicMaterial(),h=new Map();
  for(const [id,x,z] of [['n1',.4,.7],['n2',-.2,1.1],['n3',.1,-.3]]){const m=delilHalkasi({id,merkez:new T.Vector3(x,.1,z),boy:new T.Vector3(.6,.2,.4),taban:.006,mat});expect(m.visible).toBe(false);expect(m.position.x).toBe(x);expect(m.position.z).toBe(z);h.set(id,m);}
  delilHalkalariGuncelle(h,['n2','olmayan']);expect([...h].filter(([,v])=>v.visible).map(([id])=>id)).toEqual(['n2']);
  delilHalkalariGuncelle(h,['n1','n3']);expect([...h].filter(([,v])=>v.visible).map(([id])=>id)).toEqual(['n1','n3']);
 });
 it('örtü anlatımı olay yeri ve kurban başına bir kez, kayıt yeniden açılsa da tek kalır',()=>{
  const bir={gun:1,kisi:'arif',mekan:'arif-evi',olum:true},iki={gun:2,kisi:'kadir',mekan:'kadir-evi',olum:true};
  const d={surum:2,tohum:123,sahneler:[bir],bitti:null};
  expect(ortuAcildiMi(d)).toBe(false);const a=tekOrtuAc(d);expect(ortuAcildiMi(a)).toBe(true);expect(tekOrtuAc(a)).toBe(a);expect(a.ortuAcilan).toHaveLength(1);expect(d.ortuAcilan).toBeUndefined();
  const yukle=JSON.parse(JSON.stringify(a));expect(ortuAcildiMi(yukle)).toBe(true);
  const sonraki={...yukle,sahneler:[bir,iki]};expect(ortuAcildiMi(sonraki)).toBe(false);const b=tekOrtuAc(sonraki);expect(b.ortuAcilan).toHaveLength(2);expect(ortuAcildiMi(b,bir)).toBe(true);
  expect(tekOrtuAc({...b,sahneler:[{gun:3,kisi:'riza',mekan:'kapi',olum:false}]}).ortuAcilan).toHaveLength(2);
 });
});
