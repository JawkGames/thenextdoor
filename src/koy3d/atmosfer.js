import * as T from 'three';

export function atmosferKur(scene,{moon,hemi,lamp,uniforms,registerMat,registerTex}){
  // --- 3D Gece Yağmuru (Ofis içi hariç kamera etrafında) ---
  const DROP_COUNT=1500;
  const BOX_W=20,BOX_H=11,BOX_D=20;
  const positions=new Float32Array(DROP_COUNT*6);
  const speeds=new Float32Array(DROP_COUNT);
  const offsets=new Float32Array(DROP_COUNT*3);

  let s=4193;
  const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<DROP_COUNT;i++){
    offsets[i*3]=(rnd()-0.5)*BOX_W;
    offsets[i*3+1]=rnd()*BOX_H;
    offsets[i*3+2]=(rnd()-0.5)*BOX_D;
    speeds[i]=10.5+rnd()*4.5;
  }

  const rainGeo=new T.BufferGeometry();
  const posAttr=new T.BufferAttribute(positions,3);
  posAttr.setUsage(T.DynamicDrawUsage);
  rainGeo.setAttribute('position',posAttr);
  const rainMat=registerMat(new T.LineBasicMaterial({
    color:0x7aa0c4,
    transparent:true,
    opacity:0.17,
    depthWrite:false
  }));
  const rainLines=new T.LineSegments(rainGeo,rainMat);
  rainLines.frustumCulled=false;
  rainLines.renderOrder=6;
  scene.add(rainLines);

  // --- Yerde süzülen alçak gece sisi kartları ---
  const mistCanvas=document.createElement('canvas');
  mistCanvas.width=mistCanvas.height=128;
  const mctx=mistCanvas.getContext('2d');
  const mGrad=mctx.createRadialGradient(64,64,4,64,64,64);
  mGrad.addColorStop(0,'rgba(128,162,192,0.55)');
  mGrad.addColorStop(0.5,'rgba(88,118,148,0.22)');
  mGrad.addColorStop(1,'rgba(40,60,82,0)');
  mctx.fillStyle=mGrad;
  mctx.fillRect(0,0,128,128);
  const mistTex=registerTex(new T.CanvasTexture(mistCanvas),true);
  const mistMat=registerMat(new T.MeshBasicMaterial({
    map:mistTex,
    transparent:true,
    opacity:0.09,
    depthWrite:false,
    side:T.DoubleSide
  }));

  const mistGroup=new T.Group();
  const mistCards=[];
  const mistCoords=[
    [0.5,0.7,9.5,7.5,2.2],[ -1.2,0.8,3.2,8.5,2.4],[1.8,0.75,-3.2,9.2,2.5],
    [-4.5,1.0,-8.5,10.5,2.8],[4.2,1.0,-11.5,11.0,2.8],[0.0,1.2,-17.5,13.0,3.2],
    [-6.2,0.9,1.2,8.0,2.2],[6.4,0.9,2.5,8.0,2.2],[-2.0,0.65,12.2,6.5,1.8]
  ];
  for(let i=0;i<mistCoords.length;i++){
    const [mx,my,mz,mw,mh]=mistCoords[i];
    const card=new T.Mesh(new T.PlaneGeometry(mw,mh),mistMat);
    card.position.set(mx,my,mz);
    card.renderOrder=5;
    mistGroup.add(card);
    mistCards.push({card,baseX:mx,phase:i*1.37});
  }
  scene.add(mistGroup);

  // İç/dış atmosfer geçiş değerleri
  const outFogColor=new T.Color(0x0f1c28);
  const inFogColor=new T.Color(0x0a0705);
  const outSkyHemi=new T.Color(0x557da3);
  const inSkyHemi=new T.Color(0x2a1f16);
  const outGroundHemi=new T.Color(0x161412);
  const inGroundHemi=new T.Color(0x0b0806);

  let indoorFactor=1.0;

  function guncelle(t,dt,camPos,inside,doorAngle,cfg){
    const targetIndoor=inside?(doorAngle>0.5?0.78:1.0):0.0;
    indoorFactor=T.MathUtils.damp(indoorFactor,targetIndoor,5.0,dt);

    // Sis, ortam yansıması ve ışık karışımı (içeride sıcak karanlık, dışarıda yağmurlu ay ışığı)
    scene.fog.color.copy(outFogColor).lerp(inFogColor,indoorFactor);
    scene.fog.density=T.MathUtils.lerp(0.032,0.011,indoorFactor);
    scene.environmentIntensity=T.MathUtils.lerp(0.58,0.14,indoorFactor);
    hemi.color.copy(outSkyHemi).lerp(inSkyHemi,indoorFactor);
    hemi.groundColor.copy(outGroundHemi).lerp(inGroundHemi,indoorFactor);
    hemi.intensity=T.MathUtils.lerp(0.38,0.16,indoorFactor);
    moon.intensity=T.MathUtils.lerp(2.15,0.44,indoorFactor);

    // Yağmur güncellemesi
    const showRain=Boolean(cfg.yagmur);
    rainLines.visible=showRain;
    uniforms.uRain.value=showRain?1.0:0.0;
    if(showRain){
      const arr=posAttr.array;
      const cx=camPos.x,cz=camPos.z;
      for(let i=0;i<DROP_COUNT;i++){
        let y=offsets[i*3+1]-speeds[i]*dt;
        if(y<0)y+=BOX_H;
        offsets[i*3+1]=y;

        // Kamera merkezli modulo sarılarak sürekli yağmur alanı
        const rx=cx+((((offsets[i*3]-cx+BOX_W*0.5)%BOX_W)+BOX_W)%BOX_W-BOX_W*0.5);
        const rz=cz+((((offsets[i*3+2]-cz+BOX_D*0.5)%BOX_D)+BOX_D)%BOX_D-BOX_D*0.5);
        const idx=i*6;

        // Müfettişlik iç hacmi (x∈[-3.25,3.25], z∈[14.75,22.35], y<3.6) dışında damla çiz
        if(Math.abs(rx)<3.25&&rz>14.75&&rz<22.35&&y<3.6){
          arr[idx]=arr[idx+3]=rx;
          arr[idx+1]=arr[idx+4]=-10;
          arr[idx+2]=arr[idx+5]=rz;
        }else{
          arr[idx]=rx;
          arr[idx+1]=y;
          arr[idx+2]=rz;
          arr[idx+3]=rx-0.025;
          arr[idx+4]=y-0.25;
          arr[idx+5]=rz-0.018;
        }
      }
      posAttr.needsUpdate=true;
    }

    // Yer sisi kartları
    mistGroup.visible=Boolean(cfg.sisKatman);
    if(mistGroup.visible){
      for(const item of mistCards){
        item.card.position.x=item.baseX+Math.sin(t*0.18+item.phase)*0.65;
        item.card.lookAt(camPos.x,item.card.position.y,camPos.z);
      }
    }

    return indoorFactor;
  }

  return {
    guncelle,
    getIndoorFactor:()=>indoorFactor,
    setLampLightUpdate(on,cfg){
      lamp.light.shadow.autoUpdate=Boolean(on&&cfg.fenerGolge);
      if(on&&cfg.fenerGolge)lamp.light.shadow.needsUpdate=true;
    }
  };
}
