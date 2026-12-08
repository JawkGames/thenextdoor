// Üretilmiş resimle iz ve örtülü kurban (varliklar/gorsel/izler, varliklar/gorsel/kurban).
// Resimler yukarıdan ~45° bakışla çizildi; fotoğrafın makinesi daha yatık bakar.
//   kip 'dik':   boyu olan nesne (lamba, güğüm, balta). Ekrana paralel durur, bakış açısına göre biraz basıklaşır.
//   kip 'yatik': yere yapışık iz (ayak izi, leke). Zemin düzlemine yatırılır; 45°'den çizilenler `germe` ile açılır.
// Resim yüklenmemişse çağıran kod çizimine döner.
import {c} from '../../teknik/tuval.js';
import {resim} from '../../../platform/gorseller.js';

export const izResmi=ad=>ad?resim('izler/'+ad):null;

// Fotoğrafta görünen boy (cm): küçük nesne gerçeğinden biraz büyük çizilir ki bu ölçekte seçilsin; hepsi %10 büyütülür.
export const gorunenBoy=boy=>(boy<12?boy*1.3:boy)*1.1;

// Ölüm biçimi → örtü resmi. Yanma simülasyonda yok; resmi duruyor.
const OLUM_ORTU={bogma:'bogulma',bicak:'bicaklanma',zehir:'zehir',darbe:'darbe',itme:'darbe',tufek:'vurulma','suda-bogma':'suda-bogulma',asma:'asilma',yanma:'yanma'};
export function kurbanResmi(ortu,yontem,acik){
  const o=ortu==='cul'?'cul':'kilim', tip=acik&&OLUM_ORTU[yontem];
  return (tip&&resim(`kurban/${o}-${tip}`))||resim(`kurban/${o}-sade`)||null;
}

const olcu=(img,boy)=>{const s=boy/Math.max(img.width,img.height); return [img.width*s,img.height*s];};
// zemin düzleminin bu noktadaki basıklığı (derinlik yönündeki 1 cm'nin enine 1 cm'ye oranı ≈ bakış açısının sinüsü)
function basiklik(k){
  const p=k.nokta(0,0), a=k.nokta(1,0), b=k.nokta(0,1);
  const lu=Math.hypot(a[0]-p[0],a[1]-p[1])||1, lv=Math.hypot(b[0]-p[0],b[1]-p[1]);
  return lv/lu;
}

// k: yerlestir() çıktısı. o: {boy (en uzun kenar, cm), kip, germe}. alfa ve birlesim renk geçişi için.
export function resimIziCiz(k,img,o,{alfa=1,birlesim=null,egim=0}={}){
  const boy=gorunenBoy(o.boy);
  const [w,h]=olcu(img,boy);
  if(!birlesim){ // temas gölgesi
    if(o.kip==='yatik') k.temas(0,0,w*.42,h*.3,.25,.15);
    else k.temas(0,0,w*.45,Math.min(w,h)*.3,.55,.3);
  }
  c.save();
  if(birlesim) c.globalCompositeOperation=birlesim;
  c.globalAlpha=alfa;
  if(o.kip==='yatik'){
    const g=o.germe||1;
    k.duzlem(.2); c.drawImage(img,-w/2,-h*g/2,w,h*g);
  }else{
    const sy=Math.max(.55,Math.min(1,basiklik(k)/.7071));
    k.dik(); c.rotate(egim); c.drawImage(img,-w/2,-h*sy*.62,w,h*sy);
  }
  c.restore();
}

// Örtülü kurban: boyu ~200 cm, baş solda. Resim 45°'den çizildi; ekrana paralel durur, bakış açısına göre basıklaşır
// (yere yatırınca tümsek kaybolur, ince çarşaf gibi görünür). Altına zemine yayılan gölge düşer.
export function kurbanResmiCiz(k,img,{alfa=1,birlesim=null}={}){
  const w=200, h=w*img.height/img.width, sy=Math.max(.6,Math.min(1,basiklik(k)/.7071));
  if(!birlesim){k.temas(0,0,w*.52,48,.8,.25); k.temas(0,0,w*.44,30,.55,.1);}
  c.save();
  if(birlesim) c.globalCompositeOperation=birlesim;
  c.globalAlpha=alfa;
  k.dik(); c.rotate(k.aci*.15); c.drawImage(img,-w/2,-h*sy*.6,w,h*sy);
  c.restore();
}
