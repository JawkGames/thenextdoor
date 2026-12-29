import {MY,masadan} from './olcu.js';
import {cayKur} from './yan/ortak.js';

// Büyük masanın boş kenarlarını dolduran eşya: arka şerit ve sağ ön köşe. Hiçbiri kart alanına, tepsiye, kutulara taşmaz;
// ortadakiler alçaktır, sorguda karşımızdakini kapatmaz.
export function masaSusu({k,kok,lib,r}){
  const {mats:m}=lib,yer=(x,y)=>masadan(x,y);
  { // Arka sol: üst üste kitap, üstünde gözlük
    const [x,z]=yer(352,66);[[m.kitapBordo,.235,.165,.030,.10],[m.kitapLacivert,.215,.150,.026,-.13],[m.kitapYesil,.190,.135,.022,.22]].reduce((y,[mat,w,d,h,a])=>{const e=k.alt(x,MY+y,z,a);e.box(mat,0,.002,0,w,.004,d,0,0,0,{pah:.001});e.box(m.kagit,.003,h/2,0,w-.010,h-.008,d-.010,0,0,0,{pah:0});e.box(mat,0,h-.002,0,w,.004,d,0,0,0,{pah:.001});e.box(mat,-w/2+.002,h/2,0,.004,h,d,0,0,0,{pah:.001});return y+h;},0);
    k.model('round_spectacles',x+.01,MY+.079,z,.5,1);
  }
  {const [x,z]=yer(545,72);cayKur({k,lib,grup:kok,x,z,y:MY});}
  { // Arka sağ: iple bağlı evrak
    const [x,z]=yer(1560,66),e=k.alt(x,MY,z,-.10);for(let i=0;i<9;i++)e.box(i%4===2?m.kitapKahve:m.kagit,(r()-.5)*.008,.003+i*.0058,(r()-.5)*.008,.200-r()*.008,.0056,.150-r()*.006,0,(r()-.5)*.06,0,{pah:0});for(const s of [0,1])e.box(m.ip,0,.0535,0,s?.005:.206,.003,s?.156:.005,0,0,0,{pah:0});
  }
  { // Olay yeri fotoğrafının altında ince zarf; kalabalık dekorasyon yok.
    const [x,z]=yer(1300,800),e=k.alt(x,MY,z,.22);e.box(m.kitapKahve,0,.002,0,.150,.004,.205,0,0,0,{pah:0});
  }
}
