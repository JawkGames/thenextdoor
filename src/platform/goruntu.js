// Görüntü efektleri. Varsayılan açık; oyuncu rahatsız olursa kapatabilir. Tarayıcıda "az hareket" tercihi varsa kapalı gelir.
// Ayar bu tarayıcıda saklanır (localStorage); okunamazsa varsayılanlar kullanılır.

import {azHareket} from './tercih.js';

const ANAHTAR='7d7k-goruntu';

// titreme: asılı lambanın titremesi ve ara sıra göz kırpması
export const EFEKTLER=['titreme'];
// parlaklik: pozlama çarpanı
export const PARLAKLIK={az:.6,cok:1.5,adim:.1};
const parlaklikOku=v=>typeof v==='number'&&Number.isFinite(v)?Math.min(PARLAKLIK.cok,Math.max(PARLAKLIK.az,v)):1;

const varsayilan=()=>({titreme:!azHareket,parlaklik:1});

function oku(){
  const v=varsayilan();
  try{
    const s=JSON.parse(globalThis.localStorage?.getItem(ANAHTAR)||'null');
    if(s&&typeof s==='object') for(const k of EFEKTLER) if(typeof s[k]==='boolean') v[k]=s[k];
    if(s&&typeof s==='object') v.parlaklik=parlaklikOku(s.parlaklik);
  }catch{ /* saklama yok ya da bozuk: varsayılan */ }
  return v;
}

// Çizim kodu her karede buradan okur; ayar değişince hemen etkili olur.
export const goruntu=oku();

export function goruntuAyarla(ad,deger){
  if(ad==='parlaklik') goruntu.parlaklik=parlaklikOku(deger);
  else if(EFEKTLER.includes(ad)) goruntu[ad]=!!deger;
  else throw new Error('Bilinmeyen görüntü ayarı: '+ad);
  try{ globalThis.localStorage?.setItem(ANAHTAR,JSON.stringify(goruntu)); }catch{ /* saklanamadı: bu oturumda geçerli */ }
}
