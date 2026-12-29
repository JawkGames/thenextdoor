// Oyunun kuralları (OYUN.md). Saf ve belirlenimci: aynı tohum ve aynı hamleler birebir aynı oyunu verir.
// Ekran, metin ve ses bilmez; yalnız kimlik ve anahtar döndürür.
//
//   const d0 = tekBaslat({tohum, zorluk}, koy);         // düz veri (kayda olduğu gibi girer)
//   tekBul(d, nesneId)             → durum               // fotoğrafta bir eşya bulundu
//   tekCagir(d, kisi, koy)         → durum               // köylüyü sorgu odasına çağır (günlük hakkı yer)
//   tekSor(d, kisi, soru, koy)     → {durum, ifade}      // çağrılmış köylüye sor: {tur:'nerede'} | {tur:'kimin', nesne}
//   tekHamle(d, tas, kisi, koy)    → durum               // taşı bir kişinin kartına bırak (kisi null: geri al)
//   tekTebesir(d, taraflar, koy)   → durum               // köyü ikiye böl: {kisi: 'sol'|'sag'} ya da null
//   tekGece(d, koy)                → durum               // gün biter, gece çözülür, sabah telgrafı yazılır
//   tekHukum(d, kisi, koy)         → durum               // suçla: oyun biter
//
// Gerçek (katil ve listesi) durumda saklanmaz; tohumdan her seferinde yeniden kurulur (tekGercek).
//
// Katilin listesi: yedi kapı. İlk isim oyun başlamadan ölmüştür. Katil her gece sıradaki kapıya gider; kapıdan
// eli boş dönse de (hedef karakoldaysa, kapıda jandarma varsa) bir sonraki gece listedeki sonraki isme geçer.
// Yola hiç çıkamadıysa (kendisi gözaltında, kapısında jandarma var ya da tebeşir çizgisi önünü kesti) sıra değişmez.
// Her saldırının ardından olay yerine sıradaki ismin bir eşyasını bırakır (imza).
//
// Defterin elemesi sağlamdır: bir kişi ancak gecenin sonucunu hiçbir hedefle açıklayamıyorsa elenir (gozlemSuz).
// Gerçek gece de defter de aynı işlevle (geceSonucu) çözülür; bu yüzden defter asıl katili hiçbir zaman eleyemez.
import {rng} from '../cekirdek/rastgele.js';
import {ESYA} from './esyalar.js';

export const TEK_SURUM=2;
export const TEK_AYAR=Object.freeze({
  gunSayisi:7,          // son gün gece yok: hüküm verilir
  // Taşların açılma sırası tepsideki fiziksel konumlarına da uygulanır.
  taslar:{kelepce:1,sapka:2,tebesir:3,buyutec:4,'arama-izni':5},
  zorluk:{
    // cagri: günde kaç köylü çağrılır · sasirtma: olay yerinde imzadan başka kaç eşya olur
    // belirginImza: imzanın tek kişide bulunan bir eşya olma olasılığı · bilgi: köylülerin birbirinin malını tanıma çarpanı
    // olumSiniri: sabır göstergesi ve son gün kararsızlık sonucu; dava erken kesilmez.
    // bilen / yonlendiren: (varsa) köylünün bir eşyanın sahibini bilme ve "onu şu bilir" diye yönlendirme olasılığı
    acemi:{cagri:7,sasirtma:1,belirginImza:.85,bilgi:.85,olumSiniri:5,bilen:.40,yonlendiren:.25},
    dedektif:{cagri:5,sasirtma:2,belirginImza:.25,bilgi:.7,olumSiniri:3},
  },
  katilSasirtma:.25,    // şaşırtmaca eşyalardan biri katilin olabilir (o da oradan geçmiştir)
  // Kullanılınca dinlenen taşlar: kaç gün sonra yeniden kullanılır (nöbetçi, arama ve parmak izi 1 gün)
  dinlenme:{sapka:1,'arama-izni':1,buyutec:1},
});
// Taşlar geliş gününe göre sıralı: masadaki tepside de bu sırayla dururlar (gün değişince yerleri de değişir)
export const TASLAR=Object.freeze(Object.keys(TEK_AYAR.taslar).sort((a,b)=>TEK_AYAR.taslar[a]-TEK_AYAR.taslar[b]));
export const ZORLUKLAR=Object.freeze(Object.keys(TEK_AYAR.zorluk));

/* ---------------- tohumlu yardımcılar ---------------- */
const karma=s=>{let h=2166136261; for(const c of String(s)){h^=c.charCodeAt(0); h=Math.imul(h,16777619);} return h>>>0;};
const zar=(...e)=>rng(karma(e.join('|')));
function karistir(l,r){const a=[...l]; for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a;}
export const zorlukAyari=z=>TEK_AYAR.zorluk[z]??TEK_AYAR.zorluk.acemi;

/* ---------------- eşyalar: ortak ve ayırt edici ---------------- */
// Ortak nesne: birden çok kişinin eşyasının bıraktığı aynı iz (kırmızı yün ipi, çarık izi...). Anahtarı izdir,
// sahipleri o izi bırakabilen herkestir. Ayırt edici nesne: tek sahibi olan eşya; anahtarı yine izdir.
export function esyaHaritasi(koy){
  const izSahip={};
  for(const [id,k] of Object.entries(koy.kisiler)) for(const e of k.esyalar||[]){const iz=ESYA[e]?.iz??e; (izSahip[iz]??=new Set()).add(id);}
  const nesne=(kisi,esya)=>{
    const iz=ESYA[esya]?.iz??esya, s=[...izSahip[iz]].sort();
    return {anahtar:iz,ortak:s.length>1,sahipler:s.length>1?s:[kisi]};
  };
  return {nesne};
}

/* ---------------- köylü kimin malını tanır ---------------- */
// Tohumdan bağımsızdır: köy her oyunda aynı köydür, oyuncu kimin kimi tanıdığını oyun oyun öğrenir.
// Yakınlar (aynı ev, aynı iş yeri, herhangi bir ilişki) birbirinin malını hep tanır. Gerisi bilenin
// çevresine bağlıdır: dedikoducu, bakkal, muhtar çok kişiyi tanır; korkak ve içine kapanık az.
const BILGI_MIZAC={dedikoducu:.9,kurnaz:.68,sakin:.52,gururlu:.46,sert:.42,saf:.42,ofkeli:.38,korkak:.3};
const BILGI_MESLEK={bakkal:.22,muhtar:.2,ebe:.2,imam:.18,terzi:.15,jandarma:.15,cerci:.1,kahya:.1,degirmenci:.1,demirci:.1,ogretmen:.08};
export function bilgiPuani(kisi,koy){
  const k=koy.kisiler[kisi];
  return Math.min(.97,(BILGI_MIZAC[k.mizac]??.4)+(BILGI_MESLEK[k.meslek]??0));
}
export function yakinMi(a,b,koy){
  const A=koy.kisiler[a], B=koy.kisiler[b];
  if(A.ev===B.ev) return true;
  if(A.is&&(A.is===B.is||A.is===B.ev)) return true; // konakta çalışan konak halkını tanır
  if(B.is&&B.is===A.ev) return true;
  return koy.iliskiler.some(i=>i.kimden===a&&i.kime===b);
}
export function tanir(bilen,sahip,koy,zorluk){
  if(bilen===sahip||yakinMi(bilen,sahip,koy)) return true;
  return (karma('tanir|'+bilen+'|'+sahip)%1000)/1000<bilgiPuani(bilen,koy)*zorlukAyari(zorluk).bilgi;
}

/* ---------------- gerçek ---------------- */
export function tekGercek(d,koy){
  const ids=Object.keys(koy.kisiler).sort();
  const r=zar(d.tohum,'tek','gercek');
  const l=karistir(ids,r);
  // sira[0] oyundan önceki gece öldü; sira[n] n. gecenin hedefi; sira[7] son sabahki imzanın sahibi
  return {katil:l[0],sira:l.slice(1,TEK_AYAR.gunSayisi+2)};
}
const olu=(d,id)=>d.olenler.some(o=>o.kisi===id);
const kurtuldu=(d,id)=>(d.kurtulanlar||[]).some(o=>o.kisi===id);
export const oluMu=olu;
export const kurtulduMu=kurtuldu;
export const canlilar=(d,koy)=>Object.keys(koy.kisiler).sort().filter(id=>!olu(d,id));
// Katilin kaç kapıya gittiği: ölenler ve kapısından dönülenler.
const siraNo=d=>d.olenler.length+(d.kurtulanlar||[]).length;
// Katilin bu geceki hedefi (oyuncu bunu bilmez; imzadan bulur).
export const tekHedef=(d,koy)=>tekGercek(d,koy).sira[siraNo(d)]??null;

/* ---------------- olay yeri ---------------- */
// Saldırıya uğrayanın evi. Orada: sıradaki ismin bir eşyası (imza) ve oradan geçmiş köylülerin düşürdükleri (şaşırtmaca).
// d: saldırı işlendikten sonraki durum (kişi ölenlere ya da kurtulanlara yazılmış olmalı).
function sahneKur(d,koy,kisi,gun,olum){
  const {katil,sira}=tekGercek(d,koy), A=zorlukAyari(d.zorluk), H=esyaHaritasi(koy);
  const r=zar(d.tohum,'tek','sahne',gun,kisi);
  const kayip=new Set(d.sahneler.flatMap(s=>s.nesneler.map(n=>n.dusuren+'|'+n.esya)));
  const esyalari=k=>(koy.kisiler[k].esyalar||[]).filter(e=>!kayip.has(k+'|'+e));
  const sonraki=sira[siraNo(d)]??null;
  const nesneler=[];
  if(sonraki){
    const l=esyalari(sonraki).map(e=>({e,n:H.nesne(sonraki,e)}));
    const belirgin=l.filter(x=>!x.n.ortak), ortak=l.filter(x=>x.n.ortak);
    const istek=r()<A.belirginImza?belirgin:ortak;
    const havuz=istek.length?istek:l;
    if(havuz.length){const x=havuz[Math.floor(r()*havuz.length)]; nesneler.push({...x.n,esya:x.e,dusuren:sonraki,tur:'imza'});}
  }
  // Şaşırtmaca: oradan geçmiş biri (ölü değil, korumada değil, ev sahibi değil, sıradaki değil).
  // Bir kişi oyun boyunca en çok bir kez düşürür; böylece sırası gelince imza olacak bir eşyası hep kalır.
  const dusurmus=new Set(d.sahneler.flatMap(s=>s.nesneler.filter(n=>n.tur==='sasirtma').map(n=>n.dusuren)));
  const uygun=k=>!olu(d,k)&&!kurtuldu(d,k)&&k!==kisi&&k!==sonraki&&!dusurmus.has(k)&&esyalari(k).length>0;
  const adaylar=karistir(Object.keys(koy.kisiler).sort().filter(k=>uygun(k)&&k!==katil),r);
  if(uygun(katil)&&r()<TEK_AYAR.katilSasirtma) adaylar.unshift(katil);
  for(const k of adaylar){
    if(nesneler.filter(n=>n.tur==='sasirtma').length>=A.sasirtma) break;
    // sıradakinin de sahibi olduğu ortak nesne şaşırtmaca olmaz (imzayla karışır); aynı nesne iki kez konmaz
    const l=esyalari(k).map(e=>({e,n:H.nesne(k,e)})).filter(x=>!sonraki||!x.n.sahipler.includes(sonraki))
      .filter(x=>!nesneler.some(n=>n.anahtar===x.n.anahtar));
    if(!l.length) continue;
    const x=l[Math.floor(r()*l.length)];
    nesneler.push({...x.n,esya:x.e,dusuren:k,tur:'sasirtma'});
  }
  const YONTEM=['bicak','darbe','bogma'];
  return {gun,kisi,olum,mekan:koy.kisiler[kisi].ev,yontem:olum?YONTEM[Math.floor(r()*YONTEM.length)]:null,
    nesneler:karistir(nesneler,r).map((n,i)=>({...n,id:`n${gun}-${i}`}))};
}

/* ---------------- başlangıç ---------------- */
const bosHamle=()=>({kelepce:null,sapka:null,'arama-izni':null,buyutec:null,tebesir:null});
export function tekBaslat({tohum,zorluk='acemi'},koy){
  const z=TEK_AYAR.zorluk[zorluk]?zorluk:'acemi';
  let d={surum:TEK_SURUM,tohum,zorluk:z,gun:1,bitti:null,
    olenler:[],kurtulanlar:[],sahneler:[],cagrilan:[],cagriKalan:zorlukAyari(z).cagri,hamleler:bosHamle(),
    telgraflar:[],ifadeler:[],elenen:{},hedef:null,bulunan:[],ortuAcilan:[]};
  const ilk=tekGercek(d,koy).sira[0];
  d={...d,olenler:[{kisi:ilk,gece:0}],elenen:{[ilk]:'oldu'}};
  d={...d,sahneler:[sahneKur(d,koy,ilk,1,true)]};
  return {...d,telgraflar:[{gun:1,satirlar:[{tur:'olum',kisi:ilk},{tur:'sahne',kisi:ilk,olum:true}],temizlenen:[],kalan:supheliler(d,koy).length}]};
}

/* ---------------- yardımcılar ---------------- */
export const supheliler=(d,koy)=>canlilar(d,koy).filter(id=>!d.elenen[id]);
export const sonSahne=d=>d.sahneler[d.sahneler.length-1]??null;
export const dinleniyorMu=(d,tas)=>(d.dinlenme?.[tas]??0)>d.gun;
export const tasAcikMi=(d,tas)=>d.gun>=TEK_AYAR.taslar[tas]&&d.gun<TEK_AYAR.gunSayisi&&!dinleniyorMu(d,tas);
export const sonGunMu=d=>d.gun>=TEK_AYAR.gunSayisi;
export const gunlukCagri=d=>zorlukAyari(d.zorluk).cagri;
/** Sürüm değiştiğinde kayıttaki günlük hakkı yeni sınıra getir; kullanılmış hakları geri verme. */
export const cagriHakkiGuncelle=d=>({...d,cagriKalan:Math.max(0,gunlukCagri(d)-new Set(d.cagrilan).size)});
export const olumSiniri=d=>zorlukAyari(d.zorluk).olumSiniri;
function hata(m){throw new Error(m);}
const bittiMi=d=>{if(d.bitti) hata('Oyun bitti');};

/* ---------------- gündüz: fotoğrafta arama ---------------- */
// Fotoğrafta bulunan nesneler (sorulabilecek olanlar): yalnız son olay yerininkiler.
export const bulunanlar=d=>(sonSahne(d)?.nesneler||[]).filter(n=>(d.bulunan||[]).includes(n.id));
export function tekBul(d,id){
  bittiMi(d);
  if(!(sonSahne(d)?.nesneler||[]).some(n=>n.id===id)) hata('Bu fotoğrafta yok: '+id);
  if((d.bulunan||[]).includes(id)) return d;
  return {...d,bulunan:[...(d.bulunan||[]),id]};
}

// Body narration is a per-scene fact in the normal save, not an audio
// flag which is lost whenever the photograph or web page is reopened.
const ortuKimligi=s=>s?.olum?`${s.gun}:${s.kisi}:${s.mekan}`:null;
export const ortuAcildiMi=(d,s=sonSahne(d))=>Boolean(ortuKimligi(s)&&(d.ortuAcilan||[]).includes(ortuKimligi(s)));
export function tekOrtuAc(d){
  bittiMi(d);const k=ortuKimligi(sonSahne(d));if(!k||ortuAcildiMi(d))return d;
  return {...d,ortuAcilan:[...(d.ortuAcilan||[]),k]};
}

/* ---------------- gündüz: çağırma ve sorular ---------------- */
export const cagrilabilir=(d,kisi,koy)=>!d.bitti&&!!koy.kisiler[kisi]&&!olu(d,kisi)&&(d.cagrilan.includes(kisi)||d.cagriKalan>0);
// Köylüyü odaya alır. Aynı gün yeniden çağırmak hak yemez (yeni bulunan bir eşyayı sormak için).
export function tekCagir(d,kisi,koy){
  bittiMi(d);
  if(!koy.kisiler[kisi]||olu(d,kisi)) hata('Çağrılamaz: '+kisi);
  if(d.cagrilan.includes(kisi)) return d;
  if(d.cagriKalan<=0) hata('Bugün çağırma hakkı kalmadı');
  return {...d,cagrilan:[...d.cagrilan,kisi],cagriKalan:d.cagriKalan-1};
}
const ayniSoru=(i,gun,kisi,soru)=>i.gun===gun&&i.kisi===kisi&&i.tur===soru.tur&&(soru.tur!=='kimin'||i.nesne===soru.nesne);
export const sorulduMu=(d,kisi,soru)=>d.ifadeler.some(i=>ayniSoru(i,d.gun,kisi,soru));
// Cevaplar. Kimse yalan söylemez; katil de sıradan bir köylü gibi cevap verir (katili sözler değil taşlar bulur).
//   nerede → 'gecti' (o gece olay yerinin önünden geçmiş: orada bir eşyası var) | 'ev' | 'is'
//   kimin  → 'korku'   : benim, ama ben oraya hiç gitmedim → sıradaki kurban bu kişi (deftere hedef diye yazılır)
//            'gecti'   : benim, oradan geçerken düşürmüşüm
//            'yaninda' : bende de var ama benimki yanımda; kimler: aynı şeyin öbür sahipleri
//            'sahip'   : kimler: tanıdığı sahipler
//            'bilmiyor'
// Aynı soru aynı gün ikinci kez sorulursa aynı ifade döner, deftere yeniden yazılmaz.
export function tekSor(d,kisi,soru,koy){
  bittiMi(d);
  if(!d.cagrilan.includes(kisi)) hata('Önce çağır: '+kisi);
  const eski=d.ifadeler.find(i=>ayniSoru(i,d.gun,kisi,soru));
  if(eski) return {durum:d,ifade:eski};
  const s=sonSahne(d);
  let ifade;
  if(soru.tur==='nerede'){
    const k=koy.kisiler[kisi];
    const gecti=!!s&&s.nesneler.some(n=>n.tur==='sasirtma'&&n.dusuren===kisi);
    const iste=!!k.is&&k.is!==k.ev&&zar(d.tohum,'tek','nerede',s?.gun??0,kisi)()<.5;
    ifade={gun:d.gun,kisi,tur:'nerede',cevap:gecti?'gecti':iste?'is':'ev'};
  }else if(soru.tur==='kimin'){
    const n=bulunanlar(d).find(x=>x.id===soru.nesne);
    if(!n) hata('Bulunmamış nesne sorulamaz: '+soru.nesne);
    let cevap, kimler=[];
    if(n.dusuren===kisi) cevap=n.tur==='imza'?'korku':'gecti';
    else if(n.sahipler.includes(kisi)){cevap='yaninda'; kimler=n.sahipler.filter(o=>o!==kisi);}
    else if(yonlendirilen(d,kisi,n.id)){kimler=n.sahipler; cevap='sahip';}      // "o bilir" denen kişi gerçekten bilir
    else if(zorlukAyari(d.zorluk).bilen!=null){
      // Acemi: daha çok doğrudan bilgi, bazen kimin bileceği söylenir
      const A=zorlukAyari(d.zorluk), r=zar(d.tohum,'tek','kimin',d.gun,kisi,n.id)();
      const bilir=r<A.bilen?null:r<A.bilen+A.yonlendiren?bilenBul(d,kisi,n,koy):undefined;
      if(bilir===null){kimler=n.sahipler; cevap='sahip';}
      else if(bilir){kimler=[bilir]; cevap='yonlendir';}
      else cevap='bilmiyor';
    }
    else{kimler=n.sahipler.filter(o=>tanir(kisi,o,koy,d.zorluk)); cevap=kimler.length?'sahip':'bilmiyor';}
    ifade={gun:d.gun,kisi,tur:'kimin',nesne:n.id,anahtar:n.anahtar,cevap,kimler};
  }else hata('Bilinmeyen soru: '+soru.tur);
  let yeni={...d,ifadeler:[...d.ifadeler,ifade]};
  // Eşyası imza olan, sıradaki kurbandır: katil değildir.
  if(ifade.cevap==='korku') yeni={...yeni,hedef:kisi,elenen:yeni.elenen[kisi]?yeni.elenen:{...yeni.elenen,[kisi]:'imza'}};
  return {durum:yeni,ifade};
}
// Son olay yerindeki bulunmuş nesneler hakkında oyuncunun ifadelerden bildiği.
//   {id, anahtar, sahipler:[bilinen sahipler], yaninda:[kendisininki yanında olanlar], durum:'imza'|'sasirtma'|null, kim: düşüren}
export function nesneBilgisi(d){
  return bulunanlar(d).map(n=>{
    const l=d.ifadeler.filter(i=>i.tur==='kimin'&&i.nesne===n.id);
    const sahipler=new Set(), yaninda=new Set();
    let durum=null, kim=null;
    for(const i of l){
      if(i.cevap==='korku'){durum='imza'; kim=i.kisi; sahipler.add(i.kisi);}
      else if(i.cevap==='gecti'){durum='sasirtma'; kim=i.kisi; sahipler.add(i.kisi);}
      else if(i.cevap==='yaninda'){sahipler.add(i.kisi); yaninda.add(i.kisi); for(const k of i.kimler) sahipler.add(k);}
      else if(i.cevap==='sahip') for(const k of i.kimler) sahipler.add(k);
    }
    return {id:n.id,anahtar:n.anahtar,sahipler:[...sahipler].sort(),yaninda:[...yaninda].sort(),durum,kim};
  });
}

const yonlendirilen=(d,kisi,nesne)=>d.ifadeler.some(i=>i.tur==='kimin'&&i.nesne===nesne&&i.cevap==='yonlendir'&&i.kimler.includes(kisi));
// Eşyanın sahibini bilebilecek, yaşayan biri: sahibin yakını (aynı ev, iş, ilişki); yoksa onu tanıyan biri
function bilenBul(d,kisi,n,koy){
  const aday=canlilar(d,koy).filter(b=>b!==kisi&&!n.sahipler.includes(b));
  const yakin=aday.filter(b=>n.sahipler.some(o=>yakinMi(b,o,koy))), l=yakin.length?yakin:aday.filter(b=>n.sahipler.some(o=>tanir(b,o,koy,d.zorluk)));
  return l.length?l[Math.floor(zar(d.tohum,'tek','bilen',kisi,n.id)()*l.length)]:undefined;
}

/* ---------------- gündüz: taşlar ---------------- */
// Taşı bırakma kuralları: bir taş günde bir kişiye; kelepçe yalnız bugün çağrılana; kelepçe ile şapka aynı kişiye olmaz;
// korumaya alınmış (kapısından dönülmüş) kişiye taş konmaz.
export function hamleOlur(d,tas,kisi,koy){
  if(d.bitti||!TASLAR.includes(tas)||tas==='tebesir'||!tasAcikMi(d,tas)) return false;
  if(!koy.kisiler[kisi]||olu(d,kisi)||kurtuldu(d,kisi)) return false;
  if(tas==='kelepce'&&!d.cagrilan.includes(kisi)) return false;
  if(tas==='kelepce'&&d.hedef===kisi) return false; // bilinen masum hedefe değil; hedefi bilmek şart değildir
  if(tas==='kelepce'&&d.hamleler.sapka===kisi) return false;
  if(tas==='sapka'&&d.hamleler.kelepce===kisi) return false;
  return true;
}
export function tekHamle(d,tas,kisi,koy){
  bittiMi(d);
  if(kisi==null){ if(!TASLAR.includes(tas)) hata('Bilinmeyen taş: '+tas); return {...d,hamleler:{...d.hamleler,[tas]:null}}; }
  if(!hamleOlur(d,tas,kisi,koy)) hata(`Bu taş buraya konamaz: ${tas} → ${kisi}`);
  return {...d,hamleler:{...d.hamleler,[tas]:kisi}};
}
export function tekTebesir(d,taraflar,koy){
  bittiMi(d);
  if(taraflar==null) return {...d,hamleler:{...d.hamleler,tebesir:null}};
  if(!tasAcikMi(d,'tebesir')) hata('Tebeşir henüz yok');
  const t={};
  for(const id of canlilar(d,koy)){ const v=taraflar[id]; if(v!=='sol'&&v!=='sag') hata('Tarafı belli değil: '+id); t[id]=v; }
  return {...d,hamleler:{...d.hamleler,tebesir:t}};
}

/* ---------------- gece ---------------- */
// Bir gecenin sonucu, katil c ve hedef t varsayılırsa. Gerçek gece de bu işlevle çözülür; defter de aynı işlevle
// eler, bu yüzden ikisi hiç ayrışmaz.
export function geceSonucu(c,t,h,koy){
  const o={olum:null,zorlanan:null,kapi:null,cinsiyet:null,arama:null,parmak:null};
  if(h['arama-izni']) o.arama=h['arama-izni']===c;
  if(h.buyutec) o.parmak=h.buyutec===c;
  if(h.sapka) o.kapi=false;
  if(h.kelepce===c||h.sapka===c||!t) return o;                    // katil yola çıkamadı
  if(h.tebesir&&h.tebesir[c]!==h.tebesir[t]) return o;            // kolluk: katil öbür yakaya geçemedi
  if(h.kelepce===t){o.zorlanan=t; return o;}                     // hedef karakolda: boş evinin kapısı zorlanır
  if(h.sapka===t){o.kapi=true; o.cinsiyet=koy.kisiler[c].cinsiyet; return o;} // jandarma kapıda: gelen görülür
  o.olum=t; return o;
}
const ayni=(a,b)=>Object.keys(a).every(k=>a[k]===b[k]);
// Gözleme uyan şüpheliler: c için gözlemi veren bir hedef t varsa c kalır.
export function gozlemSuz(adaylar,hedefAdaylari,h,gozlem,koy){
  return adaylar.filter(c=>hedefAdaylari.some(t=>t!==c&&ayni(geceSonucu(c,t,h,koy),gozlem)));
}

export function tekGece(d,koy){
  bittiMi(d);
  if(sonGunMu(d)) return tekBitir(d,koy);
  const {katil}=tekGercek(d,koy), t=tekHedef(d,koy), h=d.hamleler;
  const g=geceSonucu(katil,t,h,koy);
  const gun=d.gun+1;
  const satirlar=[];
  const dinlenme={...(d.dinlenme||{})};
  for(const [tas,g] of Object.entries(TEK_AYAR.dinlenme)) if(h[tas]) dinlenme[tas]=gun+g;      // kullanılan taş dinlenir
  let yeni={...d,gun,cagrilan:[],cagriKalan:gunlukCagri(d),hamleler:bosHamle(),dinlenme};
  if(h.kelepce) satirlar.push({tur:'kelepce',kisi:h.kelepce});
  const saldiri=g.olum||g.zorlanan||(g.kapi?h.sapka:null); // katilin gittiği kapı (gitmediyse null)
  if(g.olum){
    yeni={...yeni,olenler:[...yeni.olenler,{kisi:g.olum,gece:d.gun}]};
    satirlar.push({tur:'olum',kisi:g.olum,...(h.tebesir?{taraf:h.tebesir[g.olum]}:{})});
  }else satirlar.push({tur:'olumYok'});
  if(g.zorlanan){
    yeni={...yeni,kurtulanlar:[...yeni.kurtulanlar,{kisi:g.zorlanan,gece:d.gun,nasil:'kelepce'}]};
    satirlar.push({tur:'zorlanan',kisi:g.zorlanan});
  }
  if(h.sapka) satirlar.push({tur:'kapi',kisi:h.sapka,calindi:g.kapi,cinsiyet:g.cinsiyet});
  if(g.kapi) yeni={...yeni,kurtulanlar:[...yeni.kurtulanlar,{kisi:h.sapka,gece:d.gun,nasil:'sapka'}]};
  if(h['arama-izni']) satirlar.push({tur:'arama',kisi:h['arama-izni'],bulundu:g.arama});
  if(h.buyutec) satirlar.push({tur:'parmak',kisi:h.buyutec,eslesti:g.parmak});
  if(h.tebesir&&!saldiri) satirlar.push({tur:'tebesir'});
  if(!saldiri&&!h.tebesir&&(h.kelepce||h.sapka)) satirlar.push({tur:'kimildamadi'});
  // Defter: gözleme uymayan şüpheliler elenir. Oyuncu sıradaki kurbanı öğrendiyse (imzanın sahibi) hedef odur;
  // öğrenmediyse yaşayan herkes hedef olabilir (korumaya alınanlar dışında: katil dönüp onlara gitmez).
  const once=supheliler(d,koy);
  const hedefAdaylari=d.hedef&&!olu(d,d.hedef)?[d.hedef]:canlilar(d,koy).filter(k=>!kurtuldu(d,k));
  const kalan=new Set(gozlemSuz(once,hedefAdaylari,h,g,koy));
  const elenen={...d.elenen};
  for(const k of once) if(!kalan.has(k)) elenen[k]='gece';
  if(g.olum) elenen[g.olum]='oldu';
  if(g.zorlanan) elenen[g.zorlanan]='kurtuldu';
  if(g.kapi) elenen[h.sapka]='kurtuldu';
  yeni={...yeni,elenen,hedef:saldiri?null:d.hedef};
  if(saldiri){
    yeni={...yeni,sahneler:[...yeni.sahneler,sahneKur(yeni,koy,saldiri,gun,!!g.olum)]};
    satirlar.push({tur:'sahne',kisi:saldiri,olum:!!g.olum});
  }
  if(g.parmak) yeni={...yeni,bitti:{kazandi:true,neden:'parmak',gun,katil}};

  const temizlenen=once.filter(k=>!kalan.has(k)&&k!==g.olum&&k!==saldiri);
  return {...yeni,telgraflar:[...yeni.telgraflar,{gun,satirlar,temizlenen,kalan:supheliler(yeni,koy).length}]};
}

/* ---------------- hüküm ve son ---------------- */
export function tekHukum(d,kisi,koy){
  bittiMi(d);
  if(!koy.kisiler[kisi]||olu(d,kisi)) hata('Suçlanamaz: '+kisi);
  const {katil}=tekGercek(d,koy);
  return {...d,bitti:{kazandi:kisi===katil,neden:'hukum',gun:d.gun,secilen:kisi,katil}};
}
// Son gün hüküm vermeden biterse katil kaçar.
export function tekBitir(d,koy){
  bittiMi(d);
  return {...d,bitti:{kazandi:false,neden:d.olenler.length>=olumSiniri(d)?'dagildi':'kacti',gun:d.gun,katil:tekGercek(d,koy).katil}};
}
// Oyun sonu özeti: katil, listesi, kim öldü, kim kurtuldu.
export function tekOzet(d,koy){
  const {katil,sira}=tekGercek(d,koy);
  return {katil,sira,olenler:d.olenler.map(o=>o.kisi),kurtulanlar:(d.kurtulanlar||[]).map(o=>o.kisi),
    siradaki:tekHedef(d,koy),gun:d.gun,kazandi:!!d.bitti?.kazandi,neden:d.bitti?.neden??null};
}
