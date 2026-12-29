import * as T from 'three';
// Her köylünün aynı yolu, kendi mizacı ve kimliğine özgü hareketlerle kullanması.
import {karma} from '../arayuz/masa-duzeni.js';
export const KALK_SURE=1.25;
export const SANDALYE_POZ={x:.02,z:-.64};
const KADIN=new Set(['elif','emine','fadime','gulsum','hatice','naciye','sultan','zeliha']);
const GENIS=new Set(['bektas','bekir','cemil','hasan','ismail','kadir','mahmut','riza','suleyman','yusuf']);
const M={korkak:[.88,.72,.8,'oturTedirgin','L'],saf:[1.04,.85,.56,'otur','R'],sakin:[.96,.69,.38,'otur','L'],ofkeli:[1.19,1.15,.94,'oturBak','R'],sert:[1.02,.77,.27,'oturBak','R'],gururlu:[.93,.80,.42,'oturBak','L'],kurnaz:[1.06,.87,.60,'oturBak','L'],dedikoducu:[1.12,1.16,.86,'otur','R']};
export function sorguMizaci(id,mizac){
  const [hiz,ritim,jest,durus,el]=M[mizac]??M.sakin, u=karma(id),v=karma(id+'-goz');
  const toplu=KADIN.has(id)||mizac==='korkak',rahat=!toplu&&(GENIS.has(id)||['sert','ofkeli','gururlu'].includes(mizac));
  const oturus=rahat?'rahat':toplu?'toplu':'dogal';
  return {oturus,elAcikligi:rahat?.13+u*.08:toplu?.018+u*.025:.065+u*.04,egim:rahat?.07+u*.045:toplu?-.035-u*.025:-.01+u*.04,hiz:hiz*(.90+.18*u),ritim:ritim*(.91+.23*v),jest:jest*(.86+.24*u),durus,el:u>.78?(el==='L'?'R':'L'):el,faz:u*6.283,bakis:.72+.32*v,oturSure:.58+.20*(1-u),bekle:0};
}
// Kalktıktan sonra sandalyenin yanından kapıya: masa ve sandalye arasından geçmez.
export const cikisNoktalari=(OX,KAPI)=>[[OX+.42,-.36],[OX+.75,-.97],[OX+KAPI.x-.04,-2.15],[OX+KAPI.x,KAPI.z-.76]];

// Stable hand targets are derived from each character's actual seated thigh bones,
// instead of imaginary chair armrests or continuously wandering hand targets.
const V=T.Vector3, Q=T.Quaternion, hip=new V(),knee=new V(),other=new V(),center=new V(),hand=new V(),pole=new V();
const forward=new V(),right=new V(),normal=new V(0,-1,0),side=new V(),matrix=new T.Matrix4(),rotation=new Q(),rootQ=new Q();
export function elleriOtur(b,m,weight=1,konus=0){
  if(weight<=0)return;
  b.kok.getWorldQuaternion(rootQ);right.set(1,0,0).applyQuaternion(rootQ);forward.set(0,0,1).applyQuaternion(rootQ);
  // Hands are gently placed palm-down, fingers directed toward the knee.
  side.crossVectors(forward,normal).normalize();rotation.setFromRotationMatrix(matrix.makeBasis(forward,normal,side));
  for(const ad of ['L','R']){
    const t=b.K(ad+'_Thigh'),k=b.K(ad+'_Calf'),o=b.K((ad==='L'?'R':'L')+'_Thigh');
    if(!t||!k||!o)continue;
    t.getWorldPosition(hip);k.getWorldPosition(knee);o.getWorldPosition(other);
    center.copy(hip).add(other).multiplyScalar(.5);
    const yon=ad==='L'?1:-1,rahat=m.oturus==='rahat',toplu=m.oturus==='toplu';
    // The hip-to-knee segment supplies the actual seat height and leg spread.
    hand.copy(hip).lerp(knee,rahat?.60:toplu?.48:.56);
    if(toplu)hand.lerp(center,.36).addScaledVector(right,yon*m.elAcikligi);
    else hand.addScaledVector(right,yon*(rahat?.025:.005));
    hand.y+=.072*b.kok.scale.x+(toplu&&ad==='L'?.016:0);
    hand.addScaledVector(forward,-.025);
    // A very small anchored expressive lift, never reaching across the torso.
    if(ad===m.el)hand.y+=.018*Math.min(1,konus)*m.jest;
    pole.copy(right).multiplyScalar(yon*(rahat?.42:.24));pole.y=-.92;pole.addScaledVector(forward,-.17);
    b.uzan(ad,hand,weight,{kutup:pole,yon:rotation,yw:weight*.55});
    b.kavra(ad,.17*weight);b.guncelle();
  }
}
