// A single GPU allocation per phase, with real rendered frames between phases.
// Replacing a request starts from the current partially-applied configuration.
export function kaliteGecisiKur({oku,uygula,doku,bitir,bekleme=5}){
  let hedef=null,sira=[],bekle=0,tamam=0,toplam=0,etiket='';
  function basla(yeni){
    const yarimDoku=sira[0]?.doku&&sira[0]?.is;
    hedef={...yeni};sira=[];bekle=1;tamam=0;
    const eski=oku(),ekle=(ad,k,v)=>{if(eski[k]!==v){sira.push({ad,k,v});eski[k]=v;}};
    ekle('Ay gölgeleri','golgeBoyut',hedef.golgeBoyut);
    ekle('Fener gölgeleri','fenerGolgeBoyut',hedef.fenerGolgeBoyut);
    ekle('Fener ışığı','fenerGolge',hedef.fenerGolge);
    ekle('Sis','sisKatman',hedef.sisKatman);
    ekle('Yağmur','yagmur',hedef.yagmur);
    if(eski.post!==hedef.post||eski.postBloom!==undefined||eski.postGrade!==undefined){
      // Stable offscreen pipeline: three independent effects, never a
      // different world shader program just because effects are toggled.
      sira.push({ad:'Görüntü ışıkları',k:'post',v:hedef.post});
      sira.push({ad:'Parlama',k:'postBloom',v:hedef.post});
      sira.push({ad:'Renk tonlama',k:'postGrade',v:hedef.post});
    }
    // Şeffaflık / HDR targets stay small until the next phases resize them.
    if(yarimDoku||eski.anisotropy!==hedef.anisotropy)sira.push({ad:'Doku süzme',k:'anisotropy',v:hedef.anisotropy,doku:true});
    const d=hedef.olcek-eski.olcek,n=Math.ceil(Math.abs(d)/.25);
    for(let i=1;i<=n;i++)sira.push({ad:'Çözünürlük',k:'olcek',v:i===n?hedef.olcek:eski.olcek+d*i/n});
    // Preset identity and MSAA apply last, after the other real frames.
    sira.push({ad:'Son ayarlar',k:'kalite',v:hedef.kalite,son:true});
    toplam=sira.length;etiket='Hazırlanıyor';
  }
  function kare(ms=16.7){
    if(!hedef)return false;
    // On a slow GPU, five already slow frames must not multiply the delay.
    // Always keep at least one real frame between allocations.
    if(bekle>0){bekle-=Math.max(1,Math.floor(ms/16.7));return false;}
    const a=sira[0];etiket=a.ad;
    if(a.doku){
      a.is??=doku(a.v);
      if(!a.is.next().done){bekle=0;return true;}
    }
    uygula(a.k,a.v,a.son?hedef:null);
    sira.shift();tamam++;bekle=bekleme;
    if(!sira.length){const h=hedef;hedef=null;bitir(h);}
    return true;
  }
  return {basla,kare,get durum(){return hedef?{hedef:hedef.kalite,ad:etiket,ilerleme:tamam/toplam}:null;}};
}
