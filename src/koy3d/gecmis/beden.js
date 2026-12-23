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
// --- Kol çözümü ---
// Dirsek menteşedir: ön kol yalnız kendi Z ekseninde bükülür (0 düz, eksi kapalı). Üst kol omuzda döner, burulması sınırlıdır.
// Kayıtlı hareketlerde ölçülen sınırlar (derece): dirsek 6..141, üst kol burulması ±62, bilek burulması 75±62, bilek kırılması 58.
const D2=Math.PI/180,kis=(v,a,b)=>Math.min(b,Math.max(a,v)),sar=a=>Math.atan2(Math.sin(a),Math.cos(a));
const X=new V(1,0,0),Z=new V(0,0,1),n1=new V(),n2=new V(),n3=new V(),M4=new T.Matrix4(),qa=new Q(),qb=new Q(),qc=new Q(),qd=new Q(),qe=new Q();
const burulma=q=>sar(2*Math.atan2(q.x,q.w)); // X ekseni çevresindeki pay
/** Hedefe göre iki kemiğin yerel dönüşleri. k.duz: hareketteki duruş; yan: +1 sol, -1 sağ; yn: gövdenin dünya yönü */
function kolCoz(k,hedef,kutup,yan,yn,cikis){
  S.setFromMatrixPosition(k.omuz.matrixWorld);E.setFromMatrixPosition(k.dirsek.matrixWorld);W.setFromMatrixPosition(k.el.matrixWorld);
  const a=S.distanceTo(E),b=E.distanceTo(W);H.copy(hedef);D.copy(H).sub(S);let d=D.length();
  if(d<1e-4){D.set(0,-1,0);d=1e-4;}D.divideScalar(d);
  d=kis(d,Math.sqrt(a*a+b*b-2*a*b*Math.cos(40*D2)),(a+b)*.9975); // ne tam gergin ne de sınırdan kapalı
  // Dirseğin yönü: hareketteki yeri, istenen yön ve doğal ağırlık. Gövdenin içine ya da omzun üstüne çıkmaz.
  P.copy(E).sub(S);P.addScaledVector(D,-P.dot(D)).multiplyScalar(1/a);
  n1.set(yan*.45,-.85,-.35).applyQuaternion(yn);if(kutup)P.multiplyScalar(.45).addScaledVector(kutup,1.25).addScaledVector(n1,.3);else P.addScaledVector(n1,.85);
  n1.set(yan,0,0).applyQuaternion(yn);const icte=P.dot(n1);if(icte<.06)P.addScaledVector(n1,.06-icte);
  if(D.y<.2&&P.y>.15)P.y=.15;
  P.addScaledVector(D,-P.dot(D));if(P.lengthSq()<1e-6)P.copy(n1).addScaledVector(D,-n1.dot(D));P.normalize();
  const c=kis((a*a+d*d-b*b)/(2*a*d),-1,1),s=Math.sqrt(1-c*c),buk=Math.PI-Math.acos(kis((a*a+b*b-d*d)/(2*a*b),-1,1));
  k.omuz.parent.getWorldQuaternion(qa).invert();
  // Üst kolun X'i dirseğe, Y'si dirseğin dışına bakar; Z menteşedir. Dönen: omuzdaki burulma; olcu: kol tepeye yaklaşınca burulma ölçülemez, sınır gevşer
  let olcu=1;const ustKol=()=>{
    n1.copy(D).multiplyScalar(c).addScaledVector(P,s).normalize();n2.copy(P).addScaledVector(n1,-P.dot(n1)).normalize();n3.crossVectors(n1,n2);
    cikis.ust.setFromRotationMatrix(M4.makeBasis(n1,n2,n3)).premultiply(qa);
    const t=burulma(qb.copy(k.omuzDik).invert().multiply(cikis.ust));olcu=kis((Math.hypot(qb.x,qb.w)-.2)/.25,0,1);return t;
  };
  // Sınır aşılırsa dirsek, omuz–el doğrusunun çevresinde sınıra dek kayar
  let t=ustKol();
  for(let i=0;i<5;i++){
    const fazla=(t-kis(t,-60*D2,60*D2))*olcu;if(Math.abs(fazla)<.01)break;
    P.applyAxisAngle(D,.12);const egim=sar(ustKol()-t)/.12;P.applyAxisAngle(D,-.12-kis(fazla/(Math.abs(egim)<.3?.3*Math.sign(egim||1):egim),-1.2,1.2));t=ustKol();
  }
  cikis.alt.setFromAxisAngle(Z,-buk);
}
/** Bileğin burulmasını ön kolla paylaştırır ve sınırlar: deri bilekte ip gibi burulmaz. */
function bilekBol(k,pay=.5){
  const dik=k.bilekDik,q=k.el.quaternion;
  const t=burulma(q),fark=kis(sar(t-dik),-104*D2,104*D2);
  qb.setFromAxisAngle(X,t).invert();qc.copy(q).multiply(qb); // kırılma
  const k2=2*Math.acos(Math.min(1,Math.abs(qc.w)));if(k2>58*D2)qc.slerp(qd.identity(),1-58*D2/k2);
  const on=fark*pay;k.dirsek.quaternion.multiply(qd.setFromAxisAngle(X,on));
  // kırılma ön kolun eski eksenindeydi: yeni eksene taşınır
  q.copy(qe.setFromAxisAngle(X,-on)).multiply(qc).multiply(qd.setFromAxisAngle(X,dik+fark));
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
    Object.assign(kol[y],{dik:kol[y].parmak.map(p=>p?.quaternion.clone()),omuzDik:kol[y].omuz?.quaternion.clone(),elDik:el.quaternion.clone(),bilekDik:burulma(el.quaternion),coz:{ust:new Q(),alt:new Q()}});
  }
  // Başın ve ellerin dinlenme yönleri: ileri = +z, yukarı = +y
  kok.updateMatrixWorld(true);
  const bas=K('Head'),boyun=K('Neck'),gogus=K('Spine2'),belK=K('Spine1'),yerel=(k,v)=>v.clone().applyQuaternion(k.getWorldQuaternion(new Q()).invert());
  const onu=yerel(bas,new V(0,0,1));
  const tepe=yerel(bas,new V(0,1,0));

  const yonQ=new Q();
  function pozla(p){egim=donus=0;
    for(let i=0;i<kemik.length;i++)kemik[i]?.quaternion.fromArray(p.q,i*4);
    for(let i=0;i<ot.length;i++)if(ot[i])ot[i].position.set(dik[i].x+p.o[i*3]*100*oran,dik[i].y+p.o[i*3+1]*100*oran,dik[i].z+p.o[i*3+2]*100*oran);
    bip.position.set(p.x*oran,p.y*oran,p.z*oran);
    bilekBol(kol.L);bilekBol(kol.R);
  }
  /** Oturan kişi omuzlarını çevirir: kalça yerinde kalır. a: radyan, sola artı */
  function cevir(a){for(const [b,pay] of [[belK,.4],[gogus,.6]]){q1.setFromAxisAngle(P.set(0,1,0),a*pay);dunyadaDondur(b,q1);b.updateMatrixWorld(true);}}
  /** Arkaya yaslanır (eksi: öne eğilir). */
  function yasla(a){n1.set(-1,0,0).applyQuaternion(kok.getWorldQuaternion(yonQ));const x=n1.clone();for(const [b,pay] of [[belK,.55],[gogus,.45]]){q1.setFromAxisAngle(x,a*pay);dunyadaDondur(b,q1);b.updateMatrixWorld(true);}}
  let egim=0,donus=0; // bu karede harcanan eğilme ve dönme payı
  /**
   * Kol yetmiyorsa bel öne eğilir, hedef yanda ya da arkadaysa omuz döner; toplamı insan sınırını aşmaz.
   * Çok uzaktaki hedef işaret edilir, ona doğru eğilinmez. İki el birden uzanacaksa önce ikisi için de çağrılır, sonra kollar çözülür.
   */
  function egil(y,hedef,w){
    if(w<=0)return;const k=kol[y];for(let i=0;i<2;i++){
      S.setFromMatrixPosition(k.omuz.matrixWorld);E.setFromMatrixPosition(k.dirsek.matrixWorld);W.setFromMatrixPosition(k.el.matrixWorld);
      const acik=S.distanceTo(hedef)-(S.distanceTo(E)+E.distanceTo(W))*.97;if(acik<=0)return;
      D.copy(hedef).sub(S);D.y=0;D.normalize();n1.set(0,0,1).applyQuaternion(kok.getWorldQuaternion(yonQ));
      const f=sar(Math.atan2(D.x,D.z)-Math.atan2(n1.x,n1.z)),yan=Math.max(0,Math.abs(f)-.7);
      if(yan>0){const d=Math.sign(f)*Math.min(yan,.6)*w*.6,q=Math.max(-.6,Math.min(.6,donus+d))-donus;donus+=q;cevir(q);}
      if(acik>.6)continue;
      const a=Math.min(.34,acik/.42,Math.max(0,.66-egim))*w*Math.max(0,Math.cos(f));if(a<=0)continue;
      egim+=a;P.set(D.z,0,-D.x);
      for(const [b,pay] of [[belK,.45],[gogus,.55]]){q1.setFromAxisAngle(P,a*pay);dunyadaDondur(b,q1);b.updateMatrixWorld(true);}
    }
  }
  /** Bileği dünya noktasına götürür. kutup: dirseğin bakacağı yön. yon: elin dünya duruşu. */
  function uzan(y,hedef,w,{kutup=null,yon=null,yw=w}={}){
    if(w<=0)return;
    const k=kol[y];
    kolCoz(k,hedef,kutup,y==='L'?1:-1,kok.getWorldQuaternion(yonQ),k.coz);
    k.omuz.quaternion.slerp(k.coz.ust,w);k.dirsek.quaternion.slerp(k.coz.alt,w);
    // Kol başka yere gidince hareketteki bilek duruşu anlamını yitirir: dinlenmeye yaklaşır
    k.el.quaternion.slerp(k.elDik,w*(yon?1:.55));k.omuz.updateMatrixWorld(true);
    if(yon&&yw>0){k.dirsek.getWorldQuaternion(q2);k.el.quaternion.slerp(q3.copy(q2.invert()).multiply(yon),yw);}
    bilekBol(k);k.omuz.updateMatrixWorld(true);
  }
  /** Baş ve gözün altındaki omurga hedefe döner; boyun sınırını aşmaz. */
  function bak(hedef,w,sinir=1.15){
    if(w<=0)return;
    for(const [k,pay] of [[gogus,.16],[boyun,.42],[bas,1]]){
      A.copy(onu).applyQuaternion(bas.getWorldQuaternion(q1));S.setFromMatrixPosition(bas.matrixWorld);
      B.copy(hedef).sub(S).normalize();
      const a=A.angleTo(B);if(a<.01)return;
      // Önce yana döner, sonra eğilir: baş omza yatmaz
      const yat=sar(Math.atan2(B.x,B.z)-Math.atan2(A.x,A.z)),oran=Math.min(1,sinir/a)*pay*w;
      qc.setFromAxisAngle(P.set(0,1,0),yat*oran);A.applyAxisAngle(P,yat);q1.setFromUnitVectors(A,B);qd.identity().slerp(q1,oran);
      dunyadaDondur(k,qe.copy(qd).multiply(qc));k.updateMatrixWorld(true);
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
  return {kok,govde,bip,aglar,kol,bas,boyun,gogus,oran,pozla,cevir,yasla,egil,uzan,bak,kavra,K,onu,tepe,
    guncelle(){kok.updateMatrixWorld(true);},
    basYeri:v=>v.setFromMatrixPosition(bas.matrixWorld)};
}
