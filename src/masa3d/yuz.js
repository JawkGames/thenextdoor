import * as T from 'three';

// Yüzün oyunu: konuşan ağız, kırpılan göz, kaş. Kemiklerin dinlenme duruşu üstüne eklenir; bedenin pozundan sonra çağrılır.
const Q=T.Quaternion,E=new T.Euler(),q=new Q();
export function yuzKur(b){
  const al=ad=>{const k=b.K(ad);return k?{k,q:k.quaternion.clone(),p:k.position.clone()}:null;};
  const cene=al('MJaw'),dil=al('MTongue'),kose=[al('LMouthCorner'),al('RMouthCorner')],ust=al('MUpperLip'),kirpUst=[al('LEyeBlinkTop'),al('REyeBlinkTop')],kirpAlt=[al('LEyeBlinkBottom'),al('REyeBlinkBottom')],gozler=[al('LEye'),al('REye')],kas=[al('LInnerEyebrow'),al('RInnerEyebrow')];
  const don=(a,x,y,z)=>{if(a)a.k.quaternion.copy(a.q).multiply(q.setFromEuler(E.set(x,y,z)));};
  let sonraki=1.4,kirp=0;
  return {
    /** agiz: açıklık 0..1, gen: genişlik çarpanı, cat: kaş çatma 0..1, kapali: göz 0 açık 1 kapalı (null: kendisi kırpar) */
    uygula(t,dt,{agiz=0,gen=1,cat=0,kapali=null,bakX=0,bakY=0}={}){
      if(kapali===null){sonraki-=dt;if(sonraki<0){kirp=1;sonraki=2.2+3.6*Math.abs(Math.sin(t*3.7));}kirp=Math.max(0,kirp-dt*6.5);}
      const g=kapali??Math.sin(Math.min(1,kirp)*Math.PI);
      don(cene,0,0,-.26*agiz);don(dil,0,0,.05*agiz);
      for(const [i,a] of kose.entries())if(a){a.k.position.copy(a.p);a.k.position.z+=(i?-1:1)*(gen-1)*.9;}
      if(ust){ust.k.position.copy(ust.p);ust.k.position.x+=.10*agiz;}
      for(const a of kirpUst)don(a,0,0,-.52*g);for(const a of kirpAlt)don(a,0,0,.10*g);
      for(const a of gozler)don(a,0,bakX,bakY);
      for(const [i,a] of kas.entries())if(a){a.k.position.copy(a.p);a.k.position.x-=.42*cat;a.k.position.z-=(i?-1:1)*.28*cat;}
    }
  };
}
