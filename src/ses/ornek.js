// Hazır arayüz sesleri (varliklar/ses/<ad>_<n>.ogg). Aynı adın birkaç çeşidi varsa sırayla çalınır, aynı ses
// arka arkaya tekrar etmez. Dosya yoksa false döner; çağıran o zaman üretilen sese düşer.
const DOSYALAR=import.meta.glob('../../varliklar/ses/*.ogg',{eager:true,query:'?url',import:'default'});
const CESIT={}; // 'click' → [adres, ...]
for(const [yol,url] of Object.entries(DOSYALAR)){
  const m=yol.match(/\/([a-z]+)_\d+\.ogg$/);
  if(m) (CESIT[m[1]]??=[]).push(url);
}

let duzey=1, kapali=false;
const sira={};
const hazir={}; // adres → Audio (önceden yüklenmiş; çalarken kopyası kullanılır)

export function ornekDuzeyi(v,k=false){ duzey=v; kapali=k; }
export const ornekVar=ad=>!!CESIT[ad];

// Bütün örnekleri önceden yükler (ilk tıklamada gecikme olmasın)
export function ornekleriYukle(){
  if(typeof Audio==='undefined') return;
  for(const l of Object.values(CESIT)) for(const u of l) if(!hazir[u]){ const a=new Audio(u); a.preload='auto'; hazir[u]=a; }
}

// ad: 'click', 'page', 'clue', 'door', 'step', 'verdict'. g: 0..1 göreli ses. gecikme: sn.
export function ornekCal(ad,{g=1,gecikme=0}={}){
  const l=CESIT[ad];
  if(!l||typeof Audio==='undefined') return false;
  if(kapali) return true;
  const i=sira[ad]=((sira[ad]??-1)+1)%l.length;
  const u=l[i];
  const a=(hazir[u]??new Audio(u)).cloneNode();
  a.volume=Math.max(0,Math.min(1,duzey*g));
  const cal=()=>a.play().catch(()=>{});
  if(gecikme>0) setTimeout(cal,gecikme*1000); else cal();
  return true;
}
