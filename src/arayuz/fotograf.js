// Masadaki olay yeri fotoğrafı: vakadaki cinayeti fotoğraf sahnesine (mekân + izler + örtülü kurban) çevirir,
// masaya çizer, dokunulan yerin izini bulur. Yakınlaştırınca sürükleyerek gezilir (telefonda fotoğraf küçük kalıyor).
import {fotografKur,yuvaBilgisi,mekanBul} from '../cizim/sahneler/olay-yeri/sahne.js';
import {IZLER} from '../cizim/sahneler/olay-yeri/kutuphane.js';
import {FOTO} from '../cizim/sahneler/olay-yeri/ayar.js';
import {izleriYerlestir} from './iz-esleme.js';
import {masaCiz} from './sahneler.js';

const DUZLEMLER=Object.fromEntries(Object.entries(IZLER).map(([t,i])=>[t,i.duzlemler||['zemin']]));
const YEDEK_MEKAN='degirmen';

// Cinayetin fotoğraf planı: hangi iz hangi yuvada, hangisi fotoğrafa konamadı, yara hangi izde.
export function fotoPlani(b,c){
  let mekan=c.mekan, yedek=false;
  try{mekanBul(mekan);}catch{mekan=YEDEK_MEKAN; yedek=true;}
  const M=mekanBul(mekan);
  const izler=b.fiziksel.filter(i=>i.cinayet===c.id);
  const yara=izler.filter(i=>i.alt==='yara').map(i=>i.id);
  const {izler:sahneIzleri,yerlesmeyen}=izleriYerlestir({izler,yuvalar:M.yuvalar,duzlemler:DUZLEMLER,tohum:b.tohum,dilimler:b.vaka.ayar.dilimler});
  return {cinayet:c.id,mekan,yedek,yara,sahneIzleri,yerlesmeyen,izIdleri:izler.map(i=>i.id)};
}

// Bulunan iz sayacı: fotoğraf kâğıdının sağ üst beyaz kenarına basılmış eski bir tarih/numaratör damgası gibi.
// Mor-kızıl mürekkep, çerçeveli, hafif eğik, yer yer mürekkebi tutmamış. Fotoğrafla birlikte döner, büyür, kayar.
// metin: {sayac:'{i}/{n}' kalıbı, hepsi:'HEPSİ BULUNDU'}
export function sayacYazisi(i,n,metin){
  const s=metin.sayac.replace('{i}',i).replace('{n}',n);
  return [i>=n?`${s} · ${metin.hepsi}`:s];
}
const damgaBellek=new Map(); // yazı → hazır damga tuvali
function damgaTuvali(satirlar){
  const a=satirlar.join('|');
  if(damgaBellek.has(a)) return damgaBellek.get(a);
  const O=4; // birim başına piksel (keskin kalsın)
  const ust=27, alt=15, bosluk=6, pay=9;
  const tv=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(8,8):document.createElement('canvas');
  const g=tv.getContext('2d');
  const fUst=`700 ${ust*O}px "Courier New", monospace`, fAlt=`700 ${alt*O}px "Courier New", monospace`;
  g.font=fUst; let gen=g.measureText(satirlar[0]).width;
  if(satirlar[1]){ g.font=fAlt; gen=Math.max(gen,g.measureText(satirlar[1]).width); }
  const W=Math.ceil(gen+pay*2*O), H=Math.ceil((ust+(satirlar[1]?alt+bosluk:0)+pay*1.4)*O);
  tv.width=W; tv.height=H;
  const MUREKKEP='rgb(112,18,44)';
  g.fillStyle=MUREKKEP; g.strokeStyle=MUREKKEP; g.textAlign='center'; g.textBaseline='alphabetic';
  // çift çerçeve (numaratör damgası)
  g.lineWidth=2.2*O; g.strokeRect(1.6*O,1.6*O,W-3.2*O,H-3.2*O);
  g.lineWidth=.8*O; g.strokeRect(4.2*O,4.2*O,W-8.4*O,H-8.4*O);
  g.font=fUst; g.fillText(satirlar[0],W/2,(pay*.7+ust*.86)*O);
  if(satirlar[1]){ g.font=fAlt; g.fillText(satirlar[1],W/2,(pay*.7+ust+bosluk+alt*.8)*O); }
  // mürekkebi tutmamış yerler: tohumlu benekler ve bir kenarda solukluk
  let t=0; for(const ch of a) t=(t*31+ch.charCodeAt(0))>>>0;
  const r=()=>((t=(t*1664525+1013904223)>>>0)/4294967296);
  g.globalCompositeOperation='destination-out';
  for(let i=0;i<W*H/(O*O*9);i++){ g.globalAlpha=.25+r()*.6; g.beginPath(); g.arc(r()*W,r()*H,(.3+r()*1.1)*O,0,Math.PI*2); g.fill(); }
  const soluk=g.createLinearGradient(0,0,W,0); soluk.addColorStop(0,'rgba(0,0,0,0)'); soluk.addColorStop(.7,'rgba(0,0,0,0)'); soluk.addColorStop(1,'rgba(0,0,0,.45)');
  g.globalAlpha=1; g.fillStyle=soluk; g.fillRect(0,0,W,H);
  const sonuc={tv,w:W/O,h:H/O};
  damgaBellek.set(a,sonuc);
  return sonuc;
}
function sayacCiz(k,{f,x,y,gen},bulunan,toplam,metin){
  const {tv,w,h}=damgaTuvali(sayacYazisi(bulunan,toplam,metin));
  const s=gen/f.genislik, K=FOTO.kenar;
  // kâğıdın sağ üst köşesi (baskı birimi, merkezden): kenar şeridinin içinde, sağdan biraz içeride
  const sk=Math.min(1,(K-6)/h); // kenara sığsın
  const cx=f.genislik/2-K-w*sk/2-18, cy=-f.yukseklik/2+K/2;
  k.save();
  k.translate(x,y); k.rotate(f.aci); k.scale(s,s); k.translate(cx,cy); k.rotate(-.035); k.scale(sk,sk);
  k.globalAlpha=.95; k.globalCompositeOperation='multiply';
  k.drawImage(tv,-w/2,-h/2,w,h);
  k.restore();
}

// Fotoğrafın çizilmeden önce yüklenmesi gereken resimler (mekân, izler, örtü). Yüklenmeden çizilirse kod çizimine düşer.
export function gerekenResimler(b,c){
  const p=fotoPlani(b,c);
  return ['mekanlar/'+p.mekan,...p.sahneIzleri.filter(i=>i.gorsel).map(i=>'izler/'+i.gorsel)];
}

export function fotoGorunumu(b,metin={sayac:'İZ {i}/{n}',hepsi:'HEPSİ BULUNDU'}){
  const onBellek=new Map(); // `${cinayet}@${R}` -> fotoğraf
  const plan=new Map();
  let durum={zoom:1,panX:0,panY:0}, son=null;
  const acilan=new Set(); // örtüsü kaldırılan cinayetler (kurbana dokununca)

  const planAl=c=>{if(!plan.has(c.id)) plan.set(c.id,fotoPlani(b,c)); return plan.get(c.id);};

  // acik: yara bulundu; örtü ölüm biçimini göstersin (boğaz çökük, kanlı yarık, yanık...)
  function fotoAl(c,R,acik=false){
    const p=planAl(c), a=`${c.id}@${R}@${acik?1:0}`;
    if(onBellek.has(a)) return onBellek.get(a);
    // eski çözünürlükteki kopyaları bırak (bellek)
    for(const k of [...onBellek.keys()]) if(k.startsWith(c.id+'@')) onBellek.delete(k);
    const f=fotografKur({mekan:p.mekan,izler:p.sahneIzleri,tohum:(b.tohum*131+Number(String(c.id).replace(/\D/g,''))||1)>>>0,kurban:c.olum===false?false:{yontem:c.yontem,acik},cozunurluk:R});
    // yara: örtülü kurbanın kendisine dokunarak bulunur (oyun: "Örtüyü kaldırdın")
    if(p.yara.length){
      const y=yuvaBilgisi(p.mekan,'beden');
      const r=Math.max(62*y.olcek,58);
      for(const id of p.yara) f.bolgeler.push({kimlik:id,tur:'kurban',sekil:'daire',x:y.x,y:y.y-14*y.olcek,r});
    }
    // kurbanın kendisi: dokununca örtü kalkar, ölüm biçimi görünür (iz sayılmaz)
    if(c.olum!==false&&c.yontem&&!p.yara.length){
      const y=yuvaBilgisi(p.mekan,'beden');
      f.bolgeler.push({kimlik:'kurban:'+c.id,tur:'kurban',sekil:'daire',x:y.x,y:y.y-14*y.olcek,r:Math.max(80*y.olcek,64)});
    }
    onBellek.set(a,f);
    return f;
  }

  return {
    planAl,
    get durum(){return durum;},
    sifirla(){durum={zoom:1,panX:0,panY:0};},
    // örtüyü kaldırır (bir kez); ilk kez açıldıysa true
    ortuAc(c){ if(acilan.has(c.id)) return false; acilan.add(c.id); return true; },
    yakinlastir(z){durum={zoom:z,panX:0,panY:0};},
    kaydir(dx,dy){durum.panX+=dx; durum.panY+=dy;},
    // alan: {x,y,w,h} CSS pikseli; bulunanlar: Set(iz id)
    // kagitSayaci: false ise sayaç fotoğraf kâğıdına basılmaz (arayüz onu ekranda sabit gösterir)
    ciz(k,w,h,d,{c,alan,bulunanlar,kagitSayaci=true}){
      masaCiz(k,w,h,d);
      if(!c) return;
      const oran=(1000+84)/(750+84);
      const temel=Math.min(alan.w*.97,alan.h*.97*oran);
      const gen=temel*durum.zoom, yuk=gen/oran;
      // sürükleme sınırı: fotoğraf alandan kaçmasın
      const mx=Math.max(0,(gen-alan.w)/2+20), my=Math.max(0,(yuk-alan.h)/2+20);
      durum.panX=Math.max(-mx,Math.min(mx,durum.panX)); durum.panY=Math.max(-my,Math.min(my,durum.panY));
      const R=Math.min(3,Math.max(.5,Math.ceil(gen*d/1084*4)/4));
      const f=fotoAl(c,R,acilan.has(c.id)||planAl(c).yara.some(id=>bulunanlar.has(id)));
      for(const id of bulunanlar) f.isaretle(id);
      f.ciz(k,{x:alan.x+alan.w/2+durum.panX,y:alan.y+alan.h/2+durum.panY,genislik:gen});
      son={f,d,x:alan.x+alan.w/2+durum.panX,y:alan.y+alan.h/2+durum.panY,gen};
      const ids=planAl(c).izIdleri;
      if(ids.length&&kagitSayaci) sayacCiz(k,son,ids.filter(id=>bulunanlar.has(id)).length,ids.length,metin);
    },
    // dokunma bölgelerinin canvas'a göre CSS pikseli konumu (sınama ve geliştirici için)
    ekranNoktalari(){
      if(!son) return [];
      const {f,x,y,gen}=son, s=gen/f.genislik, K=FOTO.kenar, ca=Math.cos(f.aci), sa=Math.sin(f.aci);
      return f.bolgeler.map(bg=>{
        const px=(bg.x+K-f.genislik/2)*s, py=(bg.y+K-f.yukseklik/2)*s;
        return {kimlik:bg.kimlik,tur:bg.tur,x:x+px*ca-py*sa,y:y+px*sa+py*ca};
      });
    },
    // canvas'a göre CSS pikseli → iz kimliği (ya da null)
    dokun(x,y){
      if(!son) return null;
      const p=son.f.ekrandanFotoya(x,y,son.d);
      if(!p) return null;
      return son.f.izBul(p[0],p[1]);
    },
  };
}
