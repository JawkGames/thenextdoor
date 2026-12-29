import {dosyayiKapat} from './koy-vakasi.js';
// Oyunun akışı (sahneler üç boyutlu dünyada, src/masa3d): giriş kâğıtları → sabah telgrafı → olay yeri fotoğrafı → masa (çağırma, taşlar, hüküm) → sorgu odası
// → gece → ... → son. Kural bilmez; her şeyi src/tek/motor.js'e sorar, köylü sözlerini src/diyalog/sozler.js kurar.
import {tekBul,bulunanlar,tekOrtuAc,ortuAcildiMi,tekBaslat,tekGercek,tekCagir,tekSor,tekHamle,tekTebesir,tekGece,tekHukum,tekBitir,supheliler,sonSahne,
  canlilar,hamleOlur,tasAcikMi,dinleniyorMu,sonGunMu,oluMu,kurtulduMu,olumSiniri,cagriHakkiGuncelle,cagrilabilir,sorulduMu,TEK_AYAR,TASLAR} from '../tek/motor.js';
import {sorguEkraniKur} from './sorgu-ekrani.js';
import {defterKur,ifadeCumlesi} from './defter.js';
import {el} from './yardim.js';
import {gorselYolu} from '../platform/gorseller.js';
import {selamSozu,vedaSozu,neredeSozu,kiminSozu,kurtulduSozu,itirafSozu} from '../diyalog/sozler.js';
import {azHareket} from '../platform/tercih.js';
import T from '../dil/tr/tek.js';
import K from '../dil/tr/kisiler.js';
import {belgeKoseleri} from '../masa3d/masa-belgeleri.js';
import {okut,okuyucuSus,parcala} from '../ses/okuyucu.js';

const KAYIT='7d7k-oyun';
const doldur=(m,v)=>m.replace(/\{(\w+)\}/g,(x,k)=>v[k]!=null?String(v[k]):x);
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
export const ad=id=>K[id]?.lakap||K[id]?.ad||id;
export const nesneAdi=anahtar=>T.nesne[anahtar]??anahtar;

export function kayitOku(){try{const d=JSON.parse(localStorage.getItem(KAYIT)||'null'); return d&&d.surum===2&&!d.bitti?d:null;}catch{return null;}}
const kayitYaz=d=>{try{if(d&&!d.bitti) localStorage.setItem(KAYIT,JSON.stringify(d)); else localStorage.removeItem(KAYIT);}catch{/* depo yok */}};
export const kayitSil=()=>kayitYaz(null);

// Telgrafın satırları (motorun düz kayıtlarından)
export function telgrafSatirlari(tg){
  const t=T.telgraf, l=[];
  for(const s of tg.satirlar){
    if(s.tur==='olum') l.push(doldur(tg.gun===1?t.ilkOlum:t.olum,{kim:ad(s.kisi)})+(s.taraf?' '+t.olumTaraf[s.taraf]:''));
    else if(s.tur==='olumYok') l.push(t.olumYok);
    else if(s.tur==='sahne') l.push(s.olum?(tg.gun===1?t.sahne.ilk:t.sahne.olum):t.sahne.bos);
    else if(s.tur==='kelepce') l.push(doldur(t.kelepce,{kim:ad(s.kisi)}));
    else if(s.tur==='zorlanan') l.push(doldur(t.zorlanan,{kim:ad(s.kisi)}));
    else if(s.tur==='kapi') l.push(doldur(s.calindi?t.kapiCalindi[s.cinsiyet]??t.kapiCalindi.E:t.kapiYok,{kim:ad(s.kisi)}));
    else if(s.tur==='arama') l.push(doldur(s.bulundu?t.aramaVar:t.aramaYok,{kim:ad(s.kisi)}));
    else if(s.tur==='parmak') l.push(doldur(s.eslesti?t.parmakVar:t.parmakYok,{kim:ad(s.kisi)}));
    else if(s.tur==='tebesir') l.push(t.tebesir);
    else if(s.tur==='kimildamadi') l.push(t.kimildamadi);
  }
  if(tg.temizlenen?.length) l.push(doldur(t.temizlenen,{liste:tg.temizlenen.map(ad).join(', ')}));
  l.push(doldur(t.kalan,{n:tg.kalan}));
  return l;
}

// Telgrafın okunuşu (okuyucu): satırlar parça dizisi; adlar eklemeli
export function telgrafOkunusu(tg){
  const t=T.telgraf, l=[], A=id=>({kim:{ad:id}});
  for(const s of tg.satirlar){
    if(s.tur==='olum') l.push([...parcala(tg.gun===1?t.ilkOlum:t.olum,A(s.kisi)),...(s.taraf?parcala(t.olumTaraf[s.taraf]):[])]);
    else if(s.tur==='olumYok') l.push(parcala(t.olumYok));
    else if(s.tur==='sahne') l.push(parcala(s.olum?(tg.gun===1?t.sahne.ilk:t.sahne.olum):t.sahne.bos));
    else if(s.tur==='kelepce') l.push(parcala(t.kelepce,A(s.kisi)));
    else if(s.tur==='zorlanan') l.push(parcala(t.zorlanan,A(s.kisi)));
    else if(s.tur==='kapi') l.push(parcala(s.calindi?t.kapiCalindi[s.cinsiyet]??t.kapiCalindi.E:t.kapiYok,A(s.kisi)));
    else if(s.tur==='arama') l.push(parcala(s.bulundu?t.aramaVar:t.aramaYok,A(s.kisi)));
    else if(s.tur==='parmak') l.push(parcala(s.eslesti?t.parmakVar:t.parmakYok,A(s.kisi)));
    else if(s.tur==='tebesir') l.push(parcala(t.tebesir));
    else if(s.tur==='kimildamadi') l.push(parcala(t.kimildamadi));
  }
  if(tg.temizlenen?.length) l.push(parcala(t.temizlenen,{liste:tg.temizlenen.map(k=>({ad:k}))}));
  l.push(parcala(t.kalan,{n:tg.kalan}));
  return l;
}

export function oyunAkisiKur({koyGecesi=null,davaKazanildi=()=>{},dunya,dunyaHazir,kokEl,katman,karart,ses,ortam,onaySor,ustYaz,ustDugmeler,defterDugme,defterKok,menuyeDon,koy,ayarlar}){
  let d=null, ui=null, foto=null, fotoBelge=null, sahneAdi=null; // sahneAdi: kagit | foto | masa | sorgu; gece ve son sırasında null (menü açılmaz)
  const ids=Object.keys(koy.kisiler).sort();
  const dugme=(yazi,tik,sinif='')=>el('button',{sinif:'dugme '+sinif,yazi,tik:()=>{ses('dugme'); tik();}});
  const sorgu=sorguEkraniKur({katman,dunya,kokEl,ses,ortam});
  const defter=defterKur({kok:defterKok,dugme:defterDugme,ad,nesneAdi,telgrafSatirlari,ses});
  defter.bagla(()=>d?{durum:d,koy}:null);
  // Kartın, taşın üstünde gezerken imlecin yanında duran küçük kâğıt
  const ipucuKutu=el('div',{sinif:'masa-bilgi',ozellik:{role:'tooltip',hidden:true}});
  kokEl.append(ipucuKutu);
  const bilgi=o=>{
    ipucuKutu.hidden=!o; if(!o) return;
    ipucuKutu.replaceChildren(...(o.baslik?[el('b',{yazi:o.baslik})]:[]),...o.satirlar.filter(Boolean).map(y=>el('p',{yazi:y})));
    const w=ipucuKutu.offsetWidth, h=ipucuKutu.offsetHeight;
    ipucuKutu.style.left=Math.max(8,Math.min(innerWidth-w-8,o.x+18))+'px'; ipucuKutu.style.top=Math.max(8,o.y+22+h>innerHeight?o.y-h-14:o.y+22)+'px';
  };

  const degistir=yeni=>{d=yeni; kayitYaz(d); ust(); defter.yenile();};
  const yeniUi=()=>({tas:null,mod:null,taraflar:null,gece:null,ipucu:null,tesekkur:new Set()});
  function ust(){
    if(!d||d.bitti||ui?.sorguda){ustYaz(null); return;}
    const sabir=Math.max(0,olumSiniri(d)-d.olenler.length);
    ustYaz({gun:sonGunMu(d)?T.masa.sonGun:doldur(T.masa.gun,{gun:d.gun}),hak:sonGunMu(d)?null:d.cagriKalan,sabir,sabirToplam:olumSiniri(d),
      supheli:supheliler(d,koy).length});
  }
  const ekranTemizle=()=>{okuyucuSus(); sorgu.kapa(); foto=null; sahneAdi=null; bilgi(null); defter.kapa();};
  /** Oyun bırakılır (kayıt durur): menüye ya da yeni davaya geçerken */
  const birak=()=>{ekranTemizle(); if(ui) ui.sorguda=false; d=null; fotoBelge=null; sirada++;};

  function baslat(tohum,zorluk){ ui=yeniUi(); degistir(tekBaslat({tohum,zorluk},koy)); karart(()=>girisEkrani(0)); }
  function devam(kayit){ ui=yeniUi(); degistir(cagriHakkiGuncelle(kayit)); return karart(masayaHazirla); }

  /* ---------- giriş: telgraf, mektup, defter notu ---------- */
  function girisEkrani(i){
    ekranTemizle(); sahneAdi='kagit'; ustYaz(null); ortam('fotograf-masasi',{gecis:2});
    dunya().odada('kagit',{isik:.55});
    const g=T.giris[i]; if(!g) return telgrafEkrani();
    const kagit=el('div',{sinif:'giris-kagit '+g.tur},
      g.baslik?el('h2',{yazi:g.baslik}):null,
      ...g.satirlar.map(s=>el('p',{yazi:doldur(s,{sinir:olumSiniri(d)})})),
      g.imza?el('p',{sinif:'imza',yazi:g.imza}):null);
    const ileri=dugme(T.devamEt,()=>{ses('sayfa'); karart(()=>girisEkrani(i+1));},'ana');
    katman.replaceChildren(el('div',{sinif:'kagit-ekran belir'},kagit,el('div',{sinif:'dugme-sira sinema-secim-sira'},ileri,
      i<T.giris.length-1?dugme(T.gec,()=>karart(()=>telgrafEkrani())):null)));
    ses(g.tur==='telgraf'?'telgraf':'sayfa');
    ileri.focus({preventScroll:true});
    okut([g.baslik?parcala(g.baslik):[],...g.satirlar.map(s=>parcala(s,{sinir:olumSiniri(d)})),g.imza?parcala(g.imza):[]],{gecikme:700});
  }

  /* ---------- sabah telgrafı ---------- */
  const yeniTaslar=()=>TASLAR.filter(t=>d.gun>1&&TEK_AYAR.taslar[t]===d.gun&&!sonGunMu(d));
  const fotoBekliyor=()=>!d.bitti&&sonSahne(d)?.gun===d.gun&&bulunanlar(d).length<sonSahne(d).nesneler.length;
  function telgrafEkrani(){
    ekranTemizle(); ortam('fotograf-masasi',{gecis:2});
    if(d.bitti) return sonEkrani();
    sahneAdi='kagit';
    dunya().odada('kagit',{isik:.55});
    const tg=d.telgraflar[d.telgraflar.length-1];
    const kalanGun=TEK_AYAR.gunSayisi-d.gun, sabir=Math.max(0,olumSiniri(d)-d.olenler.length);
    const kagit=el('div',{sinif:'telgraf'},
      el('h2',{yazi:doldur(T.telgraf.baslik,{gun:tg.gun})}),
      ...telgrafSatirlari(tg).map(s=>el('p',{yazi:s})),
      ...yeniTaslar().map(t=>el('p',{sinif:'yeni-tas',yazi:T.tas.yeni[t]})),
      el('p',{sinif:'telgraf-son',yazi:(kalanGun>0?doldur(T.telgraf.kalanGun.cok,{n:kalanGun}):T.telgraf.kalanGun.son)+' '+doldur(T.telgraf.sabir,{n:sabir})}));
    const s=sonSahne(d),yeniFoto=!!s&&s.gun===d.gun&&fotoBelge?.anahtar!==fotoAnahtari(s);
    const ileri=dugme(yeniFoto?'Olay yerine bak':T.foto.masaya,()=>karart(yeniFoto?()=>fotografEkrani(true):masayaHazirla),'ana');
    katman.replaceChildren(el('div',{sinif:'kagit-ekran belir'},kagit,el('div',{sinif:'dugme-sira sinema-secim-sira'},ileri)));
    ses('telgraf'); setTimeout(()=>ses('damga'),500);
    ileri.focus({preventScroll:true});
    okut([parcala(`Telgraf. ${tg.gun}. gün sabahı.`),...telgrafOkunusu(tg),...yeniTaslar().map(t=>parcala(T.tas.yeni[t])),
      kalanGun>0?parcala(T.telgraf.kalanGun.cok,{n:kalanGun}):parcala(T.telgraf.kalanGun.son),parcala(T.telgraf.sabir,{n:sabir})],{gecikme:900});
  }

  // Gerçek olay yerinin kamerasından çekilen baskı, dava/gün başına yalnız bir kere hazırlanır.
  const fotoAnahtari=s=>d.tohum+':'+s.gun+':'+s.mekan;
  const fotoKaydet=(s,sahne)=>{const anahtar=fotoAnahtari(s);if(fotoBelge?.anahtar!==anahtar){fotoBelge={anahtar,etiket:`OLAY YERİ · ${s.gun}. GÜN`,resim:sahne.fotograf()};}};
  async function masayaHazirla(){
    const s=sonSahne(d),D=dunya();
    if(s&&fotoBelge?.anahtar!==fotoAnahtari(s)){
      let sure;try{const sahne=await Promise.race([D.olayYeri.ac({...s,tohum:d.tohum}),new Promise((_,red)=>{sure=setTimeout(()=>red(new Error('Olay yeri hazırlama süresi aşıldı: '+D.olayYeri.durum)),90000);})]);if(sahne&&D===dunya()){await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));fotoKaydet(s,sahne);}}
      catch(e){console.warn('Olay yeri baskısı hazırlanamadı',e);}
      finally{clearTimeout(sure);if(D===dunya())D.olayYeri.kapat();}
    }
    masaEkrani();
  }
  /* ---------- olay yeri fotoğrafı ---------- */
  async function fotografEkrani(ilk=false){
    ekranTemizle();
    const s=sonSahne(d); if(!s) return masaEkrani();
    const bulSet=()=>new Set(bulunanlar(d).map(n=>n.id));
    const sahne=await dunya().olayYeri.ac({...s,tohum:d.tohum,isaretliDeliller:[...bulSet()],ortusuAcildi:ortuAcildiMi(d,s),
      dokunuldu:id=>{
        if(id==='kurban'){
          // First successful reveal is saved before speaking. The same body
          // never restarts narration, even after reopening the investigation.
          if(!sahne.ortuAc()||ortuAcildiMi(d,s))return;
          degistir(tekOrtuAc(d));ses('ortu');ses('olum-'+s.yontem,{gecikme:.35});
          const om=T.foto.olum[s.yontem]??T.foto.olum.bilinmez;
          ileti.textContent=doldur(om,{kim:ad(s.kisi)}); okut([parcala(om,{kim:{ad:s.kisi}})],{gecikme:1100});
        }else if(id) bul(id); else ileti.textContent=T.foto.bos;
      },
      yakinlik:()=>panel()});
    if(!sahne) return; // beklerken başka ekrana geçildi
    if(fotoBelge?.anahtar!==fotoAnahtari(s)){await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));fotoKaydet(s,sahne);}
    dunya().masaKilitle(); dunya().olayYeri.dokunmaAc();
    foto=sahne; sahneAdi='foto';
    const ileti=el('p',{sinif:'foto-ileti',ozellik:{'aria-live':'polite'},yazi:T.foto.ipucu});
    const bulunanP=el('p',{sinif:'foto-bulunan'});
    const damga=el('p',{sinif:'foto-damga',ozellik:{'aria-live':'polite'}});
    const nav=el('div',{sinif:'dugme-sira sinema-secim-sira'});
    katman.replaceChildren(el('div',{sinif:'foto-kenar',ozellik:{'aria-hidden':'true'}}),
      el('div',{sinif:'foto-ust'},el('p',{sinif:'foto-baslik',yazi:doldur(s.olum?T.foto.baslik.olum:T.foto.baslik.bos,{kim:ad(s.kisi)})}),damga),el('div',{sinif:'foto-alan'}),
      el('div',{sinif:'foto-alt'},ileti,bulunanP,nav));
    function panel(){
      if(!damga.isConnected) return;
      const l=bulunanlar(d).map(n=>nesneAdi(n.anahtar));
      const yazi=doldur(T.foto.sayac,{i:l.length,n:s.nesneler.length}), yakin=sahne.yakinMi();
      damga.textContent=l.length>=s.nesneler.length?yazi+' · '+T.foto.sayacHepsi:yazi;
      bulunanP.replaceChildren(...(l.length?[el('b',{yazi:T.foto.bulunanlar+' '}),l.join(' · ')]:[]));
      nav.replaceChildren(
        dugme(yakin?T.foto.uzaklas:T.foto.yakinlas,()=>{sahne.yakinlas(!yakin); panel();}),
        dugme(ilk?T.foto.masaya:'Fotoğrafı masaya bırak',()=>karart(()=>masaEkrani()),'foto-kose'));
    }
    function bul(id){
      const n=s.nesneler.find(x=>x.id===id); if(!n) return;
      const adi=nesneAdi(n.anahtar);
      if(bulSet().has(id)){sahne.bulundu(id);ileti.textContent=doldur(T.foto.zaten,{nesne:adi});return;}
      degistir(tekBul(d,id));if(bulSet().has(id))sahne.bulundu(id);ses('bulundu');
      ileti.textContent=doldur(T.foto.buldun,{nesne:adi})+(bulunanlar(d).length===s.nesneler.length?' '+T.foto.hepsi:'');
      panel();
    }
    panel();
  }

  /* ---------- masa ---------- */
  const masaAnahtari=()=>'7d7k-masa-'+d.tohum;
  function kartlar(){
    const canli=new Set(canlilar(d,koy)), sus=new Set(supheliler(d,koy)), h=d.hamleler;
    return ids.map(id=>{
      const c=canli.has(id), temiz=c&&!sus.has(id), hedef=c&&d.hedef===id, kurt=c&&kurtulduMu(d,id), geldi=d.cagrilan.includes(id);
      const tiklanir=c&&(ui.tas?(ui.tas==='tebesir'||hamleOlur(d,ui.tas,id,koy)):ui.mod==='hukum'?true:cagrilabilir(d,id,koy));
      const rozetler=TASLAR.filter(t=>t!=='tebesir'&&h[t]===id).map(t=>({ad:t,ipucu:T.tas[t].ad}));
      return {id,ad:ad(id),canli:c,tiklanir,geldi,soluk:temiz,
        sinif:[temiz?'temiz':'',hedef?'hedef':'',ui.tas&&!tiklanir&&c?'kapali':''].join(' ').trim(),
        isaret:!c?null:hedef?{sinif:'supheli',yazi:T.masa.damga.hedef}:kurt?{sinif:'temiz',yazi:T.masa.damga.kurtuldu}:temiz?{sinif:'temiz',yazi:T.masa.damga.temiz}:null,
        durum:geldi?T.masa.damga.geldi:null,rozetler,
        ozet:d.ifadeler.filter(i=>i.kisi===id).map(i=>doldur(T.masa.ozetGun,{gun:i.gun})+ifadeCumlesi(i,ad,nesneAdi))};
    });
  }
  function ipucu(){
    if(ui.ipucu) return ui.ipucu;
    if(ui.tas==='kelepce') return T.tas.kelepceHedef;
    if(ui.tas) return ui.tas==='tebesir'?T.tas.tebesir.bilgi:doldur(T.masa.ipucu.tas,{tas:T.tas[ui.tas].ad});
    if(ui.mod==='hukum') return T.masa.ipucu.hukum;
    if(sonGunMu(d)) return T.masa.ipucu.sonGun;
    if(d.hamleler.tebesir) return T.masa.ipucu.tebesir;
    if(d.hedef&&!oluMu(d,d.hedef)&&!kurtulduMu(d,d.hedef)) return doldur(T.masa.ipucu.hedef,{kim:ad(d.hedef)});
    if(fotoBekliyor()&&!bulunanlar(d).length) return T.masa.ipucu.foto;
    if(d.cagriKalan<=0) return T.masa.ipucu.hakBitti;
    return T.masa.ipucu.cagir;
  }
  function tasListesi(){
    const son=sonGunMu(d);
    return TASLAR.map(tas=>{
      const etkin=!son&&tasAcikMi(d,tas), dinlen=!son&&dinleniyorMu(d,tas);
      return {ad:tas,etkin,secili:ui.tas===tas,
        etiket:dinlen?T.tas.dinleniyor[tas]||T.tas.dinleniyor.diger:null,
        ipucu:son?T.tas.sonGun:etkin?T.tas[tas].ad+': '+T.tas[tas].bilgi:dinlen?doldur(T.tas.dinlenmeBilgi,{tas:T.tas[tas].ad,gun:d.dinlenme[tas]}):doldur(T.tas.kilitli,{gun:TEK_AYAR.taslar[tas]}),
        kabul:k=>tas==='tebesir'?k.canli:hamleOlur(d,tas,k.id,koy)};
    });
  }
  function masaEkrani(){
    ekranTemizle();
    if(d.bitti) return sonEkrani();
    sahneAdi='masa';
    ortam('fotograf-masasi',{gecis:1.5});
    const ilk=!katman.querySelector('.masa-ekran');
    const h=d.hamleler, son=sonGunMu(d);
    const taslar=tasListesi();
    const ustP=[el('p',{sinif:'masa-ipucu',yazi:ipucu()})];
    const alt=[], belgeler={};
    const belge=(ad,yazi,tik)=>{belgeler[ad]=ad==='foto'?(fotoBelge??{anahtar:'bekle',etiket:'OLAY YERİ'}):true;return {ad,yazi,tik};};
    const nesneDugmeleri=[];
    if(ui.tas||ui.mod) alt.push(dugme(T.masa.dugme.vazgec,()=>{const g=ui.gece; ui.tas=null; ui.mod=null; ui.gece=null; ui.ipucu=null; if(g) g.atla(); else masaEkrani();}));
    if(!ui.tas&&!ui.mod){
      if(sonSahne(d)) nesneDugmeleri.push(belge('foto',T.masa.dugme.foto,()=>karart(()=>fotografEkrani())));
      nesneDugmeleri.push(belge('telgraf',T.masa.dugme.telgraf,()=>karart(()=>telgrafEkrani())));
      if(h.tebesir) alt.push(dugme(T.masa.dugme.tebesirSil,()=>{ui.taraflar=null; degistir(tekTebesir(d,null,koy)); masaEkrani();}));
      nesneDugmeleri.push(belge('hukum',T.masa.dugme.hukum,()=>{ui.mod='hukum'; masaEkrani();}));
      nesneDugmeleri.push(belge('gece',son?T.masa.dugme.bitir:T.masa.dugme.gece,son?async()=>{if(await onaySor(T.masa.bitirSoru,T.evet,T.hayir))bitir(tekBitir(d,koy));}:()=>geceSor()));
    }
    const D=dunya(), hedefler=nesneDugmeleri.map(n=>{
      const b=el('button',{sinif:'masa-nesne',ozellik:{'aria-label':n.yazi,'data-belge':n.ad,title:n.yazi},tik:()=>{ses('kart-al');n.tik();}},el('span',{yazi:n.yazi}));
      for(const a of ['pointerenter','focus'])b.addEventListener(a,()=>D.masa.belgeler.sec(n.ad));
      for(const a of ['pointerleave','blur'])b.addEventListener(a,()=>D.masa.belgeler.sec(null));
      return {b,k:belgeKoseleri(n.ad)};
    });
    const ekran=el('div',{sinif:'masa-ekran'+(ilk?' belir':'')},el('div',{sinif:'masa-ust'},...ustP),el('div',{sinif:'masa-alt'},...alt),...hedefler.map(h=>h.b));
    katman.replaceChildren(ekran);D.masaAc({...masaDurumu(taslar),belgeler});
    // Nesne yüzlerinin konumu kamera hareketinde her kare güncellenir; görünmez klavye hedefleri de aynı nesneleri açar.
    (function izle(){if(!ekran.isConnected||D!==dunya())return;for(const {b,k} of hedefler){const p=k.map(n=>D.ekranda(...n)),x0=Math.min(...p.map(n=>n.x)),x1=Math.max(...p.map(n=>n.x)),y0=Math.min(...p.map(n=>n.y)),y1=Math.max(...p.map(n=>n.y));b.hidden=!p.every(n=>n.on)||D.durak!=='masa';b.disabled=D.geciste;Object.assign(b.style,{left:`${x0*100}%`,top:`${y0*100}%`,width:`${(x1-x0)*100}%`,height:`${(y1-y0)*100}%`});}requestAnimationFrame(izle);})();
    // Çağrılabilecek köylülerin bedeni boş zamanda sırayla insin: kapı çalınınca beklenmez
    if(ilk) hazirlaSirayla();
  }
  const masaDurumu=taslar=>({kisiler:kartlar(),anahtar:masaAnahtari(),taslar,cizgi:!!d.hamleler.tebesir,bilgi,
    tarafBildir:m=>{ if(d?.hamleler.tebesir) ui.taraflar=m; },
    tikla:id=>kartTikla(id),
    tasTikla:tas=>{ ses('tas-al'); ui.tas=ui.tas===tas?null:tas; ui.ipucu=null; masaEkrani(); },      // tebeşir tıklanınca masa kendisi çizer
    tasBirak:(tas,id)=>tasKoy(tas,id),
    rozetTikla:tas=>{ ses('tas-al'); degistir(tekHamle(d,tas,null,koy)); masaEkrani(); }});
  let sirada=0;
  async function hazirlaSirayla(){
    const no=++sirada; await bekle(1500);
    const D=dunya(), l=d?canlilar(d,koy).filter(id=>cagrilabilir(d,id,koy)):[];
    for(const id of l){ if(no!==sirada||D!==dunya()||!d||d.bitti||D.olayYeri.acik) return; await D.kisi.onHazirla(id); await bekle(250); }
  }
  function tasKoy(tas,id){
    if(tas==='tebesir'){ ui.taraflar=null;      // ses çizim sırasında çaldı
      ui.tas=null; degistir(tekTebesir(d,Object.fromEntries(canlilar(d,koy).map(k=>[k,'sol'])),koy)); }
    else{ if(!hamleOlur(d,tas,id,koy)) return; ses(tas==='kelepce'?'kelepce':'tas-birak'); ui.tas=null; degistir(tekHamle(d,tas,id,koy)); }
    const g=ui.gece; ui.gece=null; ui.ipucu=null;
    if(g&&tas!=='tebesir') g.devam(); else masaEkrani();
  }
  function kartTikla(id){
    if(ui.tas==='tebesir') ses('tebesir');
    if(ui.tas) return tasKoy(ui.tas,id);
    if(ui.mod==='hukum') return hukum(id);
    if(!cagrilabilir(d,id,koy)){ ses('dugme'); return; }
    sorguyaGir(id);
  }

  /* ---------- sorgu ---------- */
  function sorguyaGir(id){
    ses('kart-al');
    const ikinci=d.cagrilan.includes(id);
    degistir(tekCagir(d,id,koy));
    sorguEkrani(id,ikinci);
  }
  function sorguEkrani(id,ikinci){
    ekranTemizle();
    ui.sorguda=true; sahneAdi='sorgu'; ustYaz(null);
    const olu=x=>oluMu(d,x), so={gun:d.gun,tohum:d.tohum};
    const selam=[selamSozu(id,{...so,yine:ikinci})];
    if(kurtulduMu(d,id)&&!ui.tesekkur.has(id)){ui.tesekkur.add(id); selam.push(kurtulduSozu(id));}
    const masaGuncelle=()=>{ dunya().masa.goster({...masaDurumu(tasListesi()),belgeler:{foto:fotoBelge,telgraf:true,hukum:true,gece:true}}); dunya().masaKilitle(); };
    masaGuncelle();
    const ekran=sorgu.sorguAc({kisi:id,mizac:koy.kisiler[id].mizac,selam,veda:vedaSozu(id,so),
      sorular:()=>{
        const l=[{yazi:T.sorgu.nerede,soruldu:sorulduMu(d,id,{tur:'nerede'}),sor:()=>{
          const r=tekSor(d,id,{tur:'nerede'},koy); degistir(r.durum); return neredeSozu(id,r.ifade.cevap,so);}}];
        for(const n of bulunanlar(d)){
          const soru={tur:'kimin',nesne:n.id};
          l.push({yazi:doldur(T.sorgu.kimin,{nesne:nesneAdi(n.anahtar)}),soruldu:sorulduMu(d,id,soru),sor:()=>{
            const r=tekSor(d,id,soru,koy); degistir(r.durum);
            if(r.ifade.cevap==='korku'){ setTimeout(()=>ses('damga'),300); dunya().kisi.kork(7); }
            return kiminSozu(id,r.ifade,{...so,olu});}});
        }
        return l;
      },
      ekDugmeler:konusuyor=>{
        if(sonGunMu(d)||!tasAcikMi(d,'kelepce')) return [];
        const bu=d.hamleler.kelepce===id;
        if(!bu&&!hamleOlur(d,'kelepce',id,koy)) return [];
        return [el('button',{sinif:'dugme kelepce-dugme',yazi:bu?T.sorgu.kelepceGeri:T.sorgu.kelepce,devre:konusuyor,tik:()=>{
          ses(bu?'tas-al':'kelepce'); degistir(tekHamle(d,'kelepce',bu?null:id,koy)); masaGuncelle(); ekran.yenile();}})];
      },
      kapat:()=>{sorgu.kapa(true); ui.sorguda=false; ust(); masaEkrani();}, // Ayağa kalkınca göz masaya döner; çıkış arkada sürer
    });
  }

  /* ---------- gece: kullanılmamış taşlar sorulur ---------- */
  function geceSor(){
    const sorulan=new Set();
    const akis={
      devam(){
        const bos=TASLAR.filter(t=>tasAcikMi(d,t)&&!sonGunMu(d)&&!sorulan.has(t)&&(t==='tebesir'?!d.hamleler.tebesir:!d.hamleler[t])
          &&(t!=='kelepce'||d.cagrilan.some(k=>hamleOlur(d,'kelepce',k,koy))));
        const t=bos[0];
        if(!t) return geceOnay();
        sorulan.add(t);
        ui.tas=t; ui.gece=akis; ui.ipucu=doldur(T.masa.geceTas,{tas:T.tas[t].ad})+(t==='tebesir'?' '+T.tas.tebesir.bilgi:'');
        masaEkrani();
        const v=el('button',{sinif:'dugme gece-gec',yazi:T.masa.dugme.kimseye,tik:()=>{ses('dugme'); ui.tas=null; ui.gece=null; ui.ipucu=null; akis.devam();}});
        katman.querySelector('.masa-alt')?.prepend(v);
      },
      atla(){ masaEkrani(); },
    };
    akis.devam();
  }
  async function geceOnay(){
    ui.tas=null; ui.gece=null; ui.ipucu=null; masaEkrani();
    if(!await onaySor(T.masa.geceSoru,T.evet,T.hayir)) return;
    let x=d;
    if(x.hamleler.tebesir&&ui.taraflar) x=tekTebesir(x,Object.fromEntries(canlilar(x,koy).map(k=>[k,ui.taraflar[k]??'sol'])),koy);
    ui=yeniUi();
    const yeni=tekGece(x,koy);
    karart(()=>geceEkrani(yeni));
  }
  function geceEkrani(yeni){
    ekranTemizle(); ustYaz(null);
    dunya().odada('gece',{isik:0,sure:0});
    ortam('gece-koy',{gecis:1}); ses('gece');
    const geceYazi=T.gece.gunler?.[d.gun-1]??T.gece.yazi;
    const satirlar=geceYazi.map(y=>el('p',{yazi:y}));
    const kutu=el('div',{sinif:'gece-ekran'},...satirlar);
    katman.replaceChildren(kutu);
    let bitti=false;
    const gec=()=>{ if(bitti) return; bitti=true; degistir(yeni); karart(()=>telgrafEkrani()); };
    kutu.addEventListener('click',gec);
    satirlar.forEach((s,i)=>setTimeout(()=>s.classList.add('gorun'),azHareket?0:300+i*900));
    Promise.all([bekle(azHareket?600:4200),okut(geceYazi.map(y=>parcala(y)),{gecikme:300})]).then(()=>setTimeout(gec,500));
  }

  /* ---------- hüküm ve son ---------- */
  async function hukum(id){
    if(!await onaySor(doldur(T.masa.hukumSoru,{kim:ad(id)}),T.evet,T.hayir)) return;
    ui.mod=null; ses('hukum'); bitir(tekHukum(d,id,koy));
  }
  function bitir(yeni){ degistir(yeni); karart(()=>sonEkrani()); }

  function sonEkrani(){
    ekranTemizle(); ustYaz(null); kayitSil();
    const b=d.bitti, katil=b.katil??tekGercek(d,koy).katil;
    dosyayiKapat(d.tohum,katil);
    const dava={kazandi:b.kazandi,neden:b.neden,katil,secilen:b.secilen,olenler:d.olenler.map(o=>o.kisi),gun:b.gun};
    if(b.kazandi) davaKazanildi(dava); // buradan sonra bırakılırsa "Devam" köyden sürer
    const m=b.kazandi?(b.neden==='parmak'?T.son.parmak:T.son.kazandi):b.neden==='hukum'?T.son.yanlis:b.neden==='dagildi'?T.son.dagildi:T.son.kacti;
    const bolumler=[];
    // 1) sonuç
    bolumler.push(()=>kagitBolum([el('h2',{yazi:m.baslik}),el('p',{yazi:doldur(m.metin,{kim:ad(katil),secilen:b.secilen?ad(b.secilen):''})})],{karart:.75,sinif:b.kazandi?'kazandi':'kaybetti',
      okuma:[parcala(m.baslik),parcala(m.metin,{kim:{ad:katil},secilen:b.secilen?{ad:b.secilen}:''})]}));
    // 2) ölenlerin geride bıraktığı yerler
    for(const [i,o] of d.olenler.entries()) bolumler.push(()=>kayipBolum(o.kisi,i));
    // 3) yangın ve katilin listesi, son sözü
    const {sira}=tekGercek(d,koy);
    bolumler.push(()=>kagitBolum([
      el('p',{sinif:'yangin',yazi:T.son.yangin}),
      el('div',{sinif:'itiraf'},el('img',{sinif:'itiraf-portre',ozellik:{src:gorselYolu('portre/'+katil),alt:ad(katil)}}),
        el('div',{},el('b',{yazi:ad(katil)}),el('p',{sinif:'itiraf-soz',yazi:'“'+itirafSozu(katil).metin+'”'}))),
      el('p',{sinif:'liste-baslik',yazi:T.son.liste}),
      el('div',{sinif:'kurban-listesi'},...sira.slice(0,7).map(k=>el('span',{sinif:oluMu(d,k)?'olu':kurtulduMu(d,k)?'kurtuldu':'',yazi:ad(k)}))),
    ],{karart:.8,sinif:'son-itiraf',okuma:[parcala(T.son.yangin)]}));
    // 4) o gece 3D: kazanılan davada sayımın ardından köyün sevinci, kaybedilende öfkeli kalabalık ve sonra sayım. Açılamazsa sayımla biter
    const sayim=son=>()=>kagitBolum([el('h2',{yazi:m.baslik}),
      el('p',{yazi:doldur(T.son.sayim,{kurtulan:(d.kurtulanlar||[]).length,olen:d.olenler.length,gun:b.gun})})],{karart:.7,son});
    if(koyGecesi) import('../koy3d/index.js').catch(()=>{}); // kâğıtlar okunurken kod insin
    const gece=secenek=>()=>{
      okuyucuSus(); ortam('yok',{gecis:1}); katman.replaceChildren();
      koyGecesi(dava,secenek);
    };
    if(!koyGecesi) bolumler.push(sayim(true));
    else if(b.kazandi) bolumler.push(sayim(false),gece({olmazsa(){bolumler.push(sayim(true)); ilerle();}}));
    else bolumler.push(gece({bitince:()=>ilerle(),olmazsa:()=>ilerle()}),sayim(true));
    let i=1;
    const ilerle=()=>{ const f=bolumler[i++]; if(f) karart(async()=>{ await dunyaHazir(); return f(); }); };
    function kagitBolum(icerik,{karart:kr=.7,sinif='',son=false,okuma=null}={}){
      okuyucuSus();
      ortam('kayip',{gecis:2});
      dunya().odada('kagit',{isik:1-kr*.7});
      const dug=son?[dugme(T.son.yeniden,()=>{d=null; menuyeDon(true);},'ana'),dugme(T.son.menu,()=>{d=null; menuyeDon(false);})]
        :[dugme(T.son.devam,()=>ilerle(),'ana')];
      katman.replaceChildren(el('div',{sinif:'kagit-ekran belir'},el('div',{sinif:'giris-kagit son-kagit '+sinif},...icerik),el('div',{sinif:'dugme-sira sinema-secim-sira'},...dug)));
      katman.querySelector('.dugme')?.focus({preventScroll:true});
      if(okuma) okut(okuma,{gecikme:800});
    }
    function kayipBolum(id,j){
      okuyucuSus();
      ortam('kayip',{gecis:2});
      const kisi=koy.kisiler[id];
      const altyazi=el('p',{sinif:'altyazi'});
      const ileri=dugme(T.son.atla,()=>ilerle());
      katman.replaceChildren(el('div',{sinif:'son-ust'},el('p',{sinif:'kucuk',yazi:T.defter.olenler+` · ${j+1}/${d.olenler.length}`}),el('p',{sinif:'ad',yazi:ad(id)})),
        el('div',{sinif:'sorgu-bosluk'}),el('div',{sinif:'son-alt'},altyazi,el('div',{sinif:'dugme-sira sinema-secim-sira'},ileri)));
      if(K[id]?.kayip) setTimeout(()=>{ if(altyazi.isConnected){ altyazi.textContent=K[id].kayip; okut([parcala(K[id].kayip)]); } },1500);
      return dunya().olayYeri.kayip({kisi:id,mekan:kisi.kayip?.mekan??kisi.ev,esya:kisi.esyalar[0],
        bekleyenler:(kisi.kayip?.bekleyenler||[]).filter(x=>!oluMu(d,x)),bitti:()=>{ileri.textContent=T.son.devam; ileri.classList.add('ana');}});
    }
    bolumler[0]();
  }

  return {baslat,devam,foto:()=>foto,durum:()=>d,ekran:()=>sahneAdi,birak,ekranTemizle,
    /** Menüden dönünce olay yeri baştan kurulur */
    yenidenAc(){ ust(); return fotografEkrani(); }};
}
