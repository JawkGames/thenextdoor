import {rng} from '../cekirdek/rastgele.js';
import {gurultu,yankiDarbesi} from '../ses/uretec.js';

import {bolgeBul,tasMaske} from './yerlesim.js';

// Ayağın altındaki yüzey: önce mekânın kendi zemini, sonra taş döşeme, kalan her yer toprak.
export function yuzeyBul(x,z){
  const zemin=bolgeBul(x,z).zemin;
  if(zemin)return zemin==='tas'?'islak-tas':zemin;
  return tasMaske(x,z)>.45?'islak-tas':'toprak';
}

const ADIM_PROF={
  // Kalın yün halı: çoraplı ayağın boğuk, gıcırtısız basışı
  hali:{fBase:58,fDrop:34,subGain:0.40,thumpDur:0.16,gritGain:0.05,gritFreq:320,gritQ:0.8,gritDur:0.11,resFreq:88,resQ:0.8,resGain:0.02,lpCeiling:520,lpFloor:160,splashGain:0},
  ahsap:{
    fBase:68,
    fDrop:38,
    subGain:0.74,
    thumpDur:0.145,
    gritGain:0.13,
    gritFreq:410,
    gritQ:1.3,
    gritDur:0.085,
    resFreq:132,
    resQ:2.2,
    resGain:0.20,
    lpCeiling:920,
    lpFloor:230,
    splashGain:0
  },
  'islak-tas':{
    fBase:80,
    fDrop:44,
    subGain:0.38,
    thumpDur:0.072,
    gritGain:0.46,
    gritFreq:1380,
    gritQ:1.9,
    gritDur:0.048,
    resFreq:320,
    resQ:2.8,
    resGain:0.16,
    lpCeiling:2400,
    lpFloor:680,
    splashGain:0.38
  },
  kul:{
    fBase:54,
    fDrop:28,
    subGain:0.30,
    thumpDur:0.135,
    gritGain:0.50,
    gritFreq:1420,
    gritQ:0.95,
    gritDur:0.175,
    resFreq:155,
    resQ:1.0,
    resGain:0.03,
    lpCeiling:2100,
    lpFloor:520,
    splashGain:0
  },
  // Taze kar: tok darbe yok, sıkışan tanelerin gıcırtısı var
  kar:{fBase:50,fDrop:30,subGain:0.15,thumpDur:0.12,gritGain:0.34,gritFreq:1750,gritQ:0.7,gritDur:0.19,resFreq:90,resQ:0.8,resGain:0.0,lpCeiling:5200,lpFloor:1500,splashGain:0},
  toprak:{
    fBase:56,
    fDrop:29,
    subGain:0.34,
    thumpDur:0.140,
    gritGain:0.56,
    gritFreq:620,
    gritQ:0.85,
    gritDur:0.195,
    resFreq:96,
    resQ:0.9,
    resGain:0.02,
    lpCeiling:1650,
    lpFloor:380,
    splashGain:0
  }
};

export function adimParametreleri(yuzey='toprak',yavas=false){
  const p=ADIM_PROF[yuzey]??ADIM_PROF.toprak;
  if(!yavas){
    return {...p,gainScale:1.0,yavas:false,yuzey:ADIM_PROF[yuzey]?yuzey:'toprak'};
  }
  return {
    ...p,
    subGain:Number((p.subGain*0.56).toFixed(4)),
    gritGain:Number((p.gritGain*0.48).toFixed(4)),
    resGain:Number((p.resGain*0.50).toFixed(4)),
    splashGain:Number((p.splashGain*0.42).toFixed(4)),
    thumpDur:Number((p.thumpDur*1.14).toFixed(4)),
    gritDur:Number((p.gritDur*1.12).toFixed(4)),
    lpCeiling:Math.round(p.lpCeiling*0.74),
    lpFloor:Math.round(p.lpFloor*0.80),
    gainScale:0.52,
    yavas:true,
    yuzey:ADIM_PROF[yuzey]?yuzey:'toprak'
  };
}

function ayarOku(settingsKey){
  try{
    const raw=globalThis.localStorage?.getItem(settingsKey);
    const parsed=raw?JSON.parse(raw):null,sayi=(v,yok)=>typeof v==='number'?Math.max(0,Math.min(1,v)):yok;
    return {ses:parsed?.ses!==false,duzey:sayi(parsed?.duzey,.8),ortam:sayi(parsed?.ortam,1),efekt:sayi(parsed?.efekt,1)};
  }catch{
    return {ses:true,duzey:.8,ortam:1,efekt:1};
  }
}

function makeAudioBuffer(ctx,arrays){
  const buf=ctx.createBuffer(arrays.length,arrays[0].length,ctx.sampleRate);
  for(let ch=0;ch<arrays.length;ch++)buf.copyToChannel(arrays[ch],ch);
  return buf;
}

export function synthesizeAdim(ctx,dest,t,yuzey,yavas,r,noiseBuf){
  const p=adimParametreleri(yuzey,yavas);
  const pitchVar=0.93+r()*0.14;
  const surface=p.yuzey;

  // Yüzeye özel ana alçak geçiren zarf
  const lp=ctx.createBiquadFilter();
  lp.type='lowpass';
  lp.frequency.setValueAtTime(p.lpCeiling,t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(120,p.lpFloor),t+Math.max(p.thumpDur,p.gritDur));
  lp.Q.value=0.7;

  const bus=ctx.createGain();
  bus.gain.setValueAtTime(p.gainScale,t);
  bus.connect(lp);
  lp.connect(dest);

  // 1. Ağırlık vuruşu (iç mekan ahşap tok basış; taşta sert kısa darbe; toprakta yumuşak emilen basış)
  const attack=surface==='toprak'||surface==='kul'?0.018:surface==='islak-tas'?0.004:0.007;
  const secondOff=surface==='islak-tas'?0.046:0.056;
  for(const [off,freqMul,ampMul] of [[0,1.0,1.0],[secondOff,0.86,0.62]]){
    const st=t+off;
    const osc=ctx.createOscillator();
    const g=ctx.createGain();
    osc.type='sine';
    osc.frequency.setValueAtTime(p.fBase*pitchVar*freqMul,st);
    osc.frequency.exponentialRampToValueAtTime(Math.max(24,p.fDrop*pitchVar*freqMul),st+p.thumpDur*0.85);
    g.gain.setValueAtTime(0.0001,st);
    g.gain.linearRampToValueAtTime(p.subGain*ampMul,st+attack);
    g.gain.exponentialRampToValueAtTime(0.0001,st+p.thumpDur);
    osc.connect(g);
    g.connect(bus);
    osc.start(st);
    osc.stop(st+p.thumpDur+0.02);
  }

  // 2. Zemin gövde rezonansı (ahşapta boşluklu döşeme tınısı, taşta kısa sert yankı, toprakta neredeyse yok)
  if(p.resGain>0.03){
    const resDur=surface==='islak-tas'?0.048:0.12;
    const resOsc=ctx.createOscillator();
    const resG=ctx.createGain();
    resOsc.type='triangle';
    resOsc.frequency.setValueAtTime(p.resFreq*pitchVar,t);
    resOsc.frequency.exponentialRampToValueAtTime(p.resFreq*(surface==='islak-tas'?0.86:0.72),t+resDur);
    resG.gain.setValueAtTime(0.0001,t);
    resG.gain.linearRampToValueAtTime(p.resGain,t+(surface==='islak-tas'?0.003:0.009));
    resG.gain.exponentialRampToValueAtTime(0.0001,t+resDur);
    resOsc.connect(resG);
    resG.connect(bus);
    resOsc.start(t);
    resOsc.stop(t+resDur+0.02);
  }

  // 3. Yüzeye özgü doku katmanı
  if(noiseBuf){
    const startNoise=(st,dur,freqStart,freqEnd,q,gainPeak,att=0.008)=>{
      const src=ctx.createBufferSource();
      src.buffer=noiseBuf;
      src.playbackRate.value=0.86+r()*0.28;
      const bp=ctx.createBiquadFilter();
      bp.type='bandpass';
      bp.frequency.setValueAtTime(freqStart*pitchVar,st);
      bp.frequency.exponentialRampToValueAtTime(Math.max(160,freqEnd*pitchVar),st+dur);
      bp.Q.value=q;
      const ng=ctx.createGain();
      ng.gain.setValueAtTime(0.0001,st);
      ng.gain.linearRampToValueAtTime(gainPeak,st+att);
      ng.gain.exponentialRampToValueAtTime(0.0001,st+dur);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(bus);
      src.start(st,r()*Math.max(0,noiseBuf.duration-0.45),dur+0.03);
    };

    if(surface==='islak-tas'){
      // Sert arnavut taşına ökçe + taban teması (iki kısa sert taş darbesi)
      startNoise(t,0.042,p.gritFreq,820,p.gritQ,p.gritGain,0.003);
      startNoise(t+0.046,0.048,p.gritFreq*0.82,660,1.6,p.gritGain*0.72,0.004);
      // Islak taş yüzeyinden su sıçraması / şapırtı
      if(p.splashGain>0){
        startNoise(t+0.014,0.165,1850,640,1.15,p.splashGain,0.018);
      }
    }else if(surface==='toprak'){
      // Nemli toprak / çakıl ezilmesi ve bot tabanının toprağa gömülme hışırtısı
      startNoise(t,p.gritDur,p.gritFreq,310,p.gritQ,p.gritGain,0.022);
      startNoise(t+0.028,0.165,1260,620,1.05,p.gritGain*0.62,0.020);
      // İnce çakıl/toprak tanesi çıtırtıları
      startNoise(t+0.042,0.055,1520,980,2.2,p.gritGain*0.28,0.005);
      startNoise(t+0.095,0.065,1340,780,2.0,p.gritGain*0.24,0.006);
    }else if(surface==='kar'){
      startNoise(t,p.gritDur,p.gritFreq,900,p.gritQ,p.gritGain,0.03);
      for(let i=0;i<9;i++)startNoise(t+0.012+i*0.017+r()*0.009,0.026,2300+r()*1500,1500,2.6,p.gritGain*(0.62-0.04*i),0.003);
    }else if(surface==='kul'){
      // Kül ve kömürleşmiş enkaz ezilmesi + kuru çıtırtı
      startNoise(t,p.gritDur,p.gritFreq,680,p.gritQ,p.gritGain,0.016);
      startNoise(t+0.022,0.045,1950,1200,2.6,p.gritGain*0.36,0.004);
      startNoise(t+0.072,0.052,1680,980,2.4,p.gritGain*0.30,0.004);
    }else{
      // İç mekan ahşap lifi sürtünmesi (mevcut sevilen sıcak ahşap karakteri)
      startNoise(t,p.gritDur,p.gritFreq,p.gritFreq*0.58,p.gritQ,p.gritGain,0.010);
    }
  }
}

/** Alkış: her kişi kendi hızında çırpar; vuruş, avucun rengine göre süzülmüş kısa bir patlamadır. */
export function alkisDongusu(sr,r,{sure=4,kisi=26}={}){
  const n=Math.round(sr*sure),b=new Float32Array(n);
  for(let k=0;k<kisi;k++){
    const ara=.20+.13*r(),guc=.25+.75*r()*r(),f=900+1500*r(),w=2*Math.PI*f/sr,q=.90+.05*r(),c=2*q*Math.cos(w),d=q*q,m=Math.round(sr*.05),adet=Math.round(sure/ara);
    for(let j=0;j<adet;j++){
      const o=Math.floor(((j+(r()-.5)*.16)*sure/adet+k*.037+sure)%sure*sr);let a1=0,a2=0;
      for(let i=0;i<m;i++){const x=(r()*2-1)*Math.exp(-i/(sr*.0065)),y=x+c*a1-d*a2;a2=a1;a1=y;b[(o+i)%n]+=y*(1-q)*guc;}
    }
  }
  let en=1e-6;for(const v of b)en=Math.max(en,Math.abs(v));for(let i=0;i<n;i++)b[i]*=.8/en;
  return b;
}

/**
 * Bağıran kalabalık: her kişi rastgele aralıklarla tek bir açık heceyi haykırır. Gırtlak vuruşu üç rezonanstan geçer, hece sonunda perde düşer.
 * Düşük örnekleme hızında üretilir; uğultuda tiz aranmaz.
 */
export function ofkeDongusu(sr,r,{sure=6,kisi=20}={}){
  const n=Math.round(sr*sure),b=new Float32Array(n),HECE=[[720,1180,2500],[640,1020,2450],[480,900,2400],[560,1650,2500],[400,780,2300]];
  for(let k=0;k<kisi;k++){
    const kadin=r()<.28,f0=(kadin?235:128)*(.86+.3*r()),guc=.3+.7*r()*r(),boy=kadin?1.14:1;let i0=Math.floor(r()*n*.12);
    while(i0<n){
      const d=Math.round(sr*(.16+.42*r())),h=HECE[Math.floor(r()*HECE.length)],tepe=1.15+.35*r();
      const R=h.map((f,i)=>{const w=2*Math.PI*f*boy/sr,q=Math.exp(-Math.PI*[95,120,190][i]/sr);return {c:2*q*Math.cos(w),d:q*q,g:(1-q)*[1,.8,.45][i],a:0,b:0};});
      let faz=0;
      for(let i=0;i<d;i++){
        const u=i/d,z=Math.min(1,u*9)*Math.min(1,(1-u)*3.2);faz+=f0*(1+(tepe-1)*Math.sin(Math.PI*Math.min(1,u*1.35)))*(1+.02*Math.sin(i*.004+k))/sr;if(faz>=1)faz-=1;
        const x=(1-2*faz)*.8+(r()*2-1)*.35;let y=0; // hırıltı
        for(const q of R){const v=x*q.g+q.c*q.a-q.d*q.b;q.b=q.a;q.a=v;y+=v;}
        b[(i0+i)%n]+=y*z*guc;
      }
      i0+=d+Math.round(sr*(.05+.75*r()*r()));
    }
  }
  let en=1e-6;for(const v of b)en=Math.max(en,Math.abs(v));for(let i=0;i<n;i++)b[i]=Math.tanh(b[i]*1.6/en)*.8;
  return b;
}

export function ses3dKur({settingsKey='7d7k-ayar'}={}){
  const AC=globalThis.AudioContext??globalThis.webkitAudioContext;
  if(!AC){
    return {
      cal(){},
      guncelle(){},
      ayarYenile(){},
      etkinlestir(){},
      getAudioState:()=>({
        supported:false,
        state:'unsupported',
        running:false,
        masterGain:0,
        surface:'toprak',
        rainLevel:0,
        windLevel:0,
        stoveLevel:0,
        lastStep:null,
        active:false
      }),
      renderStepOffline:null,
      temizle(){}
    };
  }

  const r=rng(194311);
  let ctx=null;
  let master=null;
  let dryBus=null;
  let wetSend=null;
  let ortamBus=null,ortamIslak=null,efektBus=null,efektIslak=null; // radyodaki ORTAM ve EFEKT düğmeleri bu yolları kısar
  let reverbRet=null;
  let bufs=null;
  let amb=null;
  let thunderTimer=12;
  let crackleTimer=0.8;
  let disposed=false;

  const diag={
    surface:'toprak',
    rainLevel:0,
    windLevel:0,
    stoveLevel:0,
    lastStep:null
  };

  const kayitlar=new Map();
  const seviyeler={'kapi-ac':.68,'kapi-acildi':.44,'kapi-kapa':.72,'kapi-cal':.48,tahta:2.4};
  let mentese=null;
  function setupGraph(){
    if(ctx||disposed)return;
    ctx=new AC();
    const dosyalar=import.meta.glob('./sesler/*.mp3',{eager:true,query:'?url',import:'default'});
    for(const [path,url] of Object.entries(dosyalar)){
      const ad=path.split('/').pop().slice(0,-4);
      kayitlar.set(ad,fetch(url).then(res=>res.arrayBuffer()).then(buf=>ctx.decodeAudioData(buf)).catch(()=>null));
    }
    const sr=ctx.sampleRate;

    master=ctx.createGain();
    const ayar=ayarOku(settingsKey);
    master.gain.value=ayar.ses?ayar.duzey:0;

    const compressor=ctx.createDynamicsCompressor();
    compressor.threshold.value=-14;
    compressor.knee.value=18;
    compressor.ratio.value=3.5;
    compressor.attack.value=0.008;
    compressor.release.value=0.18;

    const lowShelf=ctx.createBiquadFilter();
    lowShelf.type='lowshelf';
    lowShelf.frequency.value=110;
    lowShelf.gain.value=4.0;

    dryBus=ctx.createGain();
    dryBus.gain.value=0.88;

    const convolver=ctx.createConvolver();
    convolver.buffer=makeAudioBuffer(ctx,yankiDarbesi(sr,r,{sure:1.35,parlaklik:0.30,on:0.015}));

    const wetLp=ctx.createBiquadFilter();
    wetLp.type='lowpass';
    wetLp.frequency.value=2100;

    wetSend=ctx.createGain();
    wetSend.gain.value=1.0;

    const yol=hedef=>{const g=ctx.createGain();g.connect(hedef);return g;};
    ortamBus=yol(dryBus);ortamIslak=yol(wetSend);efektBus=yol(dryBus);efektIslak=yol(wetSend);

    reverbRet=ctx.createGain();
    reverbRet.gain.value=0.34;

    dryBus.connect(lowShelf);
    wetSend.connect(convolver);
    convolver.connect(wetLp);
    wetLp.connect(reverbRet);
    reverbRet.connect(lowShelf);

    lowShelf.connect(compressor);
    compressor.connect(master);
    master.connect(ctx.destination);

    bufs={
      brown:makeAudioBuffer(ctx,[gurultu('kahverengi',sr*3,r),gurultu('kahverengi',sr*3,r)]),
      pink:makeAudioBuffer(ctx,[gurultu('pembe',sr*3,r),gurultu('pembe',sr*3,r)]),
      white:makeAudioBuffer(ctx,[gurultu('beyaz',sr*2,r),gurultu('beyaz',sr*2,r)])
    };

    // Sürekli gece yağmuru, rüzgar ve soba katmanları
    const rainSrc=ctx.createBufferSource();
    rainSrc.buffer=bufs.pink;
    rainSrc.loop=true;
    const rainHp=ctx.createBiquadFilter();
    rainHp.type='highpass';
    rainHp.frequency.value=140;
    const rainLp=ctx.createBiquadFilter();
    rainLp.type='lowpass';
    rainLp.frequency.value=1850;
    const rainGain=ctx.createGain();
    rainGain.gain.value=0.0001;
    rainSrc.connect(rainHp);
    rainHp.connect(rainLp);
    rainLp.connect(rainGain);
    rainGain.connect(ortamBus);
    rainSrc.start();

    const windSrc=ctx.createBufferSource();
    windSrc.buffer=bufs.brown;
    windSrc.loop=true;
    const windBp=ctx.createBiquadFilter();
    windBp.type='bandpass';
    windBp.frequency.value=195;
    windBp.Q.value=2.4;
    const windLfo=ctx.createOscillator();
    windLfo.frequency.value=0.11;
    const windLfoGain=ctx.createGain();
    windLfoGain.gain.value=75;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windBp.frequency);
    const windGain=ctx.createGain();
    windGain.gain.value=0.0001;
    windSrc.connect(windBp);
    windBp.connect(windGain);
    windGain.connect(ortamBus);
    windGain.connect(ortamIslak);
    windSrc.start();
    windLfo.start();

    const stoveSrc=ctx.createBufferSource();
    stoveSrc.buffer=bufs.brown;
    stoveSrc.loop=true;
    const stoveLp=ctx.createBiquadFilter();
    stoveLp.type='lowpass';
    stoveLp.frequency.value=105;
    const stoveGain=ctx.createGain();
    stoveGain.gain.value=0.0001;
    stoveSrc.connect(stoveLp);
    stoveLp.connect(stoveGain);
    stoveGain.connect(ortamBus);
    stoveSrc.start();

    // Geçmişin altında duran üç ses: re, la, fa. Yavaşça açılıp kapanır.
    const padLp=ctx.createBiquadFilter();padLp.type='lowpass';padLp.frequency.value=330;padLp.Q.value=.6;
    const padGain=ctx.createGain();padGain.gain.value=0.0001;padLp.connect(padGain);padGain.connect(ortamBus);padGain.connect(ortamIslak);
    const padlar=[[73.42,.5],[73.9,.4],[110,.34],[174.61,.16],[36.7,.6]].map(([f,g])=>{const o=ctx.createOscillator(),k=ctx.createGain();o.type='triangle';o.frequency.value=f;k.gain.value=g;o.connect(k);k.connect(padLp);o.start();return o;});
    const padLfo=ctx.createOscillator(),padDer=ctx.createGain();padLfo.frequency.value=.07;padDer.gain.value=120;padLfo.connect(padDer);padDer.connect(padLp.frequency);padLfo.start();

    // Eski benzinli motor: üç alt ses, düzensiz teklemeyle titreyen kahverengi gürültü
    const motorGain=ctx.createGain(),motorLp=ctx.createBiquadFilter(),motorTit=ctx.createGain(),motorLfo=ctx.createOscillator(),motorLfoG=ctx.createGain();motorGain.gain.value=.0001;motorLp.type='lowpass';motorLp.frequency.value=210;motorTit.gain.value=.75;motorLfo.type='triangle';motorLfo.frequency.value=13.3;motorLfoG.gain.value=.28;motorLfo.connect(motorLfoG);motorLfoG.connect(motorTit.gain);
    const motorOsc=[[27,.5],[54.4,.30],[81,.12]].map(([f,g])=>{const o=ctx.createOscillator(),k=ctx.createGain();o.type='sawtooth';o.frequency.value=f;k.gain.value=g;o.connect(k);k.connect(motorTit);o.start();return o;}),motorNoise=ctx.createBufferSource(),motorNg=ctx.createGain();motorNoise.buffer=bufs.brown;motorNoise.loop=true;motorNg.gain.value=.9;motorNoise.connect(motorNg);motorNg.connect(motorTit);motorNoise.start();motorLfo.start();
    motorTit.connect(motorLp);motorLp.connect(motorGain);motorGain.connect(ortamBus);

    // Kalabalık: yüzlerce ayrı el çırpışı ve uzaktan gelen uğultu; dört saniyelik döngü
    const halkGain=ctx.createGain();halkGain.gain.value=.0001;halkGain.connect(ortamBus);halkGain.connect(ortamIslak);
    const halkSrc=ctx.createBufferSource();halkSrc.buffer=makeAudioBuffer(ctx,[alkisDongusu(sr,r),alkisDongusu(sr,r)]);halkSrc.loop=true;halkSrc.connect(halkGain);halkSrc.start();
    const ugultu=ctx.createBufferSource(),ugBp=ctx.createBiquadFilter(),ugG=ctx.createGain();ugultu.buffer=bufs.brown;ugultu.loop=true;ugultu.playbackRate.value=1.7;ugBp.type='bandpass';ugBp.frequency.value=430;ugBp.Q.value=.8;ugG.gain.value=.9;ugultu.connect(ugBp);ugBp.connect(ugG);ugG.connect(halkGain);ugultu.start();
    ayarYenile();
    amb={halkGain,motorGain,motorOsc,padGain,rainHp,rainLp,rainGain,windBp,windGain,stoveGain,srcs:[halkSrc,ugultu,rainSrc,windSrc,windLfo,stoveSrc,padLfo,motorNoise,motorLfo,...motorOsc,...padlar]};
  }

  /** Öfkeli kalabalık yalnız kaybedilen gecede duyulur; ilk istendiğinde üretilir. */
  function ofkeKur(){
    if(amb.ofkeGain)return;
    const g=amb.ofkeGain=ctx.createGain(),hiz=16000;g.gain.value=.0001;g.connect(ortamBus);g.connect(ortamIslak);
    const b=ctx.createBuffer(2,hiz*6,hiz);const v=ofkeDongusu(hiz,r,{kisi:12}),p=Math.round(hiz*2.3),d=new Float32Array(v.length);d.set(v.subarray(p));d.set(v.subarray(0,p),v.length-p); // iki kulak aynı kalabalığı kaydırılmış duyar: tek üretim yeter
    b.copyToChannel(v,0);b.copyToChannel(d,1);
    const s=ctx.createBufferSource(),u=ctx.createBufferSource(),f=ctx.createBiquadFilter(),k=ctx.createGain();s.buffer=b;s.loop=true;s.connect(g);s.start();
    u.buffer=bufs.brown;u.loop=true;u.playbackRate.value=1.3;f.type='bandpass';f.frequency.value=330;f.Q.value=.7;k.gain.value=.9;u.connect(f);f.connect(k);k.connect(g);u.start();amb.srcs.push(s,u);
  }

  function etkinlestir(){
    if(disposed)return;
    setupGraph();
    if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{});
  }

  function ayarYenile(){
    if(!ctx||!master)return;
    const ayar=ayarOku(settingsKey);
    master.gain.setTargetAtTime(ayar.ses?ayar.duzey:0,ctx.currentTime,0.04);
    for(const [d,...yollar] of [[ayar.ortam,ortamBus,ortamIslak],[ayar.efekt,efektBus,efektIslak]])for(const y of yollar)y.gain.setTargetAtTime(d*d,ctx.currentTime,0.04);
  }

  // Anıdaki ses bulunduğu yerden gelir: her çağrının kendi çıkışı, uzaklığı ve yönü
  let cikis=null,cikisIslak=null;
  function spawnNoise(buf,t,dur,filterType,freqStart,freqEnd,q,gainPeak,wet=0.22,attack=0.01){
    const src=ctx.createBufferSource();
    src.buffer=buf;
    src.playbackRate.value=0.92+r()*0.16;
    const flt=ctx.createBiquadFilter();
    flt.type=filterType;
    flt.frequency.setValueAtTime(freqStart,t);
    if(freqEnd!==freqStart){
      flt.frequency.exponentialRampToValueAtTime(Math.max(40,freqEnd),t+dur);
    }
    flt.Q.value=q;
    const g=ctx.createGain();
    g.gain.setValueAtTime(0.0001,t);
    g.gain.linearRampToValueAtTime(gainPeak,t+attack);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(cikis??efektBus);
    if(wet>0){
      const w=ctx.createGain();
      w.gain.value=wet;
      g.connect(w);
      w.connect(cikisIslak??efektIslak);
    }
    src.start(t,r()*Math.max(0,buf.duration-0.5),dur+0.04);
  }

  function spawnTone(type,t,fStart,fEnd,dur,gainPeak,lpFreq=1400,wet=0.24,attack=0.008){
    const osc=ctx.createOscillator();
    osc.type=type;
    osc.frequency.setValueAtTime(fStart,t);
    if(fEnd!==fStart){
      osc.frequency.exponentialRampToValueAtTime(Math.max(20,fEnd),t+dur);
    }
    const flt=ctx.createBiquadFilter();
    flt.type='lowpass';
    flt.frequency.value=lpFreq;
    const g=ctx.createGain();
    g.gain.setValueAtTime(0.0001,t);
    g.gain.linearRampToValueAtTime(gainPeak,t+attack);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    osc.connect(flt);
    flt.connect(g);
    g.connect(cikis??efektBus);
    if(wet>0){
      const w=ctx.createGain();
      w.gain.value=wet;
      g.connect(w);
      w.connect(cikisIslak??efektIslak);
    }
    osc.start(t);
    osc.stop(t+dur+0.03);
  }

  function cal(tur,sec={}){
    if(disposed)return;
    etkinlestir();
    if(!ctx||!bufs)return;
    ayarYenile();
    if(sec.guc!==undefined||sec.yan){
      if((sec.guc??1)<.012)return;
      const g=ctx.createGain(),w=ctx.createGain(),y=ctx.createStereoPanner?.();
      g.gain.value=sec.guc??1;w.gain.value=Math.sqrt(sec.guc??1)*.8;w.connect(efektIslak);
      if(y){y.pan.value=sec.yan??0;g.connect(y);y.connect(efektBus);}else g.connect(efektBus);
      cikis=g;cikisIslak=w;
    }
    try{seslendir(tur,sec);}finally{cikis=cikisIslak=null;}
  }
  const rs=(a,b)=>a+r()*(b-a);
  // Anı sesleri. Hepsi iki yapı taşından: süzülmüş gürültü ve kısa ton.
  const aniSesi={
    dalga(t){
      spawnNoise(bufs.pink,t,1.75,'bandpass',170,2300,.9,.34,.7,1.15);spawnTone('sine',t,41,82,1.7,.42,300,.4,1.2);
      for(const [f,a] of [[587,.035],[880,.028],[1319,.018]])spawnTone('sine',t+.35,f*.994,f,1.9,a,5000,.95,1.1);
      spawnTone('sine',t+1.45,70,34,1.1,.5,220,.5,.02);
    },
    'dalga-geri'(t){
      spawnNoise(bufs.pink,t,1.5,'bandpass',2100,150,.9,.30,.7,.12);spawnTone('sine',t,88,38,1.6,.40,280,.5,.06);
      for(const [f,a] of [[880,.024],[587,.03]])spawnTone('sine',t+.05,f,f*.97,1.5,a,4000,.95,.2);
    },
    anahtarlik(t){for(let i=0;i<7;i++){const s=t+i*.045+rs(0,.03),f=rs(2300,4600);spawnTone('sine',s,f,f*.99,.16,.045,9000,.5,.001);spawnTone('sine',s,f*1.51,f*1.5,.09,.022,9000,.4,.001);}},
    kilit(t){for(const [d,f] of [[0,1450],[.085,980]]){spawnNoise(bufs.pink,t+d,.035,'bandpass',2600,1500,2,.42,.35,.001);spawnTone('triangle',t+d,f,f*.8,.09,.12,3600,.45,.001);}spawnTone('sine',t+.09,190,120,.12,.22,600,.4,.002);},
    teneke(t){for(const [f,a,d] of [[212,.16,.5],[347,.12,.42],[618,.07,.3],[1040,.035,.2]])spawnTone('triangle',t,f,f*.985,d,a,2600,.5,.002);spawnNoise(bufs.pink,t,.09,'bandpass',900,420,1.2,.26,.35,.002);},
    kumas(t){for(let i=0;i<6;i++)spawnNoise(bufs.pink,t+i*.022,.05,'bandpass',rs(1500,3200),1200,1.4,.14,.2,.004);},
    oksuruk(t){for(const [d,g] of [[0,1],[.20,.62]]){spawnNoise(bufs.pink,t+d,.17,'bandpass',820,430,1.3,.52*g,.42,.006);spawnNoise(bufs.pink,t+d,.13,'bandpass',1700,900,2,.20*g,.4,.004);spawnTone('sawtooth',t+d,172,108,.13,.10*g,620,.35,.006);}},
    kiris(t){
      spawnNoise(bufs.brown,t,1.5,'lowpass',240,60,.8,.9,.6,.02);spawnTone('sine',t,74,30,.6,.7,200,.5,.006);
      for(let i=0;i<16;i++)spawnNoise(bufs.pink,t+rs(0,.9)**1.4,.05,'bandpass',rs(700,2600),500,2.2,rs(.10,.3),.35,.002);
    },
    'kapi-omuz'(t){
      spawnTone('sine',t,96,42,.26,.66,300,.45,.003);spawnNoise(bufs.brown,t,.2,'bandpass',420,180,1.0,.46,.45,.004);
      for(let i=0;i<4;i++)spawnTone('triangle',t+.03+i*.035,rs(900,1500),800,.05,.035,3000,.3,.001);
    },
    'kapi-kir'(t){
      aniSesi['kapi-omuz'](t);spawnNoise(bufs.pink,t,.32,'bandpass',1900,420,.9,.62,.5,.002);
      for(let i=0;i<12;i++)spawnNoise(bufs.pink,t+.05+rs(0,.55),.04,'bandpass',rs(800,2800),600,2.4,rs(.12,.32),.4,.002);spawnTone('sine',t,58,28,.9,.55,180,.6,.01);
    },
    'cam-kir'(t){
      spawnNoise(bufs.pink,t,.05,'bandpass',1500,900,.9,.8,.4,.001);spawnNoise(bufs.pink,t,.42,'highpass',4200,2600,.8,.55,.5,.001);spawnTone('sine',t,170,80,.12,.4,500,.4,.002);
      for(let i=0;i<34;i++){const s=t+.02+rs(0,1.15)*rs(0,1),f=rs(2300,7600);spawnTone('sine',s,f,f*.985,rs(.05,.26),rs(.015,.06),11000,.55,.001);}
    },
    'tas-vur'(t){spawnNoise(bufs.pink,t,.05,'bandpass',1250,600,1.4,.6,.5,.001);spawnTone('triangle',t,310,170,.06,.28,1400,.45,.001);for(let i=0;i<5;i++)spawnNoise(bufs.pink,t+.09+rs(0,.4),.03,'bandpass',rs(900,2400),700,2.4,rs(.04,.12),.4,.001);},
    'tas-dus'(t){for(const [d,g] of [[0,1],[.17,.5],[.27,.28]]){spawnTone('sine',t+d,150,72,.10,.42*g,480,.35,.002);spawnNoise(bufs.brown,t+d,.07,'bandpass',520,260,1.1,.4*g,.35,.002);}},
    'kapak-kis'(t){for(let i=0;i<4;i++)spawnNoise(bufs.pink,t+i*.055,.03,'bandpass',2100-i*180,1600,4,.12,.3,.002);spawnNoise(bufs.brown,t+.26,.5,'bandpass',300,120,.9,.20,.3,.06);},
    zar(t){spawnTone('triangle',t,rs(1500,2100),1100,.028,.14,4200,.35,.001);spawnNoise(bufs.pink,t,.02,'bandpass',3000,2200,2,.24,.3,.001);},
    buz(t){spawnNoise(bufs.pink,t,.16,'highpass',2600,1500,.8,.36,.5,.001);for(let i=0;i<6;i++){const f=rs(1900,5200);spawnTone('sine',t+rs(0,.09),f,f*.96,.22,.035,9000,.7,.001);}spawnTone('sine',t,150,70,.16,.34,420,.4,.003);},
    'ip-kop'(t){spawnNoise(bufs.pink,t,.03,'highpass',1800,1800,.8,.34,.4,.001);spawnTone('triangle',t,940,260,.12,.10,2400,.5,.001);},
    yuvar(t){for(let i=0;i<11;i++){const s=t+.055*i+.0024*i*i;spawnTone('triangle',s,rs(1250,1650),1200,.022,.05*(1-i*.06),4200,.4,.001);}},
    dokme(t){for(let i=0;i<17;i++){const s=t+i*.155;spawnNoise(bufs.pink,s,.26,'bandpass',rs(480,900),rs(900,1500),1.6,.15,.35,.05);spawnTone('sine',s+.05,rs(260,420),rs(430,640),.09,.05,1600,.4,.01);}}
  };

  function seslendir(tur,sec){

    const t=ctx.currentTime+0.005;

    if(aniSesi[tur]){aniSesi[tur](t);return;}
    // Kısa parçalar imleç geçerken ayrı ayrı başlar, geri sarınca kuyruk birikmez.
    if(tur==='duduk'||tur==='duduk-uzun'){
      const d=tur==='duduk'?.21:.79;
      spawnTone('sine',t,1080,1014,d,.083,1800,.63,.033);
      spawnNoise(bufs.pink,t,d,'bandpass',2300,1950,3,.106,.54,.015);
      return;
    }
    if(tur==='kibrit'){
      spawnNoise(bufs.pink,t,.15,'bandpass',1540,6600,1.5,.46,.18,.006);
      spawnNoise(bufs.pink,t+.09,.84,'bandpass',3400,500,.8,.25,.33,.015);
      return;
    }
    if(tur==='tutusma'){
      spawnNoise(bufs.brown,t,.93,'bandpass',310,1480,.8,.34,.35,.09);
      spawnNoise(bufs.pink,t+.13,1.16,'bandpass',640,3250,1.2,.18,.48,.27);
      return;
    }
    if(tur==='dugme-dustu'){
      spawnTone('triangle',t,1200,670,.086,.065,1850,.38,.002);
      spawnTone('sine',t+.104,1872,1730,.21,.058,2750,.47,.002);
      return;
    }
    if(tur==='vur'||tur==='vur-uzun'){
      if(tur==='vur-uzun')spawnNoise(bufs.brown,t+.07,.59,'bandpass',560,147,2.1,.25,.49,.013);
      spawnTone('triangle',t,137,61,.23,.26,480,.54,.004);
      spawnNoise(bufs.brown,t,.14,'bandpass',650,285,1.2,.16,.46,.006);
      return;
    }
    if(tur==='anahtar'){
      spawnTone('sine',t,1830,1720,.31,.1,2800,.64,.003);
      spawnNoise(bufs.pink,t+.13,.55,'bandpass',1350,380,1.1,.36,.74,.013);
      spawnTone('sine',t+.14,268,69,.29,.22,790,.81,.008);
      return;
    }
    if(kayitlar.has(tur)){
      const yer=cikis??efektBus;
      kayitlar.get(tur).then(buffer=>{
        if(!buffer||disposed)return;
        const start=ctx.currentTime;
        if(tur.startsWith('kapi-')&&tur!=='kapi-cal'&&mentese){
          mentese.gain.gain.setTargetAtTime(0,start,.025);
          mentese.src.stop(start+.12);
          mentese=null;
        }
        const src=ctx.createBufferSource(),gain=ctx.createGain();
        src.buffer=buffer;
        gain.gain.value=seviyeler[tur];
        src.connect(gain);gain.connect(yer);
        if(tur==='kapi-ac')mentese={src,gain};
        src.start(start);
      });
      return;
    }
    if(tur==='adim'){
      const yuzey=sec.yuzey||diag.surface||'toprak';
      const yavas=Boolean(sec.yavas);
      diag.lastStep={yuzey,yavas,t};
      const stepOut=ctx.createGain();
      stepOut.gain.value=0.92;
      stepOut.connect(cikis??efektBus);
      const stepWet=ctx.createGain();
      stepWet.gain.value=yuzey==='islak-tas'||yuzey==='ahsap'?0.28:0.18;
      stepOut.connect(stepWet);
      stepWet.connect(cikisIslak??efektIslak);
      synthesizeAdim(ctx,stepOut,t,yuzey,yavas,r,bufs.pink);
      return;
    }

    if(tur==='demir-kapi-ac'||tur==='demir-kapi-kapa'){
      const close=tur==='demir-kapi-kapa';
      spawnTone('sawtooth',t,162,close?118:228,0.52,0.10,920,0.45,0.03);
      spawnTone('triangle',t+0.02,284,210,0.46,0.08,1100,0.42,0.02);
      spawnNoise(bufs.pink,t,0.45,'bandpass',760,520,2.8,0.12,0.40,0.03);
      if(close){
        spawnTone('sine',t+0.38,112,52,0.22,0.44,640,0.48,0.005);
        spawnTone('triangle',t+0.38,318,290,0.32,0.12,950,0.50,0.005);
      }
      return;
    }

    if(tur==='cekmece'){
      spawnNoise(bufs.pink,t,0.28,'bandpass',310,230,1.6,0.18,0.24,0.02);
      spawnTone('triangle',t+0.01,94,74,0.24,0.14,290,0.20,0.02);
      spawnTone('sine',t+0.23,78,38,0.11,0.32,260,0.22,0.005);
      return;
    }

    if(tur==='cikrik'){
      // Ahşap çıkrık gıcırtıları + kuyu boşluğunda yankılanan kova şapırtısı
      for(let i=0;i<4;i++){
        const ct=t+i*0.145;
        spawnTone('sawtooth',ct,104+i*8,82,0.11,0.11,360,0.36,0.015);
        spawnNoise(bufs.pink,ct,0.10,'bandpass',280,220,2.2,0.11,0.32,0.01);
      }
      const sp=t+0.52;
      spawnTone('sine',sp,145,62,0.26,0.34,420,0.68,0.01);
      spawnNoise(bufs.pink,sp+0.02,0.44,'bandpass',720,340,1.2,0.24,0.68,0.025);
      return;
    }

    if(tur==='su'){
      for(let i=0;i<5;i++){
        const st=t+i*.13+r()*.05;
        spawnNoise(bufs.pink,st,.3,'bandpass',900+r()*700,1500+r()*600,1.3,.13,.4,.03);
        spawnTone('sine',st+.03,520+r()*420,880+r()*500,.07,.05,2400,.4,.006);
      }
      return;
    }
    if(tur==='koruk'){ // derinin soluğu, ardından ocağın harlaması
      spawnNoise(bufs.pink,t,.62,'bandpass',260,720,.9,.32,.24,.14);
      spawnTone('triangle',t,92,74,.2,.12,300,.2,.03);
      spawnNoise(bufs.brown,t+.22,1.1,'lowpass',520,160,.7,.42,.3,.2);
      return;
    }
    if(tur==='ors'){
      for(const [f,a,d] of [[2140,.16,1.5],[3390,.09,1.0],[5230,.045,.6],[870,.1,.5]])spawnTone('sine',t,f,f*.998,d,a,8000,.6,.002);
      spawnNoise(bufs.pink,t,.05,'bandpass',3200,1800,1,.3,.3,.001);
      return;
    }

    if(tur==='fener-ac'||tur==='dugme'){
      spawnTone('triangle',t,340,160,0.045,0.20,980,0.22,0.002);
      spawnNoise(bufs.pink,t+0.018,0.18,'bandpass',310,540,1.1,0.15,0.28,0.02);
      return;
    }

    if(tur==='fener-kapa'||tur==='ufle'){
      spawnTone('triangle',t,220,125,0.04,0.16,740,0.20,0.002);
      spawnNoise(bufs.brown,t+0.015,0.24,'bandpass',290,150,0.9,0.22,0.26,0.03);
      return;
    }

    if(tur==='sayfa'){
      spawnNoise(bufs.pink,t,0.17,'bandpass',920,1420,1.1,0.14,0.22,0.015);
      spawnTone('sine',t,110,64,0.06,0.12,240,0.15,0.005);
      return;
    }

    if(tur==='ipucu'){
      // 1943 düşük viyolonsel-armonyum akoru (Re minör koyu tını)
      for(const [freq,amp,delay] of [[73.42,0.24,0],[110.0,0.18,0.06],[174.61,0.12,0.14]]){
        spawnTone('triangle',t+delay,freq,freq*0.996,1.35,amp,540,0.58,0.09);
        spawnTone('sine',t+delay,freq*0.5,freq*0.498,1.45,amp*0.7,260,0.52,0.10);
      }
      spawnNoise(bufs.pink,t,0.16,'bandpass',840,1240,1.1,0.11,0.25,0.015);
      return;
    }

    // 'tahta' | 'tik' ve genel ağır nesne etkileşimi
    spawnTone('sine',t,112,48,0.12,0.38,340,0.32,0.004);
    spawnNoise(bufs.brown,t,0.09,'bandpass',340,190,1.3,0.20,0.28,0.004);
  }

  function guncelle({
    inside=false,
    inBakkal=false,
    fire=0,
    inYanik=false,
    inMezarlik=false,
    surface='toprak',
    rainEnabled=true,
    gecmis=false,
    film=0,
    tipi=0,
    motor=0,
    halk=0,
    ofke=0,
    doorOpen=true,
    indoorFactor=0.5,
    dt=0.016
  }={}){
    diag.surface=surface;
    const rainFactor=rainEnabled?1:0;
    const openLeak=doorOpen?1.0:0.25;
    const targetRain=motor>0&&inside?.15:rainFactor*(inside?(0.065+0.075*(1-indoorFactor)*openLeak):0.18);
    const targetRainLp=motor>0&&inside?820:inside?(310+260*openLeak):1950;
    const targetWind=inside?(0.03*openLeak):gecmis?0.15+0.42*tipi:(inYanik||inMezarlik?0.18:0.11);
    const targetStove=inBakkal?.13:.29*fire;

    diag.rainLevel=Number(targetRain.toFixed(4));
    diag.windLevel=Number(targetWind.toFixed(4));
    diag.stoveLevel=Number(targetStove.toFixed(4));

    if(!ctx||!amb||ctx.state!=='running')return;
    const now=ctx.currentTime;
    amb.rainGain.gain.setTargetAtTime(Math.max(0.0001,targetRain),now,0.28);
    amb.rainLp.frequency.setTargetAtTime(targetRainLp,now,0.28);
    amb.windGain.gain.setTargetAtTime(Math.max(0.0001,targetWind),now,0.35);
    amb.stoveGain.gain.setTargetAtTime(Math.max(0.0001,targetStove),now,0.30);
    amb.windBp.frequency.setTargetAtTime(gecmis?290+190*tipi:195,now,0.5);
    amb.halkGain.gain.setTargetAtTime(Math.max(.0001,.30*halk),now,.5);
    if(ofke>0)ofkeKur();
    amb.ofkeGain?.gain.setTargetAtTime(Math.max(.0001,.42*ofke),now,.14);
    amb.motorGain.gain.setTargetAtTime(Math.max(0.0001,.17*motor),now,.35);amb.motorOsc.forEach((o,i)=>o.frequency.setTargetAtTime([27,54.4,81][i]*(.62+.42*motor),now,.5));
    amb.padGain.gain.setTargetAtTime(Math.max(0.0001,.062*film),now,film?1.4:.7);

    // Bakkal sobası köz çıtırtısı
    if((inBakkal||fire>.1)&&bufs){
      crackleTimer-=dt;
      if(crackleTimer<=0){
        crackleTimer=(.45+r()*1.15)/(1+4*fire);
        spawnNoise(bufs.pink,now+0.01,0.045,'bandpass',620+r()*360,340,3.0,0.06+r()*0.05,0.24,0.002);
      }
    }

    // Uzak fırtına gök gürültüsü (sadece yağmur varken seyrek düşük bas uğultusu)
    if(rainEnabled&&bufs){
      thunderTimer-=dt;
      if(thunderTimer<=0){
        thunderTimer=19+r()*16;
        const rumbleAmp=inside?0.09:0.20;
        spawnNoise(bufs.brown,now+0.05,2.7,'lowpass',115,48,0.8,rumbleAmp,0.62,0.55);
      }
    }
  }

  async function renderStepOffline(yuzey='ahsap',yavas=false){
    const OAC=globalThis.OfflineAudioContext??globalThis.webkitOfflineAudioContext;
    if(!OAC)return null;
    const sr=44100;
    const len=Math.round(sr*0.35);
    const oac=new OAC(1,len,sr);
    const or=rng(194399);
    const pink=makeAudioBuffer(oac,[gurultu('pembe',sr,or)]);
    synthesizeAdim(oac,oac.destination,0.01,yuzey,yavas,or,pink);
    const rendered=await oac.startRendering();
    const ch=rendered.getChannelData(0);

    // Basit DFT ile <600Hz ve >2500Hz enerji oranı ölçümü
    const n=Math.min(ch.length,4096);
    let lowE=0,highE=0;
    for(let k=1;k<n/2;k++){
      const freq=(k*sr)/n;
      if(freq>4500)break;
      if(freq>=600&&freq<=2500)continue;
      let re=0,im=0;
      const w=(2*Math.PI*k)/n;
      for(let i=0;i<n;i++){
        const a=w*i;
        re+=ch[i]*Math.cos(a);
        im-=ch[i]*Math.sin(a);
      }
      const pwr=(re*re+im*im)/n;
      if(freq<600)lowE+=pwr;
      else highE+=pwr;
    }
    return {
      yuzey,
      yavas,
      lowEnergy:lowE,
      highEnergy:highE,
      ratio:highE>0?lowE/highE:Infinity
    };
  }

  return {
    cal,
    guncelle,
    ayarYenile,
    etkinlestir,
    renderStepOffline,
    getAudioState:()=>({
      supported:true,
      state:ctx?.state??'uninitialized',
      running:ctx?.state==='running',
      masterGain:master?.gain?.value??ayarOku(settingsKey).duzey,
      surface:diag.surface,
      rainLevel:diag.rainLevel,
      windLevel:diag.windLevel,
      stoveLevel:diag.stoveLevel,
      lastStep:diag.lastStep,
      active:!disposed
    }),
    temizle(){
      disposed=true;
      if(amb){
        for(const s of amb.srcs){
          try{s.stop();}catch{ /* zaten durduruldu */ }
        }
        amb=null;
      }
      if(ctx){
        ctx.close().catch(()=>{});
        ctx=null;
      }
      master=null;
      dryBus=null;
      wetSend=ortamBus=ortamIslak=efektBus=efektIslak=null;
      reverbRet=null;
      bufs=null;
    }
  };
}
