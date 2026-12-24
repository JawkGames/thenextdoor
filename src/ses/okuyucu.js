// Okuyucu: kâğıtları, telgrafları, geceyi, ölümleri ve sonları okuyan anlatıcı sesi. Kayıtlar
// varliklar/ses/okuyucu/<anahtar>.ogg (liste: node araclar/okuyucu-listesi.js). Kaydı olmayan parça sessizce atlanır.
//   okut([satır, satır, ...])  satır: kalıptan çıkmış parça dizisi (okuyucu-metin.js parcala) ya da düz metin
// Yeni okuma eskisini keser. okuyucuSus() susturur. Promise okuma bitince (ya da kesilince) çözülür.
import {anahtar,adAnahtari,parcala} from './okuyucu-metin.js';
import {okumaSesleri,kelimeSesleri} from './okuma-sesleri.js';

const DOSYALAR=import.meta.glob('../../varliklar/ses/okuyucu/*.ogg',{eager:true,query:'?url',import:'default'});
const ADRES={};
for(const [yol,url] of Object.entries(DOSYALAR)){ const m=yol.match(/okuyucu\/([^/]+)\.ogg$/); if(m) ADRES[m[1]]=url; }

let duzey=1, kapali=false, calan=null, nesil=0, dur=null; // dur: menü açıkken bekleyen okuma
const PARCA_ARASI=90, SATIR_ARASI=380;

export function okuyucuDuzeyi(v,k=false){ duzey=v; kapali=k; if(calan) calan.volume=kapali?0:duzey; }
export function okuyucuSus(){ nesil++; if(calan){ calan.pause(); calan=null; } }
/** Menü açılınca okuma yarıda bekler, kapanınca kaldığı yerden sürer */
export function okuyucuDuraklat(v){
  if(v===Boolean(dur)) return;
  if(v){ let devam; dur={soz:new Promise(r=>{devam=r;}),devam}; calan?.pause(); }
  else{ const d=dur; dur=null; calan?.play().catch(()=>{}); d.devam(); }
}
export const okuyucuVar=()=>Object.keys(ADRES).length>0;
export {parcala};

const dosyasi=p=>typeof p==='string'?ADRES[anahtar(p)]:p?.ad?ADRES[adAnahtari(p.ad)]:null;
const bekle=ms=>new Promise(r=>setTimeout(r,ms)).then(()=>dur?.soz);

// Satırda betimlenen sesi çalan işlev (arayüz bağlar: ad → ses). Okuyucu kapalıyken de çalar.
let sesCal=null;
export function okumaSesiBagla(fn){ sesCal=fn; }
async function sesler(metin,an,benim){
  for(const k of okumaSesleri(metin,an)){
    if(benim!==nesil) return;
    try{ sesCal?.(k.ses); }catch{/* ses yoksa sessiz */}
    if(k.bekle) await bekle(k.bekle);
  }
}

const sesVer=ad=>{ try{ sesCal?.(ad); }catch{/* ses yoksa sessiz */} };

// kelimeler: [{ses, oran}] okuma o yere gelince çalınır. Kayıt çalınamazsa hemen sırayla çalınır.
function cal(url,benim,kelimeler=[]){
  return new Promise(coz=>{
    const zaman=[];
    const hemen=()=>{ for(const k of kelimeler) sesVer(k.ses); };
    if(benim!==nesil) return coz();
    if(kapali||!url){ hemen(); return coz(); }
    const a=new Audio(url); a.volume=duzey; calan=a;
    let basladi=false;
    const bit=()=>{ zaman.forEach(clearTimeout); if(!basladi) hemen(); if(calan===a) calan=null; coz(); };
    a.onplaying=()=>{
      if(basladi) return; basladi=true;
      const sure=(a.duration||0)*1000;
      for(const k of kelimeler) zaman.push(setTimeout(()=>{ if(benim===nesil) sesVer(k.ses); },Math.max(0,sure*k.oran-120)));
    };
    a.onended=bit; a.onerror=bit;
    a.play().catch(bit);
  });
}

export async function okut(satirlar,{gecikme=0}={}){
  okuyucuSus();
  const benim=nesil;
  if(gecikme) await bekle(gecikme);
  for(const [i,satir] of satirlar.entries()){
    const parcalar=typeof satir==='string'?[satir]:satir;
    const metin=parcalar.filter(p=>typeof p==='string').join(' ');
    await sesler(metin,'once',benim);
    let caldi=false;
    for(const p of parcalar){
      if(benim!==nesil) return;
      const url=dosyasi(p), kelimeler=typeof p==='string'?kelimeSesleri(p):[];
      if(!url&&!kelimeler.length) continue;
      if(caldi&&url) await bekle(PARCA_ARASI);
      if(dur){ await dur.soz; if(benim!==nesil) return; }
      await cal(url,benim,kelimeler); if(url) caldi=true;
    }
    if(benim!==nesil) return;
    await sesler(metin,'sonra',benim);
    if(benim!==nesil) return;
    if(caldi&&i<satirlar.length-1) await bekle(SATIR_ARASI);
  }
}
