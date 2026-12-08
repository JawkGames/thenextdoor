// Oyunun dengesini ölçer: her zorlukta iki ayrı oyuncu (usta ve çaylak) çok sayıda oyunu baştan sona oynar.
//   node araclar/denge.js [oyun sayısı=400] [ilk tohum=1]
// Usta: kimin çok kişiyi tanıdığını bilir, eşyaların sahibini bulur, sıradakini korur, her taşı kullanır.
// Çaylak: rastgele köylü çağırır, hedefi bulursa korur, taşları rastgele şüphelilere dağıtır.
import {koyYukle} from './koy-yukle.js';
import {rng} from '../src/cekirdek/rastgele.js';
import * as M from '../src/tek/motor.js';

const n=Number(process.argv[2])||400, ilk=Number(process.argv[3])||1;
const koy=await koyYukle();

export function oyna(tohum,zorluk,usta){
  let d=M.tekBaslat({tohum,zorluk},koy);
  const r=rng(tohum*7919+(usta?17:91));
  const sec=l=>l[Math.floor(r()*l.length)];
  const S=()=>M.supheliler(d,koy);
  const iz={hedefBulunan:0,gun:0};
  while(!d.bitti){
    iz.gun=d.gun;
    if(S().length===1){ d=M.tekHukum(d,S()[0],koy); break; }
    if(M.sonGunMu(d)){ d=M.tekHukum(d,sec(S()),koy); break; }
    for(const x of M.sonSahne(d).nesneler) d=M.tekBul(d,x.id);
    const cagir=k=>{
      d=M.tekCagir(d,k,koy);
      for(const x of M.bulunanlar(d)) d=M.tekSor(d,k,{tur:'kimin',nesne:x.id},koy).durum;
      d=M.tekSor(d,k,{tur:'nerede'},koy).durum;
    };
    // çağrılar: önce eşyaların sahibini, sonra sahibin kendisini
    let tur=0;
    while(d.cagriKalan>0&&!d.hedef&&tur++<12){
      const acik=M.nesneBilgisi(d).filter(b=>!b.durum);
      if(!acik.length) break;
      let aday=null;
      for(const b of acik){
        const l=b.sahipler.filter(k=>!M.oluMu(d,k)&&!d.cagrilan.includes(k));
        if(l.length){aday=l[0]; break;}
      }
      if(!aday){
        const havuz=M.canlilar(d,koy).filter(k=>!d.cagrilan.includes(k));
        if(!havuz.length) break;
        aday=usta?[...havuz].sort((a,b)=>M.bilgiPuani(b,koy)-M.bilgiPuani(a,koy))[0]:sec(havuz);
      }
      cagir(aday);
    }
    // hedef: defterde yazılı olan ya da (usta için) geriye tek imza adayı kaldıysa onun tek sahibi
    let T=d.hedef;
    if(!T&&usta){
      const B=M.nesneBilgisi(d), acik=B.filter(b=>!b.durum);
      if(B.length===M.sonSahne(d).nesneler.length&&acik.length===1){
        const l=acik[0].sahipler.filter(k=>!M.oluMu(d,k)&&!acik[0].yaninda.includes(k));
        if(l.length===1) T=l[0];
      }
    }
    if(T) iz.hedefBulunan++;
    // kelepçe için çağrılmış bir şüpheli yoksa kalan hakla birini çağır
    if(d.cagriKalan>0&&!d.cagrilan.some(k=>S().includes(k))){ const l=S().filter(k=>k!==T); if(l.length) cagir(usta?l[0]:sec(l)); }
    const secili=new Set();
    const koyTas=(tas,k)=>{ if(k&&M.hamleOlur(d,tas,k,koy)){ d=M.tekHamle(d,tas,k,koy); secili.add(k); return true; } return false; };
    if(T){ if(!koyTas('sapka',T)) koyTas('kelepce',T); }
    if(!d.hamleler.kelepce){ const l=d.cagrilan.filter(k=>S().includes(k)&&!secili.has(k)); if(l.length) koyTas('kelepce',usta?l[0]:sec(l)); }
    for(const tas of ['sapka','arama-izni','buyutec']){
      if(d.hamleler[tas]) continue;
      const l=S().filter(k=>!secili.has(k));
      if(l.length) koyTas(tas,usta?l[0]:sec(l));
    }
    if(M.tasAcikMi(d,'tebesir')&&usta){
      const s=S(), yari=new Set(s.slice(0,Math.ceil(s.length/2)));
      const taraf={};
      for(const k of M.canlilar(d,koy)) taraf[k]=k===T?'sol':s.includes(k)?(yari.has(k)?'sol':'sag'):'sol';
      d=M.tekTebesir(d,taraf,koy);
    }
    d=M.tekGece(d,koy);
  }
  const o=M.tekOzet(d,koy);
  return {kazandi:o.kazandi,neden:o.neden,olen:o.olenler.length,kurtulan:o.kurtulanlar.length,gun:d.bitti.gun,hedefBulunan:iz.hedefBulunan,
    kalan:M.supheliler({...d,bitti:null},koy).length};
}

if(process.argv[1]&&process.argv[1].endsWith('denge.js')){
  const ort=(l,f)=>(l.reduce((t,x)=>t+f(x),0)/l.length);
  console.log(`${n} oyun, tohum ${ilk}..${ilk+n-1}`);
  console.log('zorluk    oyuncu   kazanma  ölen  kurtulan  hedef bulunan gün  bitiş günü  7. güne kalan');
  for(const z of M.ZORLUKLAR) for(const usta of [true,false]){
    const l=Array.from({length:n},(_,i)=>oyna(ilk+i,z,usta));
    const yedi=l.filter(x=>x.gun>=7);
    console.log(`${z.padEnd(9)} ${(usta?'usta':'çaylak').padEnd(7)}  %${(100*ort(l,x=>x.kazandi?1:0)).toFixed(0).padStart(3)}    ${ort(l,x=>x.olen).toFixed(1)}   ${ort(l,x=>x.kurtulan).toFixed(1)}       ${ort(l,x=>x.hedefBulunan).toFixed(1)}               ${ort(l,x=>x.gun).toFixed(1)}        %${(100*yedi.length/l.length).toFixed(0)}`);
  }
}
