// Sorgu odası: hazır resimlerden kurulur (varliklar/gorsel/oda). Kapı açılır, köylü kapıda ufacık belirir, yürür,
// masanın karşısına oturur; kamera konuşma yerine yaklaşır. Oda karanlıktır, tavandaki ampul aydınlatır.
// Öndeki masa müfettişin masasının o anki hâlidir: kartlar, tepsideki taşlar, kutudaki ölüler perspektife yatırılır.
//
//   const s=sorguSahnesi({kisi:{id,kadin}, masa:{kartlar,oluler,taslar}, hiz, olay(ad), hazir()});
//   s.baslat(); s.atla(); s.durdur(); s.hazirMi
// Ölçüler oda resminin pikselidir (1672x941).
import {cv,ana,hedefAyarla} from '../teknik/tuval.js';
import {resim} from '../../platform/gorseller.js';
import {kuklaCiz,kuklaVar,kuklaGovdeKutusu,kuklaBoyVar} from '../kukla.js';
import {poz} from '../rig/poz.js';
import {sozGuncelle} from '../../diyalog/konusma.js';
import {azHareket} from '../../platform/tercih.js';

export const ODA={w:1672,h:941,
  kapali:{x:993,y:187}, acik:{x:994,y:149}, aralik:{x:1037,y:233,w:217,h:472},
  ampul:{x:519,y:5,olcek:.4,isik:{x:545,y:246}}, // soldaki iki kirişin arasında
  masa:{x:376,y:583},
  kapida:{x:1146,y:320,s:.168}, ayakta:{x:893,y:300,s:.56}, koltuk:{x:893,y:369,s:.56},
  bakis:{x:383,y:180,w:1154,h:650}};
// Masa parçasının içindeki yüzeyler (parça pikseli). Uzak kenar y0'da a0..b0, yakın kenar y1'de a1..b1.
export const MASA_YUZ={
  kartlar:{y0:86,a0:253,b0:629,y1:232,a1:210,b1:654},
  tepsi:{y0:52,a0:128,b0:193,y1:197,a1:72,b1:160},
  kutu:{y0:112,a0:726,b0:898,y1:182,a1:728,b1:922},
  kapak:{y0:24,a0:720,b0:890,y1:92,a1:720,b1:894}};
// Giriş çizelgesi (ms)
export const GIRIS={kapi:250,belir:[450,900],yuru:[900,2500],otur:[2500,2900],kapa:2850,yakin:[2200,3300],son:3300,
  adimlar:[1000,1380,1760,2140]};

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Köylü kapıda belirince ampul cızırdar, birkaç kez yanıp söner, kısa bir süre iyice kararır, sonra yeniden yanar.
const SONMELER=[[0,70,.3],[110,160,.6],[230,270,.25],[330,420,.65],[480,520,.3]]; // [baş, son (ms), ışık]
const KARANLIK=.28, KARANLIK_SON=950, ACILIS=420;
function ampulKisik(t){
  const u=t-GIRIS.belir[0];
  if(u<0) return 1;
  if(u<650){ const s=SONMELER.find(([a,z])=>u>=a&&u<z); return s?s[2]:KARANLIK; }
  if(u<KARANLIK_SON) return KARANLIK;
  const d=clamp((u-KARANLIK_SON)/ACILIS,0,1);
  return KARANLIK+(1-KARANLIK)*d*d*(3-2*d);
}
const lerp=(a,b,t)=>a+(b-a)*t;
const yumusak=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1); return t*t*(3-2*t);};
const KART_ORAN=303/366;

// Yüzeydeki (u: soldan sağa 0..1, v: uzaktan yakına 0..1) noktanın yeri ve o derinlikteki genişlik.
// Derinlik perspektifle sıkışır: genişlik ekranda y ile doğrusal değişir.
export function yuzNokta(q,u,v){
  const w0=q.b0-q.a0, w1=q.b1-q.a1, w=1/lerp(1/w0,1/w1,v), t=(w-w0)/((w1-w0)||1e-9);
  const tt=Math.abs(w1-w0)<1e-6?v:t;
  return {x:lerp(q.a0,q.a1,tt)+w*u,y:lerp(q.y0,q.y1,tt),w};
}
// Düz bir tuvali yüzeye yatırır (satır satır; üst ve alt kenar yatay olduğu için kesin).
function yatir(k,kaynak,q){
  const w0=q.b0-q.a0, w1=q.b1-q.a1, H=kaynak.height, W=kaynak.width, adim=.5;
  const vAl=y=>{const t=(y-q.y0)/(q.y1-q.y0), w=lerp(w0,w1,t); return Math.abs(w1-w0)<1e-6?t:(1/w-1/w0)/(1/w1-1/w0);};
  for(let y=q.y0;y<q.y1;y+=adim){
    const t=(y-q.y0)/(q.y1-q.y0), v=vAl(y), v2=vAl(Math.min(q.y1,y+adim));
    k.drawImage(kaynak,0,v*H,W,Math.max(.5,(v2-v)*H),lerp(q.a0,q.a1,t),y,lerp(w0,w1,t),adim+.35);
  }
}
const tuval=(w,h)=>{const t=document.createElement('canvas'); t.width=Math.max(1,Math.round(w)); t.height=Math.max(1,Math.round(h)); return t;};

// Kartın düz resmi: portre + çerçeve. Eksik resim varsa null (sonra yeniden denenir).
function kartCiz(k,id,x,y,w,{soluk=false,secili=false,olu=false}={}){
  const p=resim('portre/'+id), c=resim('masa/kisi-karti'); if(!p||!c) return false;
  const h=w/KART_ORAN, x0=x-w/2, y0=y-h/2;
  k.save();
  if(secili){k.shadowColor='rgba(255,214,130,.95)'; k.shadowBlur=w*.22;}
  k.fillStyle='#121513'; k.fillRect(x0+w*.05,y0+h*.04,w*.9,h*.9);
  k.shadowBlur=0;
  const iw=w*.88, ih=h*.885, o=Math.max(iw/p.width,ih/p.height), sw=iw/o, sh=ih/o;
  k.drawImage(p,(p.width-sw)/2,(p.height-sh)*.3,sw,sh,x0+w*.06,y0+h*.05,iw,ih);
  if(soluk){k.fillStyle='rgba(10,12,16,.55)'; k.fillRect(x0+w*.06,y0+h*.05,iw,ih);}
  if(olu){k.save(); k.translate(x,y0+h*.39); k.rotate(-.044); k.fillStyle='#0b0a09'; k.fillRect(-w*.33,-h*.045,w*.66,h*.09); k.restore();} // gözlerde siyah bant
  k.drawImage(c,x0,y0,w,h);
  k.restore();
  return true;
}

// Masa katmanı: masa parçası + üstündekiler. ozet = {kartlar:[{id,u,v,gen,soluk}], oluler:[id], taslar:[{ad,etkin}], secili}
// Döner: {t (2 kat çözünürlükte tuval), tam (bütün resimler vardı mı)}
export function masaKatmani(ozet){
  const m=resim('oda/masa'); if(!m) return null;
  const K=2, t=tuval(m.width*K,m.height*K), k=t.getContext('2d');
  let tam=true;
  k.scale(K,K); k.drawImage(m,0,0);
  // kartlar: önce düz, sonra yatırılır
  const FW=985, FH=742, duz=tuval(FW,FH), dk=duz.getContext('2d');
  for(const kart of ozet.kartlar||[]) if(!kartCiz(dk,kart.id,kart.u*FW,kart.v*FH,kart.gen*FW,{soluk:kart.soluk,secili:kart.id===ozet.secili})) tam=false;
  yatir(k,duz,MASA_YUZ.kartlar);
  // taşlar: tepside sırayla
  const taslar=ozet.taslar||[];
  taslar.forEach((ts,i)=>{
    const r=resim('masa/'+ts.ad); if(!r){tam=false; return;}
    const n=yuzNokta(MASA_YUZ.tepsi,.5,(i+.5)/taslar.length), w=n.w*.86, h=w*r.height/r.width*.5;
    k.save(); k.globalAlpha=ts.etkin?1:.4; k.drawImage(r,n.x-w/2,n.y-h/2,w,h); k.restore();
  });
  // ölenler: kutuda, sığmayanlar kapakta
  (ozet.oluler||[]).forEach((id,i)=>{
    const q=i<8?MASA_YUZ.kutu:MASA_YUZ.kapak, j=i%8, n=yuzNokta(q,.14+(j%4)*.24,j<4?.3:.74), w=n.w*.2, dz=tuval(120,120/KART_ORAN);
    if(!kartCiz(dz.getContext('2d'),id,60,60/KART_ORAN,120,{olu:true})){tam=false; return;}
    const h=w/KART_ORAN*(i<8?.52:.8);
    k.save(); k.filter='grayscale(1) brightness(.78)'; k.translate(n.x,n.y); k.rotate(((i*37)%11-5)*.035); k.drawImage(dz,-w/2,-h/2,w,h); k.restore();
  });
  return {t,tam};
}

// Işık haritası: ampulün çevresi sıcak ve aydınlık, köşeler karanlık (sahnenin üstüne çarpılır).
function isikHaritasi(){
  const B=4, t=tuval(ODA.w/B,ODA.h/B), k=t.getContext('2d'), L=ODA.ampul.isik;
  k.fillStyle='rgb(14,12,17)'; k.fillRect(0,0,t.width,t.height);
  k.globalCompositeOperation='lighter';
  // ampulün çevresi: hızla sönen sıcak ışık (köşeler karanlıkta kalır)
  let g=k.createRadialGradient(L.x/B,L.y/B,4,L.x/B,L.y/B,820/B);
  g.addColorStop(0,'rgb(240,222,186)'); g.addColorStop(.14,'rgb(200,164,116)'); g.addColorStop(.32,'rgb(116,88,58)');
  g.addColorStop(.58,'rgb(40,30,22)'); g.addColorStop(1,'rgb(0,0,0)');
  k.fillStyle=g; k.fillRect(0,0,t.width,t.height);
  // masanın üstüne düşen ışık
  g=k.createRadialGradient(860/B,700/B,10,860/B,700/B,520/B);
  g.addColorStop(0,'rgb(96,74,46)'); g.addColorStop(.6,'rgb(30,22,14)'); g.addColorStop(1,'rgb(0,0,0)');
  k.fillStyle=g; k.fillRect(0,0,t.width,t.height);
  // ampulden uzak sağ yan (kapı tarafı) biraz daha karanlık
  k.globalCompositeOperation='multiply';
  g=k.createLinearGradient(L.x/B,0,ODA.w/B,0); g.addColorStop(0,'#fff'); g.addColorStop(.45,'rgb(200,200,200)'); g.addColorStop(1,'rgb(120,120,120)');
  k.fillStyle=g; k.fillRect(0,0,t.width,t.height);
  return t;
}

// Bakış dikdörtgenini tuvale oturtur: dikdörtgen bütünüyle görünür, oda resminin dışı görünmez.
export function kameraKur(r,cw,ch){
  const s=Math.max(Math.min(cw/r.w,ch/r.h),cw/ODA.w,ch/ODA.h), vw=cw/s, vh=ch/s;
  const cx=clamp(r.x+r.w/2,vw/2,ODA.w-vw/2), cy=clamp(r.y+r.h/2,vh/2,ODA.h-vh/2);
  return {s,ox:cw/2-cx*s,oy:ch/2-cy*s};
}

export function sorguSahnesi({kisi,masa={},hiz=1,olay=()=>{},hazir=()=>{}}){
  let acik=false, istek=0, bas=0, son=0, ek=0, hazirOldu=false, olaylar=new Set();
  let katman=null, isik=null, olcu=null, kirp={sonra:1.5,kapali:0}, bakis={x:0,y:0,hx:0,hy:0,sonra:2};
  const id=kisi.id, eskiPoz={};
  const rnd=()=>Math.random();

  function olc(){
    const w=cv.clientWidth, h=cv.clientHeight; if(w<8||h<8) return null;
    const d=Math.min(globalThis.devicePixelRatio||1,1.5,2400/w), W=Math.round(w*d), H=Math.round(h*d);
    if(cv.width!==W) cv.width=W; if(cv.height!==H) cv.height=H;
    const son_=kameraKur(ODA.bakis,w,h), kok=cv.parentElement;
    // arayüz yerleşimi: alt yazının oturacağı çizgi ve sağ panelin başlayacağı yer (CSS pikseli)
    kok?.style.setProperty('--sorgu-masa',Math.round(clamp(son_.oy+648*son_.s,h*.35,h*.8))+'px');
    kok?.style.setProperty('--sorgu-kisi',Math.round(clamp(son_.ox+ODA.koltuk.x*son_.s,w*.2,w*.8))+'px');
    kok?.style.setProperty('--sorgu-panel',Math.round(clamp(son_.ox+1262*son_.s,w*.55,w*.82))+'px');
    return olcu={w,h,d,ilk:kameraKur({x:0,y:0,w:ODA.w,h:ODA.h},w,h),son:son_};
  }
  const bildir=ad=>{ if(!olaylar.has(ad)){olaylar.add(ad); try{olay(ad.replace(/-\d+$/,''));}catch{/* ses yoksa sessiz */}} };

  // t anındaki kişi: yer, boy, görünürlük
  function figur(t){
    const G=GIRIS, K=ODA.kapida, A=ODA.ayakta, O=ODA.koltuk;
    const y=yumusak(G.yuru[0],G.yuru[1],t), o=yumusak(G.otur[0],G.otur[1],t);
    const s=1/lerp(1/K.s,1/A.s,y), d=(s-K.s)/(A.s-K.s); // derinlikte eşit adım: boy 1/uzaklıkla büyür
    const adim=clamp((t-G.yuru[0])/(G.yuru[1]-G.yuru[0]),0,1)*4.2, genlik=Math.min(1,y*6,(1-y)*6);
    return {x:lerp(K.x,A.x,d)+Math.sin(adim*Math.PI)*9*s/A.s*genlik,
      y:lerp(lerp(K.y,A.y,d),O.y,o)-Math.abs(Math.sin(adim*Math.PI))*14*s/A.s*genlik,
      s,gorun:yumusak(G.belir[0],G.belir[1],t),kapida:y<.08,adim:adim*genlik,yuruyor:genlik>.02,otur:o};
  }
  // Belden aşağısı (boydan resmi yoksa): yürürken görünen koyu giysi ve bacaklar (oturunca masanın arkasında kalır)
  function altBeden(k,f){
    const g=kuklaGovdeKutusu(id,0); if(!g) return;
    const ust=g.alt-40, etek=ust+980, ayak=2290, o=g.omuz, sal=Math.sin(f.adim*Math.PI);
    const gr=k.createLinearGradient(0,ust,0,ayak); gr.addColorStop(0,'#1d1610'); gr.addColorStop(1,'#0b0806');
    k.fillStyle=gr;
    k.beginPath();
    if(kisi.kadin){ k.moveTo(-o*.47,ust); k.lineTo(o*.47,ust); k.lineTo(o*.56+sal*14,ayak-30); k.lineTo(-o*.56+sal*14,ayak-30); }
    else{ k.moveTo(-o*.47,ust); k.lineTo(o*.47,ust); k.lineTo(o*.43,etek); k.lineTo(-o*.43,etek); }
    k.closePath(); k.fill();
    if(!kisi.kadin) for(const yon of [-1,1]){
      const kalk=Math.max(0,sal*yon)*90, x=yon*o*.2+sal*yon*26;
      k.fillRect(x-o*.13,etek-10,o*.26,ayak-etek-kalk);
    }
  }

  function ciz(simdi){
    istek=0; if(!acik) return;
    istek=requestAnimationFrame(ciz);
    const dt=Math.min(.1,(simdi-son)/1000||0); son=simdi;
    const o=olcu&&olcu.w===cv.clientWidth&&olcu.h===cv.clientHeight?olcu:olc(); if(!o) return;
    const oda=resim('oda/oda'); if(!oda) return; // resimler gelene dek karanlık
    const t=azHareket?GIRIS.son:Math.min(GIRIS.son,(simdi-bas)*hiz+ek);
    if(!hazirOldu&&t>=GIRIS.son){hazirOldu=true; try{hazir();}catch(e){console.error(e);}}
    if(t>=GIRIS.kapi) bildir('kapi-ac');
    GIRIS.adimlar.forEach((a,i)=>{ if(t>=a&&t<GIRIS.son) bildir('adim-'+i); });
    if(t>=GIRIS.otur[0]+60) bildir('sandalye');
    if(t>=GIRIS.kapa) bildir('kapi-kapa');
    if(t>=GIRIS.belir[0]) bildir('ampul');
    sozGuncelle(dt);
    if(!katman||!katman.tam){ const y=masaKatmani({...masa,secili:id}); if(y) katman=y; }
    isik??=isikHaritasi();

    const k=ana; hedefAyarla(ana);
    const kt=yumusak(GIRIS.yakin[0],GIRIS.yakin[1],t), sK=Math.exp(lerp(Math.log(o.ilk.s),Math.log(o.son.s),kt));
    // yakınlaşırken görüntünün ortası düz bir yol izlesin: iki kameranın gösterdiği oda noktası arasında gidilir
    const cx=lerp((o.w/2-o.ilk.ox)/o.ilk.s,(o.w/2-o.son.ox)/o.son.s,kt), cy=lerp((o.h/2-o.ilk.oy)/o.ilk.s,(o.h/2-o.son.oy)/o.son.s,kt);
    k.setTransform(1,0,0,1,0,0); k.globalAlpha=1; k.globalCompositeOperation='source-over'; k.filter='none';
    k.fillStyle='#050404'; k.fillRect(0,0,cv.width,cv.height);
    k.setTransform(o.d*sK,0,0,o.d*sK,o.d*(o.w/2-cx*sK),o.d*(o.h/2-cy*sK));
    k.drawImage(oda,0,0,ODA.w,ODA.h);
    // kapı
    const acikMi=yumusak(GIRIS.kapi,GIRIS.kapi+140,t)*(1-yumusak(GIRIS.kapa,GIRIS.kapa+140,t));
    const kk=resim('oda/kapi-kapali'), ka=resim('oda/kapi-acik');
    if(ka&&acikMi>0){k.globalAlpha=acikMi; k.drawImage(ka,ODA.acik.x,ODA.acik.y); k.globalAlpha=1;}
    // kapanan kapı kişinin arkasında kalır (kişi kapıdan geçmiştir)
    if(kk&&acikMi<1){k.globalAlpha=1-acikMi; k.drawImage(kk,ODA.kapali.x,ODA.kapali.y); k.globalAlpha=1;}
    // kişi
    const f=figur(t);
    if(f.gorun>0&&kuklaVar(id)){
      const A=ODA.aralik;
      k.save();
      if(f.kapida){k.beginPath(); k.rect(A.x,A.y,A.w,A.h); k.clip();}
      k.translate(f.x,f.y); k.scale(f.s,f.s);
      const boyVar=kuklaBoyVar(id);
      if(f.otur<1&&!boyVar) altBeden(k,f);
      const z=simdi/1000, konus=poz.agizAc||0;
      kuklaCiz(id,{kafaY:0,boy:boyVar?1-clamp(f.otur*2-1,0,1):0,erime:boyVar?1-clamp(f.otur*2,0,1):0,hx:Math.sin(z*.7)*3+bakis.hx,hy:Math.sin(z*1.13)*2+bakis.hy+konus*3,
        egim:Math.sin(z*.5)*.012+(f.yuruyor?Math.sin(f.adim*Math.PI)*.03:0)+konus*Math.sin(z*7)*.012,nefes:.5+.5*Math.sin(z*1.6)});
      k.restore();
      if(f.gorun<1){k.fillStyle=`rgba(6,4,3,${1-f.gorun})`; k.fillRect(A.x,A.y,A.w,A.h);} // karanlıktan çıkar
    }
    // masa
    if(katman) k.drawImage(katman.t,ODA.masa.x,ODA.masa.y,katman.t.width/2,katman.t.height/2);
    // ışık
    const titre=azHareket?1:(.94+.06*Math.sin(z_(simdi)*13.7)*Math.sin(z_(simdi)*3.1)+(Math.sin(z_(simdi)*.83)>.985?-.25:0))*ampulKisik(t);
    k.globalCompositeOperation='multiply'; k.drawImage(isik,0,0,ODA.w,ODA.h);
    k.globalCompositeOperation='source-over';
    if(titre<1){k.fillStyle=`rgba(0,0,0,${clamp(1-titre,0,.8)})`; k.fillRect(0,0,ODA.w,ODA.h);}
    const am=resim('oda/ampul'), L=ODA.ampul;
    if(am) k.drawImage(am,L.x,L.y,am.width*L.olcek,am.height*L.olcek);
    k.globalCompositeOperation='screen';
    let g=k.createRadialGradient(L.isik.x,L.isik.y,2,L.isik.x,L.isik.y,150);
    g.addColorStop(0,`rgba(255,232,170,${.8*titre})`); g.addColorStop(.25,`rgba(255,196,110,${.3*titre})`); g.addColorStop(1,'rgba(255,170,80,0)');
    k.fillStyle=g; k.fillRect(L.isik.x-160,L.isik.y-160,320,320);
    k.globalCompositeOperation='source-over';

    // göz: kırpma ve bakış
    kirp.sonra-=dt;
    if(kirp.kapali>0){kirp.kapali-=dt; poz.goz=.1;} else poz.goz=.74;
    if(kirp.sonra<=0){kirp.kapali=.11; kirp.sonra=2.2+rnd()*3.8;}
    bakis.sonra-=dt;
    if(bakis.sonra<=0){ const kacar=rnd()<.3; bakis.x=kacar?(rnd()-.5)*1.2:0; bakis.y=kacar?rnd()*.5:0; bakis.sonra=kacar?.7+rnd()*.9:1.6+rnd()*2.6; }
    const hedefY=f.yuruyor?.55:bakis.y, kb=1-Math.exp(-dt*9);
    poz.gx+=(bakis.x-poz.gx)*kb; poz.gy+=(hedefY-poz.gy)*kb;
  }
  const z_=ms=>ms/1000;
  const boyut=()=>{olcu=null;};

  return {
    get hazirMi(){return hazirOldu;},
    baslat(){
      acik=true; for(const a of ['gx','gy','goz','agizAc','agizGen','bakisX','bakisY','agizAralik']) eskiPoz[a]=poz[a];
      poz.gx=0; poz.gy=0; poz.bakisX=0; poz.bakisY=0; poz.agizAc=0; poz.agizAralik=0;
      bas=son=performance.now(); addEventListener('resize',boyut); olc();
      istek=requestAnimationFrame(ciz);
    },
    durdur(){acik=false; cancelAnimationFrame(istek); istek=0; removeEventListener('resize',boyut); Object.assign(poz,eskiPoz);
      for(const a of ['--sorgu-masa','--sorgu-kisi','--sorgu-panel']) cv.parentElement?.style.removeProperty(a);},
    // girişi atlar: kişi oturmuş, kamera yakında
    atla(){ if(!hazirOldu){ for(const a of ['kapi-ac','ampul','sandalye','kapi-kapa','adim-0','adim-1','adim-2','adim-3']) olaylar.add(a); ek=GIRIS.son; } },
    // masadaki değişiklik (ör. yeni bilgi) katmanı yeniler
    masaYenile(yeni){masa=yeni; katman=null;},
  };
}
