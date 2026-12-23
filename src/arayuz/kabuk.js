/* global __SURUM__ */
import {ofisiCanlandir} from './ofisHava.js';
import {hikayeSec} from './koy-hikayeleri.js';
import {HIKAYELER,hikayeYukle} from '../koy3d/gecmis/hikayeler/liste.js';
import {kaynaklariAc} from './kaynaklar.js';
// Oyunun kabuğu: ortak canvas'ı, arayüz katmanını, üst çubuğu, ana menüyü, zorluk seçimini ve ayarları kurar;
// oyunun kendisini oyun-akisi.js yürütür.
import {cv} from '../cizim/teknik/tuval.js';
import {sahneYoneticisi} from './sahne-yoneticisi.js';
import {sahneKur} from './sahneler.js';
import {oyunAkisiKur,kayitOku,kayitSil} from './oyun-akisi.js';
import {el,bekle,sonrakiKare} from './yardim.js';
import {koy} from '../icerik/index.js';
import {gorselYolu,gorselleriYukle} from '../platform/gorseller.js';
import {azHareket} from '../platform/tercih.js';
import {goruntu,goruntuAyarla,EFEKTLER} from '../platform/goruntu.js';
import {tamEkranMi,tamEkranDegistir} from '../platform/ekran.js';
import {sesBaslat,ortam as ortamCal,efekt,duzey,sustur} from '../ses/index.js';
import {sozDuzeyi} from '../ses/soz.js';
import {okuyucuDuzeyi,okumaSesiBagla} from '../ses/okuyucu.js';
import {ornekCal,ornekDuzeyi,ornekleriYukle} from '../ses/ornek.js';
import {ZORLUKLAR} from '../tek/motor.js';
import T from '../dil/tr/tek.js';

const AYAR='7d7k-ayar';
const ayarOku=()=>{try{return {ses:true,duzey:.8,...JSON.parse(localStorage.getItem(AYAR)||'{}')};}catch{return {ses:true,duzey:.8};}};
const ayarYaz=a=>{try{localStorage.setItem(AYAR,JSON.stringify(a));}catch{/* depo yok */}};
const doldur=(m,v)=>m.replace(/\{(\w+)\}/g,(x,k)=>v[k]!=null?String(v[k]):x);

export function kabukKur(){
  const $=id=>document.getElementById(id);
  const kokEl=$('oyun'), katman=$('katman'), ust=$('ust'), ustDurum=$('ustDurum'), karartma=$('karartma');
  document.title=T.sayfa;
  cv.setAttribute('aria-label',T.sayfa);
  const ayar=ayarOku();
  sesBaslat();
  const sesUygula=()=>{ duzey(ayar.duzey); sustur(!ayar.ses); sozDuzeyi(ayar.duzey,!ayar.ses); okuyucuDuzeyi(ayar.duzey,!ayar.ses); ornekDuzeyi(ayar.duzey,!ayar.ses); };
  sesUygula();
  // Arayüz olayı → hazır ses dosyası (src/ses/ornek.js) ya da yoksa üretilen ses (src/ses/tarif.js)
  const ORNEKLER={dugme:['click',.5],'kart-al':['page',.55],sayfa:['page',.6],bulundu:['clue',.7],hukum:['verdict',.8],damga:['verdict',.55],'kapi-ac':['door',.6],adim:['step',.4],
    ortu:['cloth',.6],ampul:['buzz',.5],tebesir:['chalk',.9],'olum-bicak':['stab',.8],'olum-darbe':['blow',.85],'olum-bogma':['choke',.75],
    'kapi-cal':['knock',.9],'kapi-dov':['pound',.8],yangin:['fire',.55],ufle:['puff',.5],circir:['cricket',.3],kopek:['bark',.45],ruzgar:['wind',.45],
    surgu:['bolt',.7],anahtar:['key',.7],'kelepce-tak':['cuffs',.75],gicirti:['creak',.6],araba:['cart',.5],ayak:['walk',.55],kedi:['meow',.45]};
  const SESLER={dugme:['tik',.55],'dugme-ustu':['tik',.18],'kart-ustu':['sayfa',.18],'kart-al':['sayfa',.55],'kart-birak':['tahta',.45],
    'tas-al':['tas',.4],'tas-birak':['tas',.8],kelepce:['tas',1.1],tebesir:['kalem',.9],telgraf:['daktilo',.8],damga:['tahta',.9],
    bulundu:['iz',1],gece:['gun',.8],'kapi-cal':['tahta',1],
    ortu:['sayfa',.7],ampul:['citirti',4],'olum-bicak':['hukum',.5],'olum-darbe':['hukum',.6],'olum-bogma':['hukum',.4]};
  const ses=(ad,o={})=>{
    try{
      const orn=ORNEKLER[ad];
      if(ad==='surgu'){ ses('anahtar',{gecikme:(o.gecikme??0)+2.1}); }
      if(orn&&ornekCal(orn[0],{g:orn[1]*(o.siddet??1),gecikme:o.gecikme??0})) return;
      const [e,g]=SESLER[ad]||[ad,1];
      efekt(e,{...o,siddet:(o.siddet??1)*g});
      if(ad==='kapi-cal'){ efekt(e,{siddet:g,gecikme:.32}); efekt(e,{siddet:g*.9,gecikme:.64}); }
    }catch{/* ses yoksa sessiz */}
  };
  okumaSesiBagla(ad=>ses(ad));
  let sonOrtam=null;
  const ortam=(ad,o)=>{ if(ad===sonOrtam) return; sonOrtam=ad; try{ortamCal(ad,o);}catch{/* ses yoksa sessiz */} };
  const yonetici=sahneYoneticisi();
  const dugme=(yazi,tik,sinif='')=>{
    const b=el('button',{sinif:'dugme '+sinif,yazi,tik:()=>{ses('dugme'); tik();}});
    b.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse'&&!b.disabled) ses('dugme-ustu'); });
    return b;
  };
  // butun düğmelerde üstüne gelme sesi (oyun akışının düğmeleri de)
  katman.addEventListener('pointerover',e=>{
    const b=e.target.closest?.('button.dugme'); if(!b||b.disabled||e.pointerType!=='mouse'||b.contains(e.relatedTarget)) return;
    ses('dugme-ustu');
  });

  async function karart(fn){
    if(azHareket){await fn(); return;}
    karartma.classList.add('kapali');
    await bekle(380);
    await fn();
    await sonrakiKare(); await sonrakiKare();
    karartma.classList.remove('kapali');
  }
  function onaySor(metin,evetYazi=T.evet,hayirYazi=T.hayir){
    return new Promise(res=>{
      const kapa=v=>{kutu.remove(); res(v);};
      const kutu=el('div',{sinif:'perde onay belir',ozellik:{role:'dialog','aria-modal':'true'}},
        el('div',{sinif:'kagit'},el('p',{sinif:'onay-metin',yazi:metin}),
          el('div',{sinif:'dugme-sira'},dugme(evetYazi,()=>kapa(true),'ana'),dugme(hayirYazi,()=>kapa(false)))));
      kutu.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation(); kapa(false);}});
      kutu.addEventListener('click',e=>{if(e.target===kutu) kapa(false);});
      kokEl.append(kutu);
      kutu.querySelector('button')?.focus({preventScroll:true});
    });
  }

  /* ---------- üst çubuk ---------- */
  const menuDugme=el('button',{sinif:'dugme ust-menu',yazi:T.masa.dugme.menu,tik:()=>{ses('dugme'); oyunMenusu();}});
  ust.insertBefore(menuDugme,$('defterDugme'));
  if(document.fullscreenEnabled||document.webkitFullscreenEnabled){
    const simgeAc='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
    const simgeKapat='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>';
    const tamEkranDugme=el('button',{sinif:'dugme tam-ekran-dugme',ozellik:{type:'button','aria-label':T.ayar.tamEkran,title:T.ayar.tamEkran},
      tik:async()=>{ses('dugme'); await tamEkranDegistir();}});
    const tamEkranGuncelle=()=>{
      const acik=tamEkranMi();
      tamEkranDugme.innerHTML=acik?simgeKapat:simgeAc;
      tamEkranDugme.setAttribute('aria-pressed',String(acik));
    };
    tamEkranGuncelle();
    document.addEventListener('fullscreenchange',tamEkranGuncelle);
    document.addEventListener('webkitfullscreenchange',tamEkranGuncelle);
    kokEl.append(tamEkranDugme);
  }
  function ustYaz(v){
    if(!v){ust.hidden=true; return;}
    ust.hidden=false;
    const sabir=el('span',{sinif:'sabir',ozellik:{title:T.masa.sabir}},T.masa.sabir+' ',
      ...Array.from({length:v.sabirToplam},(_,i)=>el('i',{sinif:i<v.sabir?'dolu':'bos'})));
    ustDurum.replaceChildren(el('b',{yazi:v.gun}),
      v.hak!=null?el('span',{yazi:T.masa.hak+' '+v.hak}):null,
      sabir,
      el('span',{yazi:doldur(T.masa.supheli,{n:v.supheli})}));
  }

  // --- 3D köy ---
  /** perde: yükleme sürerken ekranda duran öğe; {ilerle,goster,kaldir}. secenek: koySahnesi'ne geçen ek ayarlar. */
  async function koySahnesiAc(id,perde,secenek={}){
    await sonrakiKare();await sonrakiKare();
    const [{koySahnesi},hikaye]=await Promise.all([import('../koy3d/index.js'),hikayeYukle(id)]);
    perde.ilerle(0);await sonrakiKare();
    const sahne=koySahnesi({ses,ortam,cikis:menuEkrani,hikaye,gecis:{ilerle:perde.ilerle,goster:perde.goster,temizle:perde.kaldir},
      hikayeler:()=>{menuEkrani();hikayeSec(kokEl,{ses,sec:(i,b)=>menudenKoye?.(i,b)});},...secenek});
    katman.replaceChildren();
    yonetici.gec('koy3d',sahne);
  }
  /**
   * Masadaki dava kapandı: o gece 3D oynar. Kazanıldıysa köy sevinir; suçlunun hikâyesi yazılmışsa oradan "2 yıl sonra"ya geçilir,
   * yazılmamışsa menüye dönülür. Kaybedildiyse öfkeli kalabalık gelir ve bitince() çağrılır. 3D açılamazsa olmazsa() çizim pencereyi gösterir.
   */
  async function koyGecesi(dava,{bitince=()=>karart(()=>menuEkrani()),olmazsa}){
    const bar=el('progress',{sinif:'ofis-ilerleme',ozellik:{max:100,value:2,'aria-label':'Sahne yükleniyor'}}),kutu=el('div',{sinif:'koy-perde'},bar);
    const perde={ilerle:v=>{bar.value=Math.max(bar.value,4+94*v);},goster:()=>{kutu.classList.add('acildi');setTimeout(()=>kutu.remove(),900);},kaldir:()=>kutu.remove()};
    document.body.append(kutu);
    try{
      const h=dava.kazandi&&HIKAYELER.find(a=>!a.gizli&&a.mahkum===dava.katil);
      await koySahnesiAc((h||HIKAYELER[0]).id,perde,{dava,...(h?{bastan:true}:{yalnizGece:true,geceBitti:bitince})});
    }catch(e){console.error(e);kutu.remove();olmazsa();}
  }

  const oyun=oyunAkisiKur({koyGecesi,kokEl,katman,yonetici,sahneKur,karart,ses,ortam,onaySor,ustYaz,
    defterDugme:$('defterDugme'),defterKok:$('defter'),koy,menuyeDon:yeni=>karart(()=>yeni?zorlukEkrani():menuEkrani())});

  async function oyunMenusu(){
    if(await onaySor(T.menu.anaMenuSoru,T.evet,T.hayir)) karart(()=>menuEkrani());
  }

  /* ---------- ana menü ---------- */
  let menudenKoye=null;
  function menuEkrani(){
    oyun.ekranTemizle(); ustYaz(null);
    yonetici.gec('ofis-menu',{});
    ortam('ofis-gece',{gecis:1.5});
    const kayit=kayitOku();
    const nesne=(ad,etiket,eylem,bilgi='')=>{
      const b=el('button',{sinif:'ofis-hedef '+ad,ozellik:{'aria-label':etiket},
        tik:()=>{ses(ad==='kartlar'?'kart-al':ad==='kitaplar'?'sayfa':'dugme');eylem();}},
        el('span',{sinif:'ofis-isaret'}),
        el('span',{sinif:'ofis-etiket'},etiket,bilgi&&el('small',{yazi:bilgi})));
      b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')ses(ad==='kartlar'?'kart-ustu':'dugme-ustu');});
      return b;
    };
    const yeni=async()=>{
      if(kayit&&!await onaySor(T.menu.yeniSoru))return;
      karart(()=>zorlukEkrani());
    };
    const koyeGir=()=>hikayeSec(kokEl,{ses,sec:(id,bastan)=>koyuAc(id,bastan)});
    const koyuAc=async(id,bastan)=>{
      const bar=el('progress',{sinif:'ofis-ilerleme',ozellik:{max:100,value:4,'aria-label':'Köy yükleniyor'}});
      kutu.inert=true;
      kutu.classList.add('yukleniyor');
      kutu.append(bar);
      document.body.append(kutu);
      try{
        bar.value=8;
        await koySahnesiAc(id,{ilerle:v=>{bar.value=Math.max(bar.value,12+82*v);},goster:()=>{bar.value=100;kutu.classList.add('acildi');setTimeout(()=>kutu.remove(),680);},kaldir:()=>kutu.remove()},{bastan});
      }catch(e){
        kutu.inert=false;
        kutu.classList.remove('yukleniyor');
        katman.replaceChildren(kutu);
        bar.remove();
        console.error(e);
        const hata=el('p',{sinif:'ofis-bilgi',yazi:'Köy açılamadı. WebGL 2 desteğini ve bağlantını kontrol et.'});
        kutu.append(hata);
        setTimeout(()=>hata.remove(),5000);
      }
    };
    menudenKoye=koyuAc;
    const sahne=el('div',{sinif:'ofis-kadraj'},
      el('img',{sinif:'ofis-fon',ozellik:{src:gorselYolu('arayuz/mufettislik'),alt:'',draggable:'false'}}),
      kayit&&nesne('kitaplar',T.menu.devam,()=>oyun.devam(kayit),doldur(T.menu.devamBilgi,{gun:kayit.gun,zorluk:T.zorluk[kayit.zorluk]?.ad??''})),
      nesne('kartlar',kayit?T.menu.yeni:'Oyuna başla',yeni),
      nesne('kapi','3D Köy',koyeGir),
      nesne('lamba',T.menu.ayar,ayarAc));
    const kutu=el('nav',{sinif:'ofis-menu tik',ozellik:{'aria-label':T.menu.anaMenu}},
      sahne,
      el('h1',{},el('img',{ozellik:{src:gorselYolu('arayuz/baslik'),alt:T.sayfa}}),el('span',{yazi:T.koy})),
      el('small',{sinif:'ofis-surum',yazi:typeof __SURUM__==='string'?__SURUM__:''}),
      el('button',{sinif:'ofis-kaynak',yazi:'Kaynaklar',tik:()=>{ses('dugme');kaynaklariAc(kokEl);}}),
      globalThis.masaustu?.cik?el('button',{sinif:'ofis-cik',yazi:T.menu.cik,tik:async()=>{if(await onaySor(T.menu.cikSoru))globalThis.masaustu.cik();}}):null);
    if(document.fullscreenEnabled&&!globalThis.masaustu&&!globalThis.Capacitor?.isNativePlatform?.()){
      const tam=el('button',{sinif:'ofis-tam',ozellik:{'aria-label':T.ayar.tamEkran,title:T.ayar.tamEkran},tik:()=>tamEkranDegistir()});
      tam.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg>';
      kutu.append(tam);
    }
    katman.replaceChildren(kutu);
    ofisiCanlandir(sahne);
  }

  /* ---------- zorluk ---------- */
  function zorlukEkrani(){
    oyun.ekranTemizle(); ustYaz(null);
    yonetici.gec('masa',sahneKur('masa',{karart:.6}));
    const istenen=Number(new URLSearchParams(location.search).get('tohum'));
    const tohum=Number.isFinite(istenen)&&istenen>0?Math.floor(istenen):Math.floor(Math.random()*1e6)+1;
    const kart=z=>{
      const Z=T.zorluk[z];
      return el('button',{sinif:'zorluk-kart',tik:()=>{ses('damga'); kayitSil(); oyun.baslat(tohum,z);}},
        el('b',{yazi:Z.ad}),el('em',{yazi:Z.ozet}),el('span',{yazi:Z.metin}));
    };
    katman.replaceChildren(el('div',{sinif:'zorluk belir'},
      el('h2',{yazi:T.zorluk.baslik}),
      el('div',{sinif:'zorluk-kartlar'},...ZORLUKLAR.map(kart)),
      dugme(T.geri,()=>karart(()=>menuEkrani()),'kucuk-dugme')));
    katman.querySelector('.zorluk-kart')?.focus({preventScroll:true});
  }

  /* ---------- ayarlar ---------- */
  function ayarAc(){
    const kapa=()=>panel.remove();
    const satir=(yazi,deger,degis)=>{
      const k=el('input',{tur:'checkbox'}); k.checked=deger;
      k.addEventListener('change',()=>degis(k.checked));
      return el('label',{sinif:'ayar-satir'},k,el('span',{yazi}));
    };
    const surgu=el('input',{tur:'range',ozellik:{min:0,max:1,step:.05,'aria-label':T.ayar.sesDuzeyi}}); surgu.value=ayar.duzey;
    surgu.addEventListener('input',()=>{ayar.duzey=Number(surgu.value); ayarYaz(ayar); sesUygula();});
    const panel=el('div',{sinif:'perde belir',ozellik:{role:'dialog','aria-modal':'true'}},
      el('div',{sinif:'kagit ayar'},el('h2',{yazi:T.ayar.baslik}),
        satir(T.ayar.ses,ayar.ses,v=>{ayar.ses=v; ayarYaz(ayar); sesUygula();}),
        el('label',{sinif:'ayar-satir'},el('span',{yazi:T.ayar.sesDuzeyi}),surgu),
        document.fullscreenEnabled?satir(T.ayar.tamEkran,tamEkranMi(),()=>tamEkranDegistir()):null,
        ...EFEKTLER.filter(e=>T.ayar[e]).map(e=>satir(T.ayar[e],goruntu[e],v=>goruntuAyarla(e,v))),
        el('div',{sinif:'dugme-sira'},dugme(T.kapat,kapa,'ana'))));
    panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation(); kapa();}});
    panel.addEventListener('click',e=>{if(e.target===panel) kapa();});
    kokEl.append(panel);
    panel.querySelector('button')?.focus({preventScroll:true});
  }

  // açılışta yalnız menünün resimleri; geri kalanı boş zamanda
  gorselleriYukle('arayuz/baslik','arayuz/mufettislik').then(()=>{
    menuEkrani();
    setTimeout(()=>{ gorselleriYukle('masa/','arayuz/masa-zemini','portre/'); ornekleriYukle(); },300);
  });
  return {oyun,yonetici};
}
