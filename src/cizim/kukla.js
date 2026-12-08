// Kukla: Gemini'nin parça sayfasından kesilmiş köylü (baş, kapalı göz, göz beyazı maskesi, iris, ağızlar, boyunlu gövde).
// Parçalar araclar/kukla-kes.py ile kesilir; ölçüler src/icerik/kukla/<kimlik>.json içindedir.
// Kod: göz bebeği bakışı izler, göz kırpar, konuşurken ağız açılır (kenarları yüze eriyerek), nefesle gövde oynar.
import {c} from './teknik/tuval.js';
import {poz} from './rig/poz.js';
import {resim} from '../platform/gorseller.js';

const AYARLAR=Object.fromEntries(Object.values(import.meta.glob('../icerik/kukla/*.json',{eager:true,import:'default'})).map(a=>[a.kimlik,a]));

// Ölçek: iki göz arası sabit (yüzler aynı boyda görünür); gövde aynı sayfadan geldiği için başla AYNI ölçekte çizilir
// (çizerin baş-gövde oranı korunur). Boynun ortası çenenin ortasına hizalanır; boynun düz kesik üstü başın arkasında kalır.
const OLC={gozArasi:100, boyunUst:.2};

function parcalar(id){
  const a=AYARLAR[id]; if(!a) return null;
  const p=ad=>resim(`kukla-parca/${id}/${ad}`);
  const r={a,bas:p('bas'),kapali:p('bas-kapali'),goz:p('goz'),bebek:p('bebek'),yarim:p('agiz-yarim'),acik:p('agiz-acik'),govde:p('govde'),ic:p('bas-ic')};
  if(!Object.values(r).every(Boolean)) return null;
  r.bebek2=a.bebek2?p('bebek-2'):null; if(a.bebek2&&!r.bebek2) return null; // kör göz: sağdaki göze ikinci iris
  return r;
}
export const kuklaVar=id=>!!(id&&parcalar(id));
// Boydan resmi hazır mı (yoksa yüklemeyi başlatır)
export const kuklaBoyVar=id=>!!(AYARLAR[id]?.boy&&resim(`kukla-parca/${id}/boy`));
export const kuklaTanimli=id=>!!AYARLAR[id]; // parçaları var (yüklenmemiş olabilir)

// Başın çizimdeki yeri (kuklaCiz ile aynı hesap): tepe, çene ve yatay orta. Vesikalık kadrajı için (arayuz/portre.js).
export function kuklaBasKutusu(id,kafaY){
  const a=AYARLAR[id]; if(!a) return null;
  const [g1,g2]=a.gozler, s=OLC.gozArasi/Math.max(20,Math.abs(g2.x-g1.x))*(a.olcek??1);
  const bh0=a.bas.h*s, sb=s*(a.basOlcek??1), cene=kafaY+bh0*.5+(a.basY??0)*bh0, sol=(a.basX??0)*bh0-a.agiz.x*a.bas.w*sb;
  return {ust:cene-a.bas.h*sb,cene,x:sol+a.bas.w*sb/2,w:a.bas.w*sb};
}
const goz=document.createElement('canvas'), gc=goz.getContext('2d');
// Altı saydamlaşan gövde (boyun üstüne çizildiğinde): kişi başına bir kez hazırlanır
const eriyenler=new Map();
function eriyenGovde(id,g){
  let t=eriyenler.get(id); if(t) return t;
  t=document.createElement('canvas'); t.width=g.width; t.height=g.height;
  const k=t.getContext('2d'); k.drawImage(g,0,0);
  k.globalCompositeOperation='destination-in';
  // tek dolgu: destination-in dolgunun dışını siler, iki ayrı dolgu bütün gövdeyi silerdi
  const lg=k.createLinearGradient(0,0,0,g.height); lg.addColorStop(0,'#000'); lg.addColorStop(.8,'#000'); lg.addColorStop(1,'rgba(0,0,0,0)');
  k.fillStyle=lg; k.fillRect(0,0,g.width,g.height);
  eriyenler.set(id,t); return t;
}
const agizT=document.createElement('canvas'), ac=agizT.getContext('2d');

// Kafa merkezi (0, kafaY) etrafında çizer. hx, hy: baş salınımı; egim: baş eğimi; nefes 0..1
// boy: 0..1, gövdenin altına boydan bir resim (kukla-parca/<id>/boy) görünürlüğü; yürürken bacaklar görünsün diye.
// erime: 0..1, gövdenin alt kenarının boya erimesi. Arkası görünmesin diye önce kenar sertleşir, sonra boy gider.
// Boy resmi gövdeye oturtulmuştur (json'daki boy.olcek/x/y: boy pikselinden gövde pikseline); gövde üstte kalır.
export function kuklaCiz(id,{kafaY,hx=0,hy=0,egim=0,nefes=0,boy=0,erime=boy}){
  const P=parcalar(id); if(!P) return false;
  const {a}=P, [g1,g2]=a.gozler;
  const s=OLC.gozArasi/Math.max(20,Math.abs(g2.x-g1.x))*(a.olcek??1);
  const bh0=a.bas.h*s, ust=kafaY-bh0*.5, cene=ust+bh0;
  // baş: kişiye özel küçültme (basOlcek, çene sabit kalır) ve kaydırma (basX, basY: baş boyuna oranla, + sağ/aşağı)
  const sb=s*(a.basOlcek??1), bw=a.bas.w*sb, bh=a.bas.h*sb;
  const cx=(a.agiz.x*a.bas.w)*sb; // yatay hiza: burun (ağız parçası burundan başlar) boynun ortasına gelir
  const bx=(a.basX??0)*bh0, by=(a.basY??0)*bh0;
  // gövde: başla aynı ölçek; gırtlak ortası x=0'da, boyun üstü çenenin biraz yukarısında (baş arkasında)
  const gw=a.govde.w*s, gh=a.govde.h*s, gx=-(a.govde.boyunX??a.govde.w/2)*s;
  const gy=cene-bh0*(a.boyunUst??OLC.boyunUst)+(a.govdeY??0)*bh0;
  const B=boy>0&&a.boy?resim(`kukla-parca/${id}/boy`):null;
  if(B){ const b=a.boy; c.save(); c.globalAlpha*=boy; c.drawImage(B,gx+b.x*s,gy+b.y*s,b.w*b.olcek*s,b.h*b.olcek*s); c.restore(); }
  c.save(); c.translate(0,gy); c.scale(1,1+nefes*.008);
  if(B&&erime>0){ // gövdenin alt kenarı boya erisin (kesik çizgi görünmesin)
    c.drawImage(eriyenGovde(id,P.govde),gx,0,gw,gh);
    if(erime<1){c.globalAlpha*=1-erime; c.drawImage(P.govde,gx,0,gw,gh);}
  } else c.drawImage(P.govde,gx,0,gw,gh);
  c.restore();
  // baş
  c.save(); c.translate(hx+bx,cene+hy+by); c.rotate(egim); c.translate(-cx,-bh);
  const kapali=poz.goz<.35;
  c.drawImage(kapali?P.kapali:P.bas,0,0,bw,bh);
  if(!kapali){
    if(goz.width!==a.bas.w||goz.height!==a.bas.h){goz.width=a.bas.w; goz.height=a.bas.h;}
    for(const [gi,g] of a.gozler.entries()){
      gc.globalCompositeOperation='source-over'; gc.clearRect(0,0,goz.width,goz.height);
      gc.save(); gc.beginPath(); gc.ellipse(g.x,g.y,g.rx+5,g.ry+5,0,0,7); gc.clip(); gc.drawImage(P.goz,0,0); gc.restore();
      gc.globalCompositeOperation='source-in';
      const d=g.ry*1.9, bx=g.x+(poz.gx+poz.bakisX)*g.rx*.5, by=g.y+(poz.gy+poz.bakisY)*g.ry*.3-g.ry*.1;
      gc.drawImage(gi&&P.bebek2?P.bebek2:P.bebek,bx-d/2,by-d/2,d,d);
      gc.globalCompositeOperation='source-atop'; // üst kapağın gölgesi
      const lg=gc.createLinearGradient(0,g.y-g.ry,0,g.y+g.ry*.3); lg.addColorStop(0,'rgba(20,14,16,.7)'); lg.addColorStop(1,'rgba(20,14,16,0)');
      gc.fillStyle=lg; gc.fillRect(g.x-g.rx-6,g.y-g.ry-6,g.rx*2+12,g.ry*1.7);
      c.drawImage(goz,0,0,goz.width,goz.height,0,0,bw,bh);
    }
  }
  const acik=Math.max(poz.agizAc||0,poz.agizAralik||0);
  if(acik>.18){
    const m=acik>.55?P.acik:P.yarim, o=a.agiz.olcek*sb, mw=m.width*o, mh=m.height*o;
    agizT.width=Math.ceil(mw); agizT.height=Math.ceil(mh);
    ac.drawImage(m,0,0,mw,mh);
    ac.globalCompositeOperation='destination-in'; ac.save(); ac.translate(mw*.5,mh*.55); ac.scale(mw*.5,mh*.5);
    const fg=ac.createRadialGradient(0,0,0,0,0,1); fg.addColorStop(0,'#000'); fg.addColorStop(.5,'#000'); fg.addColorStop(1,'rgba(0,0,0,0)');
    ac.fillStyle=fg; ac.fillRect(-1,-1.2,2,2.4); ac.restore();
    const ax=bw*a.agiz.x-mw/2, ay=bh*a.agiz.y;
    ac.drawImage(P.ic,-ax,-ay,bw,bh); // başın dış çizgisi (çene, yanaklar) üstte kalsın
    ac.globalCompositeOperation='source-over';
    c.drawImage(agizT,ax,ay);
  }
  c.restore();
  return true;
}

// Gövdenin çizimdeki yeri (kuklaCiz ile aynı hesap): üst, alt ve omuz genişliği. Sorgu odasında yürüyen kişinin
// belden aşağısı bu ölçüye göre gölge olarak çizilir.
export function kuklaGovdeKutusu(id,kafaY){
  const a=AYARLAR[id]; if(!a) return null;
  const [g1,g2]=a.gozler, s=OLC.gozArasi/Math.max(20,Math.abs(g2.x-g1.x))*(a.olcek??1);
  const bh0=a.bas.h*s, cene=kafaY+bh0*.5, ust=cene-bh0*(a.boyunUst??OLC.boyunUst)+(a.govdeY??0)*bh0;
  return {ust,alt:ust+a.govde.h*s,w:a.govde.w*s,omuz:(a.govde.omuz??a.govde.w*.78)*s};
}
