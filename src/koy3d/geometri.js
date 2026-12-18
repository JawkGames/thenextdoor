import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as T from 'three';

/**
 * Gerçek dünya (metre) ölçekli UV koordinatlarına sahip kutu geometrisi üretir.
 * Küçük çıtalar/kapı kayıtları daraldığında doku sıkışmaz; komşu parçalar uOff/vOff ile hizalanır.
 */
export function worldBoxGeo(w,h,d,{tile=1.6,uOff=0,vOff=0,yatay=false}={}){
  const g=new T.BoxGeometry(w,h,d);
  const uv=g.attributes.uv;
  for(let i=0;i<24;i++){
    const faceW=i<8?d:w;
    const faceH=i>=8&&i<16?d:h;
    const uM=(uv.getX(i)*faceW+uOff)/tile;
    const vM=(uv.getY(i)*faceH+vOff)/tile;
    if(!yatay){
      uv.setXY(i,uM,vM);
    }else if(i>=8&&i<16){
      if(w>d)uv.setXY(i,vM,uM);
      else uv.setXY(i,uM,vM);
    }else{
      uv.setXY(i,vM,uM);
    }
  }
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
      const g=o.geometry.index?o.geometry.clone():o.geometry.clone().setIndex(Array.from({length:o.geometry.attributes.position.count},(_,i)=>i));
      return g.applyMatrix4(o.matrix);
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
