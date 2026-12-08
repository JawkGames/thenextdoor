// Sorgu odası ekranı: sahne (src/cizim/sorgu/sahne.js) + alt yazı + soru listesi. Köylü girer, oturur, selam verir;
// oyuncu soruları seçer, cevaplar köylünün ağzından hazır söz olarak gelir. "Gidebilirsin" deyince masaya dönülür.
//   sorguAc({kisi, sorular:()=>[{ad, yazi, soruldu, sor()->[söz]}], selam:[söz], veda:söz, masa, kapat(), ses(ad)})
import {sorguSahnesi} from '../cizim/sorgu/sahne.js';
import {konusmaOlay} from '../diyalog/konusma.js';
import {sozSoyle,sozSustur} from '../ses/soz.js';
import {el} from './yardim.js';
import T from '../dil/tr/tek.js';

export function sorguEkraniKur({katman,yonetici,kokEl,ses,ortam}){
  let acik=null;
  function sorguAc({kisi,kadin,sorular,selam,veda,masa,kapat,ekDugmeler=()=>[]}){
    kapa();
    const altyazi=el('p',{sinif:'altyazi sorgu-altyazi',ozellik:{'aria-live':'polite'}});
    const soru=el('p',{sinif:'altyazi soru-yazi'});
    const liste=el('div',{sinif:'sorgu-sorular'});
    const atla=el('button',{sinif:'dugme sorgu-atla',yazi:T.sorgu.atla,tik:()=>sahne.atla()});
    katman.replaceChildren(el('div',{sinif:'sorgu-ekran'},atla,el('div',{sinif:'sorgu-alt'},soru,altyazi),liste));
    kokEl.classList.add('ekran-sorgu');
    let kuyruk=[], konusuyor=false, bitince=null, hazir=false;
    const durum={kapandi:false};
    acik=durum;
    function sonraki(){
      if(durum.kapandi) return;
      const s=kuyruk.shift();
      if(!s){konusuyor=false; listeCiz(); const f=bitince; bitince=null; f?.(); return;}
      konusuyor=true; listeCiz();
      sozSoyle(kisi,s);
    }
    konusmaOlay.yaz=m=>{ if(!durum.kapandi) altyazi.textContent=m; };
    konusmaOlay.bit=()=>{ if(!durum.kapandi) setTimeout(sonraki,380); };
    konusmaOlay.basla=null;
    const soyle=(l,sonra)=>{kuyruk.push(...l); bitince=sonra||null; if(!konusuyor) sonraki();};
    // alt yazıya tıklayınca söz hemen biter
    altyazi.addEventListener('click',()=>{ if(konusuyor){ sozSustur(); sonraki(); } });

    function listeCiz(){
      if(!hazir){liste.replaceChildren(); return;}
      const l=sorular().map(q=>el('button',{sinif:'dugme soru'+(q.soruldu?' soruldu':''),yazi:q.yazi,devre:konusuyor,
        tik:()=>{ ses('dugme'); soru.textContent=q.yazi; altyazi.textContent=''; soyle(q.sor()); }}));
      liste.replaceChildren(...l,...ekDugmeler(konusuyor),
        el('button',{sinif:'dugme ana git',yazi:T.sorgu.git,devre:konusuyor,tik:()=>{
          ses('dugme'); soru.textContent=T.sorgu.git; altyazi.textContent=''; hazir=false; listeCiz();
          soyle([veda],()=>{ sahne.cikis?.(); kapat(); });
        }}));
      liste.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
    }
    const sahne=sorguSahnesi({kisi:{id:kisi,kadin},masa,olay:ad=>ses(ad),hazir:()=>{
      if(durum.kapandi) return;
      atla.remove(); hazir=true; soyle(selam);
    }});
    ortam?.('sorgu-odasi',{gecis:1.5});
    yonetici.gec('sorgu',sahne);
    return {yenile:listeCiz,masaYenile:m=>sahne.masaYenile(m)};
  }
  function kapa(){
    if(!acik) return;
    acik.kapandi=true; acik=null; sozSustur();
    konusmaOlay.yaz=null; konusmaOlay.bit=null;
    kokEl.classList.remove('ekran-sorgu');
  }
  return {sorguAc,kapa};
}
