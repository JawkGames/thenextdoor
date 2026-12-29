// Sorgu odası ekranı: üç boyutlu köylü (src/masa3d/kisi.js) + alt yazı + soru listesi. Köylü girer, oturur, selam verir;
// oyuncu soruları seçer, cevaplar köylünün ağzından hazır söz olarak gelir. "Gidebilirsin" deyince masaya dönülür.
//   sorguAc({kisi, sorular:()=>[{ad, yazi, soruldu, sor()->[söz]}], selam:[söz], veda:söz, kapat(), mizac})
import {konusmaOlay} from '../diyalog/konusma.js';
import {sozSoyle,sozSustur} from '../ses/soz.js';
import {el} from './yardim.js';
import T from '../dil/tr/tek.js';
import K from '../dil/tr/kisiler.js';

export function sorguEkraniKur({katman,dunya,kokEl,ses,ortam}){
  let acik=null;
  function sorguAc({kisi,mizac,sorular,selam,veda,kapat,ekDugmeler=()=>[]}){
    kapa();
    const D=dunya();
    const altyazi=el('p',{sinif:'altyazi sorgu-altyazi',ozellik:{'aria-live':'polite'}});
    const soru=el('p',{sinif:'altyazi soru-yazi'});
    const liste=el('div',{sinif:'sorgu-sorular sinema-secim',ozellik:{role:'group','aria-label':K[kisi]?.lakap??K[kisi]?.ad??kisi}});
    const atla=el('button',{sinif:'dugme sinema-secim-satir sorgu-atla',yazi:T.sorgu.atla+' (Boşluk)',ozellik:{'aria-keyshortcuts':'Space'},tik:()=>D.kisi.atla()});
    liste.addEventListener('keydown',e=>{
      const d={ArrowDown:1,ArrowUp:-1}[e.key];if(!d)return;
      const a=[...liste.querySelectorAll('button:not(:disabled)')];if(!a.length)return;
      e.preventDefault();e.stopPropagation();const i=a.indexOf(document.activeElement);a[(i+d+a.length)%a.length].focus();
    });
    katman.replaceChildren(el('div',{sinif:'sorgu-ekran'},atla,el('div',{sinif:'sorgu-alt'},soru,altyazi),liste));
    kokEl.classList.add('ekran-sorgu');
    let kuyruk=[], konusuyor=false, bitince=null, hazir=false, zamanlayici=null;
    const durum={kapandi:false,temizle:()=>clearTimeout(zamanlayici)};
    acik=durum;
    function sonraki(){
      if(durum.kapandi) return;
      clearTimeout(zamanlayici); zamanlayici=null;
      const s=kuyruk.shift();
      if(!s){konusuyor=false; listeCiz(); const f=bitince; bitince=null; f?.(); return;}
      konusuyor=true; listeCiz();
      sozSoyle(kisi,s);
    }
    konusmaOlay.yaz=m=>{ if(!durum.kapandi) altyazi.textContent=m; };
    konusmaOlay.bit=()=>{ if(!durum.kapandi){ clearTimeout(zamanlayici); zamanlayici=setTimeout(sonraki,380); } };
    konusmaOlay.basla=null;
    const soyle=(l,sonra)=>{kuyruk.push(...l); bitince=sonra||null; if(!konusuyor) sonraki();};
    // alt yazıya tıklayınca söz hemen biter
    altyazi.addEventListener('click',()=>{ if(konusuyor){ sozSustur(); sonraki(); } });

    function listeCiz(){
      if(!hazir){liste.replaceChildren(); return;}
      const l=sorular().map(q=>el('button',{sinif:'dugme sinema-secim-satir soru'+(q.soruldu?' soruldu':''),yazi:q.yazi,devre:konusuyor,
        tik:()=>{ ses('dugme'); soru.textContent=q.yazi; altyazi.textContent=''; soyle(q.sor()); }}));
      const ek=ekDugmeler(konusuyor);
      for(const b of ek)b.classList.add('sinema-secim-satir');
      liste.replaceChildren(el('header',{sinif:'sorgu-kisi-etiketi',yazi:K[kisi]?.lakap??K[kisi]?.ad??kisi}),...l,...ek,
        el('button',{sinif:'dugme ana sinema-secim-satir git',yazi:T.sorgu.git,devre:konusuyor,tik:()=>{
          ses('dugme'); soru.textContent=T.sorgu.git; altyazi.textContent=''; hazir=false; listeCiz();
          soyle([veda],()=>{ altyazi.textContent=''; soru.textContent=''; D.kisi.cikis(null,()=>{ if(!durum.kapandi) kapat(); }); });
        }}));
      liste.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
    }
    D.odada('sorgu',{sure:1.7});
    D.kisi.ac({kisi,mizac,hazir:()=>{
      if(durum.kapandi) return;
      atla.remove(); hazir=true; soyle(selam);
    }}).catch(e=>{ console.error(e); if(!durum.kapandi){ atla.remove(); hazir=true; soyle(selam); } });
    ortam?.('sorgu-odasi',{gecis:1.5});
    return {yenile:listeCiz};
  }
  // Ayağa kalkınca masaya dön; köylü arka planda kapıdan çıkar. Kesintide beden temizlenir.
  function kapa(yumusak=false){
    if(!acik) return;
    acik.kapandi=true; acik.temizle(); acik=null; sozSustur();
    konusmaOlay.yaz=null; konusmaOlay.bit=null;
    kokEl.classList.remove('ekran-sorgu');
    const D=dunya(); if(!yumusak) D?.kisi.kapat();
  }
  return {sorguAc,kapa};
}
