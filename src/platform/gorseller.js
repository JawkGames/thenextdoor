// Oyunun resimleri (varliklar/gorsel). Hiçbiri açılışta topluca yüklenmez: bir resim ilk istendiğinde ya da
// `gorselleriYukle('oda/')` ile öbek hâlinde önceden yüklenir. Yüklenene kadar `resim()` null döner; sahneler o
// kareyi resimsiz çizer ve sonraki karede yeniden sorar.

// vite (ve vitest) yolları derleme sırasında çözer
const YOLLAR=import.meta.glob('../../varliklar/gorsel/{mekanlar,oda,kukla-parca,izler,kayip,kurban,pencere,arayuz,masa,portre}/**/*.{png,webp}',{eager:true,query:'?url',import:'default'});
const ADRES={}; // 'mekanlar/cami' → adres
for(const [yol,url] of Object.entries(YOLLAR)) ADRES[yol.replace(/^.*varliklar\/gorsel\//,'').replace(/\.(png|webp)$/,'')]=url;

const resimler={}; // ad → HTMLImageElement (yüklenince)
const bekleyen={}; // ad → Promise

// Tek resmi yükler. Promise<HTMLImageElement|null>; aynı resim iki kez istenmez.
export function resimYukle(ad){
  if(bekleyen[ad]) return bekleyen[ad];
  if(!ADRES[ad]||typeof Image==='undefined') return bekleyen[ad]=Promise.resolve(null);
  return bekleyen[ad]=new Promise(coz=>{
    const i=new Image(); i.decoding='async';
    i.onload=()=>{
      const bitir=()=>{resimler[ad]=i; coz(i);};
      if(i.decode) i.decode().then(bitir,bitir); else bitir(); // çözülmüş gelsin: ilk çizimde takılmasın
    };
    i.onerror=()=>coz(null);
    i.src=ADRES[ad];
  });
}

// Adı verilen öneklerden biriyle başlayan bütün resimleri yükler (ör. 'masa/', 'kukla-parca/dursun/').
export function gorselleriYukle(...onekler){
  const l=Object.keys(ADRES).filter(a=>!onekler.length||onekler.some(o=>a.startsWith(o)));
  return Promise.all(l.map(resimYukle));
}

// Yüklenmiş resim ya da null (ilk soruşta yüklemeyi başlatır)
export function resim(ad){
  const r=resimler[ad];
  if(r) return r;
  if(ADRES[ad]&&!bekleyen[ad]) resimYukle(ad);
  return null;
}
// Böyle bir resim var mı (henüz yüklenmemiş olsa da)
export const resimTanimli=ad=>ad in ADRES;
// Mekânın olay yeri resmi (yoksa null)
export const mekanResmi=id=>resim('mekanlar/'+id);
// Resmin adresi (CSS arka planı ve <img> için; yüklenmesini beklemez). Yoksa boş dizgi.
export const gorselYolu=ad=>ADRES[ad]||'';
// Bir önekle başlayan resim adları
export const gorselAdlari=onek=>Object.keys(ADRES).filter(a=>a.startsWith(onek));
