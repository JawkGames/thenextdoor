import {describe,it,expect} from 'vitest';
import * as T from 'three';
import {bedenYuzeyi,ortuYuzeyi,ortuKur} from '../src/masa3d/ortu.js';
function ornek(){
 const dunya=new T.Group(),yat=new T.Group();yat.position.set(-100,0,60);yat.rotation.y=1.4;dunya.add(yat);
 const aglar=[];for(const [x,y,z,w,h,d] of [[0,.23,.10,.32,.30,.34],[0,.16,.68,.70,.32,.80],[-.24,.20,1.62,.19,.40,.29],[.24,.22,1.72,.19,.44,.29],[.39,.16,.67,.12,.28,.56]]){const g=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial());g.position.set(x,y,z);yat.add(g);aglar.push(g);}
 const boyun=new T.Object3D();boyun.position.set(0,.20,.32);yat.add(boyun);dunya.updateMatrixWorld(true);return {yat,beden:{aglar,boyun}};
}
describe('poz ve kıyafetle uyumlu fiziksel örtü',()=>{
 it('tüm posed üçgenlerin üstünde kalır, kenarlar yere iner',()=>{const {yat,beden}=ornek(),v=bedenYuzeyi(yat,beden.aglar),s=ortuYuzeyi(v);expect(s.x0<v.kutu.min.x).toBe(true);expect(s.z1>v.kutu.max.z).toBe(true);for(const {a,index} of v.yuzler)for(let k=0;k<index.length;k+=3){const i=3*index[k],j=3*index[k+1],l=3*index[k+2];for(const [u,b,c] of [[1,0,0],[0,1,0],[0,0,1],[.33,.33,.34],[.2,.7,.1]]){const x=a[i]*u+a[j]*b+a[l]*c,y=a[i+1]*u+a[j+1]*b+a[l+1]*c,z=a[i+2]*u+a[j+2]*b+a[l+2]*c;expect(s.yuk(x,z)).toBeGreaterThan(y);}}expect(s.yuk(s.x0,s.z0)).toBeLessThan(.03);});
 it('kapalıyken bütün beden klip düzleminin arkasında; açınca yüz çıkar, ayaklar çıkmaz; tekrar örtülür',()=>{const {yat,beden}=ornek(),o=ortuKur(yat,beden,new T.MeshStandardMaterial()),pl=beden.aglar[0].material.clippingPlanes[0],head=yat.localToWorld(new T.Vector3(0,.24,.1)),feet=yat.localToWorld(new T.Vector3(.24,.25,1.72));expect(pl.distanceToPoint(head)).toBeLessThan(0);o.ac(.4);expect(pl.distanceToPoint(feet)).toBeLessThan(0);o.ac(1);expect(pl.distanceToPoint(head)).toBeGreaterThan(0);expect(pl.distanceToPoint(feet)).toBeLessThan(0);o.ac(0);expect(pl.distanceToPoint(head)).toBeLessThan(0);expect(o.ag.geometry.attributes.position.array.every(Number.isFinite)).toBe(true);});
 it('açma yalnız GPU morf ağırlığını ve klip düzlemini değiştirir; normal, konum ve sınır sabit kalır',()=>{
  const {yat,beden}=ornek(),{ag,ac,basAglar}=ortuKur(yat,beden,new T.MeshStandardMaterial()),g=ag.geometry,p=g.attributes.position,n=g.attributes.normal;
  const A=p.array.slice(),N=n.array.slice(),sphere=g.boundingSphere.clone(),vers=[p.version,n.version],i=Math.floor(p.count/130);
  const P=ag.getVertexPosition(i,new T.Vector3());ac(.4);const Q=ag.getVertexPosition(i,new T.Vector3());ac(1);const R=ag.getVertexPosition(i,new T.Vector3());
  expect(P.distanceTo(R)).toBeGreaterThan(.05);
  expect(Q.distanceTo(P.clone().lerp(R,.4))).toBeLessThan(1e-6);
  ac(0);expect(ag.getVertexPosition(i,new T.Vector3()).distanceTo(P)).toBeLessThan(1e-6);
  expect(p.array).toEqual(A);expect(n.array).toEqual(N);expect([p.version,n.version]).toEqual(vers);
  expect(g.boundingSphere.equals(sphere)).toBe(true);
  expect(beden.aglar.every(o=>!o.visible)).toBe(true);
  expect(basAglar.length).toBeGreaterThan(0);
  expect(basAglar.every(o=>o.visible&&!o.isSkinnedMesh&&Boolean(o.material.clippingPlanes?.length))).toBe(true);
  const tum=beden.aglar.reduce((a,o)=>a+o.geometry.index.count,0),gorunen=basAglar.reduce((a,o)=>a+o.geometry.index.count,0);
  expect(gorunen).toBeLessThan(tum);
  const duzlem=basAglar[0].material.clippingPlanes[0];
  for(const o of basAglar)for(let j=0;j<o.geometry.attributes.position.count;j++){
   const pos= new T.Vector3().fromBufferAttribute(o.geometry.attributes.position,j);
   expect(duzlem.distanceToPoint(yat.localToWorld(pos))).toBeLessThan(0);
  }
 });
});
