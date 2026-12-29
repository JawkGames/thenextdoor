import {akisHaritasi} from './ates.js';
import {eskit} from './eskime.js';
import {evrakCiz} from './evrak.js';
import * as T from 'three';

const hamDosyalar=import.meta.glob(['./*.webp','./doku/*.webp'],{eager:true,query:'?url',import:'default'});
const files=Object.fromEntries(Object.entries(hamDosyalar).map(([yol,url])=>['./'+yol.split('/').pop(),url]));

function hash2(x,y){
  const s=Math.sin(x*127.1+y*311.7)*43758.5453123;
  return s-Math.floor(s);
}

function makeCanvas(w,h){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  return [c,c.getContext('2d',{willReadFrequently:true})];
}

function normalVePuruzUret(canvas,{strength=2.2,roughBase=0.55,roughVar=0.18,invertHeight=false}={}){
  const w=canvas.width,h=canvas.height;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const src=ctx.getImageData(0,0,w,h).data;
  const lum=new Float32Array(w*h);
  for(let i=0;i<w*h;i++){
    let l=(0.299*src[i*4]+0.587*src[i*4+1]+0.114*src[i*4+2])/255;
    if(invertHeight)l=1-l;
    lum[i]=l;
  }
  const [nC,nCtx]=makeCanvas(w,h);
  const [rC,rCtx]=makeCanvas(w,h);
  const nImg=nCtx.createImageData(w,h);
  const rImg=rCtx.createImageData(w,h);
  const nd=nImg.data,rd=rImg.data;
  for(let y=0;y<h;y++){
    const ym1=(y-1+h)%h,yp1=(y+1)%h;
    for(let x=0;x<w;x++){
      const xm1=(x-1+w)%w,xp1=(x+1)%w;
      const idx=y*w+x;
      const tl=lum[ym1*w+xm1],tc=lum[ym1*w+x],tr=lum[ym1*w+xp1];
      const ml=lum[y*w+xm1],mr=lum[y*w+xp1];
      const bl=lum[yp1*w+xm1],bc=lum[yp1*w+x],br=lum[yp1*w+xp1];
      const dx=((tr+2*mr+br)-(tl+2*ml+bl))*0.25;
      const dy=((bl+2*bc+br)-(tl+2*tc+tr))*0.25;
      let nx=-dx*strength,ny=dy*strength,nz=1;
      const len=Math.hypot(nx,ny,nz)||1;
      nx/=len;ny/=len;nz/=len;
      const p=idx*4;
      nd[p]=Math.max(0,Math.min(255,Math.round((nx*0.5+0.5)*255)));
      nd[p+1]=Math.max(0,Math.min(255,Math.round((ny*0.5+0.5)*255)));
      nd[p+2]=Math.max(0,Math.min(255,Math.round((nz*0.5+0.5)*255)));
      nd[p+3]=255;

      const rv=Math.max(0.05,Math.min(0.98,roughBase+(0.5-lum[idx])*roughVar));
      const rc=Math.round(rv*255);
      rd[p]=rd[p+1]=rd[p+2]=rc;rd[p+3]=255;
    }
  }
  nCtx.putImageData(nImg,0,0);
  rCtx.putImageData(rImg,0,0);
  return {normalCanvas:nC,roughCanvas:rC};
}

export function dokuKutuphanesi(loader,baslangicAniso=16){
  const textures=new Set(),dosyali=new Map();
  const materials=new Set();
  let currentAniso=baslangicAniso;

  function registerTex(t,isColor=false,repeat=1){
    t.wrapS=t.wrapT=T.RepeatWrapping;
    if(repeat!==1)t.repeat.setScalar(repeat);
    t.anisotropy=currentAniso;
    t.colorSpace=isColor?T.SRGBColorSpace:T.NoColorSpace;
    textures.add(t);
    return t;
  }

  function registerMat(m){
    materials.add(m);
    return m;
  }

  function tex(name,repeat=1,color=false){
    const url=files['./'+name+'.webp'];
    if(!url)throw new Error('Eksik doku: '+name);
    // Aynı dosya aynı ayarla ikinci kez istenirse tek doku paylaşılır
    const k=name+'|'+repeat+'|'+color;
    if(!dosyali.has(k))dosyali.set(k,registerTex(loader.load(url),color,repeat));
    return dosyali.get(k);
  }

  function canvasTex(canvas,isColor=false,repeat=1){
    const t=new T.CanvasTexture(canvas);
    t.needsUpdate=true;
    return registerTex(t,isColor,repeat);
  }

  function pbrFromCanvas(canvas,opts={}){
    const {
      repeat=1,
      strength=2.2,
      roughBase=0.6,
      roughVar=0.2,
      metalness=0,
      envMapIntensity=0.9,
      normalScale=1,
      invertHeight=false,
      physical=false,
      sheen=0,
      sheenRoughness=0.6,
      sheenColor=0xffffff,
      color=0xffffff,
      side=T.FrontSide
    }=opts;
    const {normalCanvas,roughCanvas}=normalVePuruzUret(canvas,{strength,roughBase,roughVar,invertHeight});
    const map=canvasTex(canvas,true,repeat);
    const normalMap=canvasTex(normalCanvas,false,repeat);
    const roughnessMap=canvasTex(roughCanvas,false,repeat);
    const cfg={
      color,
      map,
      normalMap,
      normalScale:new T.Vector2(normalScale,normalScale),
      roughnessMap,
      roughness:1,
      metalness,
      envMapIntensity,
      side
    };
    const Mat=physical?T.MeshPhysicalMaterial:T.MeshStandardMaterial;
    if(physical&&sheen>0){
      cfg.sheen=sheen;
      cfg.sheenRoughness=sheenRoughness;
      cfg.sheenColor=new T.Color(sheenColor);
    }
    return registerMat(new Mat(cfg));
  }

  function surface(name,color,repeat=1,roughness=0.88,extra={}){
    const cfg={
      color,
      map:tex(name+'_Diffuse',repeat,true),
      normalMap:tex(name+'_nor_gl',repeat,false),
      roughness,
      envMapIntensity:extra.envMapIntensity??0.85,
      ...extra
    };
    if(files['./'+name+'_Rough.webp']){
      cfg.roughnessMap=tex(name+'_Rough',repeat,false);
      cfg.roughness=extra.roughness??1.0;
    }
    if(files['./'+name+'_Metal.webp']){
      cfg.metalnessMap=tex(name+'_Metal',repeat,false);
      cfg.metalness=extra.metalness??1.0;
    }
    if(extra.normalScale!==undefined){
      cfg.normalScale=new T.Vector2(extra.normalScale,extra.normalScale);
    }
    const Mat=extra.physical?T.MeshPhysicalMaterial:T.MeshStandardMaterial;
    delete cfg.physical;
    return registerMat(new Mat(cfg));
  }

  // --- Prosedürel 512px yüksek detaylı yüzey dokuları ---
  function buildBrass(){
    const [c,ctx]=makeCanvas(256,256);
    ctx.fillStyle='#9b7137';
    ctx.fillRect(0,0,256,256);
    for(let y=0;y<256;y++){
      const brush=Math.sin(y*1.4)*8+(hash2(y,9)-0.5)*16;
      ctx.fillStyle=`rgba(${Math.round(168+brush)},${Math.round(124+brush*0.75)},${Math.round(62+brush*0.4)},0.38)`;
      ctx.fillRect(0,y,256,1);
    }
    for(let i=0;i<90;i++){
      const x=hash2(i,21)*256,y=hash2(i,22)*256,r=8+hash2(i,23)*32;
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba(36,24,12,0.28)');
      g.addColorStop(1,'rgba(36,24,12,0)');
      ctx.fillStyle=g;
      ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    return pbrFromCanvas(c,{strength:1.2,roughBase:0.32,roughVar:0.22,metalness:0.9,envMapIntensity:1.25,normalScale:0.42});
  }

  function buildGreenLeather(){
    const [c,ctx]=makeCanvas(512,384);
    ctx.fillStyle='#102b20';
    ctx.fillRect(0,0,512,384);
    // Deri gözenekleri ve orta aşınma
    for(let i=0;i<3200;i++){
      const x=hash2(i,31)*512,y=hash2(i,32)*384;
      ctx.fillStyle=i%2?'rgba(8,22,16,0.35)':'rgba(44,92,68,0.18)';
      ctx.fillRect(x,y,2,2);
    }
    const rad=ctx.createRadialGradient(256,192,20,256,192,260);
    rad.addColorStop(0,'rgba(44,92,64,0.26)');
    rad.addColorStop(1,'rgba(6,15,10,0.45)');
    ctx.fillStyle=rad;
    ctx.fillRect(0,0,512,384);
    // Kenar dikişi
    ctx.strokeStyle='#2c5941';
    ctx.lineWidth=3;
    ctx.setLineDash([7,5]);
    ctx.strokeRect(14,14,484,356);
    ctx.setLineDash([]);
    return pbrFromCanvas(c,{strength:1.6,roughBase:0.52,roughVar:0.18,envMapIntensity:0.35,normalScale:0.55});
  }

  function buildCork(){
    const [c,ctx]=makeCanvas(512,384);
    ctx.fillStyle='#5c4128';
    ctx.fillRect(0,0,512,384);
    for(let i=0;i<5000;i++){
      const x=hash2(i,41)*512,y=hash2(i,42)*384,sz=1+hash2(i,43)*5;
      const v=hash2(i,44);
      ctx.fillStyle=v>0.65?'rgba(148,110,72,0.36)':v>0.3?'rgba(64,42,24,0.42)':'rgba(24,14,8,0.45)';
      ctx.fillRect(x,y,sz,sz);
    }
    const vig=ctx.createRadialGradient(256,192,40,256,192,310);
    vig.addColorStop(0,'rgba(0,0,0,0)');
    vig.addColorStop(1,'rgba(12,8,4,0.45)');
    ctx.fillStyle=vig;
    ctx.fillRect(0,0,512,384);
    return pbrFromCanvas(c,{strength:2.4,roughBase:0.91,roughVar:0.12,envMapIntensity:0.3,normalScale:0.85});
  }

  function buildPaper(tur){
    const [c,ctx]=makeCanvas(384,512);
    ctx.fillStyle='#b8a076';
    ctx.fillRect(0,0,384,512);
    for(let i=0;i<1600;i++){
      ctx.fillStyle=i%2?'rgba(85,62,34,0.10)':'rgba(225,205,170,0.08)';
      ctx.fillRect(hash2(i,51)*384,hash2(i,52)*512,3+hash2(i,53)*14,1.5);
    }
    const m=pbrFromCanvas(c,{strength:0.9,roughBase:0.88,roughVar:0.1,envMapIntensity:0.25,normalScale:0.35,side:T.DoubleSide});
    // Yazılı sayfa hazır olunca kâğıdın yüzüne geçer
    if(tur)evrakCiz(tur).then(sayfa=>{
      const t=document.createElement('canvas');t.width=768;t.height=1024;
      const x=t.getContext('2d',{willReadFrequently:true});x.drawImage(sayfa,0,0,768,1024);x.fillStyle='#6a4a2422';x.fillRect(0,0,768,1024);
      m.map.dispose();m.map.image=t;m.map.needsUpdate=true;m.color.setHex(0xcdc3b0);
    }).catch(()=>{});
    return m;
  }

  function buildBookCover(hex,accent='#bfa05a'){
    const [c,ctx]=makeCanvas(256,256);
    ctx.fillStyle=hex;
    ctx.fillRect(0,0,256,256);
    for(let i=0;i<900;i++){
      ctx.fillStyle=i%2?'rgba(0,0,0,0.14)':'rgba(255,240,210,0.06)';
      ctx.fillRect(hash2(i,71)*256,hash2(i,72)*256,2,2);
    }
    ctx.fillStyle=accent;
    ctx.fillRect(14,26,228,8);
    ctx.fillRect(14,220,228,8);
    ctx.strokeStyle=accent;
    ctx.lineWidth=3;
    ctx.strokeRect(18,18,220,220);
    return pbrFromCanvas(c,{strength:1.3,roughBase:0.74,roughVar:0.16,envMapIntensity:0.35,normalScale:0.5});
  }

  function buildWoolCoat(){
    const [c,ctx]=makeCanvas(256,256);
    ctx.fillStyle='#24262b';
    ctx.fillRect(0,0,256,256);
    for(let y=0;y<256;y+=2){
      for(let x=0;x<256;x+=2){
        const twill=((x+y)%8)<4?12:-10;
        const n=(hash2(x,y)-0.5)*22;
        const v=36+twill+n;
        ctx.fillStyle=`rgb(${Math.max(12,Math.round(v))},${Math.max(13,Math.round(v+2))},${Math.max(15,Math.round(v+5))})`;
        ctx.fillRect(x,y,2,2);
      }
    }
    return pbrFromCanvas(c,{
      repeat:3,
      strength:2.2,
      roughBase:0.92,
      roughVar:0.1,
      envMapIntensity:0.5,
      normalScale:0.9,
      physical:true,
      sheen:0.75,
      sheenRoughness:0.65,
      sheenColor:0x667080
    });
  }

  function buildLinen(){
    const [c,ctx]=makeCanvas(256,256);
    ctx.fillStyle='#aba088';
    ctx.fillRect(0,0,256,256);
    for(let y=0;y<256;y+=2){
      for(let x=0;x<256;x+=2){
        const weave=((x%4===0)||(y%4===0))?-14:8;
        const n=(hash2(x,y)-0.5)*18;
        const r=Math.round(172+weave+n),g=Math.round(160+weave+n*0.9),b=Math.round(135+weave+n*0.8);
        ctx.fillStyle=`rgb(${r},${g},${b})`;
        ctx.fillRect(x,y,2,2);
      }
    }
    return pbrFromCanvas(c,{
      repeat:2,
      strength:1.6,
      roughBase:0.88,
      roughVar:0.12,
      envMapIntensity:0.55,
      normalScale:0.7,
      physical:true,
      sheen:0.35,
      sheenRoughness:0.7,
      sheenColor:0xd8ceb8
    });
  }

  function buildCobweb(){
    const [c,ctx]=makeCanvas(256,256);
    ctx.clearRect(0,0,256,256);
    ctx.strokeStyle='rgba(205,196,182,0.58)';
    ctx.lineWidth=1.1;
    const rays=9;
    for(let i=0;i<=rays;i++){
      const a=(i/rays)*(Math.PI*0.5);
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.lineTo(Math.cos(a)*250,Math.sin(a)*250);
      ctx.stroke();
    }
    for(let r=24;r<=225;r+=24){
      ctx.beginPath();
      for(let i=0;i<=rays;i++){
        const a=(i/rays)*(Math.PI*0.5);
        const sag=r*0.92;
        const x=Math.cos(a)*r,y=Math.sin(a)*r;
        if(i===0)ctx.moveTo(x,y);
        else{
          const pa=((i-0.5)/rays)*(Math.PI*0.5);
          ctx.quadraticCurveTo(Math.cos(pa)*sag,Math.sin(pa)*sag,x,y);
        }
      }
      ctx.stroke();
    }
    const map=canvasTex(c,true,1);
    return registerMat(new T.MeshStandardMaterial({
      map,
      transparent:true,
      alphaTest:0.06,
      depthWrite:false,
      roughness:0.95,
      side:T.DoubleSide,
      opacity:0.65
    }));
  }

  function tabelaUret(text,{stil='pirinc',genislik=1024,yukseklik=256}={}){
    const [c,ctx]=makeCanvas(genislik,yukseklik);
    if(stil==='pirinc'){
      const g=ctx.createLinearGradient(0,0,genislik,yukseklik);
      g.addColorStop(0,'#46331b');
      g.addColorStop(0.5,'#644a27');
      g.addColorStop(1,'#3a2915');
      ctx.fillStyle=g;
      ctx.fillRect(0,0,genislik,yukseklik);
      ctx.strokeStyle='#b8904f';
      ctx.lineWidth=6;
      ctx.strokeRect(12,12,genislik-24,yukseklik-24);
      ctx.strokeStyle='rgba(20,13,6,0.72)';
      ctx.lineWidth=3;
      ctx.strokeRect(20,20,genislik-40,yukseklik-40);
      for(const [rx,ry] of [[34,34],[genislik-34,34],[34,yukseklik-34],[genislik-34,yukseklik-34]]){
        ctx.fillStyle='#c49d5a';
        ctx.beginPath();ctx.arc(rx,ry,8,0,Math.PI*2);ctx.fill();
      }
      ctx.fillStyle='#c9a362';
    }else if(stil==='uyari'){
      ctx.fillStyle='#191310';
      ctx.fillRect(0,0,genislik,yukseklik);
      for(let y=0;y<yukseklik;y+=2){
        const wv=(hash2(y,19)-0.5)*10;
        ctx.fillStyle=`rgb(${Math.round(28+wv)},${Math.round(21+wv)},${Math.round(18+wv)})`;
        ctx.fillRect(0,y,genislik,2);
      }
      ctx.strokeStyle='#7a2b24';
      ctx.lineWidth=6;
      ctx.strokeRect(12,12,genislik-24,yukseklik-24);
      ctx.fillStyle='#d2b49c';
    }else if(stil==='tabela'){
      ctx.fillStyle='#1f2622';
      ctx.fillRect(0,0,genislik,yukseklik);
      ctx.strokeStyle='#b99252';
      ctx.lineWidth=6;
      ctx.strokeRect(12,12,genislik-24,yukseklik-24);
      ctx.strokeStyle='rgba(218,186,125,0.45)';
      ctx.lineWidth=2;
      ctx.strokeRect(22,22,genislik-44,yukseklik-44);
      ctx.fillStyle='#e5d1a3';
    }else if(stil==='tahta'){
      ctx.fillStyle='#2b231b';
      ctx.fillRect(0,0,genislik,yukseklik);
      for(let y=0;y<yukseklik;y+=2){
        const wv=Math.sin(y*0.09)*10+(hash2(y,13)-0.5)*12;
        ctx.fillStyle=`rgb(${Math.round(44+wv)},${Math.round(36+wv*0.8)},${Math.round(27+wv*0.6)})`;
        ctx.fillRect(0,y,genislik,2);
      }
      ctx.strokeStyle='rgba(195,180,150,0.42)';
      ctx.lineWidth=4;
      ctx.strokeRect(12,12,genislik-24,yukseklik-24);
      ctx.fillStyle='#cfc2a6';
    }else if(stil==='tebesir'){
      ctx.fillStyle='#1b1f1e';
      ctx.fillRect(0,0,genislik,yukseklik);
      for(let i=0;i<60;i++){
        const cxT=hash2(i,61)*genislik,cyT=hash2(i,62)*yukseklik,cr=18+hash2(i,63)*55;
        const cg=ctx.createRadialGradient(cxT,cyT,0,cxT,cyT,cr);
        cg.addColorStop(0,'rgba(220,224,215,0.065)');
        cg.addColorStop(1,'rgba(220,224,215,0)');
        ctx.fillStyle=cg;
        ctx.fillRect(cxT-cr,cyT-cr,cr*2,cr*2);
      }
      ctx.strokeStyle='#5a422b';
      ctx.lineWidth=10;
      ctx.strokeRect(5,5,genislik-10,yukseklik-10);
      ctx.fillStyle='#ddd9cc';
    }else if(stil==='mezar'){
      ctx.fillStyle='#86827a';
      ctx.fillRect(0,0,genislik,yukseklik);
      for(let i=0;i<1800;i++){
        const sx=hash2(i,71)*genislik,sy=hash2(i,72)*yukseklik,sv=hash2(i,73);
        ctx.fillStyle=sv>0.6?'rgba(175,172,158,0.16)':sv>0.3?'rgba(66,72,58,0.18)':'rgba(32,30,27,0.22)';
        ctx.fillRect(sx,sy,2+hash2(i,74)*5,2+hash2(i,75)*5);
      }
      ctx.strokeStyle='rgba(36,34,30,0.68)';
      ctx.lineWidth=8;
      ctx.strokeRect(18,18,genislik-36,yukseklik-36);
      ctx.strokeStyle='rgba(220,215,202,0.28)';
      ctx.lineWidth=2;
      ctx.strokeRect(26,26,genislik-52,yukseklik-52);
      ctx.fillStyle='#23211e';
    }else{
      ctx.fillStyle='#1d1c19';
      ctx.fillRect(0,0,genislik,yukseklik);
      ctx.strokeStyle='#b5945d';
      ctx.lineWidth=5;
      ctx.strokeRect(10,10,genislik-20,yukseklik-20);
      ctx.fillStyle='#dcc699';
    }
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    const lines=String(text).split('\n');
    const maxLen=Math.max(4,...lines.map(l=>l.length));
    const lineSpan=yukseklik/(lines.length===1?1:lines.length*1.16);
    const fontSize=Math.round(Math.min(lineSpan*(lines.length===1?0.48:0.62),(genislik*1.32)/maxLen));
    ctx.font=`bold ${fontSize}px Georgia, serif`;
    if(stil==='mezar'){
      ctx.shadowColor='rgba(225,220,208,0.45)';
      ctx.shadowBlur=1;
      ctx.shadowOffsetY=2;
    }else{
      ctx.shadowColor='rgba(0,0,0,0.75)';
      ctx.shadowBlur=4;
      ctx.shadowOffsetY=3;
    }
    lines.forEach((satir,idx)=>{
      const y=lines.length===1
        ?yukseklik*0.53
        :yukseklik*0.52+(idx-(lines.length-1)*0.5)*fontSize*1.22;
      ctx.fillText(satir,genislik/2,y,genislik-72);
    });
    ctx.shadowColor='transparent';

    // Eskitme çizikleri ve kir
    for(let i=0;i<1400;i++){
      const x=hash2(i,81)*genislik,y=hash2(i,82)*yukseklik;
      ctx.fillStyle=i%4===0?'rgba(215,190,145,0.08)':'rgba(10,7,4,0.22)';
      ctx.fillRect(x,y,2+hash2(i,83)*14,1+hash2(i,84)*2);
    }
    return pbrFromCanvas(c,{
      strength:stil==='mezar'?2.3:stil==='tahta'||stil==='uyari'?2.1:stil==='tebesir'?1.4:1.6,
      roughBase:stil==='tebesir'?0.92:stil==='mezar'?0.88:stil==='pirinc'?0.44:0.74,
      roughVar:stil==='tebesir'?0.08:0.22,
      metalness:stil==='pirinc'?0.72:stil==='tebesir'?0.02:0.06,
      envMapIntensity:stil==='pirinc'?0.85:stil==='tebesir'?0.20:0.45,
      normalScale:stil==='mezar'?0.82:0.65
    });
  }

  // --- Paylaşılan dünya & ofis PBR materyalleri ---
  const tenNormal=tex('deri_nor_gl'),tenRough=tex('deri_Rough');
  const kir=tex('tunc_Rough',1);
  const patina=surface('rusty_metal_04',0x665953,1,1,{metalness:.66,roughness:.83,normalScale:.54});
  const parmaklik=registerMat(patina.clone());
  parmaklik.color.setHex(0x504844);


  const mask=tex('asinma');
  const wood=(name,tint,repeat,scale,kind,rotate=false)=>eskit(
    surface(name,tint,repeat,1,{normalScale:scale,envMapIntensity:.48}),mask,kind,rotate);
  const mats={
    akis:akisHaritasi(registerTex),
    isliCam:registerMat(new T.MeshStandardMaterial({color:0xe4bb84,roughness:.42,roughnessMap:kir,transparent:true,depthWrite:false,opacity:.19})),
    tenRenk:tex('deri_Diffuse',1,true),
    kabuk:surface('bark_willow',0x977962,1,1,{normalScale:1.18}),
    cakil:surface('rock_pitted_mossy',0x898580,1,1,{normalScale:.86}),
    bronz:surface('tunc',0xd6b79a,1,1,{metalness:.78,normalScale:.48}),
    kemer:surface('fabric_leather_02',0x926851,1,1,{normalScale:.58}),
    ot:surface('saz',0xead8b4,1,1,{side:T.DoubleSide,vertexColors:true,normalScale:.54}),
    komur:surface('kor',0xb19272,1,1,{normalScale:.88}),
    kir,
    tuglaSiva:surface('tugla_siva',0xd0c6bc,1,1,{normalScale:1.15,envMapIntensity:0.35}),
    siva:surface('damaged_plaster',0xb2a699,1,0.92,{normalScale:0.95,envMapIntensity:0.4}),
    zeminMese:wood('weathered_brown_planks',0xc4af9f,.82,.87,'floor',true),
    dukkanZemin:wood('wood_floor_worn',0x928985,.74,1.08,'floor'),
    ahsap:surface('old_planks_02',0x6c4f3d,1,0.86,{normalScale:0.85,envMapIntensity:0.45}),
    citAhsap:wood('dark_planks',0xaa876b,1.09,.95,'outside',true),
    kapiAhsap:wood('wood_planks_dirt',0xbda58a,1,1.08,'door'),
    dukkanKapi:wood('worn_planks',0xb1a38f,1,.91,'shopDoor'),
    pencereAhsap:wood('stained_pine',0xc3bcab,1.15,.82,'trim',true),
    patinaMask:mask,
    cati:surface('clay_roof_tiles',0x694a3f,1,0.88,{normalScale:1.0,envMapIntensity:0.45}),
    tas:surface('old_stone_wall',0x8d877a,1,1,{normalScale:1.1,envMapIntensity:0.5}),
    komurTas:surface('old_stone_wall',0x6e625a,1,1,{normalScale:1.25,envMapIntensity:0.25}),
    arnavut:surface('cobblestone_floor_08',0x969087,1,1,{physical:true,transparent:true,depthWrite:true,clearcoat:0.19,clearcoatRoughness:0.205,normalScale:1.2,envMapIntensity:0.92}),
    toprak:surface('forest_ground_04',0x625a4c,32,1,{normalScale:0.9,envMapIntensity:0.35}),
    pasliDemir:surface('pasli_metal',0xc4b8ad,1,1,{normalScale:0.9,envMapIntensity:1.1}),
    koyuDemir:patina,
    demirParmaklik:parmaklik,
    yanikAhsap:surface('yanik_ahsap',0xa89f9a,1,1,{normalScale:1.25,envMapIntensity:0.24}),
    mezarTasi:surface('mezar_tasi',0xd9d2c6,1,1,{normalScale:1.1,envMapIntensity:.4}),
    kozMat:registerMat(new T.MeshStandardMaterial({roughnessMap:kir,color:0x2b0a04,emissive:0xff3b0a,emissiveIntensity:2.4,roughness:0.75})),
    masaMese:wood('wood_table_worn',0xe1d1bd,1.21,.77,'furniture',true),
    lambri:wood('weathered_plank_siding',0xcdb49e,.97,.94,'panel',true),
    dolap:wood('wood_cabinet_worn_long',0xd2c1ae,1.11,.83,'cabinet'),
    pirinc:buildBrass(),
    deri:buildGreenLeather(),
    mantar:buildCork(),
    kagit:buildPaper(false),
    harita:buildPaper('harita'),
    zabit:buildPaper('zabit'),
    mektup:buildPaper('mektup'),
    hesap:buildPaper('defter'),
    aile:buildPaper('fotograf'),
    sela:buildPaper('sela'),
    siparis:buildPaper('siparis'),
    telgraf:buildPaper('telgraf'),
    kitapBordo:buildBookCover('#4a1e1c'),
    kitapYesil:buildBookCover('#1b3326'),
    kitapLacivert:buildBookCover('#1c2638'),
    kitapKahve:buildBookCover('#4a321e'),
    kumas:buildWoolCoat(),
    keten:buildLinen(),
    orumcekAgi:buildCobweb(),
    kirmiziRaptiye:registerMat(new T.MeshStandardMaterial({roughnessMap:kir,color:0x8e2420,roughness:0.45,metalness:0.18})),
    murekkepCam:registerMat(new T.MeshPhysicalMaterial({roughnessMap:kir,color:0x111518,roughness:0.1,metalness:0.05,clearcoat:1,clearcoatRoughness:0.08,envMapIntensity:1.4})),
    sogukCam:registerMat(new T.MeshPhysicalMaterial({roughnessMap:kir,color:0x101c24,roughness:0.16,metalness:0.1,clearcoat:0.8,envMapIntensity:1.1})),
    kapiCam:registerMat(new T.MeshPhysicalMaterial({roughnessMap:kir,color:0x2a2219,emissive:0x42240c,emissiveIntensity:0.32,roughness:0.40,metalness:0.04,transparent:true,opacity:0.74,clearcoat:0.38,clearcoatRoughness:0.26,envMapIntensity:0.65})),
    kuyuSuyu:registerMat(new T.MeshPhysicalMaterial({roughnessMap:kir,color:0x05090d,roughness:0.06,metalness:0.15,clearcoat:1,envMapIntensity:1.5})),
    ip:surface('sicim',0xcbb592,1,1,{normalScale:.72}),
    geceSkyTex:tex('gece',1,true),
    tenNormal,
    tenRough
  };

  // --- Taranmış yapı yüzeyleri ve cami bezemeleri ---
  const yuzey=(ad,renk,ek={})=>surface(ad,renk,1,1,{normalScale:1,envMapIntensity:.42,...ek});
  // Tek resimli bezeme: rengi kendi dosyasından, kabartısı ve pürüzü ortak sıvadan
  const bezeme=(ad,renk,ek={})=>registerMat(new T.MeshStandardMaterial({color:renk,map:tex(ad+'_Diffuse',1,true),
    ...(files['./'+ad+'_nor_gl.webp']?{normalMap:tex(ad+'_nor_gl')}:{}),
    ...(files['./'+ad+'_Rough.webp']?{roughnessMap:tex(ad+'_Rough')}:{}),roughness:.8,envMapIntensity:.4,...ek}));
  // Yaprak kartı: yüzün iki yanı da aynı normali kullanır, taç tek hacim gibi ışık alır.
  const kart=(ad,renk,ek={})=>registerMat(new T.MeshStandardMaterial({color:renk,map:tex(ad,1,true),alphaTest:.42,alphaToCoverage:true,side:T.DoubleSide,roughness:.78,envMapIntensity:.3,...ek}));
  Object.assign(mats,{
    kesmeTas:yuzey('large_sandstone_blocks_01',0xc9bba6),
    mermer:yuzey('marble_01',0xcfc6b6,{envMapIntensity:.7}),
    icSiva:yuzey('white_plaster_02',0xd9cdb8),
    yaprakli:yuzey('brown_mud_leaves_01',0x8d8068,{envMapIntensity:.3}),
    camur:yuzey('brown_mud_03',0x9a8a76,{envMapIntensity:.6}),
    kabartoprak:registerMat(new T.MeshStandardMaterial({color:0x8d7a64,map:tex('brown_mud_03_Diffuse',1,true),normalMap:tex('brown_mud_03_nor_gl'),roughness:.97,envMapIntensity:.12})),
    kuruCim:tex('withered_grass_Diffuse',1,true),
    kiremit:yuzey('clay_roof_tiles_02',0x86604c,{normalScale:1.2}),
    isliKiremit:yuzey('clay_roof_tiles_02',0x4e3a32,{normalScale:1.2,envMapIntensity:.2}),
    avluTas:yuzey('monastery_stone_floor',0xb5ada0,{envMapIntensity:.75}),
    cuval:yuzey('hessian_230',0xa9977a,{normalScale:1.7}),
    cinarKabuk:yuzey('bark_platanus',0xa79a86,{normalScale:1.3}),
    sariTas:yuzey('yellow_stone_wall',0x9d9383,{normalScale:1.2}),
    yosunTas:yuzey('mossy_stone_wall',0xa8a294,{normalScale:1.25}),
    maviSiva:yuzey('blue_plaster_weathered',0x86949c),
    sariSiva:yuzey('yellow_plaster',0xa79c88),
    saman:yuzey('reed_roof_03',0xc2a878,{normalScale:1.4}),
    kubbe:bezeme('kubbe',0xe6dcc8),
    kalemKusak:bezeme('kalem_kusak',0xd9d0c0),
    gobek:bezeme('gobek',0xdcd2c0,{normalMap:tex('white_plaster_02_nor_gl')}),
    yazi:bezeme('yazi',0xd8d0c2),
    besmele:bezeme('besmele',0xe0d8c8,{roughness:.5}),
    cini:bezeme('cini',0xb4c0cc,{roughness:1,envMapIntensity:1.1}),
    ciniBordur:bezeme('cini_bordur',0xbcc4d0,{roughness:1,envMapIntensity:1.1}),
    hali:bezeme('hali',0xb9aca0,{normalMap:tex('hali_dirty_nor_gl',2.3),roughness:.97,envMapIntensity:.14}),
    revzen:bezeme('revzen',0xb9b0a0),
    mezar:bezeme('mezar',0xd9d2c6,{roughness:.86,normalScale:new T.Vector2(1.3,1.3)}),
    levha:bezeme('levha',0xd8d0c0,{roughness:.46,envMapIntensity:.8}),
    kunde:bezeme('kunde',0xf0dcc8,{normalScale:new T.Vector2(1.15,1.15),roughness:.62,envMapIntensity:.6}),
    etiket:bezeme('etiket',0xc9bfae,{roughness:.66}),
    revzenIsik:tex('revzen_isik',1,true),
    ibre:kart('ibre',0x8fa08c),
    servi:kart('ibre',0x55705c),
    sarmasik:kart('sarmasik',0x8c8f80),
    otObek:kart('ot_obek',0xa39a80),
    dalcik:kart('dalcik',0xa79c90,{alphaTest:.5}),
    kursun:registerMat(new T.MeshStandardMaterial({color:0x747d85,roughness:1,roughnessMap:kir,metalness:.42,envMapIntensity:1.15})),
    altin:registerMat(new T.MeshStandardMaterial({color:0xc08a35,roughness:.9,roughnessMap:kir,metalness:.92,envMapIntensity:1.5})),
    sirCam:registerMat(new T.MeshPhysicalMaterial({color:0xbfd8d2,roughness:.08,metalness:0,transparent:true,opacity:.13,clearcoat:1,envMapIntensity:1.1,depthWrite:false})),
    su:registerMat(new T.MeshPhysicalMaterial({color:0x16211f,roughness:.05,metalness:.1,clearcoat:1,envMapIntensity:1.8}))
  });
  mats.kursun.roughness=.8;mats.altin.roughness=.62;

  mats.kirisAhsap=eskit(registerMat(mats.kapiAhsap.clone()),mask,'beam');
  mats.kirisAhsap.color.setHex(0x988676);
  mats.kirisAhsap.normalScale.setScalar(.95);
  mats.disKapi=eskit(registerMat(mats.kapiAhsap.clone()),mask,'outside');
  return {
    mats,
    tex,
    registerTex,
    registerMat,
    tabelaUret,
    pbr:pbrFromCanvas,
    /** Yüklü dokunun süzgeci yerinde değişir; resim yeniden gönderilmez. */
    *anisotropyParca(aniso,renderer){
      currentAniso=aniso;let adet=0;
      const gl=renderer.getContext(),ek=renderer.extensions.get('EXT_texture_filter_anisotropic'),n=Math.min(aniso,renderer.capabilities.getMaxAnisotropy());
      for(const t of textures){
        if(t.anisotropy===aniso)continue;
        t.anisotropy=aniso;
        const g=ek&&renderer.properties.has(t)?renderer.properties.get(t).__webglTexture:null;
        if(g){renderer.state.bindTexture(gl.TEXTURE_2D,g);gl.texParameterf(gl.TEXTURE_2D,ek.TEXTURE_MAX_ANISOTROPY_EXT,n);}
        if(++adet>=12){adet=0;yield;}
      }
    },
    anisotropyUygula(aniso,renderer){for(const _ of this.anisotropyParca(aniso,renderer)){void _;}},
    temizle(){
      for(const t of textures)t.dispose();
      for(const m of materials)m.dispose();
      textures.clear();
      materials.clear();
    }
  };
}

export function ortamHaritasiUret(renderer,sicaklik=0){
  const pmrem=new T.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene=new T.Scene();

  const skyGeo=new T.SphereGeometry(20,32,20);
  const skyMat=new T.ShaderMaterial({
    side:T.BackSide,
    vertexShader:'varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader:`
      varying vec3 vPos;
      uniform float uWarm;
      void main(){
        vec3 d = normalize(vPos + vec3(1e-5));
        float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 ground = mix(vec3(0.015, 0.02, 0.025), vec3(0.12, 0.05, 0.015), uWarm);
        vec3 horizon = mix(vec3(0.06, 0.11, 0.17), vec3(0.16, 0.08, 0.04), uWarm * 0.7);
        vec3 zenith = vec3(0.025, 0.048, 0.085);
        vec3 col = mix(ground, horizon, smoothstep(0.35, 0.54, h));
        col = mix(col, zenith, smoothstep(0.52, 0.92, h));
        // Ay ışığı yansıma noktası
        vec3 mDir = normalize(vec3(-0.34, 0.45, -0.82));
        float mDot = max(0.0, dot(d, mDir));
        col += vec3(0.85, 0.95, 1.25) * pow(max(0.0001, mDot), 48.0) * 1.4;
        // Sıcak fener / pencere yansımaları
        vec3 wDir = normalize(vec3(0.25, -0.15, 0.92));
        float wDot = max(0.0, dot(d, wDir));
        col += vec3(1.1, 0.52, 0.16) * pow(max(0.0001, wDot), 8.0) * (0.35 + uWarm * 1.15);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    uniforms:{uWarm:{value:sicaklik}}
  });
  const sky=new T.Mesh(skyGeo,skyMat);
  envScene.add(sky);

  const tex=pmrem.fromScene(envScene,0.04).texture;
  skyGeo.dispose();
  skyMat.dispose();
  pmrem.dispose();
  return tex;
}
