import {MY,masadan} from './olcu.js';
import {cayKur} from './yan/ortak.js';

// Büyük masanın boş kenarlarını dolduran eşya: arka şerit ve sağ ön köşe. Hiçbiri kart alanına, tepsiye, kutulara taşmaz;
// ortadakiler alçaktır, sorguda karşımızdakini kapatmaz.
const pi=Math.PI;
export function masaSusu({k,kok,lib,r}){
  const {mats:m}=lib,yer=(x,y)=>masadan(x,y);
  { // Arka sol: üst üste kitap, üstünde gözlük
    const [x,z]=yer(352,66);[[m.kitapBordo,.235,.165,.030,.10],[m.kitapLacivert,.215,.150,.026,-.13],[m.kitapYesil,.190,.135,.022,.22]].reduce((y,[mat,w,d,h,a])=>{const e=k.alt(x,MY+y,z,a);e.box(mat,0,.002,0,w,.004,d,0,0,0,{pah:.001});e.box(m.kagit,.003,h/2,0,w-.010,h-.008,d-.010,0,0,0,{pah:0});e.box(mat,0,h-.002,0,w,.004,d,0,0,0,{pah:.001});e.box(mat,-w/2+.002,h/2,0,.004,h,d,0,0,0,{pah:.001});return y+h;},0);
    k.model('round_spectacles',x+.01,MY+.079,z,.5,1);
  }
  {const [x,z]=yer(545,72);cayKur({k,lib,grup:kok,x,z,y:MY});}
  { // Istampa ve mühür
    const [x,z]=yer(668,64),e=k.alt(x,MY,z,.12);e.box(m.koyuDemir,0,.007,0,.105,.014,.072,0,0,0,{pah:.003});e.box(m.kumas,0,.0145,0,.090,.002,.058,0,0,0,{pah:0});
    const n=k.alt(x+.086,MY,z+.012,-.3);n.box(m.koyuDemir,0,.008,0,.046,.016,.026,0,0,0,{pah:.002});n.torna(m.masaMese,0,.016,0,[[0,0],[.009,0],[.007,.012],[.011,.028],[.013,.040],[.009,.050],[0,.052]]);
  }
  { // Küllük, sönmüş sigara, tabaka ve çakmak
    const [x,z]=yer(842,70);k.torna(m.murekkepCam,x,MY,z,[[0,.004],[.046,.004],[.052,.010],[.055,.024],[.050,.026],[.044,.012],[0,.010]],36);
    for(const [a,b] of [[.5,.030],[2.3,.022],[4.2,.026]])k.alt(x+Math.cos(a)*.026,MY+.022,z+Math.sin(a)*.026,-a).cyl(m.kagit,0,0,0,.0036,.0036,b+.012,8,0,0,pi/2-.35);
    const [c,d]=yer(955,66);k.model('cigarette_case',c,MY,d,-.25,1);const [f,g]=yer(1048,82);k.model('vintage_lighter',f,MY,g,.5,1);
  }
  {const [x,z]=yer(1300,60);k.model('seadogs_compass',x,MY,z,-.4,1);}
  { // Arka sağ: iple bağlı evrak
    const [x,z]=yer(1560,66),e=k.alt(x,MY,z,-.10);for(let i=0;i<9;i++)e.box(i%4===2?m.kitapKahve:m.kagit,(r()-.5)*.008,.003+i*.0058,(r()-.5)*.008,.200-r()*.008,.0056,.150-r()*.006,0,(r()-.5)*.06,0,{pah:0});for(const s of [0,1])e.box(m.ip,0,.0535,0,s?.005:.206,.003,s?.156:.005,0,0,0,{pah:0});
  }
  { // Sağ ön: olay yeri fotoğraflarının zarfı, fişek kovanları, iki anahtarlı halka
    const [x,z]=yer(1300,800),e=k.alt(x,MY,z,.22);e.box(m.kitapKahve,0,.002,0,.150,.004,.205,0,0,0,{pah:0});for(let i=0;i<3;i++)e.box(m.kagit,.018+i*.006,.005+i*.0008,-.062-i*.010,.112,.0008,.085,0,.05*i-.04,0,{pah:0});
    const [a,b]=yer(1592,900);for(const [i,j,q] of [[0,0,.3],[.026,-.014,1.9],[-.020,-.024,2.8]])k.cyl(m.pirinc,a+i,MY+.0052,b+j,.0050,.0052,.036,14,pi/2,0,q);
    const [c,d]=yer(1590,760);k.halka(m.koyuDemir,c,MY+.0022,d,.022,.0018,pi/2);for(const q of [.5,1.5]){const n=k.alt(c+.022*Math.cos(q),MY+.0035,d+.022*Math.sin(q),-q);n.cyl(m.pasliDemir,.034,0,0,.0026,.0026,.058,8,0,0,pi/2);n.box(m.pasliDemir,.056,0,.006,.010,.003,.012,0,0,0,{pah:0});n.halka(m.pasliDemir,.004,0,0,.0075,.0020,pi/2);}
  }
}
