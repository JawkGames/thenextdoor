/* global __SURUM__ */
// Oyunun kabuğu: üç boyutlu dünyayı (src/masa3d), arayüz katmanını, üst çubuğu, menüyü (ana-menu.js) ve zorluk seçimini kurar;
// oyunun kendisini oyun-akisi.js yürütür.
import {sahneYoneticisi} from './sahne-yoneticisi.js';
import {oyunAkisiKur,kayitOku,kayitSil,ad as kisiAdi} from './oyun-akisi.js';
import {anaMenuKur} from './ana-menu.js';
import {HIKAYELER,hikayeYukle} from '../koy3d/gecmis/hikayeler/liste.js';
import {koyOku,koyYaz,koySil} from './koy-vakasi.js';
import {el,bekle,sonrakiKare} from './yardim.js';
import {koy} from '../icerik/index.js';
import {gorselYolu,gorselleriYukle} from '../platform/gorseller.js';
import {azHareket} from '../platform/tercih.js';
import {tamEkranMi,tamEkranDegistir,tamEkranTusu} from '../platform/ekran.js';
import {sesBaslat,ortam as ortamCal,efekt,duzey,sustur,ortamDuzeyi,efektDuzeyi} from '../ses/index.js';
import {sozDuzeyi,sozDuraklat} from '../ses/soz.js';
import {okuyucuDuzeyi,okuyucuDuraklat,okumaSesiBagla} from '../ses/okuyucu.js';
import {ornekCal,ornekDuzeyi,ornekleriYukle} from '../ses/ornek.js';
import {ZORLUKLAR,TASLAR} from '../tek/motor.js';
import T from '../dil/tr/tek.js';

const AYAR='7d7k-ayar';
// Radyonun dört düğmesi (0..1) ve açma kapama. duzey hepsinin üstündedir
const AYAR0={ses:true,duzey:.8,ortam:1,efekt:1,konusma:1};
const ayarOku=()=>{try{return {...AYAR0,...JSON.parse(localStorage.getItem(AYAR)||'{}')};}catch{return {...AYAR0};}};
const ayarYaz=a=>{try{localStorage.setItem(AYAR,JSON.stringify(a));}catch{/* depo yok */}};
const doldur=(m,v)=>m.replace(/\{(\w+)\}/g,(x,k)=>v[k]!=null?String(v[k]):x);

export function kabukKur(){
  const $=id=>document.getElementById(id);
  const kokEl=$('oyun'), katman=$('katman'), ust=$('ust'), ustDurum=$('ustDurum'), karartma=$('karartma');
  document.title=T.sayfa;
  const ayar=ayarOku();
  sesBaslat();
  const sesUygula=()=>{
    const k=!ayar.ses, s=ayar.duzey*ayar.konusma;
    duzey(ayar.duzey); ortamDuzeyi(ayar.ortam); efektDuzeyi(ayar.efekt); sustur(k); sozDuzeyi(s,k); okuyucuDuzeyi(s,k); ornekDuzeyi(ayar.duzey*ayar.efekt,k);
  };
  sesUygula();
  // Arayüz olayı → hazır ses dosyası (src/ses/ornek.js) ya da yoksa üretilen ses (src/ses/tarif.js)
  const ORNEKLER={dugme:['click',.5],'kart-al':['page',.55],sayfa:['page',.6],bulundu:['clue',.7],hukum:['verdict',.8],damga:['verdict',.55],'kapi-ac':['door',.6],adim:['step',.4],
    ortu:['cloth',.6],ampul:['buzz',.5],tebesir:['chalk',.9],'olum-bicak':['stab',.8],'olum-darbe':['blow',.85],'olum-bogma':['choke',.75],
    'kapi-cal':['knock',.9],'kapi-dov':['pound',.8],yangin:['fire',.55],ufle:['puff',.5],circir:['cricket',.3],kopek:['bark',.45],ruzgar:['wind',.45],
    surgu:['bolt',.7],anahtar:['key',.7],'kelepce-tak':['cuffs',.75],gicirti:['creak',.6],araba:['cart',.5],'telefon-cal':['ring',.55],telefon:['dial',.7],ayak:['walk',.55],kedi:['meow',.45]};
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

  /** Ekran kararır, iş biter, açılır. İş uzarsa karanlıkta küçük bir yazı belirir. */
  async function karart(fn){
    document.activeElement?.blur?.(); // kararırken Enter eski düğmeye yeniden basmasın
    if(azHareket){await fn(); return;}
    karartma.classList.add('kapali');
    const yazi=setTimeout(()=>karartma.classList.add('bekliyor'),900);
    try{ await bekle(380); await fn(); await sonrakiKare(); await sonrakiKare(); }
    finally{ clearTimeout(yazi); karartma.classList.remove('kapali','bekliyor'); }
  }

  /* ---------- üç boyutlu dünya ---------- */
  // Masa bölümü tek dünyada geçer: ilk ekranda kurulur, köy açılırken kapanır, dönünce yeniden kurulur.
  const vitrin=()=>({kisiler:Object.keys(koy.kisiler).sort().map(id=>({id,ad:kisiAdi(id),canli:true})),taslar:TASLAR.map(t=>({ad:t,etkin:true,ipucu:'',kabul:()=>false})),cizgi:false});
  let D=null, kuruluyor=null;
  function dunyaHazir(ilerle=()=>{}){
    if(D) return Promise.resolve(D);
    return kuruluyor??=(async()=>{
      const {dunyaKur}=await import('../masa3d/dunya.js');
      const d=await dunyaKur({kap:$('dunya'),ses,vitrin:vitrin(),ilerle});
      d.kayip=()=>{ // ekran kartı sürücüsü düştü: kayıt yerinde, sayfayı yenilemek yeter
        kokEl.append(el('div',{sinif:'perde',ozellik:{role:'alertdialog'}},el('div',{sinif:'kagit'},el('p',{yazi:'Ekran kartı yanıt vermedi. Soruşturman kayıtlı.'}),el('div',{sinif:'dugme-sira'},dugme('Yeniden aç',()=>location.reload(),'ana')))));
      };
      D=d; return d;
    })().finally(()=>{kuruluyor=null;});
  }
  function dunyaKapat(){ D?.kapat(); D=null; }
  function onaySor(metin,evetYazi=T.evet,hayirYazi=T.hayir){
    return new Promise(res=>{
      const onceki=document.activeElement;
      const kapa=v=>{kutu.remove();if(onceki?.isConnected)onceki.focus({preventScroll:true});res(v);};
      const kutu=el('div',{sinif:'perde onay sinema-onay belir',ozellik:{role:'dialog','aria-modal':'true','aria-label':metin}},
        el('div',{sinif:'sinema-secim-kutu'},el('p',{sinif:'onay-metin sinema-secim-metin',yazi:metin}),
          el('div',{sinif:'dugme-sira sinema-secim'},dugme(evetYazi,()=>kapa(true),'ana sinema-secim-satir'),hayirYazi&&dugme(hayirYazi,()=>kapa(false),'sinema-secim-satir'))));
      kutu.addEventListener('keydown',e=>{
        if(e.key==='Escape'){e.preventDefault();e.stopPropagation();kapa(false);return;}
        if(e.key==='Tab'){const a=[...kutu.querySelectorAll('button:not(:disabled)')],i=a.indexOf(document.activeElement);if(!a.length)return;
          if((e.shiftKey&&i<=0)||(!e.shiftKey&&i===a.length-1)){e.preventDefault();a[e.shiftKey?a.length-1:0].focus();}}
      });
      kutu.addEventListener('click',e=>{if(e.target===kutu)kapa(false);});
      kokEl.append(kutu);kutu.querySelector('button')?.focus({preventScroll:true});
    });
  }

  /* ---------- üst çubuk ---------- */
  const menuDugme=el('button',{sinif:'dugme ust-menu',yazi:T.masa.dugme.menu,tik:()=>{ses('dugme'); oyunMenusu();}});
  ust.insertBefore(menuDugme,$('defterDugme'));
  if(document.fullscreenEnabled||document.webkitFullscreenEnabled){
    const simgeAc='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
    const simgeKapat='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>';
    const tamEkranDugme=el('button',{sinif:'dugme tam-ekran-dugme',ozellik:{type:'button','aria-label':T.ayar.tamEkran,title:T.ayar.tamEkran+' (O)'},
      tik:async()=>{ses('dugme'); await tamEkranDegistir();}});
    const tamEkranGuncelle=()=>{
      const acik=tamEkranMi();
      tamEkranDugme.innerHTML=acik?simgeKapat:simgeAc;
      tamEkranDugme.setAttribute('aria-pressed',String(acik));
    };
    tamEkranGuncelle();
    if(!globalThis.Capacitor?.isNativePlatform?.()) tamEkranTusu();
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

  // --- 3D köy: masada kazanılan dava burada sürer ---
  /** perde: yükleme sürerken ekranda duran öğe; {ilerle,goster,kaldir}. secenek: koySahnesi'ne geçen ek ayarlar. */
  async function koySahnesiAc(id,perde,secenek={}){
    await sonrakiKare();await sonrakiKare();
    dunyaKapat(); // ekran kartında aynı anda tek dünya durur
    const [{koySahnesi},hikaye]=await Promise.all([import('../koy3d/index.js'),hikayeYukle(id)]);
    perde.ilerle(0);await sonrakiKare();
    const sahne=koySahnesi({ses,ortam,cikis:()=>karart(()=>menuEkrani()),hikaye,gecis:{ilerle:perde.ilerle,goster:perde.goster,temizle:perde.kaldir},...secenek});
    katman.replaceChildren();
    yonetici.gec('koy3d',sahne);
  }
  function koyPerdesi(){
    const bar=el('progress',{sinif:'ofis-ilerleme',ozellik:{max:100,value:2,'aria-label':'Sahne yükleniyor'}}),kutu=el('div',{sinif:'koy-perde'},bar);
    document.body.append(kutu);
    return {ilerle:v=>{bar.value=Math.max(bar.value,4+94*v);},goster:()=>{kutu.classList.add('acildi');setTimeout(()=>kutu.remove(),900);},kaldir:()=>kutu.remove()};
  }
  /**
   * Masadaki dava kapandı: o gece 3D oynar. Kazanıldıysa köy sevinir, "2 yıl sonra"ya geçilir ve hikâye yakalanan kişiyle sürer.
   * Kaybedildiyse öfkeli kalabalık gelir ve bitince() çağrılır. 3D açılamazsa olmazsa() çağrılır.
   */
  async function koyGecesi(dava,{bitince=()=>karart(()=>menuEkrani()),olmazsa}){
    const perde=koyPerdesi();
    try{
      if(dava.kazandi) await hikayeyiSur(koyOku()??{hikaye:HIKAYE,dava,yeni:true},perde);
      else await koySahnesiAc(HIKAYE,perde,{dava,yalnizGece:true,geceBitti:bitince});
    }catch(e){console.error(e);perde.kaldir();olmazsa();}
  }
  const HIKAYE=HIKAYELER.find(h=>!h.gizli).id;
  /** kayit: {hikaye, dava, yeni: hiç girilmedi, bitti: son izlendi}. Yeni dava açılana kadar saklanır: "Devam" buradan sürer. */
  async function hikayeyiSur(kayit,perde){
    await koySahnesiAc(kayit.hikaye,perde,{dava:kayit.dava,bastan:Boolean(kayit.yeni),
      bitti:()=>koyYaz({...kayit,yeni:false,bitti:true})});
    koyYaz({...kayit,yeni:false});
  }

  const oyun=oyunAkisiKur({davaKazanildi:dava=>koyYaz({hikaye:HIKAYE,dava,yeni:true}),koyGecesi:(...a)=>{yonetici.durdur();return koyGecesi(...a);},dunya:()=>D,dunyaHazir:()=>{yonetici.durdur();return dunyaHazir();},kokEl,katman,karart,ses,ortam,onaySor,ustYaz,
    defterDugme:$('defterDugme'),defterKok:$('defter'),koy,menuyeDon:yeni=>karart(async()=>{await dunyaHazir();return yeni?zorlukEkrani():menuEkrani();})});

  /* ---------- menü: masanın sol kolu ---------- */
  const menu=anaMenuKur({kokEl,dunya:()=>D,ses,ayar,ayarDegisti:()=>{ayarYaz(ayar); sesUygula();},onaySor,surum:typeof __SURUM__==='string'?__SURUM__:''});
  const duraklat=v=>{ sozDuraklat(v); okuyucuDuraklat(v); };
  /** Yeni dava: telefon kapanır, göz sağa, masaya döner; orada zorluk seçilir. */
  const yeniDava=()=>{ menu.kapa(); duraklat(false); zorlukEkrani(); };

  /** Oyun ortasında Esc ya da "Menü": göz geri ve sola gider, oyun olduğu yerde bekler. */
  function oyunMenusu(){
    if(menu.acik||!D) return;
    const e=oyun.ekran();
    if(e==='foto'){ // olay yeri başka bir mekândır: araya karanlık girer
      karart(()=>{ oyun.ekranTemizle(); ustYaz(null); katman.replaceChildren(); D.odada('yan',{sure:0}); menu.ac({yeni:yeniDava,don:()=>karart(()=>{menu.kapa(); return oyun.yenidenAc();})}); });
      return;
    }
    if(!['kagit','masa','sorgu'].includes(e)) return;
    duraklat(true); katman.inert=true;
    const surdur=D.duraklat(), kapat=()=>{ menu.kapa(); katman.inert=false; duraklat(false); };
    menu.ac({yeni:()=>{ kapat(); zorlukEkrani(); },don:()=>{ kapat(); surdur(); }});
  }
  addEventListener('keydown',e=>{
    if(e.code!=='Space'||menu.acik||!D||yonetici.ad||kokEl.querySelector('.perde')||karartma.classList.contains('kapali')||$('defter').getAttribute('aria-hidden')!=='true')return;
    if(!['sorgu','masa'].includes(oyun.ekran())||!['kapida','yuru','otur','kalk','cikiyor','koridor'].includes(D.kisi.asama))return;
    e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)D.kisi.atla();
  },true);
  addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.repeat||menu.acik||!D||yonetici.ad||kokEl.querySelector('.perde')||karartma.classList.contains('kapali')||$('defter').getAttribute('aria-hidden')!=='true') return;
    if(zorlukta){ e.preventDefault(); ses('dugme'); menuEkrani(); } else if(oyun.ekran()){ e.preventDefault(); oyunMenusu(); }
  });

  /** İlk açılışta, oyun bitince ve köyden dönünce: göz sola, aletlere bakar. */
  async function menuEkrani(){
    zorlukta=false; menu.kapa(); duraklat(false); katman.inert=false;
    oyun.birak(); ustYaz(null);
    yonetici.durdur();
    ortam('ofis-gece',{gecis:1.5});
    const ilk=!D;
    if(ilk){
      const bar=el('progress',{sinif:'ofis-ilerleme',ozellik:{max:100,value:2,'aria-label':'Oda hazırlanıyor'}});
      const perde=el('div',{sinif:'dunya-perde'},el('img',{ozellik:{src:gorselYolu('arayuz/baslik'),alt:T.sayfa}}),bar);
      katman.replaceChildren(perde);
      try{ await dunyaHazir(v=>{bar.value=Math.max(bar.value,2+98*v);}); }
      catch(e){ console.error(e); bar.replaceWith(el('p',{yazi:'Oyun açılamadı. Tarayıcının WebGL 2 desteğini ve bağlantını kontrol et.'})); return; }
      if(!perde.isConnected) return;
      perde.classList.add('acildi'); setTimeout(()=>perde.remove(),900);
    }else katman.replaceChildren();
    D.kisi.kapat(); D.masa.goster(vitrin()); D.odada('yan',{sure:1.6});
    menu.ac({devam:devamOgesi(),yeni:yeniDava});
  }
  /** Süren iş: masadaki soruşturma ya da köydeki hikâye. Yoksa null. */
  function devamOgesi(){
    const kayit=kayitOku(), koyde=!kayit&&koyOku();
    if(kayit) return {ad:T.menu.devam,bilgi:doldur(T.menu.devamBilgi,{gun:kayit.gun,zorluk:T.zorluk[kayit.zorluk]?.ad??''}),yap:()=>{ menu.kapa(); oyun.devam(kayit); }};
    if(!koyde) return null;
    return {ad:T.menu.devam,bilgi:koyde.yeni?T.menu.koyGeceBilgi:koyde.bitti?T.menu.koyBittiBilgi:T.menu.koyBilgi,yap:async()=>{
      const perde=koyPerdesi(); menu.kapa();
      try{ await hikayeyiSur(koyde,perde); }
      catch(e){ console.error(e); perde.kaldir(); await menuEkrani(); await onaySor('Köy açılamadı. WebGL 2 desteğini ve bağlantını kontrol et.',T.kapat,null); }
    }};
  }

  /* ---------- zorluk ---------- */
  let zorlukta=false;
  function zorlukEkrani(){
    oyun.birak(); ustYaz(null); zorlukta=true;
    D.kisi.kapat(); D.masa.goster(vitrin()); D.odada('kagit',{isik:.6,sure:1.7});
    const istenen=Number(new URLSearchParams(location.search).get('tohum'));
    const tohum=Number.isFinite(istenen)&&istenen>0?Math.floor(istenen):Math.floor(Math.random()*1e6)+1;
    const kart=z=>{
      const Z=T.zorluk[z];
      return el('button',{sinif:'zorluk-kart sinema-secim-satir',tik:()=>{ses('damga'); zorlukta=false; kayitSil(); koySil(); oyun.baslat(tohum,z);}},
        el('b',{yazi:Z.ad}),el('em',{yazi:Z.ozet}),el('span',{yazi:Z.metin}));
    };
    katman.replaceChildren(el('div',{sinif:'zorluk belir gec'},
      el('h2',{yazi:T.zorluk.baslik}),
      el('div',{sinif:'zorluk-kartlar sinema-secim'},...ZORLUKLAR.map(kart)),
      dugme(T.geri,()=>menuEkrani(),'kucuk-dugme sinema-secim-satir')));
    katman.querySelector('.zorluk-kart')?.focus({preventScroll:true});
  }

  // açılışta yalnız başlık; oda ve kartlar kurulum çubuğunun ardında gelir
  gorselleriYukle('arayuz/baslik').then(()=>menuEkrani()).then(()=>ornekleriYukle());
  return {oyun,yonetici,menu,get dunya(){return D;}};
}
