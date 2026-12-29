import {describe,it,expect} from 'vitest';
import * as T from 'three';
import {delilleriYerlestir,delilKamerasi,delilGorunur,delilBedenGuvenli,delilEkranKesisir,tabanKesisir} from '../src/masa3d/delil-yerlesimi.js';
import {zar} from '../src/koy3d/geometri.js';
const V=T.Vector3,konum=new V(-100,0,60);
const yerlestir=(tohum,Y,beden,engeller=[])=>delilleriYerlestir({Y,konum,beden,engeller,r:zar(tohum),esyalar:[.62,.42,.18].map((w,i)=>({n:{id:'n'+i},g:new T.Mesh(new T.BoxGeometry(w,.02,w),new T.MeshBasicMaterial())}))});
const Y={beden:[-.15,.25,.05],yuva:[[-1.35,0,1.05],[1.15,0,1.15],[-.20,0,1.65],[1.75,0,.35],[-1.55,0,-.45],[.65,0,1.80]]};
const kutu=(x,z,w,d)=>new T.Box3(new V(x-w/2,0,z-d/2).add(konum),new V(x+w/2,.5,z+d/2).add(konum));
describe('görünür olay yeri delilleri',()=>{
 it('cesede temas eden, arkasında ve kadraj dışında kalan nesneler reddedilir',()=>{
  const b=kutu(-.15,.25,2.15,.93),c=delilKamerasi(Y,konum);
  expect(delilBedenGuvenli(kutu(0,.4,.3,.3),b,c.position)).toBe(false);
  expect(delilBedenGuvenli(kutu(0,-.8,.3,.3),b,c.position)).toBe(false);
  expect(delilGorunur(kutu(0,2.8,.3,.3),c)).toBe(false);
 });
 it('farklı beden ölçüleri, açıları ve tohumlarda üç ayrı görünür delil',()=>{
  for(const dis of [false,true])for(const [bx,bz] of [[-.35,.25],[.25,.10],[.1,-.9],[.25,-.35]])for(let t=1;t<=25;t++){
    const y={...Y,dis,beden:[bx,bz,.15]},b=kutu(bx,bz,2.25,1.04),c=delilKamerasi(y,konum);
    const l=yerlestir(t,y,b);expect(l).toHaveLength(3);
    for(const [i,a] of l.entries()){
      expect(delilGorunur(a.kutu,c)).toBe(true);expect(delilBedenGuvenli(a.kutu,b,c.position)).toBe(true);
      expect(l.slice(0,i).some(q=>tabanKesisir(q.kutu,a.kutu,.10)||delilEkranKesisir(q.kutu,a.kutu,c))).toBe(false);
    }
  }
 });
 it('aynı tohum aynı yer; mobilyanın üstüne ya da içine yerleşmez',()=>{
  const b=kutu(-.15,.25,2.1,.9),m=new T.Mesh(new T.BoxGeometry(.45,.55,.45),new T.MeshBasicMaterial());m.position.set(-101.35,.275,61.05);m.updateMatrixWorld(true);
  const zemin=new T.Mesh(new T.BoxGeometry(5,.10,6),new T.MeshBasicMaterial());zemin.position.copy(konum).add(new V(0,-.05,0));zemin.updateMatrixWorld(true);
  const a=yerlestir(27,Y,b,[m,zemin]),c=yerlestir(27,Y,b,[m,zemin]);
  expect(a.map(x=>x.yer.toArray())).toEqual(c.map(x=>x.yer.toArray()));
  const mk=new T.Box3().setFromObject(m);expect(a.some(x=>tabanKesisir(x.kutu,mk))).toBe(false);
 });
});
