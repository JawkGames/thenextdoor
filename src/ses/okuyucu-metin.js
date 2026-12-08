// Okuyucunun (anlatıcı) metin parçaları. Saf işlevler: hem oyun (okuyucu.js) hem araç (araclar/okuyucu-listesi.js)
// aynı parçalamayı kullanır, böylece oyunda istenen her parçanın dosyası üretim listesinde de vardır.
//
// Eklemeli okuma: kalıptaki adlar ayrı kayıttır (ad-<kişi>.ogg), cümlenin geri kalanı kendi kaydıdır
// (p<özet>.ogg). "Ölü: {kim}. Evinde bulundu." → ["Ölü:", {ad:'naciye'}, "Evinde bulundu."]. Sayılar metnin
// içine yazılır (az sayıda olası değer var, her biri ayrı kayıt).

// Metnin dosya adı: boşlukları sadeleştirilmiş metnin FNV-1a özeti.
export function anahtar(metin){
  const t=sadele(metin);
  let h=0x811c9dc5;
  for(let i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,0x01000193)>>>0; }
  return 'p'+h.toString(16).padStart(8,'0');
}
export const adAnahtari=id=>'ad-'+id;
const sadele=t=>String(t).replace(/\s+/g,' ').trim();

// Kalıbı okunacak parçalara böler. degerler: {kim:{ad:'id'}, liste:[{ad},..], n:3, ...}
export function parcala(sablon,degerler={}){
  const out=[]; let birikim='';
  const metinBitir=()=>{ const t=sadele(birikim).replace(/^[\s.,;:·—-]+/,''); if(/[\p{L}\p{N}]/u.test(t)) out.push(t); birikim=''; };
  for(const parca of String(sablon).split(/(\{\w+\})/)){
    const m=parca.match(/^\{(\w+)\}$/);
    if(!m){ birikim+=parca; continue; }
    const v=degerler[m[1]];
    if(v&&typeof v==='object'){
      metinBitir();
      for(const x of Array.isArray(v)?v:[v]) if(x?.ad) out.push({ad:x.ad});
    }else birikim+=v??'';
  }
  metinBitir();
  return out;
}

// Seslendirme modeline verilecek yazım: büyük harfli başlıklar küçültülür, "·" nokta olur, sayılar yazıyla.
const BIR=['','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz'];
const ON=['','on','yirmi','otuz','kırk','elli','altmış','yetmiş','seksen','doksan'];
export function sayiYaz(n){
  n=Math.floor(n); if(n===0) return 'sıfır';
  let s='';
  if(n>=1000){ const b=Math.floor(n/1000); s+=(b>1?sayiYaz(b)+' ':'')+'bin '; n%=1000; }
  if(n>=100){ const y=Math.floor(n/100); s+=(y>1?BIR[y]+' ':'')+'yüz '; n%=100; }
  s+=ON[Math.floor(n/10)]+' '+BIR[n%10];
  return s.replace(/\s+/g,' ').trim();
}
const SIRA={bir:'birinci',iki:'ikinci',üç:'üçüncü',dört:'dördüncü',beş:'beşinci',altı:'altıncı',yedi:'yedinci',sekiz:'sekizinci',dokuz:'dokuzuncu',
  on:'onuncu',yirmi:'yirminci',otuz:'otuzuncu',kırk:'kırkıncı',elli:'ellinci',altmış:'altmışıncı',yetmiş:'yetmişinci',seksen:'sekseninci',doksan:'doksanıncı',yüz:'yüzüncü',bin:'bininci'};
export function siraYaz(n){ const s=sayiYaz(n).split(' '); s[s.length-1]=SIRA[s[s.length-1]]??s[s.length-1]; return s.join(' '); }

export function seslendirmeMetni(metin){
  let t=sadele(metin).replace(/^—\s*/,'').replace(/\s*·\s*/g,'. ');
  if(t===t.toLocaleUpperCase('tr')&&/\p{L}{3}/u.test(t)){ t=t.toLocaleLowerCase('tr'); t=t.charAt(0).toLocaleUpperCase('tr')+t.slice(1); }
  t=t.replace(/(\d+)\.(?=\s*\p{Ll})/gu,(x,n)=>siraYaz(+n)).replace(/\d+/g,n=>sayiYaz(+n));
  t=t.replace(/[“”"]/g,'');
  t=t.replace(/[\s:;,—-]+$/,'');
  if(!/[.!?…]$/.test(t)) t+='.';
  return t;
}
