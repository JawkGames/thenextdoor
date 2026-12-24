// Oyunun resimleri (varliklar/gorsel). Hiçbiri açılışta topluca yüklenmez: bir resim ilk istendiğinde ya da
// `gorselleriYukle('portre/')` ile öbek hâlinde önceden yüklenir.

// vite (ve vitest) yolları derleme sırasında çözer
const YOLLAR=import.meta.glob('../../varliklar/gorsel/{arayuz,masa,portre}/**/*.webp',{eager:true,query:'?url',import:'default'});
const ADRES={}; // 'portre/arif' → adres
for(const [yol,url] of Object.entries(YOLLAR)) ADRES[yol.replace(/^.*varliklar\/gorsel\//,'').replace(/\.(png|webp)$/,'')]=url;

const bekleyen={}; // ad → Promise

// Tek resmi yükler. Promise<HTMLImageElement|null>; aynı resim iki kez istenmez.
export function resimYukle(ad){
  if(bekleyen[ad]) return bekleyen[ad];
  if(!ADRES[ad]||typeof Image==='undefined') return bekleyen[ad]=Promise.resolve(null);
  return bekleyen[ad]=new Promise(coz=>{
    const i=new Image(); i.decoding='async';
    i.onload=()=>{
      const bitir=()=>coz(i);
      if(i.decode) i.decode().then(bitir,bitir); else bitir(); // çözülmüş gelsin: ilk çizimde takılmasın
    };
    i.onerror=()=>coz(null);
    i.src=ADRES[ad];
  });
}

// Adı verilen öneklerden biriyle başlayan bütün resimleri yükler (ör. 'masa/', 'portre/').
export function gorselleriYukle(...onekler){
  const l=Object.keys(ADRES).filter(a=>!onekler.length||onekler.some(o=>a.startsWith(o)));
  return Promise.all(l.map(resimYukle));
}

// Resmin adresi (CSS arka planı ve <img> için; yüklenmesini beklemez). Yoksa boş dizgi.
export const gorselYolu=ad=>ADRES[ad]||'';
