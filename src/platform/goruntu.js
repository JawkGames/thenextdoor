// Görüntü efektleri. Varsayılan açık; oyuncu rahatsız olursa kapatabilir. Tarayıcıda "az hareket" tercihi varsa kapalı gelir.
// Ayar bu tarayıcıda saklanır (localStorage); okunamazsa varsayılanlar kullanılır.

import {azHareket} from './tercih.js';

const ANAHTAR='7d7k-goruntu';

// titreme: asılı lambanın titremesi ve ara sıra göz kırpması
export const EFEKTLER=['titreme'];

const varsayilan=()=>({titreme:!azHareket});

function oku(){
  const v=varsayilan();
  try{
    const s=JSON.parse(globalThis.localStorage?.getItem(ANAHTAR)||'null');
    if(s&&typeof s==='object') for(const k of EFEKTLER) if(typeof s[k]==='boolean') v[k]=s[k];
  }catch{ /* saklama yok ya da bozuk: varsayılan */ }
  return v;
}

// Çizim kodu her karede buradan okur; ayar değişince hemen etkili olur.
export const goruntu=oku();

export function goruntuAyarla(ad,deger){
  if(!EFEKTLER.includes(ad)) throw new Error('Bilinmeyen görüntü efekti: '+ad);
  goruntu[ad]=!!deger;
  try{ globalThis.localStorage?.setItem(ANAHTAR,JSON.stringify(goruntu)); }catch{ /* saklanamadı: bu oturumda geçerli */ }
}
