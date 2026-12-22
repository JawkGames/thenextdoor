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
    if(!raw)return {ses:true,duzey:0.8};
    const parsed=JSON.parse(raw);
    return {
      ses:parsed?.ses!==false,
      duzey:typeof parsed?.duzey==='number'?Math.max(0,Math.min(1,parsed.duzey)):0.8
    };
  }catch{
    return {ses:true,duzey:0.8};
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
    rainGain.connect(dryBus);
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
    windGain.connect(dryBus);
    windGain.connect(wetSend);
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
    stoveGain.connect(dryBus);
    stoveSrc.start();

    amb={rainHp,rainLp,rainGain,windBp,windGain,stoveGain,srcs:[rainSrc,windSrc,windLfo,stoveSrc]};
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
  }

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
    g.connect(dryBus);
    if(wet>0){
      const w=ctx.createGain();
      w.gain.value=wet;
      g.connect(w);
      w.connect(wetSend);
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
    g.connect(dryBus);
    if(wet>0){
      const w=ctx.createGain();
      w.gain.value=wet;
      g.connect(w);
      w.connect(wetSend);
    }
    osc.start(t);
    osc.stop(t+dur+0.03);
  }

  function cal(tur,sec={}){
    if(disposed)return;
    etkinlestir();
    if(!ctx||!bufs)return;
    ayarYenile();

    const t=ctx.currentTime+0.005;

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
        src.connect(gain);gain.connect(dryBus);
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
      stepOut.connect(dryBus);
      const stepWet=ctx.createGain();
      stepWet.gain.value=yuzey==='islak-tas'||yuzey==='ahsap'?0.28:0.18;
      stepOut.connect(stepWet);
      stepWet.connect(wetSend);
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
    doorOpen=true,
    indoorFactor=0.5,
    dt=0.016
  }={}){
    diag.surface=surface;
    const rainFactor=rainEnabled?1:0;
    const openLeak=doorOpen?1.0:0.25;
    const targetRain=rainFactor*(inside?(0.065+0.075*(1-indoorFactor)*openLeak):0.24);
    const targetRainLp=inside?(310+260*openLeak):1950;
    const targetWind=inside?(0.03*openLeak):(inYanik||inMezarlik?0.18:0.11);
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
      wetSend=null;
      reverbRet=null;
      bufs=null;
    }
  };
}
