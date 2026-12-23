import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {worldBoxGeo,birlesmeyeHazirla} from './geometri.js';
import {parcaIzleri} from './eskime.js';
import {atolye} from './zanaat.js';

const HUCRE=21;
/**
 * Yapı kiti. Her mekân kendi yerel koordinatında çizilir; kit parçaları köydeki yerine taşır.
 * Sabit parçalar malzeme + bölge başına tek ağda birleşir: görünmeyen bölge ve uzaktaki fener gölgesi çizilmez.
 * İki zaman: k.donem('ESKI') çağrısından sonra konan her şey yalnız geçmişte, k.donem('SIMDI') sonrası yalnız bugün görünür; k.donem() ikisinde de.
 * Çarpışma bugüne aittir: ESKI bölümündeki block sayılmaz. donemler: {ESKI:{grup,cevir},SIMDI:{grup,cevir}}
 */
export function kitKur({scene,modeller,isikHavuz,duvarlar,donemler=null}){
  const kume=new Map(),orta=new T.Vector3();
  function topla(g,m0,x,y,z,rx,ry,rz,M,d){
    const D=d&&donemler[d],m=D?D.cevir(m0):m0;parcaIzleri(g,m,x,y,z);
    const n=birlesmeyeHazirla(g);
    if(rx)n.rotateX(rx);
    if(ry)n.rotateY(ry);
    if(rz)n.rotateZ(rz);
    n.translate(x,y,z);
    if(M)n.applyMatrix4(M);
    n.computeBoundingBox();n.boundingBox.getCenter(orta);
    const k=m.uuid+Math.floor(orta.x/HUCRE)+','+Math.floor(orta.z/HUCRE);
    if(!kume.has(k))kume.set(k,{m,liste:[],hedef:D?D.grup:scene});
    kume.get(k).liste.push(n);
  }
  function kit(M=new T.Matrix4(),durum={d:null}){
    const p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();
    M.decompose(p,q,s);
    const don=new T.Euler().setFromQuaternion(q,'YXZ').y;
    const gruplar=new Map();let golgeGrup=null;
    const sahne=()=>{
      const d=durum.d;
      if(!gruplar.has(d)){const g=new T.Group();g.position.copy(p);g.quaternion.copy(q);(d?donemler[d].grup:scene).add(g);gruplar.set(d,g);}
      return gruplar.get(d);
    };
    const k={
      get scene(){return sahne();},
      donem(d=null){durum.d=donemler?d:null;return k;},
      /** Kite kendi eliyle eklenen ağın malzemesi: o an çizilen zamana ait olan. */
      mal:m=>durum.d?donemler[durum.d].cevir(m):m,
      dunya:(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(M),
      batch:(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>topla(g,m,x,y,z,rx,ry,rz,M,durum.d),
      box:(m,x,y,z,w,h,d,rx=0,ry=0,rz=0,uv={})=>topla(worldBoxGeo(w,h,d,{tile:2,...uv}),m,x,y,z,rx,ry,rz,M,durum.d),
      cyl:(m,x,y,z,a,b,h,n=16,rx=0,ry=0,rz=0)=>topla(new T.CylinderGeometry(a,b,h,n),m,x,y,z,rx,ry,rz,M,durum.d),
      mesh(g,m,x=0,y=0,z=0){
        const o=new T.Mesh(g,k.mal(m));o.position.set(x,y,z);sahne().add(o);return o;
      },
      block(x,z,w,d){
        if(durum.d==='ESKI')return;
        const a=k.dunya(x,0,z),c=Math.abs(Math.cos(don)),t=Math.abs(Math.sin(don));
        duvarlar.push([a.x,a.z,(w*c+d*t)/2+.29,(w*t+d*c)/2+.29]);
      },
      model(ad,x,y,z,ry=0,s=1,ek={}){const a=k.dunya(x,y,z);modeller.koy(ad,a.x,a.y,a.z,ry+don,s,durum.d?{...ek,donem:durum.d}:ek);},
      /** Havuza kayıtlı ışık: sahnede değildir, konumu kitle birlikte taşınır. */
      isik(l,oda=null){
        if(!golgeGrup){golgeGrup=new T.Group();golgeGrup.position.copy(p);golgeGrup.quaternion.copy(q);golgeGrup.updateMatrixWorld();}
        golgeGrup.add(l);return isikHavuz.ekle(l,oda);
      },
      lamba(renk,guc,erim,x,y,z,oda=null){
        const l=new T.PointLight(renk,guc,erim,1.7);l.position.set(x,y,z);return k.isik(l,oda);
      },
      matris:N=>kit(N.clone(),durum),
      tak:(ad,parent,cb,parca)=>modeller.tak(ad,parent,cb,parca,durum.d),
      alt:(x=0,y=0,z=0,ry=0)=>kit(M.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z)),durum)
    };
    k.tools=atolye(k.batch);
    Object.assign(k,k.tools);
    return k;
  }
  function birlestir({m,liste,hedef}){
    {
      const ad=new Set(liste.flatMap(g=>Object.keys(g.attributes)));
      const uyum=liste.filter(g=>[...ad].every(a=>g.attributes[a]));
      if(uyum.length!==liste.length)throw new Error('Kit: eksik öznitelik '+[...ad]);
      const g=mergeGeometries(liste);
      for(const a of liste)a.dispose();
      const o=new T.Mesh(g,m);
      o.castShadow=!m.transparent;o.receiveShadow=true;
      if(m.transparent)o.renderOrder=3;
      hedef.add(o);
    }
  }
  function bitir(){for(const k of kume.values())birlestir(k);kume.clear();}
  async function bitirYavas(nefes){for(const k of kume.values()){await nefes();birlestir(k);}kume.clear();}
  return {kit:(x=0,z=0,ry=0,y=0)=>kit(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z)),bitir,bitirYavas};
}
