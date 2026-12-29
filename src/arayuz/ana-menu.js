// Menü: masanın sola dönen kolundaki aletler. Oyun başında da Esc'ye basınca da aynı yer; yalnız ilk dosyanın işi değişir.
// Her alet üç boyutlu sahnededir (src/masa3d/yan); buradaki düğmeler onların üstüne oturan görünmez yüzlerdir: fare, dokunma, klavye.
//   menu.ac({devam:{ad,bilgi,yap}|null, yeni(), don:fn|null})   don: oyuna geri dönüş (yalnız oyun içinde)
import {el,bekle} from './yardim.js';
import {yanda} from '../masa3d/yan/yer.js';
import {PRESETLER} from '../koy3d/ayarlar.js';
import {goruntu,goruntuAyarla,PARLAKLIK} from '../platform/goruntu.js';
import {tamEkranMi,tamEkranDegistir} from '../platform/ekran.js';
import {kaynaklariAc} from './kaynaklar.js';
import T from '../dil/tr/tek.js';

const M=T.menu, yuzde=v=>'%'+Math.round(v*100), kis=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const buyuk=s=>s.toLocaleUpperCase('tr');
const KALITE=Object.values(PRESETLER).sort((a,b)=>a.olcek-b.olcek);
const TUTAMAK={duzey:M.radyo.genel,ortam:M.radyo.ortam,efekt:M.radyo.efekt,konusma:M.radyo.konusma};

export function anaMenuKur({kokEl,dunya,ses,ayar,ayarDegisti,onaySor,surum}){
  let S=null;

  /** Üç boyutlu kutunun ekrandaki dikdörtgeni (yüzde) */
  function dikdortgen(noktalar){
    const D=dunya(); let x0=9,y0=9,x1=-9,y1=-9,on=true;
    for(const n of noktalar){const p=D.ekranda(...n); x0=Math.min(x0,p.x); x1=Math.max(x1,p.x); y0=Math.min(y0,p.y); y1=Math.max(y1,p.y); on&&=p.on;}
    return {x0,y0,x1,y1,on};
  }
  const koseler=([a,b])=>[0,1,2,3,4,5,6,7].map(i=>yanda(i&1?b[0]:a[0],i&2?b[1]:a[1],i&4?b[2]:a[2]));
  function oturt(b,r){
    b.hidden=!r.on;
    Object.assign(b.style,{left:(r.x0*100).toFixed(2)+'%',top:(r.y0*100).toFixed(2)+'%',width:((r.x1-r.x0)*100).toFixed(2)+'%',height:((r.y1-r.y0)*100).toFixed(2)+'%'});
  }

  /* ---------- aletler ---------- */
  function ogeler(o){
    const l={};
    if(o.don) l.devam={ad:M.masayaDon,bilgi:M.masayaDonBilgi,yap:()=>o.don()};
    else if(o.devam) l.devam=o.devam;
    l.yeni={ad:M.yeni,bilgi:o.devam||o.don?M.yeniBilgi2:M.yeniBilgi,yap:async()=>{
      const yan=dunya().oda.yan;
      if((o.devam||o.don)&&!await onaySor(M.yeniSoru)) return;
      yan.telefon.cevir(); ses('telefon'); await bekle(420); if(S) o.yeni();
    }};
    l.ses={ad:M.ses,bilgi:M.sesBilgi,yap:()=>yaklas('ses')};
    l.goruntu={ad:M.goruntu,bilgi:M.goruntuBilgi,yap:()=>yaklas('goruntu')};
    l.kontrol={ad:M.kontrol,bilgi:M.kontrolBilgi,yap:()=>yaklas('kontrol')};
    l.kaynak={ad:M.kaynak,bilgi:M.kaynakBilgi,yap:()=>yaklas('kaynak')};
    if(globalThis.masaustu?.cik) l.cikis={ad:M.cik,bilgi:M.cikBilgi,yap:async()=>{
      const yan=dunya().oda.yan; yan.zincirCek(); ses('dugme'); yan.isikKapa(true);
      if(await onaySor(M.cikSoru)) globalThis.masaustu.cik(); else yan.isikKapa(false);
    }};
    return l;
  }
  function sec(ad,{odak=false,sessiz=false}={}){
    if(!S||S.alet||!S.oge[ad]) return;
    if(odak) S.dugme[ad].focus({preventScroll:true});
    if(S.secili===ad) return;
    S.secili=ad; if(!sessiz) ses('dugme-ustu');
    const D=dunya(), y=D.oda.yan, o=S.oge[ad];
    y.sec(ad); y.yaz(buyuk(o.ad),o.bilgi); D.ilgilen(yanda(...y.YUZ[ad].odak));
    for(const [k,b] of Object.entries(S.dugme)) b.classList.toggle('secili',k===ad);
  }
  /** Ok tuşu: o yönde en yakın alet */
  function yone(dx,dy){
    const orta=b=>{const r=b.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2];};
    const [x,y]=orta(S.dugme[S.secili]); let en=null;
    for(const [k,b] of Object.entries(S.dugme)){ if(k===S.secili) continue; const [a,c]=orta(b), u=(a-x)*dx+(c-y)*dy, v=Math.abs((a-x)*dy)+Math.abs((c-y)*dx); if(u>8&&(!en||u+2.2*v<en.p)) en={k,p:u+2.2*v}; }
    if(en) sec(en.k,{odak:true});
  }

  /* ---------- aletin dibi ---------- */
  const DIP={ses:'radyo',goruntu:'goruntu',kontrol:'kontrol',kaynak:'kaynak'};
  function yaklas(ad){
    if(!S||S.alet) return;
    ses(ad==='kontrol'||ad==='kaynak'?'kart-al':'dugme');
    S.alet=ad; S.kok.classList.add('yakin'); S.genel.inert=true;
    dunya().ilgilen(null); dunya().yanda(DIP[ad],.95);
    const geri=el('button',{sinif:'dugme ana yan-geri',yazi:T.geri,tik:()=>{ses('dugme'); uzaklas();}});
    const kutu=S.kutu=el('div',{sinif:'yan-alet '+ad}); S.kok.append(kutu);
    if(ad==='ses') radyoAc(kutu); else if(ad==='goruntu') tupluAc(kutu); else S.izle=null;
    if(ad==='kaynak') setTimeout(()=>{if(S?.alet==='kaynak') kaynaklariAc(kokEl,()=>uzaklas());},azSonra());
    else kutu.append(geri);
    if(ad==='kontrol') geri.focus({preventScroll:true});
  }
  const azSonra=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?0:900;
  function uzaklas(){
    if(!S?.alet) return;
    const ad=S.alet; S.alet=null; S.izle=null; S.kutu.remove(); S.genel.inert=false; S.kok.classList.remove('yakin');
    dunya().yanda(null,.9); S.secili=null; sec(ad,{odak:true,sessiz:true});
  }

  function radyoAc(kutu){
    const y=dunya().oda.yan, al=k=>k==='duzey'?ayar.duzey:ayar[k];
    const ciz=()=>{
      y.radyo.goster({duzey:ayar.duzey,ortam:ayar.ortam,efekt:ayar.efekt,konusma:ayar.konusma},ayar.ses);
      for(const [k,b] of Object.entries(tutamak)){ b.setAttribute('aria-valuenow',Math.round(al(k)*100)); b.setAttribute('aria-valuetext',ayar.ses?yuzde(al(k)):M.radyo.kapali); }
      sustur.textContent=ayar.ses?M.radyo.sustur:M.radyo.ac;
    };
    const yaz=(k,v)=>{ v=Math.round(kis(v)*20)/20; if(v===al(k)&&ayar.ses) return; ayar[k]=v; ayar.ses=true; ayarDegisti(); ses('dugme-ustu'); ciz(); };
    const tutamak=Object.fromEntries(y.radyoDugme.map(([k])=>{
      const b=el('div',{sinif:'yan-kadran',ozellik:{role:'slider',tabindex:0,'aria-label':TUTAMAK[k],'aria-valuemin':0,'aria-valuemax':100}}); let tut=null;
      b.addEventListener('pointerdown',e=>{ b.setPointerCapture(e.pointerId); tut={x:e.clientX,y:e.clientY,v:al(k)}; e.preventDefault(); b.focus({preventScroll:true}); });
      b.addEventListener('pointermove',e=>{ if(tut) yaz(k,tut.v+((e.clientX-tut.x)-(e.clientY-tut.y))/240); });
      for(const ad of ['pointerup','pointercancel']) b.addEventListener(ad,()=>{tut=null;});
      b.addEventListener('wheel',e=>{ e.preventDefault(); yaz(k,al(k)-Math.sign(e.deltaY)*.05); },{passive:false});
      b.addEventListener('keydown',e=>{ const a={ArrowRight:.05,ArrowUp:.05,ArrowLeft:-.05,ArrowDown:-.05,PageUp:.2,PageDown:-.2}[e.key]; if(a) yaz(k,al(k)+a); else if(e.key==='Home') yaz(k,0); else if(e.key==='End') yaz(k,1); else return; e.preventDefault(); e.stopPropagation(); });
      kutu.append(b); return [k,b];
    }));
    const sustur=el('button',{sinif:'dugme yan-sustur',tik:()=>{ ayar.ses=!ayar.ses; ayarDegisti(); ses('dugme'); ciz(); }});
    kutu.append(el('p',{sinif:'yan-yardim',yazi:M.radyo.yardim}),sustur);
    const l=y.radyoDugme.map(([k],i)=>[tutamak[k],i]);
    S.izle=()=>{ for(const [b,i] of l){ const [x,yy,z,r]=y.radyo.dugmeYeri(i); oturt(b,dikdortgen([[-1.7,-1.9],[1.7,1.5]].map(([a,c])=>y.noktasi('ses',[x+a*r,yy+c*r,z])))); } };
    ciz(); tutamak.duzey.focus({preventScroll:true});
  }

  function tupluAc(kutu){
    const y=dunya().oda.yan; let secili=0,secim=dunya().kaliteAdi;
    const satir=[
      {ad:M.tuplu.kalite,deger:()=>buyuk(PRESETLER[secim]?.ad??M.tuplu.ozel),yap:a=>{ const i=KALITE.findIndex(p=>p.kalite===secim); secim=KALITE[(i+a+KALITE.length)%KALITE.length].kalite; }},
      {ad:M.tuplu.parlaklik,deger:()=>yuzde(goruntu.parlaklik),yap:a=>goruntuAyarla('parlaklik',Math.round((goruntu.parlaklik+a*PARLAKLIK.adim)*10)/10)},
      {ad:M.tuplu.titreme,deger:()=>goruntu.titreme?M.tuplu.acik:M.tuplu.kapali,yap:()=>{ goruntuAyarla('titreme',!goruntu.titreme); dunya().titremeOku(); }},
      (document.fullscreenEnabled||document.webkitFullscreenEnabled)&&!globalThis.Capacitor?.isNativePlatform?.()?{ad:M.tuplu.tamEkran,deger:()=>tamEkranMi()?M.tuplu.acik:M.tuplu.kapali,yap:async()=>{ await tamEkranDegistir(); }}:null,
    ].filter(Boolean);
    const ciz=()=>{ if(S?.alet!=='goruntu') return; y.goruntu.goster(ekranVerisi(satir,secili,secim)); uygula.disabled=secim===dunya().kaliteAdi; durum.textContent=uygula.disabled?'':'Kalite seçildi · Uygula ile değiştir'; };
    const degis=async(i,a)=>{ secili=i; ses('dugme'); await satir[i].yap(a); ciz(); };
    const dugmeler=satir.map((s,i)=>{
      const b=el('button',{sinif:'yan-satir',ozellik:{'aria-label':s.ad}});
      b.addEventListener('click',e=>{ const r=b.getBoundingClientRect(); degis(i,e.detail&&e.clientX<r.left+r.width/2?-1:1); });
      const uz=()=>{ if(secili!==i){ secili=i; ses('dugme-ustu'); ciz(); } }; b.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse') uz(); }); b.addEventListener('focus',uz);
      b.addEventListener('keydown',e=>{ const d={ArrowDown:1,ArrowUp:-1}[e.key], a={ArrowRight:1,ArrowLeft:-1}[e.key]; if(d) dugmeler[(i+d+satir.length)%satir.length].focus({preventScroll:true}); else if(a) degis(i,a); else return; e.preventDefault(); e.stopPropagation(); });
      kutu.append(b); return b;
    });
    const durum=el('p',{sinif:'yan-kalite-bilgi',ozellik:{role:'status'}});
    const uygula=el('button',{sinif:'dugme ana yan-uygula',yazi:'Uygula',tik:()=>{ses('dugme');dunya().kalite(secim);ciz();}});
    kutu.append(el('p',{sinif:'yan-yardim',yazi:M.tuplu.yardim}),durum,uygula);
    S.izle=()=>dugmeler.forEach((b,i)=>oturt(b,dikdortgen(y.goruntu.satirYeri(i).map(n=>y.noktasi('goruntu',n)))));
    S.yenile=ciz; ciz(); dugmeler[0].focus({preventScroll:true});
  }
  const ekranVerisi=(satir,secili,kaliteAdi=dunya().kaliteAdi)=>({satirlar:satir.map(s=>[buyuk(s.ad),s.deger()]),secili,titreme:goruntu.titreme,
    kalite:Math.max(0,KALITE.findIndex(p=>p.kalite===kaliteAdi))/(KALITE.length-1),parlaklik:(goruntu.parlaklik-PARLAKLIK.az)/(PARLAKLIK.cok-PARLAKLIK.az)});

  /* ---------- aç / kapa ---------- */
  function ac(o){
    kapa();
    const D=dunya(), y=D.oda.yan, oge=ogeler(o), genel=el('nav',{sinif:'yan-genel',ozellik:{'aria-label':o.don?M.menu:M.anaMenu}});
    const kok=el('div',{sinif:'yan-menu'+(o.don?' oyunda':'')},genel,
      el('p',{sinif:'yan-ipucu',ozellik:{'aria-hidden':'true'}},...(o.don?M.ipucuOyunda:M.ipucu).map(([t,a])=>el('span',{},el('kbd',{yazi:t}),a))),
      surum?el('small',{sinif:'yan-surum',yazi:surum}):null);
    const dugme=Object.fromEntries(Object.entries(oge).map(([k,v])=>{
      const b=el('button',{sinif:'yan-hedef',ozellik:{'aria-label':v.ad+(v.bilgi?'. '+v.bilgi:'')},tik:()=>{ sec(k); v.yap(); }},el('span',{yazi:v.ad}));
      b.style.zIndex=String(20+Math.round(y.YUZ[k].kutu[1][2]*10));
      b.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse') sec(k); }); b.addEventListener('focus',()=>sec(k));
      genel.append(b); return [k,b];
    }));
    S={o,kok,genel,oge,dugme,secili:null,alet:null,izle:null,yenile:null};
    kokEl.append(kok); kokEl.classList.add('menude');
    y.dosyaVar(Boolean(oge.devam)); y.isikKapa(false);
    y.radyo.goster({duzey:ayar.duzey,ortam:ayar.ortam,efekt:ayar.efekt,konusma:ayar.konusma},ayar.ses);
    y.goruntu.goster(ekranVerisi([{ad:M.tuplu.kalite,deger:()=>buyuk(PRESETLER[D.kaliteAdi]?.ad??'')},{ad:M.tuplu.parlaklik,deger:()=>yuzde(goruntu.parlaklik)}],-1));
    sec(oge.devam?'devam':'yeni',{sessiz:true,odak:matchMedia('(hover:hover)').matches});
    if(!o.don&&!oge.devam){ y.telefon.caldir(1.5); ses('telefon-cal'); }
    const benim=S; (function dongu(){ if(S!==benim||!dunya()) return; for(const [k,b] of Object.entries(dugme)) oturt(b,dikdortgen(koseler(y.YUZ[k].kutu))); S.izle?.(); requestAnimationFrame(dongu); })();
  }
  function kapa(){
    if(!S) return;
    const D=dunya(); S.kok.remove(); S=null; kokEl.classList.remove('menude');
    if(D){ D.oda.yan.sec(null); D.oda.yan.yaklas(null); D.ilgilen(null); }
  }
  // Pencere (onay, kaynaklar) açıksa tuş onundur
  function tus(e){
    if(!S||kokEl.querySelector('.perde')) return;
    if(e.key==='Escape'){ e.preventDefault(); e.stopImmediatePropagation(); if(e.repeat) return; if(S.alet){ ses('dugme'); uzaklas(); } else if(S.o.don){ ses('dugme'); S.o.don(); } return; }
    if(S.alet) return;
    const yon={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(yon){ e.preventDefault(); yone(...yon); }
    else if(e.key==='Enter'&&!document.activeElement?.closest?.('.yan-menu')&&!e.repeat){ e.preventDefault(); S.dugme[S.secili]?.click(); }
  }
  addEventListener('keydown',tus,true);
  document.addEventListener('fullscreenchange',()=>S?.yenile?.());
  return {ac,kapa,get acik(){return Boolean(S);}};
}
