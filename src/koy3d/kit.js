import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {worldBoxGeo,birlesmeyeHazirla} from './geometri.js';
import {parcaIzleri} from './eskime.js';
import {atolye} from './zanaat.js';

const HUCRE=21;
/**
 * Yapı kiti. Her mekân kendi yerel koordinatında çizilir; kit parçaları köydeki yerine taşır.
 * Sabit parçalar malzeme + bölge başına tek ağda birleşir: görünmeyen bölge ve uzaktaki fener gölgesi çizilmez.
 */
export function kitKur({scene,modeller,isikHavuz,duvarlar}){
  const kume=new Map(),orta=new T.Vector3();
  function topla(g,m,x,y,z,rx,ry,rz,M){
    parcaIzleri(g,m,x,y,z);
    const n=birlesmeyeHazirla(g);
    if(rx)n.rotateX(rx);
    if(ry)n.rotateY(ry);
    if(rz)n.rotateZ(rz);
    n.translate(x,y,z);
    if(M)n.applyMatrix4(M);
    n.computeBoundingBox();n.boundingBox.getCenter(orta);
    const k=m.uuid+Math.floor(orta.x/HUCRE)+','+Math.floor(orta.z/HUCRE);
    if(!kume.has(k))kume.set(k,{m,liste:[]});
    kume.get(k).liste.push(n);
  }
  function kit(M=new T.Matrix4()){
    const p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();
    M.decompose(p,q,s);
    const don=new T.Euler().setFromQuaternion(q,'YXZ').y;
    let grup=null,golgeGrup=null;
    const sahne=()=>{
      if(!grup){grup=new T.Group();grup.position.copy(p);grup.quaternion.copy(q);scene.add(grup);}
      return grup;
    };
    const k={
      get scene(){return sahne();},
      dunya:(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(M),
      batch:(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>topla(g,m,x,y,z,rx,ry,rz,M),
      box:(m,x,y,z,w,h,d,rx=0,ry=0,rz=0,uv={})=>topla(worldBoxGeo(w,h,d,{tile:2,...uv}),m,x,y,z,rx,ry,rz,M),
      cyl:(m,x,y,z,a,b,h,n=16,rx=0,ry=0,rz=0)=>topla(new T.CylinderGeometry(a,b,h,n),m,x,y,z,rx,ry,rz,M),
      mesh(g,m,x=0,y=0,z=0){
        const o=new T.Mesh(g,m);o.position.set(x,y,z);sahne().add(o);return o;
      },
      block(x,z,w,d){
        const a=k.dunya(x,0,z),c=Math.abs(Math.cos(don)),t=Math.abs(Math.sin(don));
        duvarlar.push([a.x,a.z,(w*c+d*t)/2+.29,(w*t+d*c)/2+.29]);
      },
      model(ad,x,y,z,ry=0,s=1,ek={}){const a=k.dunya(x,y,z);modeller.koy(ad,a.x,a.y,a.z,ry+don,s,ek);},
      /** Havuza kayıtlı ışık: sahnede değildir, konumu kitle birlikte taşınır. */
      isik(l,oda=null){
        if(!golgeGrup){golgeGrup=new T.Group();golgeGrup.position.copy(p);golgeGrup.quaternion.copy(q);golgeGrup.updateMatrixWorld();}
        golgeGrup.add(l);return isikHavuz.ekle(l,oda);
      },
      lamba(renk,guc,erim,x,y,z,oda=null){
        const l=new T.PointLight(renk,guc,erim,1.7);l.position.set(x,y,z);return k.isik(l,oda);
      },
      matris:N=>kit(N.clone()),
      tak:(ad,parent,cb,parca)=>modeller.tak(ad,parent,cb,parca),
      alt:(x=0,y=0,z=0,ry=0)=>kit(M.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z)))
    };
    k.tools=atolye(k.batch);
    Object.assign(k,k.tools);
    return k;
  }
  function birlestir({m,liste}){
    {
      const ad=new Set(liste.flatMap(g=>Object.keys(g.attributes)));
      const uyum=liste.filter(g=>[...ad].every(a=>g.attributes[a]));
      if(uyum.length!==liste.length)throw new Error('Kit: eksik öznitelik '+[...ad]);
      const g=mergeGeometries(liste);
      for(const a of liste)a.dispose();
      const o=new T.Mesh(g,m);
      o.castShadow=!m.transparent;o.receiveShadow=true;
      if(m.transparent)o.renderOrder=3;
      scene.add(o);
    }
  }
  function bitir(){for(const k of kume.values())birlestir(k);kume.clear();}
  async function bitirYavas(nefes){for(const k of kume.values()){await nefes();birlestir(k);}kume.clear();}
  return {kit:(x=0,z=0,ry=0,y=0)=>kit(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z)),bitir,bitirYavas};
}
