import * as T from 'three';

// Yerleşim gerçek dünya metreleriyle yapılır. Örtü, kamera ve eşyanın
// döndürülmüş sınırları aynı koordinat sistemindedir.
const V=T.Vector3;
export const DELIL_ARALIK=.10;
export function tabanKesisir(a,b,pay=0){
  return a.min.x<b.max.x+pay&&a.max.x>b.min.x-pay&&a.min.z<b.max.z+pay&&a.max.z>b.min.z-pay;
}
export const delilGoz=Y=>Y.goz??[0,1.82,Y.dis?3.65:3.40];
export const delilBak=Y=>Y.bak??[0,.05,.35];
export function delilKamerasi(Y,konum){
  const goz=new V(...delilGoz(Y)).add(konum);
  const bak=new V(...delilBak(Y)).add(konum);
  // 1.35 is the horizontal minimum framing already enforced by kameraOlay.
  const c=new T.PerspectiveCamera(56,1.35,.01,100);
  c.position.copy(goz);c.lookAt(bak);c.updateMatrixWorld(true);return c;
}
export function delilGorunur(kutu,kamera){
  const p=kutu.getCenter(new V()).project(kamera);
  if(p.z< -1||p.z>1||Math.abs(p.x)>.82||p.y<-.65||p.y>.70)return false;
  for(const x of [kutu.min.x,kutu.max.x])for(const z of [kutu.min.z,kutu.max.z]){
    const q=new V(x,kutu.max.y,z).project(kamera);
    if(Math.abs(q.x)>.96||q.y<-.86||q.y>.89||q.z< -1||q.z>1)return false;
  }
  return true;
}
export function delilBedenGuvenli(kutu,beden,goz){
  if(!beden)return true;
  if(tabanKesisir(kutu,beden,DELIL_ARALIK))return false;
  // The camera-facing half of the scene, including both ends of the body.
  // No clue can be hidden behind the body even if its centre would project.
  const merkez=beden.getCenter(new V()),yon=goz.clone().sub(merkez);yon.y=0;yon.normalize();
  for(const x of [kutu.min.x,kutu.max.x])for(const z of [kutu.min.z,kutu.max.z]){
    if((x-merkez.x)*yon.x+(z-merkez.z)*yon.z<-.04)return false;
  }
  return true;
}
// Keep distinct click targets in the initial photograph; objects at different
// depths must not stack over one another on screen.
export function delilEkranKesisir(a,b,kamera){
  const ekran=k=>{
    const r=new T.Box2();for(const x of [k.min.x,k.max.x])for(const y of [k.min.y,k.max.y])for(const z of [k.min.z,k.max.z]){
      const p=new V(x,y,z).project(kamera);r.expandByPoint(new T.Vector2(p.x,p.y));
    }return r;
  };
  const A=ekran(a),B=ekran(b),u=a.getCenter(new V()).project(kamera),v=b.getCenter(new V()).project(kamera);
  return A.containsPoint(new T.Vector2(v.x,v.y))||B.containsPoint(new T.Vector2(u.x,u.y));
}
function adaylar(Y,konum,r){
  const hazir=Y.yuva.map(([x,y,z])=>new V(x+(r()-.5)*.12,y,z+(r()-.5)*.12).add(konum));
  const [bx,bz]=Y.beden,ek=[];
  // Authored slots are preferred. A dense deterministic foreground grid
  // handles larger clues and different victim sizes without reusing a slot.
  for(let x=-2.05;x<=2.06;x+=.19)for(let z=-.12;z<=1.65;z+=.19){
    ek.push(new V(bx+x+(r()-.5)*.06,0,bz+z+(r()-.5)*.06).add(konum));
  }
  const karistir=a=>a.map(p=>[p,r()]).sort((a,b)=>a[1]-b[1]).map(([p])=>p);
  return [...karistir(hazir),...karistir(ek)];
}
export function delilleriYerlestir({Y,konum,beden,engeller=[],esyalar,r}){
  const kamera=delilKamerasi(Y,konum),goz=kamera.position,ray=new T.Raycaster(),asagi=new V(0,-1,0);
  const aday=adaylar(Y,konum,r),yerler=[];
  // Floor decals are not solid obstacles. World matrices must be current.
  const aglar=engeller.filter(o=>o.isMesh&&o.material&&!o.material.transparent).map(o=>({o,kutu:new T.Box3().setFromObject(o)}));
  const carpisan=()=>ray.intersectObjects(aglar.filter(a=>ray.ray.intersectsBox(a.kutu)).map(a=>a.o),false);
  function serbest(kutu){
    const merkez=kutu.getCenter(new V()),pts=[[merkez.x,merkez.z],
      [kutu.min.x,kutu.min.z],[kutu.min.x,kutu.max.z],[kutu.max.x,kutu.min.z],[kutu.max.x,kutu.max.z]];
    let taban=0;
    for(const [x,z] of pts){
      ray.set(new V(x,.60,z),asagi);ray.far=.64;
      const h=carpisan()[0];
      if(!h&&aglar.length)return null; // no floor: outside the room or suspended
      if(h){if(h.point.y>.045)return null;taban=Math.max(taban,h.point.y);}
    }
    const hedef=new V(merkez.x,Math.max(kutu.max.y,taban+.035),merkez.z),dir=hedef.clone().sub(goz);
    ray.set(goz,dir.clone().normalize());ray.far=Math.max(0,dir.length()-.015);
    if(carpisan().length)return null;
    return taban;
  }
  const boyut=e=>{const b=new T.Box3().setFromObject(e.g),s=b.getSize(new V());return s.x*s.z;};
  // Large footprints first. Backtrack when the first otherwise valid slot
  // would leave no place for a later clue (three clues maximum in a case).
  const sirali=esyalar.map(e=>({...e,alan:boyut(e),olcek:e.g.scale.clone(),aci:r()*Math.PI*2})).sort((a,b)=>b.alan-a.alan);
  const cakisir=(a,b)=>tabanKesisir(a,b,DELIL_ARALIK)||delilEkranKesisir(a,b,kamera);
  for(const dar of [1,.86,.72,.62]){
    const secenekler=sirali.map(e=>{
      const {g}=e;g.rotation.y=e.aci;g.scale.copy(e.olcek).multiplyScalar(e.alan>.12?dar:1);g.updateMatrixWorld(true);
      const ham=new T.Box3().setFromObject(g),b=ham.getSize(new V()),orta=ham.getCenter(new V());
      const sinir=new T.Box3().setFromCenterAndSize(orta,new V(Math.max(.26,b.x*1.15),Math.max(.10,b.y),Math.max(.26,b.z*1.15)));
      const bul=function*(){
        for(const p of aday){
          const kutu=sinir.clone().translate(p);
          if(!delilBedenGuvenli(kutu,beden,goz)||!delilGorunur(kutu,kamera))continue;
          const taban=serbest(ham.clone().translate(p));if(taban===null)continue;
          const yer=p.clone();yer.y=taban+.006-ham.min.y;
          const son=sinir.clone().translate(yer);if(!delilGorunur(son,kamera))continue;
          yield {...e,yer:yer.sub(konum),kutu:son,merkez:son.getCenter(new V()).sub(konum),boy:son.getSize(new V())};
        }
      }();
      return {bul,bellek:[],bitti:false};
    });
    function sec(i){
      if(i===secenekler.length)return [];
      const s=secenekler[i];
      for(let j=0;;j++){
        if(j>=s.bellek.length){if(s.bitti)return null;const n=s.bul.next();if(n.done){s.bitti=true;return null;}s.bellek.push(n.value);}
        const a=s.bellek[j];if(yerler.some(k=>cakisir(a.kutu,k)))continue;
        yerler.push(a.kutu);const devam=sec(i+1);yerler.pop();
        if(devam)return [a,...devam];
      }
    }
    const sonuc=sec(0);if(sonuc)return sonuc;
  }
  throw new Error('Görünür ve güvenli delil yerleri bulunamadı: '+sirali.map(e=>e.n.id).join(', '));
}
