import * as T from 'three';
import {evrakCiz} from '../evrak.js';

// Anı ekranı: zincir, saat, anlatıcı, zaman çizgisi, el değiştiren eşya ve kişilerin adı.
const kac=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
export function arayuzKur(root,adet){
  const k=document.createElement('div');k.className='hatira';
  k.innerHTML=`<div class="izNot"></div><div class="izYuk" hidden><i></i><span></span></div>
  <div class="izFilm" hidden>
    <div class="izBant ust"></div><div class="izBant alt"></div><div class="izFoto" hidden></div><div class="izKul"></div><div class="izSon" hidden></div>
    <div class="izZincir"></div>
    <header><b></b><span></span></header>
    <div class="izDevir" hidden><div><span></span><i></i><span></span></div><em></em></div>
    <div class="izAdlar"></div>
    <footer><div class="izSoz"></div><div class="izHat"><u></u><i></i></div><small></small></footer>
  </div><div class="izKara" hidden></div>`;
  root.append(k);
  const q=s=>k.querySelector(s),not_=q('.izNot'),film=q('.izFilm'),soz=q('.izSoz'),bas=q('header b'),alt=q('header span'),cizgi=q('.izHat i'),isaret=q('.izHat u'),kumanda=q('small');
  const devir=q('.izDevir'),[dk,di]=devir.querySelectorAll('span'),de=devir.querySelector('em'),adlar=q('.izAdlar'),zincir=q('.izZincir'),foto=q('.izFoto'),yuk=q('.izYuk'),son=q('.izSon'),kara=q('.izKara');
  zincir.innerHTML=Array.from({length:adet},()=>'<i></i>').join('');
  const onceki={},yaz=(o,a,v)=>{const s=a+v;if(o.__s!==s){o.__s=s;o[a]=v;}};
  const etiket=new Map(),v=new T.Vector3();
  return {
    kok:k,film,
    not:(html,gorun=true)=>{not_.hidden=!gorun;if(gorun)yaz(not_,'innerHTML',html);},
    yukleme(oran){yuk.hidden=oran===null;if(oran!==null){yuk.firstChild.style.width=100*oran+'%';yaz(yuk.lastChild,'textContent','Gece toplanıyor');}},
    ac(v){film.hidden=!v;root.classList.toggle('anida',v);if(!v){for(const e of etiket.values())e.remove();etiket.clear();devir.hidden=true;foto.hidden=true;son.hidden=true;soz.textContent='';soz.__s='';}},
    karart(g){kara.hidden=g<=.003;if(!kara.hidden)kara.style.opacity=g.toFixed(3);},
    zincir(alinan,simdi){
      const s=alinan+'/'+simdi;if(onceki.z===s)return;onceki.z=s;
      [...zincir.children].forEach((e,i)=>{e.className=i===simdi?'simdi':i<alinan?'dolu':'';});
    },
    baslik(a,b){yaz(bas,'textContent',a);yaz(alt,'textContent',b);},
    isaretler(l,sure){isaret.innerHTML=l.map(d=>`<s style="left:${(100*d.t/sure).toFixed(2)}%" title="${kac(d.ne)}"></s>`).join('');},
    kare({oran,metin,sozGuc,perde,mod,kumandaMetni,serbest}){
      cizgi.style.width=(100*oran).toFixed(2)+'%';
      if(soz.__s!=='textContent'+metin)yaz(soz,'textContent',metin);soz.style.opacity=sozGuc.toFixed(3);
      film.style.setProperty('--perde',perde.toFixed(3));
      if(film.dataset.hiz!==mod)film.dataset.hiz=mod;film.classList.toggle('serbest',serbest);
      yaz(kumanda,'innerHTML',kumandaMetni);
    },
    devir(d,g){
      devir.hidden=g<=.003;if(devir.hidden)return;
      yaz(dk,'textContent',d.kimden);yaz(di,'textContent',d.kime);yaz(de,'textContent',d.ne);devir.style.opacity=g.toFixed(3);devir.style.setProperty('--ac',g.toFixed(3));
    },
    /** Yanıktan kalan aile fotoğrafı: ilk istenişte köydeki evraktan çizilir. */
    foto(g){
      foto.hidden=g<=.003;if(foto.hidden)return;
      if(!foto.firstChild){const c=document.createElement('canvas');foto.append(c);evrakCiz('fotograf').then(t=>{c.width=t.width;c.height=t.height;c.getContext('2d',{willReadFrequently:true}).drawImage(t,0,0);}).catch(()=>{});}
      foto.style.opacity=Math.min(1,g).toFixed(3);foto.style.setProperty('--yak',Math.min(1,g).toFixed(3));
    },
    /** Kapanış: satırlar sırayla belirir. satir: [an, metin, sınıf] */
    kapanis(satir,t,g){
      son.hidden=g<=.003;if(son.hidden)return;
      const s=satir.map(([a,m,c=''],i)=>`<p class="${c}" data-i="${i}">${kac(m)}</p>`).join('');if(son.__s!==s){son.__s=s;son.innerHTML=s;}
      son.style.opacity=g.toFixed(3);[...son.children].forEach((e,i)=>{e.style.opacity=Math.min(1,Math.max(0,(t-satir[i][0])/.9)).toFixed(3);});
    },
    /** Kişilerin adı, başlarının üstünde ince bir çizgiyle. */
    adlar(liste,camera,w,h){
      const kul=new Set();
      for(const {ad,alt:a,yer,guc} of liste){
        v.copy(yer).project(camera);if(guc<.01||v.z>1||Math.abs(v.x)>.96||Math.abs(v.y)>.92)continue;
        let e=etiket.get(ad);if(!e){e=document.createElement('div');e.innerHTML=`<b>${kac(ad)}</b>${a?`<span>${kac(a)}</span>`:''}`;adlar.append(e);etiket.set(ad,e);}
        kul.add(ad);e.style.opacity=guc.toFixed(3);e.style.transform=`translate(${((v.x*.5+.5)*w).toFixed(1)}px,${((-v.y*.5+.5)*h).toFixed(1)}px)`;
      }
      for(const [ad,e] of etiket)if(!kul.has(ad)){e.remove();etiket.delete(ad);}
    }
  };
}
