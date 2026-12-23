import {el} from './yardim.js';
import {HIKAYELER,ilerleme} from '../koy3d/gecmis/hikayeler/liste.js';

// "3D Köy" denince açılan liste: biten hikâyelerin adı. Tıklanan hikâye oynar.
export function hikayeSec(kok,{ses,sec}){
  const kapa=()=>panel.remove(),git=(id,bastan)=>{ses('dugme');kapa();sec(id,bastan);};
  const satir=h=>{
    const n=ilerleme(h);
    return el('div',{sinif:'hikaye-satir'},
      el('button',{sinif:'hikaye-ad',ozellik:{type:'button'},tik:()=>git(h.id,n>=h.adet)},
        el('b',{yazi:h.ad}),el('span',{yazi:h.ozet}),el('small',{yazi:n?n>=h.adet?'Bitti. Yeniden izle':`${n} / ${h.adet} · Kaldığın yerden`:'Yeni'})),
      n&&n<h.adet?el('button',{sinif:'hikaye-bastan',yazi:'Baştan başla',ozellik:{type:'button'},tik:()=>git(h.id,true)}):null);
  };
  const kapat=el('button',{sinif:'dugme',yazi:'Kapat',ozellik:{type:'button'},tik:kapa});
  const panel=el('div',{sinif:'perde hikayeler belir',ozellik:{role:'dialog','aria-modal':'true','aria-label':'3D Köy hikâyeleri'}},
    el('div',{sinif:'kagit'},el('h2',{yazi:'3D Köy'}),...HIKAYELER.filter(h=>!h.gizli).map(satir),el('div',{sinif:'dugme-sira'},kapat)));
  panel.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')kapa();});
  panel.addEventListener('click',e=>{if(e.target===panel)kapa();});
  kok.append(panel);panel.querySelector('.hikaye-ad').focus({preventScroll:true});
}
