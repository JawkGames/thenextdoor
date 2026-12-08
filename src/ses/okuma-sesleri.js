// Anlatıcının okuduğu satırda bir ses betimleniyorsa o ses çalınır (kapı çalınması, sürgü, kelepçe...).
// desen: satırın metninde aranır. an: 'once' satır okunmadan önce, 'sonra' satır bitince.
// bekle (ms): ses başladıktan sonra okumaya devam etmeden önce beklenen süre.
// ses: arayüzün ses adı (kabuk.js ORNEKLER); dosyalar varliklar/ses/<örnek>_<n>.ogg (BigSoundBank, CC0).
export const OKUMA_SESLERI=Object.freeze([
  {desen:/Alevler sabaha dek|evi yandı/, ses:'yangin', an:'once', bekle:700},
  {desen:/Yumruğu kanayana dek vurdu|kapı kapı koştu/, ses:'kapi-dov', an:'sonra', bekle:600},
  {desen:/kapıları ben çalıyorum/, ses:'kapi-cal', an:'sonra', bekle:700},
  {desen:/Gece yarısı bir kapı çalınır/, ses:'kapi-cal', an:'once', bekle:2200},
  {desen:/Lambalar birer birer söndü/, ses:'ufle', an:'once', bekle:600},
  {desen:/Kimse uyumuyor|bu sessizliği tanıyor/, ses:'circir', an:'once', bekle:900},
  {desen:/Köpekler bile sustu/, ses:'kopek', an:'once', bekle:3500},
  {desen:/Rüzgâr kapı aralıklarından/, ses:'ruzgar', an:'once', bekle:0},
  {desen:/Sürgüler çekildi/, ses:'surgu', an:'once', bekle:3600},
  {desen:/^Bir kapı çalınıyor/, ses:'kapi-cal', an:'sonra', bekle:1800},
  {desen:/bileklerinde kelepçe/, ses:'kelepce-tak', an:'once', bekle:1200},
  {desen:/kapıyı daha açık bırakarak/, ses:'gicirti', an:'sonra', bekle:0},
  {desen:/arabalar yüklendi/, ses:'araba', an:'once', bekle:1500},
  {desen:/yürüyüp gitti/, ses:'ayak', an:'sonra', bekle:0},
  {desen:/Kediler kapının önünde/, ses:'kedi', an:'once', bekle:1200}
]);

export const okumaSesleri=(metin,an)=>OKUMA_SESLERI.filter(k=>k.an===an&&k.desen.test(metin));
