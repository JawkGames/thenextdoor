// Müfettişin defteri: sağdan açılan kâğıt. Bulunan eşyalar ve kimin olabileceği, bugünkü ifadeler, şüpheliler ve
// temize çıkanlar (nedeniyle), ölenler, kurtulanlar, eski telgraflar, yetkiler. Yalnız gösterir; kuralı motor bilir.
import {nesneBilgisi,supheliler,canlilar,TEK_AYAR,TASLAR} from '../tek/motor.js';
import {gorselYolu} from '../platform/gorseller.js';
import {el} from './yardim.js';
import T from '../dil/tr/tek.js';

const doldur=(m,v)=>m.replace(/\{(\w+)\}/g,(x,k)=>v[k]!=null?String(v[k]):x);

// Bir ifadenin kısa özeti ("Mendil: sahibini söyledi (Hanımağa).")
export const ifadeCumlesi=(i,ad,nesneAdi)=>i.tur==='nerede'?T.defter.nerede[i.cevap]
  :doldur(T.defter.kimin[i.cevap],{nesne:nesneAdi(i.anahtar),liste:(i.kimler||[]).map(ad).join(', ')});

export function defterKur({kok,dugme,ad,nesneAdi,telgrafSatirlari,ses=()=>{}}){
  let acik=false, al=()=>null;
  const icerik=el('div',{sinif:'defter-liste'});
  const kapat=el('button',{sinif:'defter-kapat',yazi:T.kapat,tik:()=>kapa()});
  kok.replaceChildren(el('div',{sinif:'defter-ust'},el('h2',{sinif:'defter-baslik',yazi:T.defter.baslik}),kapat),icerik);
  kok.setAttribute('aria-hidden','true');
  dugme.textContent=T.masa.dugme.defter;
  dugme.addEventListener('click',()=>acik?kapa():ac());
  addEventListener('keydown',e=>{if(e.key==='Escape'&&acik) kapa();});

  const baslik=y=>el('h3',{yazi:y});
  const satir=(y,sinif='')=>el('p',{sinif:'defter-satir '+sinif,yazi:y});
  const kisi=(id,not,sinif='')=>el('div',{sinif:'defter-kisi '+sinif},
    el('img',{sinif:'portre',ozellik:{src:gorselYolu('portre/'+id),alt:'',loading:'lazy',decoding:'async'}}),
    el('div',{sinif:'kisi-bilgi'},el('span',{sinif:'kisi-ad',yazi:ad(id)}),not?el('span',{sinif:'kisi-not',yazi:not}):null));

  function ciz(){
    const d=al(); if(!d){icerik.replaceChildren(); return;}
    const koy=d.koy, D=d.durum, l=[];
    // eşyalar
    l.push(baslik(T.defter.nesneler));
    const nb=nesneBilgisi(D);
    if(!nb.length) l.push(satir(T.defter.nesneYok,'defter-bos'));
    for(const n of nb){
      const adi=nesneAdi(n.anahtar);
      const not=n.durum==='imza'?doldur(T.defter.imza,{kim:ad(n.kim)}):n.durum==='sasirtma'?doldur(T.defter.sasirtma,{kim:ad(n.kim)})
        :n.sahipler.length?doldur(T.defter.sahip,{liste:n.sahipler.map(ad).join(', ')}):T.defter.bilinmiyor;
      l.push(el('p',{sinif:'defter-satir'+(n.durum==='imza'?' imza':'')},el('b',{yazi:adi}),el('br'),not));
    }
    // ifadeler
    l.push(baslik(T.defter.ifadeler));
    const bugun=D.ifadeler.filter(i=>i.gun===D.gun);
    if(!bugun.length) l.push(satir(T.defter.ifadeYok,'defter-bos'));
    const kisiler=[...new Set(bugun.map(i=>i.kisi))];
    for(const k of kisiler){
      const s=bugun.filter(i=>i.kisi===k).map(i=>ifadeCumlesi(i,ad,nesneAdi));
      l.push(kisi(k,s.join(' ')));
    }
    // şüpheliler
    const sus=supheliler(D,koy);
    l.push(baslik(T.defter.supheliler+` (${sus.length})`));
    l.push(el('div',{sinif:'defter-yuz-sira'},...sus.map(id=>el('img',{sinif:'kucuk-portre',ozellik:{src:gorselYolu('portre/'+id),alt:ad(id),title:ad(id),loading:'lazy'}}))));
    const temiz=canlilar(D,koy).filter(id=>D.elenen[id]);
    if(temiz.length){
      l.push(baslik(T.defter.temizler));
      for(const id of temiz) l.push(kisi(id,T.defter.neden[D.elenen[id]]??'','temiz'));
    }
    if(D.olenler.length){
      l.push(baslik(T.defter.olenler));
      for(const o of D.olenler) l.push(kisi(o.kisi,o.gece?`${o.gece}. gece`:'','olu'));
    }
    if(D.kurtulanlar?.length){
      l.push(baslik(T.defter.kurtulanlar));
      for(const o of D.kurtulanlar) l.push(kisi(o.kisi,`${o.gece}. gece`,'temiz'));
    }
    // yetkiler
    l.push(baslik(T.defter.yetkiler));
    for(const t of [...TASLAR].sort((a,b)=>TEK_AYAR.taslar[a]-TEK_AYAR.taslar[b])){
      const acikMi=D.gun>=TEK_AYAR.taslar[t];
      l.push(el('div',{sinif:'defter-tas'+(acikMi?'':' kilitli')},el('img',{ozellik:{src:gorselYolu('masa/'+t),alt:''}}),
        el('p',{},el('b',{yazi:T.tas[t].ad+' '}),acikMi?T.tas[t].bilgi:doldur(T.tas.kilitli,{gun:TEK_AYAR.taslar[t]}))));
    }
    // telgraflar
    l.push(baslik(T.telgraf.arsiv));
    for(const tg of [...D.telgraflar].reverse()){
      l.push(el('div',{sinif:'defter-telgraf'},el('b',{yazi:doldur(T.telgraf.baslik,{gun:tg.gun})}),...telgrafSatirlari(tg).map(s=>el('p',{yazi:s}))));
    }
    icerik.replaceChildren(...l);
  }
  function ac(){acik=true; ses('sayfa'); kok.classList.add('acik'); kok.setAttribute('aria-hidden','false'); dugme.setAttribute('aria-expanded','true'); ciz(); icerik.scrollTop=0; kapat.focus({preventScroll:true});}
  function kapa(){ if(!acik) return; acik=false; kok.classList.remove('acik'); kok.setAttribute('aria-hidden','true'); dugme.setAttribute('aria-expanded','false');}
  return {ac,kapa,get acik(){return acik;},bagla(f){al=f;},yenile(){if(acik) ciz();}};
}
