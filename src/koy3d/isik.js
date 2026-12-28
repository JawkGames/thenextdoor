import {yasam} from './donem.js';
import * as T from 'three';

/**
 * Işık havuzu. Köydeki bütün lambalar kayıtlıdır; ekran kartına yalnız en etkili birkaçı gider.
 * Işık sayısı hiç değişmediği için malzemeler yeniden derlenmez, uzak ve kapalı oda ışıkları bedavadır.
 * Kaynak görünmez bir PointLight'tır, sahnede yalnız yerini verir (görünür olsa ışık sayısı oynar); sahibi şiddetini her zamanki gibi değiştirir.
 */
export function isikHavuzu(scene,adet=8){
  const kaynak=[],yuva=Array.from({length:adet},()=>{
    const l=new T.PointLight(0xffffff,0,8,1.7);
    scene.add(l);
    return {l,k:null,guc:0};
  });
  const p=new T.Vector3();
  /** Ay ışığı (mavi) hep vardır; lamba ve ocak köy boşken yanmaz. hep: zamandan bağımsız kaynak. */
  function ekle(l,oda=null,hep=l.color.b>l.color.r,kat=1){l.visible=false;kaynak.push({l,oda,hep,kat,puan:0,yuva:null});return l;}
  function guncelle(goz,dt){
    for(const k of kaynak){
      k.l.getWorldPosition(p);
      let yakin=1;
      if(k.oda){ // oda ışığı dışarıdan ancak eşiğe gelince görünür
        const b=k.oda,dx=Math.max(b.minX-goz.x,0,goz.x-b.maxX),dz=Math.max(b.minZ-goz.z,0,goz.z-b.maxZ);
        yakin=1-T.MathUtils.smoothstep(Math.hypot(dx,dz),b.erim??5,(b.erim??5)+3);
      }
      if(!k.hep)yakin*=yasam.v;
      const d=p.distanceTo(goz);
      k.puan=k.l.intensity*k.kat*yakin/(1+Math.max(0,d-k.l.distance*.35)**2*.16);
      k.yakin=yakin;
    }
    const secilen=[...kaynak].filter(k=>k.puan>.004).sort((a,b)=>(b.puan*(b.yuva?1.25:1))-(a.puan*(a.yuva?1.25:1))).slice(0,adet);
    const kume=new Set(secilen);
    for(const y of yuva){
      if(y.k&&!kume.has(y.k)){
        y.guc-=dt*3.4;
        if(y.guc<=0){y.k.yuva=null;y.k=null;y.guc=0;}
      }else if(y.k)y.guc=Math.min(1,y.guc+dt*3.4);
    }
    for(const k of secilen){
      if(k.yuva)continue;
      const y=yuva.find(a=>!a.k);
      if(!y)break;
      y.k=k;k.yuva=y;y.guc=Math.min(1,dt*3.4);
    }
    for(const y of yuva){
      if(!y.k){y.l.intensity=0;continue;}
      const s=y.k.l;
      s.getWorldPosition(y.l.position);
      y.l.color.copy(s.color);y.l.distance=s.distance;y.l.decay=s.decay;
      y.l.intensity=s.intensity*y.k.kat*y.guc*y.k.yakin;
    }
  }
  return {ekle,guncelle,cikar(l){const i=kaynak.findIndex(k=>k.l===l);if(i<0)return;const [k]=kaynak.splice(i,1);if(k.yuva){k.yuva.k=null;k.yuva.guc=0;k.yuva.l.intensity=0;}}};
}
