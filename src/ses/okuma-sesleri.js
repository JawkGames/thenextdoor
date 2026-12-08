// Anlatıcının okuduğu metinde bir ses betimleniyorsa o ses çalınır (kapı çalınması, sürgü, kelepçe...).
// desen: metinde aranır. an:
//   'kelime' okuma o kelimeye gelince çalar (kaydın süresi metindeki yere göre bölünür). yer: 'son' kelime
//            bitince (vurdu, söndü), 'bas' kelime başlarken (Rüzgâr, arabalar).
//   'once'   satır okunmadan önce; bekle (ms) kadar beklenip okumaya geçilir.
//   'sonra'  satır bitince; bekle (ms) kadar beklenir.
// ses: arayüzün ses adı (kabuk.js ORNEKLER); dosyalar varliklar/ses/<örnek>_<n>.ogg (BigSoundBank, CC0).
export const OKUMA_SESLERI=Object.freeze([
  {desen:/bir ev yandı|evi yandı/, ses:'yangin', an:'kelime', yer:'son'},
  {desen:/Yumruğu kanayana dek vurdu/, ses:'kapi-dov', an:'kelime', yer:'son'},
  {desen:/kapı kapı koştu/, ses:'kapi-dov', an:'kelime', yer:'son'},
  {desen:/kapıları ben çalıyorum/, ses:'kapi-cal', an:'kelime', yer:'son'},
  {desen:/bir kapı çalınır/, ses:'kapi-cal', an:'kelime', yer:'son'},
  {desen:/Gece bir kapı açıldı/, ses:'gicirti', an:'kelime', yer:'son'},
  {desen:/[Ll]ambalar (birer birer )?söndü/, ses:'ufle', an:'kelime', yer:'son'},
  {desen:/Kimse uyumuyor|bu sessizliği tanıyor/, ses:'circir', an:'once', bekle:900},
  {desen:/Köpekler bile sustu/, ses:'kopek', an:'once', bekle:3500},
  {desen:/Rüzgâr kapı aralıklarından/, ses:'ruzgar', an:'kelime', yer:'bas'},
  {desen:/Sürgüler çekildi/, ses:'surgu', an:'kelime', yer:'son'},
  {desen:/^Bir kapı çalınıyor/, ses:'kapi-cal', an:'sonra', bekle:1800},
  {desen:/bileklerinde kelepçe/, ses:'kelepce-tak', an:'kelime', yer:'son'},
  {desen:/kapıyı daha açık bırakarak/, ses:'gicirti', an:'kelime', yer:'son'},
  {desen:/arabalar yüklendi/, ses:'araba', an:'kelime', yer:'bas'},
  {desen:/yürüyüp gitti/, ses:'ayak', an:'kelime', yer:'bas'},
  {desen:/Kediler kapının önünde/, ses:'kedi', an:'kelime', yer:'bas'}
]);

export const okumaSesleri=(metin,an)=>OKUMA_SESLERI.filter(k=>k.an===an&&k.desen.test(metin));

// Bir parçanın içindeki kelime sesleri: [{ses, oran}]. oran: sesin metindeki yeri (0 baş, 1 son)
export function kelimeSesleri(metin){
  const l=[], n=Math.max(1,metin.length);
  for(const k of OKUMA_SESLERI){
    if(k.an!=='kelime') continue;
    const m=k.desen.exec(metin); if(!m) continue;
    const yer=k.yer==='bas'?m.index:m.index+m[0].length;
    l.push({ses:k.ses, oran:Math.min(1,yer/n)});
  }
  return l.sort((a,b)=>a.oran-b.oran);
}
