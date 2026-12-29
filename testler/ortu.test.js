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
});
