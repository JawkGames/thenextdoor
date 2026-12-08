// Müfettişin masası (tam tepeden): köylülerin fotoğraf kartları masaya dizilidir, solda keçeli tepside müfettişin
// taşları (kelepçe...) durur, ölenlerin kartları sağdaki kutuya atılır. Oyun kuralı bilmez; yalnız gösterir ve
// oyuncunun hareketini bildirir (karta tıklama, taşı karta bırakma).
//   masaKur({kisiler:[{id,ad,canli,tiklanir,geldi,isaret,rozetler,sinif}], tikla(id), tasBirak(tas,id), tasTikla(tas),
//            taslar:[{ad,etkin,secili,ipucu,kabul(k)}], anahtar, ust:[öğe], alt:[öğe], ses(ad)}) → kök öğe
// Taş iki yolla konur: sürükleyip karta bırakılır ya da taşa tıklanır (tasTikla), sonra karta tıklanır.
// Kartlar sürüklenir; bırakılınca görünmez karelerin en yakınına oturur (dolu kareyle yer değiştirir). Yerleşim
// tarayıcıda oyun başına saklanır (anahtar). Fare kartın üstünde gezerken kart oyuncuya doğru kalkar.
import {gorselYolu} from '../platform/gorseller.js';
import {azHareket} from '../platform/tercih.js';
import {el} from './yardim.js';

// Masa resminin (varliklar/gorsel/masa/masa.webp) ölçüsü ve üstündeki bölgeler (resim pikseli)
export const MASA={w:1672,h:941,
  lamba:{x:150,y:22},                    // gaz lambasının alevi (ışığın kaynağı)
  alan:{x:212,y:172,w:985,h:742},        // kartların dizildiği boş ahşap
  tepsi:{x:44,y:236,w:108,h:626},        // soldaki keçeli tepsi
  kutu:[{x:1256,y:428,w:364,h:262},{x:1250,y:142,w:362,h:240}]}; // ölenler: önce kutunun içi, dolunca kapağı
const KART_ORAN=303/366; // kisi-karti.png

// n kart için kare düzeni: en büyük kartı veren sütun sayısı
export function izgaraKur(n,alan=MASA.alan){
  let en=null;
  for(let s=2;s<=12;s++){
    const r=Math.ceil(n/s), cw=alan.w/s, ch=alan.h/r, w=Math.min(cw*.86,ch*.9*KART_ORAN);
    if(!en||w>en.w+.5) en={sutun:s,satir:r,cw,ch,w,h:w/KART_ORAN};
  }
  const kareler=[];
  for(let i=0;i<en.sutun*en.satir;i++) kareler.push({x:alan.x+(i%en.sutun+.5)*en.cw,y:alan.y+(Math.floor(i/en.sutun)+.5)*en.ch});
  return {...en,kareler};
}
// Tebeşir çizgisi: masanın ortasından yukarıdan aşağı. Sütun sayısı tekse ortadaki sütun kapanır (kart konamaz);
// kapanınca yer yetmezse ızgara bir satır büyütülür.
export function cizgiliIzgara(n,alan=MASA.alan){
  let iz=izgaraKur(n,alan);
  for(let ek=0;ek<8;ek++){
    const kapali=new Set();
    if(iz.sutun%2===1) iz.kareler.forEach((k,i)=>{if(i%iz.sutun===(iz.sutun-1)/2) kapali.add(i);});
    if(iz.kareler.length-kapali.size>=n) return {iz,kapali};
    iz=izgaraKur(n+iz.satir*(ek+1),alan);
  }
  return {iz,kapali:new Set()};
}
// Bir karenin çizgiye göre yanı
export const kareTarafi=(iz,i)=>(i%iz.sutun)<iz.sutun/2?'sol':'sag';
// Bir noktaya en yakın kare (sıra numarası); kapalı kareler atlanır
export const enYakinKare=(kareler,x,y,kapali=null)=>kareler.reduce((e,k,i)=>{if(kapali?.has(i)) return e; const u=(k.x-x)**2+(k.y-y)**2; return u<e.u?{i,u}:e;},{i:0,u:Infinity}).i;
// Saklanan yerleşimi bugünkü kişilere uydurur: geçersiz ya da çakışan kareler atılır, yeri olmayan ilk boş kareye konur
export function yerlesimKur(idler,kareSayisi,saklanan={},kapali=new Set()){
  const yer={}, dolu=new Set(kapali);
  for(const id of idler){ const k=saklanan?.[id]; if(Number.isInteger(k)&&k>=0&&k<kareSayisi&&!dolu.has(k)){yer[id]=k; dolu.add(k);} }  let bos=0;
  for(const id of idler){ if(yer[id]!=null) continue; while(dolu.has(bos)) bos++; yer[id]=bos; dolu.add(bos); }
  return yer;
}

const karma=s=>{let h=2166136261; for(const c of String(s)){h^=c.charCodeAt(0); h=Math.imul(h,16777619);} return (h>>>0)/4294967296;};
const oku=a=>{try{return JSON.parse(localStorage.getItem(a)||'null')||{};}catch{return {};}};
const yaz=(a,v)=>{try{localStorage.setItem(a,JSON.stringify(v));}catch{/* depo yoksa yerleşim yalnız bu ekranda kalır */}};
const yuzde=(v,t)=>(v/t*100).toFixed(3)+'%';

// Masanın o anki dizilişi (sorgu odasındaki masa bunu perspektife yatırır): kartların kart alanındaki yeri (0..1) ve ölenler.
export function masaOzeti({kisiler,anahtar=null,cizgi=false}){
  const canlilar=kisiler.filter(k=>k.canli);
  const {iz,kapali}=cizgi?cizgiliIzgara(Math.max(kisiler.length,1)):{iz:izgaraKur(Math.max(kisiler.length,1)),kapali:new Set()};
  const yer=yerlesimKur(canlilar.map(k=>k.id),iz.kareler.length,anahtar?oku(anahtar):{},kapali);
  return {kartlar:canlilar.map(k=>{const c=iz.kareler[yer[k.id]]; return {id:k.id,u:(c.x-MASA.alan.x)/MASA.alan.w,v:(c.y-MASA.alan.y)/MASA.alan.h,gen:iz.w/MASA.alan.w,soluk:!!k.soluk};}),
    oluler:kisiler.filter(k=>!k.canli).map(k=>k.id)};
}

export function masaKur({kisiler,tikla,tasBirak,tasTikla=null,taslar=[],anahtar=null,ust=[],alt=[],cizgi=false,tarafBildir=null,rozetTikla=null,belir=true,ses=()=>{}}){
  const kok=el('div',{sinif:'masa'+(azHareket?' az-hareket':'')});
  kok.style.backgroundImage=`url("${gorselYolu('masa/masa')}")`;
  const canlilar=kisiler.filter(k=>k.canli), oluler=kisiler.filter(k=>!k.canli);
  const {iz,kapali}=cizgi?cizgiliIzgara(Math.max(kisiler.length,1)):{iz:izgaraKur(Math.max(kisiler.length,1)),kapali:new Set()};
  const yer=yerlesimKur(canlilar.map(k=>k.id),iz.kareler.length,anahtar?oku(anahtar):{},kapali);
  const taraflariBildir=()=>tarafBildir?.(Object.fromEntries(Object.entries(yer).map(([id,i])=>[id,kareTarafi(iz,i)])));
  const kartlar=new Map(); // id -> {k, oge}
  const cerceve=gorselYolu('masa/kisi-karti');

  // Gaz lambası sol üstte: her nesnenin gölgesi lambadan öteye düşer, uzaklaştıkça uzar; nesne lambaya yakınsa daha aydınlıktır
  const isikla=(oge,x,y)=>{
    const dx=x-MASA.lamba.x, dy=y-MASA.lamba.y, u=Math.hypot(dx,dy)||1, boy=.14+u/MASA.w*.62;
    oge.style.setProperty('--gx',(dx/u*boy).toFixed(3)+'cqw'); oge.style.setProperty('--gy',(dy/u*boy).toFixed(3)+'cqw');
    oge.style.setProperty('--par',(1.2-Math.min(1,u/MASA.w)*.3).toFixed(3));
  };
  const konumla=(oge,x,y,w)=>{oge.style.left=yuzde(x,MASA.w); oge.style.top=yuzde(y,MASA.h); if(w) oge.style.width=yuzde(w,MASA.w); isikla(oge,x,y);};
  const kareyeKoy=(id)=>{const c=iz.kareler[yer[id]]; konumla(kartlar.get(id).oge,c.x,c.y);};

  function kartKur(k){
    const img=el('img',{sinif:'yuz',ozellik:{src:gorselYolu('portre/'+k.id),alt:'',draggable:'false',decoding:'async'}});
    const oge=el('div',{sinif:'masa-kart'+(k.canli?'':' olu')+(k.tiklanir?' cagrilir':'')+(k.geldi?' geldi':'')+(k.alinir?' alinir':'')+(k.iceride?' iceride':'')+(k.sinif?' '+k.sinif:''),
      ozellik:{role:'button',tabindex:k.canli?'0':null,'aria-label':k.etiket||k.ad,'aria-disabled':k.tiklanir||k.alinir?null:'true','data-kisi':k.id}},
      el('div',{sinif:'ic'},img,el('img',{sinif:'cerceve',ozellik:{src:cerceve,alt:'',draggable:'false'}}),
        el('span',{sinif:'ad',yazi:k.ad}),
        k.durum?el('span',{sinif:'durum',yazi:k.durum}):null,
        k.isaret?el('span',{sinif:'damga '+k.isaret.sinif,yazi:k.isaret.yazi}):null,
        k.iceride?el('img',{sinif:'kelepceli',ozellik:{src:gorselYolu('masa/kelepce'),alt:'',draggable:'false'}}):null,
        k.rozetler?.length?el('div',{sinif:'rozetler'},...k.rozetler.map(r=>{
          const b=el('img',{sinif:'rozet',ozellik:{src:gorselYolu('masa/'+r.ad),alt:r.ipucu||'',title:r.ipucu||null,draggable:'false'}});
          b.addEventListener('pointerdown',e=>e.stopPropagation());
          b.addEventListener('click',e=>{e.stopPropagation(); rozetTikla?.(r.ad,k.id);});
          return b;})):null));
    if(k.canli&&k.ozet?.length) oge.append(el('div',{sinif:'ozet',ozellik:{role:'tooltip'}},el('b',{yazi:k.ad}),...k.ozet.map(y=>el('p',{yazi:y}))));
    oge.style.setProperty('--egim',((karma(k.id)-.5)*5).toFixed(2)+'deg');
    return oge;
  }

  for(const k of canlilar){
    const oge=kartKur(k); kartlar.set(k.id,{k,oge}); konumla(oge,0,0,iz.w); kareyeKoy(k.id); kok.append(oge);
    if(k.tiklanir) oge.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){e.preventDefault(); tikla(k.id);} });
    surukle(oge,k);
  }
  // Ölenler kutuda: küçük, yan yana, üst üste binerek
  oluler.forEach((k,i)=>{
    const b=MASA.kutu[Math.min(MASA.kutu.length-1,Math.floor(i/8))], j=i%8, w=84;
    const oge=kartKur(k);
    konumla(oge,b.x+50+(j%4)*(b.w-100)/3,b.y+b.h*(j<4?.3:.72),w);
    oge.style.setProperty('--egim',((karma(k.id)-.5)*22).toFixed(1)+'deg');
    kok.append(oge);
  });

  // Fare kartın üstünde gezerken kart fareye doğru eğilir (kalkma CSS'te)
  function egim(oge,e){
    if(azHareket) return;
    const r=oge.getBoundingClientRect(), px=(e.clientX-r.left)/r.width-.5, py=(e.clientY-r.top)/r.height-.5;
    oge.style.setProperty('--rx',(-py*14).toFixed(1)+'deg'); oge.style.setProperty('--ry',(px*16).toFixed(1)+'deg');
  }
  const masaNoktasi=e=>{const r=kok.getBoundingClientRect(); return {x:(e.clientX-r.left)/r.width*MASA.w,y:(e.clientY-r.top)/r.height*MASA.h};};

  function surukle(oge,k){
    let bas=null;
    oge.addEventListener('pointermove',e=>{ if(!bas) egim(oge,e); });
    oge.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse'&&!bas) ses('kart-ustu');
      oge.classList.toggle('ozet-asagi',oge.getBoundingClientRect().top<kok.getBoundingClientRect().height*.3); });
    oge.addEventListener('pointerleave',()=>{oge.style.removeProperty('--rx'); oge.style.removeProperty('--ry');});
    oge.addEventListener('pointerdown',e=>{
      if(e.button>0) return;
      const n=masaNoktasi(e), c=iz.kareler[yer[k.id]];
      bas={n,fark:{x:c.x-n.x,y:c.y-n.y},oynadi:false,son:n.x}; try{oge.setPointerCapture(e.pointerId);}catch{/* sahte olay */}
    });
    oge.addEventListener('pointermove',e=>{
      if(!bas) return;
      const n=masaNoktasi(e);
      if(!bas.oynadi&&Math.hypot(n.x-bas.n.x,n.y-bas.n.y)<9) return;
      if(!bas.oynadi){bas.oynadi=true; oge.classList.add('tutuldu'); ses('kart-al');}
      oge.style.setProperty('--ry',Math.max(-18,Math.min(18,(n.x-bas.son)*1.6)).toFixed(1)+'deg'); bas.son=n.x; // sürüklerken savrulur
      konumla(oge,Math.max(MASA.alan.x-40,Math.min(MASA.alan.x+MASA.alan.w+40,n.x+bas.fark.x)),Math.max(MASA.alan.y-30,Math.min(MASA.alan.y+MASA.alan.h+30,n.y+bas.fark.y)));
    });
    const bitir=e=>{
      if(!bas) return;
      const b0=bas; bas=null; oge.classList.remove('tutuldu'); oge.style.removeProperty('--ry');
      if(!b0.oynadi){ if(e.type==='pointerup'&&k.tiklanir) tikla(k.id); return; }
      const n=masaNoktasi(e), hedef=enYakinKare(iz.kareler,n.x+b0.fark.x,n.y+b0.fark.y,kapali), eski=yer[k.id];
      const oturan=Object.keys(yer).find(id=>yer[id]===hedef&&id!==k.id);
      yer[k.id]=hedef; if(oturan){yer[oturan]=eski; kareyeKoy(oturan);} // dolu kare: yer değiştirirler
      kareyeKoy(k.id); if(anahtar) yaz(anahtar,yer); taraflariBildir(); ses('kart-birak');
    };
    oge.addEventListener('pointerup',bitir); oge.addEventListener('pointercancel',bitir);
  }

  // Tebeşir: tepsiden kendisi masanın orta üstüne gider, ses boyunca yukarıdan aşağı çizgiyi çeker (tebeşir izin sağında,
  // dikeyde aynalı durur); çizgi bitince oyun tebeşiri işler.
  const CIZIM_SURE=890;      // tebeşir sesinin uzunluğu (ms)
  function tebesirCek(oge,bitti){
    if(kok.classList.contains('ciziliyor')) return;
    kok.classList.add('ciziliyor');
    const x=MASA.alan.x+MASA.alan.w/2, y0=MASA.h*.16, y1=MASA.h*.96, w=parseFloat(oge.style.width)/100*MASA.w;
    kok.style.setProperty('--cizgi-x',yuzde(x,MASA.w));
    const iz=el('div',{sinif:'masa-cizgi cizim',ozellik:{'aria-hidden':'true'}}); iz.style.setProperty('--k','100%'); kok.append(iz);
    oge.classList.add('cizer'); oge.style.zIndex=16;
    const yerle=y=>konumla(oge,x+w*.44,y+w*.33);
    yerle(y0);
    setTimeout(()=>{
      ses('tebesir'); oge.style.transition='none';
      const bas=performance.now();
      const adim=()=>{
        const f=Math.min(1,(performance.now()-bas)/CIZIM_SURE), y=y0+(y1-y0)*f;
        yerle(y); iz.style.setProperty('--k',((1-f)*100).toFixed(2)+'%');
        if(f<1) requestAnimationFrame(adim); else setTimeout(bitti,160);
      };
      requestAnimationFrame(adim);
    },320);
  }

  // Tepsideki taşlar: etkin olan sürüklenip bir karta bırakılır
  const tepsi=MASA.tepsi, pay=tepsi.h/Math.max(taslar.length,1);
  taslar.forEach((t,i)=>{
    const ev={x:tepsi.x+tepsi.w/2,y:tepsi.y+pay*(i+.5)};
    const oge=el('img',{sinif:'masa-tas'+(t.etkin?' etkin':' kilitli')+(t.secili?' secili':''),ozellik:{src:gorselYolu('masa/'+t.ad),alt:t.ipucu||'',title:t.ipucu||null,draggable:'false'}});
    konumla(oge,ev.x,ev.y,Math.min(tepsi.w*.96,pay*.86)); kok.append(oge);
    if(t.etiket){ const e=el('span',{sinif:'masa-tas-etiket',yazi:t.etiket}); konumla(e,ev.x,ev.y+pay*.3); kok.append(e); }
    if(!t.etkin) return;
    let tut=false, oynadi=false, ilk=null;
    const hedefKart=e=>{ // imlecin altındaki, bu taşı kabul eden kart
      for(const {k,oge:ko} of kartlar.values()){ if(!t.kabul(k)) continue; const r=ko.getBoundingClientRect(); if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom) return {k,ko}; }
      return null;
    };
    oge.addEventListener('pointerdown',e=>{ if(e.button>0) return; tut=true; oynadi=false; ilk=masaNoktasi(e); try{oge.setPointerCapture(e.pointerId);}catch{/* sahte olay */} });
    oge.addEventListener('pointermove',e=>{ if(!tut) return; const n=masaNoktasi(e);
      if(!oynadi){ if(Math.hypot(n.x-ilk.x,n.y-ilk.y)<9) return; oynadi=true; ses('tas-al'); oge.classList.add('tutuldu'); kok.classList.add('tas-tasiniyor');
        for(const {k,oge:ko} of kartlar.values()) ko.classList.toggle('tas-hedefi',!!t.kabul(k)); }
      konumla(oge,n.x,n.y);
      const h=hedefKart(e); for(const {oge:ko} of kartlar.values()) ko.classList.toggle('tas-ustunde',h?.ko===ko); });
    const birak=e=>{ if(!tut) return; tut=false;
      if(t.ad==='tebesir'){ oge.classList.remove('tutuldu'); kok.classList.remove('tas-tasiniyor'); for(const {oge:ko} of kartlar.values()) ko.classList.remove('tas-hedefi','tas-ustunde');
        if(e.type==='pointerup') tebesirCek(oge,()=>tasBirak?.('tebesir',null)); else konumla(oge,ev.x,ev.y); return; }
      if(!oynadi){ if(e.type==='pointerup') tasTikla?.(t.ad); return; }
      oge.classList.remove('tutuldu'); kok.classList.remove('tas-tasiniyor');
      const h=e.type==='pointerup'?hedefKart(e):null;
      for(const {oge:ko} of kartlar.values()) ko.classList.remove('tas-hedefi','tas-ustunde');
      konumla(oge,ev.x,ev.y); if(h) tasBirak?.(t.ad,h.k.id); };
    oge.addEventListener('pointerup',birak); oge.addEventListener('pointercancel',birak);
  });

  if(cizgi){ kok.append(el('div',{sinif:'masa-cizgi',ozellik:{'aria-hidden':'true'}})); kok.style.setProperty('--cizgi-x',yuzde(MASA.alan.x+MASA.alan.w/2,MASA.w)); }
  taraflariBildir();
  // Lambanın ışığı: uzak köşeleri karartan katman + titreyen sıcak ışık + alevin parlaması (hepsi kartların üstünde)
  kok.append(el('div',{sinif:'masa-karanlik'}),el('div',{sinif:'masa-isik'}),el('div',{sinif:'masa-alev'}));
  if(ust.filter(Boolean).length) kok.append(el('div',{sinif:'masa-ust'},...ust));
  if(alt.filter(Boolean).length) kok.append(el('div',{sinif:'masa-alt'},...alt));
  return el('div',{sinif:'masa-ekran'+(belir?' belir':'')},kok);
}
