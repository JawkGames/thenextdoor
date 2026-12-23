import {duvarEskitmeUygula} from './shaderler.js';

// Köyün iki zamanı. 1936'da her pencere yanar; 1945'te köy boştur, çoğu ev yıkıktır.
// Işık, alev ve kor gibi canlı her şey buraya kaydolur; zaman değişince hepsi birlikte söner ya da yanar.
const dinleyen=new Set();
export const yasam={
  v:0,birim:{value:0},
  /** f(v): 1 köy dolu, 0 köy boş. Dönen işlev kaydı siler. */
  ekle(f){dinleyen.add(f);f(yasam.v);return ()=>dinleyen.delete(f);},
  gorunur(o){return yasam.ekle(v=>{o.visible=v>.5;});},
  ayarla(v){if(v===yasam.v)return;yasam.v=v;yasam.birim.value=v;for(const f of dinleyen)f(v);},
  sifirla(){dinleyen.clear();yasam.v=yasam.birim.value=0;}
};
const DIS=new Set(['tas','siva','kosetas','sariTas','yosunTas','tuglaSiva','maviSiva','sariSiva','kesmeTas']);
/**
 * Köy malzemelerinin tek zamana ait kopyaları. tanim: GECMIS_EV (Salih'in evi), GECMIS_ESKI (1936 evleri), GECMIS_SIMDI (1945 yıkıntısı).
 * kanca(s): gölgelendiriciye ek. Dönen nesne mats gibi okunur; cevir(m) herhangi bir malzemenin o zamana ait kopyasını verir.
 */
export function donemMalzemesi(lib,tanim,{kanca,ek='',ayar}={}){
  const kopya=new Map();
  const isle=(m,dis)=>{
    if(kopya.has(m))return kopya.get(m);
    const y=lib.registerMat(m.clone());y.defines={...y.defines,[tanim]:''};
    if(dis)duvarEskitmeUygula(y,'dis',lib.mats.patinaMask);else y.onBeforeCompile=m.onBeforeCompile;
    ayar?.(y,dis);
    const once=y.onBeforeCompile,anahtar=m.customProgramCacheKey?.()??'';
    if(kanca)y.onBeforeCompile=(s,r)=>{once?.call(y,s,r);kanca(s);};
    y.customProgramCacheKey=()=>anahtar+tanim+ek+(dis?'d':'');
    kopya.set(m,y);return y;
  };
  return new Proxy(lib.mats,{get:(o,k)=>k==='cevir'?m=>m.isMeshStandardMaterial?isle(m,false):m:o[k]?.isMaterial&&o[k].isMeshStandardMaterial?isle(o[k],DIS.has(k)):o[k]});
}
