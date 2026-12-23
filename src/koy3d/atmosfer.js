import * as T from 'three';
import {YER} from './yerlesim.js';

const teras=[YER.cami[0]-10,YER.cami[1]+9.9,YER.cami[0]+10,YER.cami[1]+16.8];

export function atmosferKur(scene,{moon,hemi,lamp,uniforms,indoorBoxes,registerMat,registerTex}){
  // --- 3D Gece Yağmuru (Çatılı iç hacimler dışında kamera etrafında) ---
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

  // --- Yerde süzülen alçak gece sisi kartları (mezarlık ve meydan dahil) ---
  const mistCanvas=document.createElement('canvas');
  mistCanvas.width=mistCanvas.height=128;
  const mctx=mistCanvas.getContext('2d',{willReadFrequently:true});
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
  // [x,y,z,en,boy]: meydan, cadde, mezarlık, avlu ve bahçe aralarında yatan sis
  const mistCoords=[
    [.5,.7,9.5,8.5,2.2],[-3.2,.8,3.2,9.5,2.4],[4.8,.75,-4.2,10.2,2.5],[-8.5,.9,-11.5,11.5,2.8],[1.2,1,-14.5,12,2.8],[0,1.1,-23.5,14,3],
    [-13,.9,1.2,11,2.4],[14,.9,1.5,11,2.4],[-20,.65,-26.6,11,2.6],[-26,.7,-29.8,12,2.6],[-22,.8,9.5,12,2.6],[20,.8,12.8,12,2.6],
    [26,.9,-1.8,12,2.6],[-30,.9,-3,12,2.8],[19,.9,-17,12,2.6],[-12,.7,17,10,2.2]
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

  // --- Yere çarpan damlalar: sıçrayan halka ve tepecik ---
  const SICRA=520,sg=new T.InstancedBufferGeometry(),kare=new T.PlaneGeometry(1,1);
  sg.index=kare.index;sg.setAttribute('position',kare.attributes.position);sg.setAttribute('uv',kare.attributes.uv);
  const tohum=new Float32Array(SICRA*4);
  for(let i=0;i<SICRA*4;i++)tohum[i]=rnd();
  sg.setAttribute('aS',new T.InstancedBufferAttribute(tohum,4));sg.instanceCount=SICRA;
  const cati=indoorBoxes.slice(0,8).map(b=>new T.Vector4(b.minX,b.minZ,b.maxX,b.maxZ));
  const sicraMat=registerMat(new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:uniforms.uTime,uGoz:{value:new T.Vector3()},uCati:{value:cati},uTeras:{value:new T.Vector4(...teras)}},
    vertexShader:`attribute vec4 aS;uniform float uTime;uniform vec3 uGoz;uniform vec4 uCati[${cati.length}],uTeras;varying vec2 vUv;varying float vA,vDik;
      float ra(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){
        float sure=.34+.22*aS.w,n=floor(uTime/sure+aS.z*7.),u=fract(uTime/sure+aS.z*7.);
        vec2 y=(vec2(ra(vec2(aS.x,n)),ra(vec2(aS.y,n+3.)))-.5)*15.;
        y=uGoz.xz+mod(y-uGoz.xz+7.5,15.)-7.5;
        float ic=0.;for(int i=0;i<${cati.length};i++){vec4 b=uCati[i];ic+=step(b.x,y.x)*step(y.x,b.z)*step(b.y,y.y)*step(y.y,b.w);}
        float h=(y.x>uTeras.x&&y.x<uTeras.z&&y.y>uTeras.y&&y.y<uTeras.w)?.462:.034;
        vDik=step(.6,aS.w);vUv=uv;float b=vDik>.5?.05+.05*u:.03+.15*u;
        vec3 p=vec3(y.x,h,y.y);vec4 m;
        if(vDik>.5){m=viewMatrix*vec4(p+vec3(0.,b*.5,0.),1.);m.xy+=position.xy*b;}
        else m=viewMatrix*vec4(p+vec3(position.x,0.,-position.y)*b,1.);
        vA=(1.-u)*(1.-step(.5,ic))*smoothstep(8.,2.,length(y-uGoz.xz));
        gl_Position=projectionMatrix*m;
      }`,
    fragmentShader:`varying vec2 vUv;varying float vA,vDik;
      void main(){vec2 p=vUv*2.-1.;float r=length(p),a;
        if(vDik>.5){float x=abs(p.x);a=smoothstep(.22,.0,abs(p.y+.9-1.5*x*(1.6-x)))*step(x,.9)*.9;}
        else a=smoothstep(.2,.0,abs(r-.78));
        gl_FragColor=vec4(.5,.64,.78,a*vA*.34);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));
  const sicra=new T.Mesh(sg,sicraMat);sicra.frustumCulled=false;sicra.renderOrder=5;scene.add(sicra);

  const outFogColor=new T.Color(0x142536);
  const inFogColor=new T.Color(0x0a0705);
  const outSkyHemi=new T.Color(0x557da3);
  const inSkyHemi=new T.Color(0x2a1f16);
  const outGroundHemi=new T.Color(0x161412);
  const inGroundHemi=new T.Color(0x0b0806);

  let indoorFactor=1.0;

  function isRoofed(rx,rz,y){
    for(const b of indoorBoxes){
      if(y<(b.yuk??3.65)&&rx>=b.minX-0.25&&rx<=b.maxX+0.25&&rz>=b.minZ-0.25&&rz<=b.maxZ+0.25)return true;
    }
    return false;
  }

  /** kesme: film kamerası yer değiştirdiğinde göz alışmasını beklemez. kuru: [x,z,yarıçap] içine yağmur düşmez */
  function guncelle(t,dt,camPos,inside,doorAngle,cfg,kesme=false,kuru=null){
    const targetIndoor=inside?(doorAngle>0.5?0.78:1.0):0.0;
    indoorFactor=kesme?targetIndoor:T.MathUtils.damp(indoorFactor,targetIndoor,5.0,dt);

    scene.fog.color.copy(outFogColor).lerp(inFogColor,indoorFactor);
    scene.fog.density=T.MathUtils.lerp(0.021,0.009,indoorFactor);
    scene.environmentIntensity=T.MathUtils.lerp(0.98,0.2,indoorFactor);
    hemi.color.copy(outSkyHemi).lerp(inSkyHemi,indoorFactor);
    hemi.groundColor.copy(outGroundHemi).lerp(inGroundHemi,indoorFactor);
    hemi.intensity=T.MathUtils.lerp(1.12,0.22,indoorFactor);
    moon.intensity=T.MathUtils.lerp(2.7,0.9,indoorFactor);

    const showRain=Boolean(cfg.yagmur);
    rainLines.visible=sicra.visible=showRain;
    sicraMat.uniforms.uGoz.value.copy(camPos);
    uniforms.uRain.value=showRain?1.0:0.0;
    if(showRain){
      const arr=posAttr.array;
      const cx=camPos.x,cz=camPos.z;
      for(let i=0;i<DROP_COUNT;i++){
        let y=offsets[i*3+1]-speeds[i]*dt;
        if(y<0)y+=BOX_H;
        offsets[i*3+1]=y;

        const rx=cx+((((offsets[i*3]-cx+BOX_W*0.5)%BOX_W)+BOX_W)%BOX_W-BOX_W*0.5);
        const rz=cz+((((offsets[i*3+2]-cz+BOX_D*0.5)%BOX_D)+BOX_D)%BOX_D-BOX_D*0.5);
        const idx=i*6;

        if(isRoofed(rx,rz,y)||kuru&&(rx-kuru[0])**2+(rz-kuru[1])**2<kuru[2]*kuru[2]){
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
      lamp.golgeAcik=Boolean(on&&cfg.fenerGolge);
      if(on&&cfg.fenerGolge)lamp.light.shadow.needsUpdate=true;
    }
  };
}
