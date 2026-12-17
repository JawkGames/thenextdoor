const DEPOLAMA_ANAHTARI='koy3d.grafik.v1';

export const PRESETLER={
  ultra:{
    kalite:'ultra',
    ad:'Ultra',
    olcek:2.0,
    fenerGolge:true,
    golgeBoyut:2048,
    fenerGolgeBoyut:512,
    post:true,
    yagmur:true,
    anisotropy:16,
    sisKatman:true
  },
  yuksek:{
    kalite:'yuksek',
    ad:'Yüksek',
    olcek:1.5,
    fenerGolge:true,
    golgeBoyut:2048,
    fenerGolgeBoyut:512,
    post:true,
    yagmur:true,
    anisotropy:8,
    sisKatman:true
  },
  orta:{
    kalite:'orta',
    ad:'Orta',
    olcek:1.25,
    fenerGolge:false,
    golgeBoyut:1024,
    fenerGolgeBoyut:512,
    post:true,
    yagmur:true,
    anisotropy:4,
    sisKatman:true
  },
  dusuk:{
    kalite:'dusuk',
    ad:'Düşük',
    olcek:1.0,
    fenerGolge:false,
    golgeBoyut:512,
    fenerGolgeBoyut:256,
    post:false,
    yagmur:false,
    anisotropy:2,
    sisKatman:false
  }
};

export function presetUygula(ad){
  const p=PRESETLER[ad]||PRESETLER.ultra;
  return {...p};
}

function dogrula(raw){
  if(!raw||typeof raw!=='object')return presetUygula('ultra');
  const baz=presetUygula(raw.kalite);
  return {
    kalite:PRESETLER[raw.kalite]?raw.kalite:'ozel',
    ad:PRESETLER[raw.kalite]?PRESETLER[raw.kalite].ad:'Özel',
    dinamik:raw.dinamik===true,
    olcek:typeof raw.olcek==='number'&&raw.olcek>=0.75&&raw.olcek<=2?raw.olcek:baz.olcek,
    fenerGolge:typeof raw.fenerGolge==='boolean'?raw.fenerGolge:baz.fenerGolge,
    golgeBoyut:[512,1024,2048].includes(raw.golgeBoyut)?raw.golgeBoyut:baz.golgeBoyut,
    fenerGolgeBoyut:[256,512,1024].includes(raw.fenerGolgeBoyut)?raw.fenerGolgeBoyut:baz.fenerGolgeBoyut,
    post:typeof raw.post==='boolean'?raw.post:baz.post,
    yagmur:typeof raw.yagmur==='boolean'?raw.yagmur:baz.yagmur,
    anisotropy:[2,4,8,16].includes(raw.anisotropy)?raw.anisotropy:baz.anisotropy,
    sisKatman:typeof raw.sisKatman==='boolean'?raw.sisKatman:baz.sisKatman
  };
}

export function ayarlariOku(){
  try{
    const veri=globalThis.localStorage?.getItem(DEPOLAMA_ANAHTARI);
    if(!veri)return presetUygula('ultra');
    return dogrula(JSON.parse(veri));
  }catch{
    return presetUygula('ultra');
  }
}

export function ayarlariYaz(cfg){
  const temiz=dogrula(cfg);
  try{
    globalThis.localStorage?.setItem(DEPOLAMA_ANAHTARI,JSON.stringify(temiz));
  }catch{
    // Yerel depolama kapalıysa sessizce yok sayılır.
  }
  return temiz;
}
