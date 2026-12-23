import * as T from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';

// Bir kişinin iskeleti: klip pozu, kolun hedefe uzanması, başın dönmesi, elin kavraması.
const V=T.Vector3,Q=T.Quaternion,ad=s=>s.replace(/ /g,'_');
const S=new V(),E=new V(),W=new V(),H=new V(),D=new V(),P=new V(),A=new V(),B=new V(),q1=new Q(),q2=new Q(),q3=new Q();
const PARMAK=['0','01','02','1','11','12','2','21','22','3','31','32','4','41','42'];

function dunyadaDondur(k,q){
  k.parent.getWorldQuaternion(q2);k.getWorldQuaternion(q3);
  k.quaternion.copy(q2.invert().multiply(q).multiply(q3));
}
function ikiKemik(ust,alt,uc,hedef,w,kutup){
  S.setFromMatrixPosition(ust.matrixWorld);E.setFromMatrixPosition(alt.matrixWorld);W.setFromMatrixPosition(uc.matrixWorld);
  H.copy(W).lerp(hedef,w);
  const a=S.distanceTo(E),b=E.distanceTo(W);let d=S.distanceTo(H);const tam=(a+b)*.998;
  if(d>tam){H.sub(S).multiplyScalar(tam/d).add(S);d=tam;}
  D.copy(H).sub(S).divideScalar(d);
  P.copy(E).sub(S);if(kutup)P.addScaledVector(kutup,a*w*1.4);
  P.addScaledVector(D,-P.dot(D)).normalize();
  const c=T.MathUtils.clamp((a*a+d*d-b*b)/(2*a*d),-1,1);
  A.copy(E).sub(S).normalize();B.copy(D).multiplyScalar(c).addScaledVector(P,Math.sqrt(1-c*c));
  dunyadaDondur(ust,q1.setFromUnitVectors(A,B));ust.updateMatrixWorld(true);
  E.setFromMatrixPosition(alt.matrixWorld);W.setFromMatrixPosition(uc.matrixWorld);
  A.copy(W).sub(E).normalize();B.copy(H).sub(E).normalize();
  dunyadaDondur(alt,q1.setFromUnitVectors(A,B));alt.updateMatrixWorld(true);
}

export function bedenKur(gltf,h,{olcek=1}={}){
  const govde=clone(gltf.scene),kok=new T.Group();kok.add(govde);kok.scale.setScalar(olcek);
  const bul=new Map();govde.traverse(o=>bul.set(o.name.replace(/^Bip0\d/,'Bip01'),o)); // çocuk iskeleti Bip02 adıyla gelir
  const kemik=h.kemik.map(a=>bul.get(ad(a))),ot=h.oteleme.map(a=>bul.get(ad(a)));
  const bip=kemik[0],dik=ot.map(k=>k?.position.clone()),boy=bip.position.y,oran=boy/.895;
  const aglar=[];govde.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=false;aglar.push(o);}});
  const K=a=>bul.get('Bip01_'+a),kol={};
  for(const y of ['L','R']){
    const el=K(y+'_Hand'),avuc=new T.Group();
    avuc.scale.setScalar(100);avuc.position.set(7.6,2.6,0);el.add(avuc); // iskelet santimetre, eşyalar metre; +y avuç içi
    kol[y]={omuz:K(y+'_UpperArm'),dirsek:K(y+'_Forearm'),el,avuc,parmak:PARMAK.map(p=>K(y+'_Finger'+p))};
    kol[y].dik=kol[y].parmak.map(p=>p?.quaternion.clone());
  }
  // Başın ve ellerin dinlenme yönleri: ileri = +z, yukarı = +y
  kok.updateMatrixWorld(true);
  const bas=K('Head'),boyun=K('Neck'),gogus=K('Spine2'),belK=K('Spine1'),yerel=(k,v)=>v.clone().applyQuaternion(k.getWorldQuaternion(new Q()).invert());
  const onu=yerel(bas,new V(0,0,1));
  const tepe=yerel(bas,new V(0,1,0));

  function pozla(p){
    for(let i=0;i<kemik.length;i++)kemik[i]?.quaternion.fromArray(p.q,i*4);
    for(let i=0;i<ot.length;i++)if(ot[i])ot[i].position.set(dik[i].x+p.o[i*3]*100*oran,dik[i].y+p.o[i*3+1]*100*oran,dik[i].z+p.o[i*3+2]*100*oran);
    bip.position.set(p.x*oran,p.y*oran,p.z*oran);
  }
  /** Bileği dünya noktasına götürür. kutup: dirseğin bakacağı yön. yon: elin dünya duruşu. */
  function uzan(y,hedef,w,{kutup=null,yon=null,yw=w}={}){
    if(w<=0)return;
    const k=kol[y];
    // Kol yetmiyorsa bel öne eğilir
    S.setFromMatrixPosition(k.omuz.matrixWorld);E.setFromMatrixPosition(k.dirsek.matrixWorld);W.setFromMatrixPosition(k.el.matrixWorld);
    const acik=S.distanceTo(hedef)-(S.distanceTo(E)+E.distanceTo(W))*.97;
    if(acik>0){
      D.copy(hedef).sub(S);D.y=0;D.normalize();P.set(D.z,0,-D.x);const a=Math.min(.42,acik/.42)*w;
      for(const [b,pay] of [[belK,.45],[gogus,.55]]){q1.setFromAxisAngle(P,a*pay);dunyadaDondur(b,q1);b.updateMatrixWorld(true);}
    }
    ikiKemik(k.omuz,k.dirsek,k.el,hedef,w,kutup);
    if(yon&&yw>0){
      k.el.getWorldQuaternion(q3).slerp(yon,yw);k.el.parent.getWorldQuaternion(q2);
      k.el.quaternion.copy(q2.invert().multiply(q3));k.el.updateMatrixWorld(true);
    }
  }
  /** Baş ve gözün altındaki omurga hedefe döner; boyun sınırını aşmaz. */
  function bak(hedef,w,sinir=1.15){
    if(w<=0)return;
    for(const [k,pay] of [[gogus,.22],[boyun,.45],[bas,1]]){
      A.copy(onu).applyQuaternion(bas.getWorldQuaternion(q1));S.setFromMatrixPosition(bas.matrixWorld);
      B.copy(hedef).sub(S).normalize();
      const a=A.angleTo(B);if(a<.01)return;
      q1.setFromUnitVectors(A,B);q2.identity();q1.slerpQuaternions(q2,q1,Math.min(1,sinir/a)*pay*w);
      const g=q1.clone();dunyadaDondur(k,g);k.updateMatrixWorld(true);
    }
  }
  /** Parmaklar kapanır: 0 klipteki hâli, 1 yumruk. ac: avuç açık */
  function kavra(y,w,ac=false){
    if(w<=0)return;
    const k=kol[y];
    k.parmak.forEach((p,i)=>{
      if(!p)return;const bp=i<3,e=i%3;
      q1.setFromAxisAngle(A.set(0,0,1),ac?(bp?.02:.10):(bp?[.18,.5,.62]:[1.12,1.42,.98])[e]);
      p.quaternion.slerp(q3.copy(k.dik[i]).multiply(q1),w);
    });
  }
  return {kok,govde,bip,aglar,kol,bas,boyun,gogus,oran,pozla,uzan,bak,kavra,K,onu,tepe,
    guncelle(){kok.updateMatrixWorld(true);},
    basYeri:v=>v.setFromMatrixPosition(bas.matrixWorld)};
}
