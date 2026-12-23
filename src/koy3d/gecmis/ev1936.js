import * as T from 'three';
import {kitKur} from '../kit.js';
import {catiAtolyesi} from '../cati.js';
import {pencere} from '../evler.js';
import {duvarEskitmeUygula} from '../shaderler.js';
import {alev} from '../ates.js';
import {zar} from '../geometri.js';
import {zaman} from './zaman.js';

// Muhacir Salih'in evi, yanmadan önceki hâliyle. Yıkıntının tam üstüne oturur; kapısı gerçekten açılır.
const pi=Math.PI;
export const EV_YER={x:-16.4,z:-9.2,W:6,D:7,H:2.72,kapi:[-12.9,-9.2]};

export function ev1936Kur({scene,lib,litMat,uniforms}){
  const grup=new T.Group(),{W,D,H}=EV_YER,r=zar(1936);scene.add(grup);grup.visible=false;
  // Köyün kendi malzemeleri; yalnız dalganın içinde görünür, yangında kararır.
  const kopya=new Map(),yapi={value:zaman.ayar};
  const isle=(m,dis)=>{
    if(kopya.has(m))return kopya.get(m);
    const y=lib.registerMat(m.clone());y.defines={...y.defines,GECMIS_EV:''};
    if(dis)duvarEskitmeUygula(y,'dis',lib.mats.patinaMask);else y.onBeforeCompile=m.onBeforeCompile;
    const once=y.onBeforeCompile,anahtar=m.customProgramCacheKey?.()??'';
    y.onBeforeCompile=(s,rn)=>{
      once?.call(y,s,rn);s.uniforms.uEvA=yapi;
      s.fragmentShader='uniform vec4 uEvA;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        if(uEvA.z>0.){
          float en=gGur(vSisYer.xz*1.4+vSisYer.y*1.9),ei=gGur(vSisYer.zy*3.7+vSisYer.x*2.),eh=smoothstep(.4,3.4,vSisYer.y);
          float is=clamp(uEvA.z*(.35+1.5*eh)-(1.-en)*.75,0.,1.);
          diffuseColor.rgb*=1.-.86*is;
          float ek=smoothstep(.62,.9,ei+.25*en)*is*smoothstep(.45,1.,uEvA.z);
          totalEmissiveRadiance+=vec3(3.2,.62,.07)*ek*(.6+.4*gGur(vSisYer.xz*7.+vec2(uEvT*1.7,uEvT)));
        }`);
      s.uniforms.uEvT=uniforms.uTime;s.fragmentShader='uniform float uEvT;\n'+s.fragmentShader;
    };
    y.customProgramCacheKey=()=>anahtar+'ev36'+(dis?'d':'');
    kopya.set(m,y);return y;
  };
  const dis=new Set(['tas','siva','kosetas','sariTas','yosunTas','tuglaSiva']);
  const m=new Proxy(lib.mats,{get:(o,k)=>o[k]?.isMaterial&&o[k].isMeshStandardMaterial?isle(o[k],dis.has(k)):o[k]});
  const {kit,bitir}=kitKur({scene:grup,modeller:{koy(){},tak(){}},isikHavuz:{ekle:l=>l},duvarlar:[]});
  const k=kit(EV_YER.x,EV_YER.z,pi/2),cati=catiAtolyesi({mats:m}),lit=litMat;

  // Duvarlar: önde kapı boşluğu, arkasında gerçek bir oda
  const kal=.42,kw=.68,kh=2.18,on=D/2;
  k.box(m.tas,0,.13,0,W+.2,.3,D+.2,0,0,0,{pah:.03});
  k.box(m.tas,0,H/2+.05,-on+kal/2,W,H,kal);
  for(const s of [-1,1])k.box(m.tas,s*(W/2-kal/2),H/2+.05,0,kal,H,D-kal*2);
  for(const s of [-1,1])k.box(m.tas,s*(kw+(W/2-kw)/2),H/2+.05,on-kal/2,W/2-kw,H,kal);
  k.box(m.tas,0,kh+(H-kh)/2+.05,on-kal/2,kw*2,H-kh,kal);
  for(const sx of [-1,1])for(const sz of [-1,1])for(let i=0;i<9;i++){
    const u=i%2,a=u?.46:.27,b=u?.27:.46;k.box(m.kosetas,sx*(W/2-a/2+.03),.46+i*.272,sz*(D/2-b/2+.03),a,.26,b,0,(r()-.5)*.02,0,{pah:.02,uOff:r()*3,vOff:r()*3});
  }
  for(const s of [-1,1])k.box(m.kosetas,s*(kw+.11),kh/2+.1,on+.02,.24,kh+.1,.18,0,0,0,{pah:.02});
  k.box(m.kosetas,0,kh+.24,on+.03,kw*2+.6,.24,.22,0,0,0,{pah:.022});k.box(m.kosetas,0,.05,on+.26,1.9,.2,.6,0,0,0,{pah:.03});
  for(const y of [1.46,H+.02]){k.box(m.kirisAhsap,0,y,-on-.012,W+.04,.12,.08,0,0,0,{yatay:true});for(const s of [-1,1])k.box(m.kirisAhsap,s*(W/2+.012),y,0,.08,.12,D+.04);}
  k.box(m.kirisAhsap,0,H+.02,on+.012,W+.04,.12,.08,0,0,0,{yatay:true});
  // Oda: tahta döşeme, badanalı duvar, tavan kirişleri, arka duvarda ocak
  for(let i=0;i<20;i++)k.box(m.citAhsap,-W/2+.55+i*.258,.285,0,.25,.03,D-.9,0,0,0,{tile:1.6,uOff:i*.37});
  k.box(m.siva,0,H/2+.1,-on+kal+.012,W-.86,H-.2,.02);for(const s of [-1,1]){k.box(m.siva,s*(W/2-kal-.012),H/2+.1,0,.02,H-.2,D-.86);k.box(m.siva,s*(kw+(W/2-kal-kw)/2),H/2+.1,on-kal-.012,W/2-kal-kw,H-.2,.02);}
  k.box(m.siva,0,kh+.27,on-kal-.012,kw*2,H-kh-.1,.02);
  for(let i=0;i<7;i++)k.box(m.kirisAhsap,0,H-.03,-on+.8+i*.92,W-.8,.14,.12,0,0,0,{yatay:true});
  k.box(m.citAhsap,0,H+.05,0,W-.7,.03,D-.7);
  k.box(m.kosetas,0,.95,-on+.62,1.5,1.4,.4,0,0,0,{pah:.02});k.box(m.komur,0,.72,-on+.83,.8,.86,.03);k.box(m.kirisAhsap,0,1.72,-on+.68,1.8,.1,.5,0,0,0,{yatay:true});
  k.box(m.masaMese,-1.7,.62,-1.2,1.0,.05,.7,0,.2,0,{yatay:true});for(const a of [-1,1])for(const b of [-1,1])k.box(m.kirisAhsap,-1.7+a*.42,.45,-1.2+b*.26,.06,.32,.06);
  k.box(m.kumas,1.6,.33,-.6,1.7,.05,2.2,0,.04,0);k.box(m.keten,1.6,.42,-1.4,.6,.13,.36,0,.1,0,{pah:.05});
  const pen=(x,z,ry,o)=>pencere(k.alt(x,1.52,z,ry),m,{litMat:lit,isik:true,w:.72,h:1.02,...o});
  for(const s of [-1,1])pen(s*1.92,on,0,{parmak:false,kepenk:.9});
  for(const s of [-1,1])for(const z of [-1.5,1.4])pen(s*W/2,z,s*pi/2,{w:.66,isik:z>0});
  const tepe=cati.kirma(k,0,H+.12,0,W,D,{sacak:.62,egim:.5,ahsap:m.kirisAhsap});
  k.box(m.kosetas,1.3,H+.12+tepe*.7,-1.6,.54,1.5,.48,0,0,0,{pah:.02});k.box(m.kosetas,1.3,H+.12+tepe*.7+.8,-1.6,.68,.1,.62,0,0,0,{pah:.02});
  // Duvar dibi: odun, sedir ve iki gündür bekleyen üç teneke (tenekeleri sahne koyar)
  for(let j=0;j<4;j++)for(let i=0;i<8-j%2;i++){const a=.072+r()*.014;k.cyl(m.kabuk,-W/2-.34,.12+j*.15,-1.9+i*.17+(j%2)*.085,a,a,.5,9,0,0,pi/2);}
  k.box(m.citAhsap,2.05,.44,on+.3,1.3,.05,.38,0,0,0,{yatay:true});for(const s of [-1,1])k.box(m.citAhsap,2.05+s*.5,.21,on+.3,.07,.42,.32);
  bitir();

  // Kapı kanatları: menteşede dönen iki yarım. Kilit halkası dışarıda.
  const kok=new T.Group();kok.position.set(EV_YER.x,0,EV_YER.z);kok.rotation.y=pi/2;grup.add(kok);
  const kanat=[-1,1].map(s=>{
    const h=new T.Group();h.position.set(s*kw,.2,on-.1);kok.add(h);
    const kk=kitKur({scene:h,modeller:{koy(){}},isikHavuz:{ekle:l=>l},duvarlar:[]}),q=kk.kit();const g=kw-.006,x=-s*g/2;
    for(let i=0;i<3;i++)q.box(m.disKapi,-s*(g/6+i*g/3),kh/2-.1,0,g/3-.006,kh-.12,.05,0,0,0,{tile:1.45,uOff:i*.4+s});
    for(const y of [.25,1.0,1.78])q.box(m.disKapi,x,y,.04,g-.03,.11,.035,0,0,0,{yatay:true});
    for(const y of [.25,1.78]){q.box(m.koyuDemir,-s*g*.36,y,.062,g*.7,.05,.008);for(let i=0;i<3;i++)q.cyl(m.koyuDemir,-s*(.08+i*.2),y,.068,.012,.012,.01,8,pi/2);}
    q.halka(m.koyuDemir,-s*(g-.07),1.0,.085,.036,.006,0);
    kk.bitir();h.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});return h;
  });

  // --- Yangın ---
  const ates=new T.Group();ates.position.copy(kok.position);ates.rotation.y=pi/2;grup.add(ates);
  const saat={value:0},alevler=[];
  const A=(x,y,z,w,h,d,bas,guc=1)=>{const a=alev(ates,lib.registerMat,lib.mats.akis,saat,x,y,z,w,h,d,false,true);a.renderOrder=3;alevler.push({a,bas,guc,h,y,kapida:Math.abs(x)<.75&&z>1.5});return a;};
  // Dökülen gaz boyunca kapıya koşan ilk alevler
  for(let i=0;i<6;i++)A(1.15-i*.27,.12,on+.42-.02*i,.62,.62+.10*i,.46,.008+i*.016,.75);
  A(0,.2,on+.05,1.7,2.5,.95,.16,.95);A(0,.24,1.9,2.6,2.3,1.6,.24,.8);
  for(const s of [-1,1]){A(s*1.92,1.1,on+.12,1.25,2.5,.9,.42,.9);A(s*(W/2+.12),1.1,1.4,.9,2.3,1.25,.56,.8);}
  A(-.4,H+.9,.6,3.3,3.6,2.7,.66,1);A(1.2,H+.7,-1.4,2.7,3.0,2.5,.78,.9);A(-1.5,H+.4,-1.1,2.4,2.6,2.2,.86,.85);
  const isik=new T.PointLight(0xff7a2e,0,26,1.55);isik.position.set(EV_YER.x+D/2+1.7,3.3,EV_YER.z);
  const icIsik=new T.PointLight(0xffa04e,0,9,1.6);icIsik.position.set(EV_YER.x+1.2,1.5,EV_YER.z);
  // Dumanın içinde yayılan kızıllık: ev uzaktan da köyü aydınlatır
  const hd=document.createElement('canvas');hd.width=hd.height=128;{const x=hd.getContext('2d'),q=x.createRadialGradient(64,72,2,64,64,64);for(const [u,a] of [[0,.62],[.18,.34],[.42,.13],[.72,.035],[1,0]])q.addColorStop(u,`rgba(255,120,44,${a})`);x.fillStyle=q;x.fillRect(0,0,128,128);}
  const hale=new T.Sprite(lib.registerMat(new T.SpriteMaterial({map:lib.registerTex(new T.CanvasTexture(hd),true),blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false,opacity:0})));
  hale.scale.set(24,19,1);hale.position.set(EV_YER.x,4.6,EV_YER.z);hale.renderOrder=2;grup.add(hale);
  const cam=lib.registerMat(new T.MeshBasicMaterial({color:0xff8a2c,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));
  for(const s of [-1,1]){const c=new T.Mesh(new T.PlaneGeometry(.74,1.04),cam);c.position.set(s*1.92,1.52,on+.05);ates.add(c);}

  /** guc 0 sönük, 1 bütün ev; t hikâye saati. ic: kapıdan görünen oda ışığı. kapi: eşikteki alevin payı. */
  const yv=new T.Vector3(),sinir=f=>{const d=zaman.dalga;if(d[3]>=.9||d[3]<=0)return 1;f.a.getWorldPosition(yv);return 1-T.MathUtils.smoothstep(Math.hypot(yv.x-d[0],yv.z-d[1]),d[2]-1.4,d[2]+.1);}; // fener ışığında alev de dairenin içinde kalır
  function yan(guc,t,ic=0,kapi=1){
    saat.value=t;zaman.ayar[2]=guc;
    const kip=1+.09*Math.sin(t*11.3)+.07*Math.sin(t*17.9+1)+.06*Math.sin(t*6.1);
    for(const f of alevler){
      const v=T.MathUtils.smoothstep(guc,f.bas,Math.min(1,f.bas+.22))*(f.kapida?kapi:1)*sinir(f);f.a.visible=v>.01;
      if(f.a.visible){f.a.material.uniforms.power.value=v*f.guc*(.9+.1*kip);f.a.scale.y=f.h*(.45+.55*v);f.a.position.y=f.y+f.a.scale.y/2;}
    }
    isik.intensity=66*guc*guc*kip+(guc>.02?6*Math.min(1,guc*4)*kip:0);
    icIsik.intensity=Math.max(ic*6,60*Math.min(1,guc*1.6)*kip);cam.opacity=Math.min(.95,guc*1.7);hale.visible=guc>.12;hale.material.opacity=.72*T.MathUtils.smoothstep(guc,.12,.9)*kip;
  }
  yan(0,0);
  return {grup,kanat,isik,icIsik,yan,
    kapi(a,b=a){kanat[0].rotation.y=-a;kanat[1].rotation.y=b;},
    halka:new T.Vector3(EV_YER.x+on-.1+.09,1.2,EV_YER.z)};
}
