import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as T from 'three';

/**
 * Gerçek dünya ölçekli UV'si ve pahlı (kırılmış) kenarları olan kutu.
 * İlk 24 köşe altı düz yüzdür; sırası BoxGeometry ile aynıdır. Ardından kenar pahları ve köşeler gelir.
 * Pahın normalleri komşu yüzlere döner, ışık kenarda kesilmeden yuvarlanır.
 */
class PahliKutu extends T.BufferGeometry{
  constructor(w,h,d,b,uvYap){
    super();
    this.type='PahliKutu';this.parameters={width:w,height:h,depth:d,pah:b};
    const pos=[],nor=[],uv=[],idx=[];
    const kaynak=new T.BoxGeometry(w,h,d),kp=kaynak.attributes.position,kn=kaynak.attributes.normal,ku=kaynak.attributes.uv;
    const kose=new Map();
    for(let i=0;i<24;i++){
      const p=[kp.getX(i),kp.getY(i),kp.getZ(i)],n=[kn.getX(i),kn.getY(i),kn.getZ(i)],q=n.findIndex(v=>v!==0);
      const s=p.map(Math.sign);
      const v=p.map((a,k)=>k===q?a:a-s[k]*b);
      pos.push(...v);nor.push(...n);uv.push(...uvYap(i,ku.getX(i),ku.getY(i)));
      kose.set(s.join()+q,i);
    }
    idx.push(...kaynak.index.array);kaynak.dispose();
    const ekle=(liste,uvK)=>{
      const o=pos.length/3;
      for(const i of liste){
        pos.push(pos[3*i],pos[3*i+1],pos[3*i+2]);nor.push(nor[3*i],nor[3*i+1],nor[3*i+2]);
        uv.push(uv[2*uvK(i)],uv[2*uvK(i)+1]);
      }
      return o;
    };
    const yon=(a,c,e,ref)=>{ // dışa bakan sarım
      const P=i=>new T.Vector3(pos[3*i],pos[3*i+1],pos[3*i+2]);
      const n=P(c).sub(P(a)).cross(P(e).sub(P(a)));
      if(n.dot(ref)<0)idx.push(a,e,c);else idx.push(a,c,e);
    };
    for(let u=0;u<3;u++){
      const [p,q]=[0,1,2].filter(k=>k!==u);
      for(const sp of [-1,1])for(const sq of [-1,1]){
        const s=t=>{const r=[0,0,0];r[u]=t;r[p]=sp;r[q]=sq;return r.join();};
        const A=kose.get(s(-1)+p),B=kose.get(s(1)+p),C=kose.get(s(-1)+q),D=kose.get(s(1)+q);
        const es=new Map([[C,A],[D,B]]),o=ekle([A,B,C,D],i=>es.get(i)??i);
        const ref=new T.Vector3();ref.setComponent(p,sp);ref.setComponent(q,sq);
        yon(o,o+1,o+2,ref);yon(o+1,o+3,o+2,ref);
      }
    }
    for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
      const k=[x,y,z].join(),A=kose.get(k+0),o=ekle([A,kose.get(k+1),kose.get(k+2)],()=>A);
      yon(o,o+1,o+2,new T.Vector3(x,y,z));
    }
    this.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    this.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
    this.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    this.setIndex(idx);
  }
  clone(){return new T.BufferGeometry().copy(this);}
}

/**
 * Gerçek dünya (metre) ölçekli UV koordinatlarına sahip kutu geometrisi üretir.
 * Küçük çıtalar/kapı kayıtları daraldığında doku sıkışmaz; komşu parçalar uOff/vOff ile hizalanır.
 * pah: kenar kırığı (m). Verilmezse parçanın inceliğine göre seçilir, çok ince parçalarda atlanır.
 */
export function worldBoxGeo(w,h,d,{tile=1.6,uOff=0,vOff=0,yatay=false,pah}={}){
  const uvYap=(i,u,v)=>{
    const faceW=i<8?d:w,faceH=i>=8&&i<16?d:h;
    const uM=(u*faceW+uOff)/tile,vM=(v*faceH+vOff)/tile;
    if(!yatay)return [uM,vM];
    if(i>=8&&i<16)return w>d?[vM,uM]:[uM,vM];
    return [vM,uM];
  };
  const ince=Math.min(w,h,d),b=pah??Math.min(.013,ince*.17);
  if(b>.0024)return new PahliKutu(w,h,d,b,uvYap);
  const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv;
  for(let i=0;i<24;i++)uv.setXY(i,...uvYap(i,uv.getX(i),uv.getY(i)));
  return g;
}

// Tohumlu rastgele: aynı köy her açılışta aynı çizilir.
export const zar=s=>()=>(s=s*16807%2147483647)/2147483647;

/** Kırık, yuvarlanmış taş. Ortak köşeler sayesinde yüzey yumuşak ışık alır. */
export function tasGeo(tohum=7,detay=2){
  const r=zar(tohum*977+13),ham=new T.IcosahedronGeometry(1,detay),p=ham.attributes.position;
  const faz=[r()*9,r()*9,r()*9],duz=Array.from({length:7},()=>[new T.Vector3(r()-.5,r()-.5,r()-.5).normalize(),.66+r()*.27]);
  const v=new T.Vector3(),harita=new Map(),pos=[],uv=[],idx=[];
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    const k=[v.x,v.y,v.z].map(t=>Math.round(t*1e4)).join();
    if(!harita.has(k)){
      harita.set(k,pos.length/3);
      const g=.06*Math.sin(v.x*5+faz[0])*Math.sin(v.y*6+faz[1])+.04*Math.sin(v.z*11+faz[2]+v.x*7);
      v.multiplyScalar(1+g);
      for(const [n,m] of duz){const t=v.dot(n)-m;if(t>0)v.addScaledVector(n,-t*.88);}
      uv.push(v.x*.9+v.z*.55,v.y*.9+v.z*.35);
      pos.push(v.x,v.y,v.z);
    }
    idx.push(harita.get(k));
  }
  ham.dispose();
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  return g;
}

/** Hepsi dizinli, normalli, UV'li olsun: karışık geometriler tek ağda birleşebilsin. */
export function birlesmeyeHazirla(g){
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
  if(!g.attributes.normal)g.computeVertexNormals();
  if(!g.attributes.uv)g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
  return g;
}

// Yalnızca aynı eklem altında birbirine göre hiç hareket etmeyen, opak alt parçalar.
export function sabitParcalar(parent){
  const sets=new Map();
  for(const o of parent.children){
    if(!o.isMesh||o.children.length||o.isInstancedMesh||o.material.transparent||Array.isArray(o.material))continue;
    if(!sets.has(o.material))sets.set(o.material,[]);
    sets.get(o.material).push(o);
  }
  for(const [material,items] of sets){
    if(items.length<2)continue;
    const geometries=items.map(o=>{
      o.updateMatrix();
      return birlesmeyeHazirla(o.geometry.clone()).applyMatrix4(o.matrix);
    });
    const result=mergeGeometries(geometries);
    for(const g of geometries)g.dispose();
    if(!result)continue;
    const combined=new T.Mesh(result,material);
    combined.castShadow=items[0].castShadow;
    combined.receiveShadow=items[0].receiveShadow;
    parent.remove(...items);
    parent.add(combined);
  }
}
