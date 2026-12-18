import abdullahUrl from '../../varliklar/gorsel/portre/abdullah.webp';
import fadimeUrl from '../../varliklar/gorsel/portre/fadime.webp';
import arifUrl from '../../varliklar/gorsel/portre/arif.webp';

export const BELGELER={
  'ofis-belgeler':{
    id:'ofis-belgeler',
    mekan:'Müfettişlik',
    tur:'TELGRAF & MEKTUP',
    baslik:'Vilayet Telgrafı ve Katilin Mektubu',
    altBaslik:'Sarıkuyu · 1943 Soruşturma Masası',
    satirlar:[
      'TELGRAF · VİLAYETTEN MÜFETTİŞLİĞE: "Sarıkuyu köyünde bir kişi evinde ölü bulundu. Başucunda sizin adınız yazılı bir zarf vardı. Savcı bir hafta sonra köyde olacaktır. O güne dek katilin adını bekliyoruz."',
      'MEKTUP: "Yıllar önce, bir kış gecesi, bu köyde bir ev yandı. Alevler sabaha dek sürdü; bütün köy perdelerin ardından seyretti. Bir adam yangından çıkıp kapı kapı dolaştı. Yumruğu kanayana dek vurdu. Hiçbir kapı açılmadı."',
      '"Şimdi kapıları ben çalıyorum, müfettiş. Her gece bir kapı. Bu sefer açacaklar. Yetişebilirsen yetiş. — o gece dışarıda kalanlardan biri"'
    ]
  },
  'ofis-pano':{
    id:'ofis-pano',
    mekan:'Müfettişlik',
    tur:'DELİL PANOSU',
    baslik:'Köy Şüphelileri ve İlişki Ağı',
    altBaslik:'İlk Sorgu Dosyalarından Seçilenler',
    portreler:[
      {ad:'İmam Abdullah',not:'58 · Cami. Değirmen gecesinin tanığı; kaçaklara yardım ettiği fısıldanıyor.',src:abdullahUrl},
      {ad:'Fadime',not:'36 · Halil’in evi. Kocası Halil’den korkuyor; uyutan ot ve kanlı gömlek sırrını biliyor.',src:fadimeUrl},
      {ad:'Bakkal Arif',not:'52 · Meydan Bakkalı. İkinci bir veresiye defteri ve tezgâh altı kayıtları tutuyor.',src:arifUrl}
    ],
    satirlar:[
      'Kırmızı ipler üç kişiyi ortak bir geceye bağlıyor: 1936 kışında Salih’in evi yanarken meydanın üç yakasında da ışıklar erken söndürülmüştü.'
    ]
  },
  'ofis-cekmece':{
    id:'ofis-cekmece',
    mekan:'Müfettişlik',
    tur:'GİZLİ ARŞİV · 1936',
    baslik:'Kapatılmış Yangın Dosyası (No: 36/11)',
    altBaslik:'Dolap Çekmecesinde Mühürlü Tutanak',
    satirlar:[
      '"22 Kânunısâni 1936 gecesi Muhacir Salih’in evi bilinmeyen sebeple tutuşmuştur. Karısı Hacer, kızı Zehra, oğlu Ali ve yaşlı anası içeride kalmıştır."',
      'Dosya kapağının içine sonradan kurşun kalemle eklenmiş not: "Kaza raporu muhtar tarafından imzalatıldı. Oysa komşuların kapı eşiklerinde kan izi varmış; tutanağa geçirilmedi."'
    ]
  },
  'kuyu-centik':{
    id:'kuyu-centik',
    mekan:'Meydan Kuyusu',
    tur:'FİZİKSEL İZ',
    baslik:'Kuyu Bileziğindeki Yedi Çentik',
    altBaslik:'Sarıkuyu Merkez · Islak Taş',
    satirlar:[
      'Yosun tutmuş taş bileziğin iç yüzüne taze bir bıçakla yan yana yedi derin çizik atılmış. İlk çizik kalınlaştırılmış, diğer altısı henüz ince.',
      'Kovayı yukarı çekince dipten hafif bir gazyağı kokusu yükseliyor. Biri kovayı suya değil, gece sakladığı tenekelere ulaşmak için kullanmış.'
    ]
  },
  'bakkal-defter':{
    id:'bakkal-defter',
    mekan:'Arif’in Bakkalı',
    tur:'VERESİYE DEFTERİ',
    baslik:'Arif’in İkinci Defteri',
    altBaslik:'Tezgâh Üstü · Kopya Kalemiyle Tutulmuş',
    satirlar:[
      'Resmî defterin altında siyah muşambalı ikinci bir defter duruyor. Zeliha, İsmail ve Kazım adına ağır faizli borçlar alt alta sıralanmış.',
      'Sayfa arasında 1936 kışına ait yırtık bir makbuz parçası var: yangından iki gün önce tam dört teneke gazyağı veresiye yazılmış, alıcının adı mürekkeple karalanmış.'
    ]
  },
  'bakkal-zula':{
    id:'bakkal-zula',
    mekan:'Arif’in Bakkalı',
    tur:'TEZGÂH ALTI SANDIK',
    baslik:'Tehdit Pusulası ve Gazyağı Şişesi',
    altBaslik:'Kasa Altındaki Tahta Sandık',
    satirlar:[
      'Sandıkta tıpalı yarım bir gazyağı şişesi ve katlanmış, mühürsüz bir kâğıt bulundu.',
      '"O gece kepenkleri ilk indiren sen oldun Arif. Salih camına vururken ocağın başında sayım yapıyordun. Sıra tezgâha da gelecek."'
    ]
  },
  'yanik-kutu':{
    id:'yanik-kutu',
    mekan:'1936 Yanık Ev',
    tur:'KÜL KALINTISI',
    baslik:'Ocak Taşındaki İsli Teneke Kutu',
    altBaslik:'Muhacir Salih’in Evi · Yıkıntı',
    satirlar:[
      'Çökmüş tavan kirişlerinin altındaki taş ocağın kovuğunda yarı erimiş bir teneke kutu duruyor.',
      'İçinde kenarları yanmış bir aile fotoğrafı ve Salih’in el yazısı: "Bizi bu köye sığıntı saydılar. Kapılarımız kilitlenirse kimse bakmayacak."'
    ]
  },
  'mezarlik-tas':{
    id:'mezarlik-tas',
    mekan:'Sarıkuyu Mezarlığı',
    tur:'MEZAR TAŞI & NOT',
    baslik:'1936 Aile Mezarları ve Sıcak Fener',
    altBaslik:'Dört Yan Yana Taş · Taze Ayak İzleri',
    satirlar:[
      'Mezar taşlarında aynı tarih kazılı: "Hacer, Zehra, Ali ve Salih — 1936". Taşların dibindeki yer fenerinin camı hâlâ sıcak; biri buradan dakikalar önce ayrılmış.',
      'Küçük bir taşın altına sıkıştırılmış ıslak not: "Onların mezar taşı bile yıllarca isimsiz kaldı. Yedi kapıdan ilki bu gece çalınacak."'
    ]
  }
};

export const BELGE_SIRASI=[
  'ofis-belgeler',
  'ofis-pano',
  'ofis-cekmece',
  'kuyu-centik',
  'bakkal-defter',
  'bakkal-zula',
  'yanik-kutu',
  'mezarlik-tas'
];

export function belgeUIOlustur(root,{ses,onModalChange,memory}){
  const discovered=new Set();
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
  badge.innerHTML='<span class="ipucu-etiket">İPUÇLARI</span> <strong class="ipucu-sayi">0 / 8</strong> <small>[J] Defter</small>';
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
  `;
  root.appendChild(modal);

  // J / Tab ile açılan soruşturma defteri
  const journal=document.createElement('div');
  journal.className='defter-modal';
  journal.hidden=true;
  journal.innerHTML=`
    <div class="defter-kagit" role="dialog" aria-modal="true">
      <div class="belge-ust">
        <span class="belge-tur">SORUŞTURMA DEFTERİ</span>
        <span class="belge-mekan">SARIKUYU · 1943</span>
      </div>
      <section class="izDefter"></section>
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
        <h3>Sarıkuyu’nun Yedi Yıllık Sırrı Tamamlandı</h3>
        <p>Bakkal Arif’in yangından iki gün önce dört teneke gazyağı sattığı veresiye kayıtları, tezgâh altındaki mühürlü köy karar tutanağı ve 1936 kapatılmış yangın dosyası aynı gerçeği gösteriyor: Muhacir Salih’in ailesini hedef alan gece baskını kaza değil, köy ileri gelenlerinin göz yumduğu müşterek bir kundaktı.</p>
        <p>Meydan kuyusuna kazınmış 7 çentik ve Hacer, Zehra, Ali ile Salih’in başucunda hâlâ tüten sıcak yer feneri, bu gece yedi kapıyı çalacak olan meçhul elin izini taşıyor.</p>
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
    discovered.add(id);
    updateBadge(isNew);
    if(isNew&&discovered.size===BELGE_SIRASI.length){
      gozlemGoster('Tüm 8 ipucu toplandı — [J] Defterde 1936 Dosya Özeti açıldı.');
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
