// Köylü sözlerinin seslendirmesi. Dosya varsa (varliklar/ses/soz/<kişi>/<söz kimliği>.ogg) çalınır, ağız ve alt
// yazı onun süresine yayılır; yoksa söz sessiz söylenir (alt yazı harf harf, ağız oynar). Seslendirme sonradan
// eklenir: dosyayı doğru adla klasöre koymak yeter (liste: node araclar/soz-listesi.js).
import {konus,sus,konusmaDuraklat} from '../diyalog/konusma.js';

const DOSYALAR=import.meta.glob('../../varliklar/ses/soz/*/*.ogg',{eager:true,query:'?url',import:'default'});
const ADRES={};
for(const [yol,url] of Object.entries(DOSYALAR)){ const m=yol.match(/soz\/([^/]+)\/([^/]+)\.ogg$/); if(m) ADRES[m[1]+'/'+m[2]]=url; }

let calan=null, duzey=1, kapali=false, dur=null, seri=0; // dur: menü açıkken bekleyen söz {soz, devam}
export const sozSesiVar=(kisi,id)=>!!ADRES[kisi+'/'+id];
export function sozDuzeyi(v,k=false){duzey=v; kapali=k; if(calan) calan.volume=kapali?0:duzey;}

// Sözü söyler. Promise: ses (ya da sessiz söz) bitince değil, başlayınca çözülür; bitişi konusmaOlay.bit bildirir.
export async function sozSoyle(kisi,soz){
  sozSustur(); const no=seri;
  if(dur) await dur.soz;
  if(no!==seri) return;
  const url=ADRES[kisi+'/'+soz.id];
  if(url&&!kapali){
    const a=new Audio(url); a.volume=duzey; calan=a;
    try{
      await new Promise((coz,red)=>{a.onloadedmetadata=coz; a.onerror=red; setTimeout(red,1500);});
      if(calan!==a||no!==seri) return;
      if(dur) await dur.soz;
      if(calan!==a||no!==seri) return;
      await a.play();
      if(calan!==a||no!==seri){a.pause();return;}
      if(dur){a.pause();await dur.soz;}
      if(calan!==a||no!==seri)return;
      konus(soz.metin,{sure:a.duration*1000});
      return;
    }catch{ if(calan===a) calan=null; }
  }
  if(no===seri) konus(soz.metin);
}
/** Menü açılınca söz yarıda bekler, kapanınca kaldığı yerden sürer */
export function sozDuraklat(v){
  if(v===Boolean(dur)) return;
  konusmaDuraklat(v);
  if(v){ let devam; dur={soz:new Promise(r=>{devam=r;}),devam}; calan?.pause(); }
  else{ const d=dur; dur=null; calan?.play().catch(()=>{}); d.devam(); }
}
export function sozSustur(){ seri++; if(calan){calan.pause(); calan=null;} sus(); }
