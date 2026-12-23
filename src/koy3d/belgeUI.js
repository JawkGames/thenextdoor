import {BELGELER,BELGE_SIRASI} from './belgeler.js';
import {evrakCiz} from './evrak.js';
import atacUrl from '../../varliklar/gorsel/arayuz/atac.webp';

export {BELGELER,BELGE_SIRASI};

export function belgeUIOlustur(root,{ses,onModalChange,memory,delilCek}){
  const discovered=new Set(),adet=BELGE_SIRASI.length;
  const fotograflar=new Map(); // delil bir kez çekilir, defterden açılınca aynı kare görünür
  let activeDocId=null;
  let journalOpen=false;
  let toastTimer=null;
  let bannerTimer=null;

  // Üst orta 1943 mekan geçiş şeridi
  const zoneBanner=document.createElement('div');
  zoneBanner.className='mekan-serit';
  zoneBanner.hidden=true;
  zoneBanner.innerHTML='<strong class="ms-ad"></strong><span class="ms-alt"></span>';
  root.appendChild(zoneBanner);
  const zoneTitle=zoneBanner.querySelector('.ms-ad');
  const zoneSub=zoneBanner.querySelector('.ms-alt');

  // Sağ üst ipucu sayacı
  const badge=document.createElement('button');
  badge.type='button';
  badge.className='ipucu-rozet';
  badge.innerHTML=`<span class="ipucu-etiket">İPUÇLARI</span> <strong class="ipucu-sayi">0 / ${adet}</strong> <small>[J] Defter</small>`;
  root.appendChild(badge);
  const countEl=badge.querySelector('.ipucu-sayi');

  // Alt orta kısa gözlem bildirimi
  const toast=document.createElement('div');
  toast.className='gozlem-bildirim';
  toast.hidden=true;
  root.appendChild(toast);

  // 1943 yakın okuma kâğıt penceresi
  const modal=document.createElement('div');
  modal.className='belge-modal';
  modal.hidden=true;
  modal.innerHTML=`
    <div class="belge-masa">
    <figure class="belge-delil">
      <div class="bd-cerceve"><img class="bd-atac" src="${atacUrl}" alt=""><div class="bd-resim"></div></div>
      <figcaption></figcaption>
      <div class="bd-dizi"></div>
    </figure>
    <article class="belge-kagit" role="dialog" aria-modal="true">
      <div class="belge-ust">
        <span class="belge-tur"></span>
        <span class="belge-mekan"></span>
      </div>
      <h2 class="belge-baslik"></h2>
      <div class="belge-alt"></div>
      <div class="belge-portreler" hidden></div>
      <div class="belge-govde"></div>
      <div class="belge-altbar">
        <button type="button" class="belge-kapat">E / Esc &ensp; Kapat</button>
      </div>
    </article>
    </div>
  `;
  root.appendChild(modal);

  // J / Tab ile açılan soruşturma defteri
  const journal=document.createElement('div');
  journal.className='defter-modal';
  journal.hidden=true;
  journal.innerHTML=`
    <div class="defter-kagit" role="dialog" aria-modal="true">
      <div class="belge-ust">
        <span class="belge-tur">DEFTERİM</span>
        <span class="belge-mekan">SARIKUYU · 1945</span>
      </div>
      <section class="izDefter"></section>
      <div class="defter-harita" hidden></div>
      <h2 class="belge-baslik">Toplanan Köy İpuçları</h2>
      <div class="defter-liste"></div>
      <div class="belge-altbar">
        <button type="button" class="defter-kapat">J / Esc &ensp; Kapat</button>
      </div>
    </div>
  `;
  root.appendChild(journal);

  const turEl=modal.querySelector('.belge-tur');
  const mekanEl=modal.querySelector('.belge-mekan');
  const baslikEl=modal.querySelector('.belge-baslik');
  const altEl=modal.querySelector('.belge-alt');
  const portreEl=modal.querySelector('.belge-portreler');
  const govdeEl=modal.querySelector('.belge-govde');
  const closeBtn=modal.querySelector('.belge-kapat');
  const delilEl=modal.querySelector('.belge-delil'),cerceveEl=modal.querySelector('.bd-cerceve'),resimEl=modal.querySelector('.bd-resim');
  const altyaziEl=delilEl.querySelector('figcaption'),diziEl=modal.querySelector('.bd-dizi'),haritaEl=journal.querySelector('.defter-harita');

  // Büyüteç: fare delilin üstünde gezdikçe altındaki yer iki kat açılır
  cerceveEl.addEventListener('pointermove',e=>{
    const k=resimEl.getBoundingClientRect();
    if(!cerceveEl.classList.contains('yakin'))return;
    const c=resimEl.firstElementChild;
    if(c)c.style.transformOrigin=`${(e.clientX-k.left)/k.width*100}% ${(e.clientY-k.top)/k.height*100}%`;
  });
  cerceveEl.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')cerceveEl.classList.add('yakin');});
  cerceveEl.addEventListener('pointerleave',()=>cerceveEl.classList.remove('yakin'));
  cerceveEl.addEventListener('click',e=>{if(e.pointerType!=='mouse')cerceveEl.classList.toggle('yakin');});

  function kopya(k){const c=document.createElement('canvas');c.width=k.width;c.height=k.height;c.getContext('2d',{willReadFrequently:true}).drawImage(k,0,0);return c;}
  async function delilGoster(doc){
    const sayfalar=(doc.evrak??[]).map(ad=>({tur:'evrak',al:()=>evrakCiz(ad)})),kare=fotograflar.get(doc.id);
    if(kare)sayfalar[doc.ilk==='foto'?'unshift':'push']({tur:'foto',al:()=>kare});
    delilEl.hidden=!sayfalar.length;
    diziEl.innerHTML='';resimEl.innerHTML='';
    altyaziEl.textContent=doc.not??'';
    if(!sayfalar.length)return;
    const resimler=await Promise.all(sayfalar.map(async s=>({...s,k:await s.al()})));
    if(activeDocId!==doc.id)return;
    const goster=i=>{
      const {tur,k}=resimler[i],c=kopya(k);
      cerceveEl.className='bd-cerceve '+tur;
      cerceveEl.style.setProperty('--oran',k.width/k.height);
      resimEl.replaceChildren(c);
      [...diziEl.children].forEach((b,j)=>b.classList.toggle('secili',i===j));
    };
    if(resimler.length>1)resimler.forEach(({k,tur},i)=>{
      const b=document.createElement('button');b.type='button';b.className=tur;b.title=tur==='foto'?'Olay yeri fotoğrafı':'Belgenin aslı';
      const s=document.createElement('canvas');s.width=150;s.height=110;const o=Math.max(150/k.width,110/k.height);
      s.getContext('2d',{willReadFrequently:true}).drawImage(k,75-k.width*o/2,tur==='foto'?55-k.height*o/2:0,k.width*o,k.height*o);
      b.append(s);b.addEventListener('click',()=>{goster(i);ses('sayfa');});diziEl.append(b);
    });
    goster(0);
  }
  const journalList=journal.querySelector('.defter-liste');
  const journalCloseBtn=journal.querySelector('.defter-kapat');

  function updateBadge(yeniMi=false){
    countEl.textContent=`${discovered.size} / ${BELGE_SIRASI.length}`;
    if(yeniMi){
      badge.classList.remove('yeni');
      void badge.offsetWidth;
      badge.classList.add('yeni');
    }
  }

  function gozlemGoster(metin){
    clearTimeout(toastTimer);
    toast.textContent=metin;
    toast.hidden=false;
    toast.classList.remove('gorunur');
    void toast.offsetWidth;
    toast.classList.add('gorunur');
    toastTimer=setTimeout(()=>{
      toast.classList.remove('gorunur');
      setTimeout(()=>{if(!toast.classList.contains('gorunur'))toast.hidden=true;},280);
    },3800);
  }

  function mekanGoster(ad,alt=''){
    clearTimeout(bannerTimer);
    zoneTitle.textContent=ad;
    zoneSub.textContent=alt;
    zoneSub.hidden=!alt;
    zoneBanner.hidden=false;
    zoneBanner.classList.remove('gorunur');
    void zoneBanner.offsetWidth;
    zoneBanner.classList.add('gorunur');
    bannerTimer=setTimeout(()=>{
      zoneBanner.classList.remove('gorunur');
      setTimeout(()=>{if(!zoneBanner.classList.contains('gorunur'))zoneBanner.hidden=true;},360);
    },2800);
  }

  function renderJournal(){
    memory?.journal(journal.querySelector('.izDefter'),kapat);
    journalList.innerHTML='';
    haritaEl.hidden=!discovered.has('ofis-pano');
    if(!haritaEl.hidden&&!haritaEl.firstChild)evrakCiz('harita').then(k=>haritaEl.replaceChildren(kopya(k)));
    for(const id of BELGE_SIRASI){
      const doc=BELGELER[id];
      const found=discovered.has(id);
      const item=document.createElement('button');
      item.type='button';
      item.className='defter-satir'+(found?' bulundu':'');
      item.disabled=!found;
      item.innerHTML=`
        <span class="ds-mekan">${doc.mekan}</span>
        <strong class="ds-baslik">${found?doc.baslik:'??? — Henüz incelenmedi'}</strong>
        <span class="ds-tur">${found?doc.tur:'KİLİTLİ'}</span>
      `;
      if(found){
        item.addEventListener('click',()=>{
          journalOpen=false;
          journal.hidden=true;
          belgeAc(id);
        });
      }
      journalList.appendChild(item);
    }
    if(discovered.size===BELGE_SIRASI.length){
      const ozet=document.createElement('section');
      ozet.className='dosya-ozeti';
      ozet.innerHTML=`
        <div class="do-ust">DOSYA ÖZETİ · 1936 YANGINI</div>
        <h3>Sarıkuyu’dan Kalanlar Tamamlandı</h3>
        <p>Bakkal Arif’in yangından iki gün önce dört teneke gazyağı sattığı veresiye kayıtları, demirci Bekir’in dışarıdan vurulmak üzere yaptığı asma kilit, İmam Abdullah’ın sela defterine düştüğü iki satır ve 1936 kapatılmış yangın dosyası aynı gerçeği gösteriyor: Muhacir Salih’in ailesini hedef alan gece baskını kaza değil, köy ileri gelenlerinin göz yumduğu müşterek bir kundaktı.</p>
        <p>Kahvede yarım kalmış tavlanın, ısmarlanan yedi sürgünün ve kuyuya kazınmış yedi çentiğin sayısı aynı.  Hacer, Zehra, Ali ile Salih’in mezarı ise tertemiz. Köy boşalalı iki kış oldu, biri buraya gelmeyi hiç bırakmamış.</p>
      `;
      journalList.appendChild(ozet);
    }
  }

  function belgeAc(id){
    const doc=BELGELER[id];
    if(!doc)return;
    journalOpen=false;
    journal.hidden=true;
    activeDocId=id;

    const isNew=!discovered.has(id);
    if(!fotograflar.has(id)&&doc.foto){const k=delilCek?.(doc.foto);if(k)fotograflar.set(id,k);}
    discovered.add(id);
    updateBadge(isNew);
    if(isNew&&discovered.size===BELGE_SIRASI.length){
      gozlemGoster('Bütün ipuçları toplandı — [J] Defterde 1936 Dosya Özeti açıldı.');
    }

    turEl.textContent=doc.tur;
    mekanEl.textContent=doc.mekan;
    baslikEl.textContent=doc.baslik;
    altEl.textContent=doc.altBaslik;

    if(doc.portreler?.length){
      portreEl.hidden=false;
      portreEl.innerHTML=doc.portreler.map(p=>`
        <div class="bp-kart">
          <img src="${p.src}" alt="${p.ad}">
          <strong>${p.ad}</strong>
          <span>${p.not}</span>
        </div>
      `).join('');
    }else{
      portreEl.hidden=true;
      portreEl.innerHTML='';
    }

    govdeEl.innerHTML=doc.satirlar.map(s=>`<p>${s}</p>`).join('');
    modal.hidden=false;
    delilGoster(doc);
    ses(isNew?'ipucu':'sayfa');
    onModalChange(true);
    closeBtn.focus();
  }

  function kapat(){
    const wasOpen=Boolean(activeDocId||journalOpen);
    activeDocId=null;
    journalOpen=false;
    modal.hidden=true;
    journal.hidden=true;
    if(wasOpen){
      ses('sayfa');
      onModalChange(false);
    }
    return wasOpen;
  }

  function defterAcKapa(forceState){
    const next=typeof forceState==='boolean'?forceState:!journalOpen;
    if(activeDocId){
      activeDocId=null;
      modal.hidden=true;
    }
    journalOpen=next;
    journal.hidden=!journalOpen;
    if(journalOpen){
      renderJournal();
      ses('sayfa');
      onModalChange(true);
      journalCloseBtn.focus({preventScroll:true});
      journal.querySelector('.defter-kagit').scrollTop=0;
    }else{
      onModalChange(false);
    }
  }

  badge.addEventListener('click',()=>defterAcKapa(true));
  closeBtn.addEventListener('click',()=>kapat());
  journalCloseBtn.addEventListener('click',()=>kapat());
  modal.addEventListener('click',e=>{if(e.target===modal)kapat();});
  journal.addEventListener('click',e=>{if(e.target===journal)kapat();});

  return {
    belgeAc,
    defterAcKapa,
    gozlemGoster,
    mekanGoster,
    kapat,
    isOpen:()=>Boolean(activeDocId||journalOpen),
    isDocOpen:()=>Boolean(activeDocId),
    getFoundCount:()=>discovered.size,
    temizle(){
      clearTimeout(toastTimer);
      clearTimeout(bannerTimer);
    }
  };
}
