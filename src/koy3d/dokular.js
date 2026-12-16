import * as T from 'three';

const files=import.meta.glob('./*.webp',{eager:true,query:'?url',import:'default'});

function hash2(x,y){
  const s=Math.sin(x*127.1+y*311.7)*43758.5453123;
  return s-Math.floor(s);
}

function makeCanvas(w,h){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  return [c,c.getContext('2d')];
}

function normalVePuruzUret(canvas,{strength=2.2,roughBase=0.55,roughVar=0.18,invertHeight=false}={}){
  const w=canvas.width,h=canvas.height;
  const ctx=canvas.getContext('2d');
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
  const textures=new Set();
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
    const t=loader.load(url);
    return registerTex(t,color,repeat);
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
  function buildWainscot(){
    const [c,ctx]=makeCanvas(512,512);
    ctx.fillStyle='#2e1e13';
    ctx.fillRect(0,0,512,512);
    const cols=8,pw=512/cols;
    for(let k=0;k<cols;k++){
      const x0=k*pw;
      const tone=0.88+hash2(k,17)*0.18;
      for(let y=0;y<512;y+=2){
        const g=Math.sin(y*0.18+k*1.7)*0.5+0.5;
        const n=hash2(k*31,y)*8;
        ctx.fillStyle=`rgb(${Math.round((46+g*10+n)*tone)},${Math.round((29+g*6+n*0.7)*tone)},${Math.round((17+g*4+n*0.4)*tone)})`;
        ctx.fillRect(x0+1,y,pw-2,2);
      }
      // İnce dil-oluk derz çizgisi
      const grad=ctx.createLinearGradient(x0,0,x0+5,0);
      grad.addColorStop(0,'rgba(8,4,2,0.62)');
      grad.addColorStop(0.5,'rgba(18,10,5,0.24)');
      grad.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=grad;
      ctx.fillRect(x0,0,5,512);
      ctx.fillStyle='rgba(8,4,2,0.58)';
      ctx.fillRect(x0+pw-1.5,0,1.5,512);
    }
    return pbrFromCanvas(c,{strength:1.8,roughBase:0.72,roughVar:0.18,envMapIntensity:0.25,normalScale:0.65});
  }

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

  function buildPaper(isMap=false){
    const [c,ctx]=makeCanvas(384,512);
    ctx.fillStyle='#b8a076';
    ctx.fillRect(0,0,384,512);
    for(let i=0;i<1600;i++){
      ctx.fillStyle=i%2?'rgba(85,62,34,0.10)':'rgba(225,205,170,0.08)';
      ctx.fillRect(hash2(i,51)*384,hash2(i,52)*512,3+hash2(i,53)*14,1.5);
    }
    // Kenar eskimesi
    const vig=ctx.createRadialGradient(192,256,60,192,256,280);
    vig.addColorStop(0,'rgba(0,0,0,0)');
    vig.addColorStop(1,'rgba(68,46,24,0.48)');
    ctx.fillStyle=vig;
    ctx.fillRect(0,0,384,512);

    ctx.strokeStyle='rgba(36,24,16,0.78)';
    ctx.fillStyle='rgba(36,24,16,0.82)';
    if(isMap){
      ctx.lineWidth=2.2;
      ctx.strokeRect(22,22,340,468);
      ctx.beginPath();
      ctx.moveTo(45,420);ctx.bezierCurveTo(130,300,250,240,320,85);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(60,210);ctx.quadraticCurveTo(190,260,335,235);
      ctx.stroke();
      ctx.beginPath();ctx.arc(192,256,16,0,Math.PI*2);ctx.stroke();
      for(const [bx,by] of [[120,160],[250,150],[110,320],[265,340],[290,200]]){
        ctx.strokeRect(bx,by,26,20);
      }
      ctx.font='italic 18px Georgia';
      ctx.fillText('SARIKUYU • 1943',105,54);
    }else{
      ctx.font='bold 18px Georgia';
      ctx.fillText('TUTANAK NO: 43/7',36,58);
      ctx.lineWidth=1.6;
      for(let row=0;row<16;row++){
        const y=96+row*22;
        ctx.beginPath();
        ctx.moveTo(36,y);
        const end=260+hash2(row,61)*86;
        for(let x=42;x<end;x+=12){
          ctx.lineTo(x,y+(hash2(x,row)-0.5)*5);
        }
        ctx.stroke();
      }
      ctx.strokeStyle='rgba(128,32,26,0.65)';
      ctx.beginPath();ctx.arc(285,435,28,0,Math.PI*2);ctx.stroke();
    }
    return pbrFromCanvas(c,{strength:0.9,roughBase:0.88,roughVar:0.1,envMapIntensity:0.25,normalScale:0.35,side:T.DoubleSide});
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

  function buildSkinMaps(){
    const [c,ctx]=makeCanvas(256,256);
    ctx.fillStyle='#808080';
    ctx.fillRect(0,0,256,256);
    for(let i=0;i<2400;i++){
      const x=hash2(i,91)*256,y=hash2(i,92)*256;
      const v=Math.round(104+hash2(i,93)*48);
      ctx.fillStyle=`rgb(${v},${v},${v})`;
      ctx.fillRect(x,y,2,2);
    }
    // İnce kırışıklık / eklem çizgileri
    ctx.strokeStyle='rgba(70,70,70,0.48)';
    ctx.lineWidth=1.4;
    for(let y=16;y<256;y+=20){
      ctx.beginPath();
      ctx.moveTo(0,y);
      ctx.bezierCurveTo(85,y-3,170,y+3,256,y);
      ctx.stroke();
    }
    const {normalCanvas,roughCanvas}=normalVePuruzUret(c,{strength:2.0,roughBase:0.68,roughVar:0.18});
    return {
      tenNormal:canvasTex(normalCanvas,false,4),
      tenRough:canvasTex(roughCanvas,false,4)
    };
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

  function buildGravestone(){
    const [c,ctx]=makeCanvas(256,256);
    ctx.fillStyle='#8c8a7e';
    ctx.fillRect(0,0,256,256);
    for(let i=0;i<3600;i++){
      const x=hash2(i,121)*256,y=hash2(i,122)*256,sz=1+hash2(i,123)*3;
      const v=hash2(i,124);
      ctx.fillStyle=v>0.78?'rgba(105,116,86,0.28)':v>0.4?'rgba(168,165,152,0.22)':'rgba(48,46,42,0.28)';
      ctx.fillRect(x,y,sz,sz);
    }
    const g=ctx.createLinearGradient(0,0,0,256);
    g.addColorStop(0,'rgba(220,218,208,0.06)');
    g.addColorStop(1,'rgba(24,30,20,0.45)');
    ctx.fillStyle=g;
    ctx.fillRect(0,0,256,256);
    return pbrFromCanvas(c,{repeat:1.2,strength:2.3,roughBase:0.88,roughVar:0.14,envMapIntensity:0.38,normalScale:0.9});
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
  const {tenNormal,tenRough}=buildSkinMaps();

  const mats={
    tuglaSiva:surface('tugla_siva',0xd0c6bc,1,1,{normalScale:1.15,envMapIntensity:0.35}),
    siva:surface('damaged_plaster',0xb2a699,1,0.92,{normalScale:0.95,envMapIntensity:0.4}),
    zeminMese:surface('zemin_mese',0xb89674,1.6,1,{normalScale:1.05,envMapIntensity:0.45}),
    ahsap:surface('old_planks_02',0x6c4f3d,1,0.86,{normalScale:0.85,envMapIntensity:0.45}),
    citAhsap:surface('cit_ahsap',0xbcb6aa,1,1,{normalScale:1.05,envMapIntensity:0.42}),
    kapiAhsap:surface('kapi_ahsap',0xc2b2a2,1,1,{normalScale:1.0,envMapIntensity:0.45}),
    pencereAhsap:surface('pencere_ahsap',0xbabcb5,1,1,{normalScale:0.95,envMapIntensity:0.44}),
    kirisAhsap:surface('kiris_ahsap',0xa69b90,1,1,{normalScale:1.1,envMapIntensity:0.38}),
    cati:surface('clay_roof_tiles',0x694a3f,1,0.88,{normalScale:1.0,envMapIntensity:0.45}),
    tas:surface('old_stone_wall',0x8d877a,1,1,{normalScale:1.1,envMapIntensity:0.5}),
    komurTas:surface('old_stone_wall',0x423a35,1,1,{normalScale:1.25,envMapIntensity:0.25}),
    arnavut:surface('cobblestone_floor_08',0x969087,1,1,{physical:true,transparent:true,depthWrite:true,clearcoat:0.30,clearcoatRoughness:0.14,normalScale:1.2,envMapIntensity:0.92}),
    toprak:surface('forest_ground_04',0x625a4c,32,1,{normalScale:0.9,envMapIntensity:0.35}),
    pasliDemir:surface('pasli_metal',0xc4b8ad,1,1,{normalScale:0.9,envMapIntensity:1.1}),
    koyuDemir:registerMat(new T.MeshStandardMaterial({color:0x1b1918,metalness:0.78,roughness:0.56,envMapIntensity:0.9})),
    demirParmaklik:registerMat(new T.MeshStandardMaterial({color:0x151618,metalness:0.82,roughness:0.48,envMapIntensity:0.85})),
    yanikAhsap:surface('yanik_ahsap',0xa89f9a,1,1,{normalScale:1.25,envMapIntensity:0.24}),
    mezarTasi:buildGravestone(),
    kozMat:registerMat(new T.MeshStandardMaterial({color:0x2b0a04,emissive:0xff3b0a,emissiveIntensity:2.4,roughness:0.75})),
    masaMese:surface('mobilya_ceviz',0xc4b5a6,1,1,{normalScale:0.72,envMapIntensity:0.42}),
    lambri:buildWainscot(),
    pirinc:buildBrass(),
    deri:buildGreenLeather(),
    mantar:buildCork(),
    kagit:buildPaper(false),
    harita:buildPaper(true),
    kitapBordo:buildBookCover('#4a1e1c'),
    kitapYesil:buildBookCover('#1b3326'),
    kitapLacivert:buildBookCover('#1c2638'),
    kitapKahve:buildBookCover('#4a321e'),
    kumas:buildWoolCoat(),
    keten:buildLinen(),
    orumcekAgi:buildCobweb(),
    kirmiziRaptiye:registerMat(new T.MeshStandardMaterial({color:0x8e2420,roughness:0.45,metalness:0.18})),
    murekkepCam:registerMat(new T.MeshPhysicalMaterial({color:0x111518,roughness:0.1,metalness:0.05,clearcoat:1,clearcoatRoughness:0.08,envMapIntensity:1.4})),
    sogukCam:registerMat(new T.MeshPhysicalMaterial({color:0x101c24,roughness:0.16,metalness:0.1,clearcoat:0.8,envMapIntensity:1.1})),
    kapiCam:registerMat(new T.MeshPhysicalMaterial({color:0x2a2219,emissive:0x42240c,emissiveIntensity:0.32,roughness:0.40,metalness:0.04,transparent:true,opacity:0.74,clearcoat:0.38,clearcoatRoughness:0.26,envMapIntensity:0.65})),
    kuyuSuyu:registerMat(new T.MeshPhysicalMaterial({color:0x05090d,roughness:0.06,metalness:0.15,clearcoat:1,envMapIntensity:1.5})),
    ip:registerMat(new T.MeshStandardMaterial({color:0x786245,roughness:0.95,metalness:0})),
    geceSkyTex:tex('gece',1,true),
    tenNormal,
    tenRough
  };

  return {
    mats,
    tex,
    registerTex,
    registerMat,
    tabelaUret,
    anisotropyUygula(aniso){
      currentAniso=aniso;
      for(const t of textures){
        t.anisotropy=aniso;
        t.needsUpdate=true;
      }
    },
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
