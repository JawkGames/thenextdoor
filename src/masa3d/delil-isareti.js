import * as T from 'three';

// The ring is a confirmation, not a discovery hint. Build all markers hidden,
// reveal only the IDs already present in the case's discovered evidence set.
export function delilHalkasi({id,merkez,boy,taban,mat}){
 const r=T.MathUtils.clamp(Math.hypot(boy.x,boy.z)*.53,.16,.50);
 const mesh=new T.Mesh(new T.RingGeometry(.965,1,56),mat);
 mesh.rotation.x=-Math.PI/2;mesh.position.set(merkez.x,taban+.010,merkez.z);mesh.scale.set(r,r,1);
 mesh.visible=false;mesh.renderOrder=4;mesh.userData.delilHalkasi=id;return mesh;
}
export function delilHalkalariGuncelle(halkalar,bulunan){
 const ids=new Set(bulunan??[]);
 for(const [id,mesh] of halkalar)mesh.visible=ids.has(id);
}
