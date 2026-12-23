import * as T from 'three';
import '../sis.js';

// 1936 gecesi. Bütün malzemelerin ortak parçasına eklenir: eşyadan yayılan dalga geçtiği yeri yedi yıl geriye alır.
// Diziler her malzemeye başvuruyla gider; tek yerden yazılan değer bütün köyü değiştirir.
export const GOK={x0:-36,z0:-47,boy:74,n:1024};
export const zaman={
  dalga:new Float32Array(4), // merkez x, merkez z, yarıçap, açık/kapalı
  ayar:new Float32Array(4),  // kar kalınlığı, yıkıntıyı gizle, evin yangını, tipi
  pencere:new Float32Array(4), // köşe başındaki evler: z eşiği, güç
  kisiM:new Float32Array(16)
};
export const EV={minX:-20.45,maxX:-12.35,minZ:-12.75,maxZ:-5.75};

const kendisi=t=>{t.clone=()=>t;return t;};
export const gokDoku=kendisi(new T.DataTexture(new Uint16Array(GOK.n*GOK.n),GOK.n,GOK.n,T.RedFormat,T.HalfFloatType));
gokDoku.minFilter=gokDoku.magFilter=T.LinearFilter;gokDoku.needsUpdate=true;
export const kisiHedef=new T.WebGLRenderTarget(1024,1024,{depthTexture:kendisi(new T.DepthTexture(1024,1024,T.UnsignedIntType))});

const ortak={uGec:{value:zaman.dalga},uGecA:{value:zaman.ayar},uGok:{value:gokDoku},uKisiG:{value:kisiHedef.depthTexture},uKisiM:{value:zaman.kisiM}};
for(const ad of ['standard','physical'])Object.assign(T.ShaderLib[ad].uniforms,ortak);

const s=v=>v.toFixed(3);
export const GECMIS_GLSL=`
  uniform vec4 uGec,uGecA;uniform sampler2D uGok;
  float gHas(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float gGur(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(gHas(i),gHas(i+vec2(1.,0.)),f.x),mix(gHas(i+vec2(0.,1.)),gHas(i+1.),f.x),f.y);}
  float gUzak(vec3 y){return length(y.xz-uGec.xy)+(gGur(y.xz*.9+y.y*1.3)-.5)*1.5+(gGur(y.xz*4.+y.y*3.)-.5)*.35;}
  float gAcik(vec3 y){
    vec2 u=(y.xz-vec2(${s(GOK.x0)},${s(GOK.z0)}))/${s(GOK.boy)};
    if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return 1.;
    float t=y.y+.16,p=.0011;u+=(vec2(gGur(y.xz*7.+y.y),gGur(y.xz*7.+vec2(31.,17.)))-.5)*.0026+(vec2(gGur(y.xz*31.),gGur(y.zx*31.+9.))-.5)*.0011;
    vec2 tz=floor(y.xz*470.+y.y*310.);u+=(vec2(gHas(tz),gHas(tz.yx+11.))-.5)*.0030*(1.-smoothstep(3.,10.,distance(y,cameraPosition)));
    return dot(step(vec4(texture2D(uGok,u+vec2(p,p*.4)).r,texture2D(uGok,u+vec2(-p*.4,p)).r,texture2D(uGok,u+vec2(-p,-p*.4)).r,texture2D(uGok,u+vec2(p*.4,-p)).r),vec4(t)),vec4(.25));
  }`;

T.ShaderChunk.fog_pars_fragment+=`
#if defined(STANDARD) && defined(USE_FOG)
  ${GECMIS_GLSL}
  uniform highp sampler2D uKisiG;uniform mat4 uKisiM;
  float gKisiGolge(){
    vec3 p=(uKisiM*vec4(vSisYer,1.)).xyz*.5+.5;
    if(p.x<0.||p.y<0.||p.x>1.||p.y>1.||p.z>1.)return 1.;
    float g=0.,z=p.z-.0011;const float r=.0013;
    g+=step(z,texture2D(uKisiG,p.xy).r)*2.;
    g+=step(z,texture2D(uKisiG,p.xy+vec2(r,r*.3)).r)+step(z,texture2D(uKisiG,p.xy+vec2(-r,-r*.3)).r);
    g+=step(z,texture2D(uKisiG,p.xy+vec2(-r*.3,r)).r)+step(z,texture2D(uKisiG,p.xy+vec2(r*.3,-r)).r);
    return mix(.16,1.,g/6.);
  }
#endif`;

// Kar: göğü gören ve yukarı bakan her yüzeye oturur. Saçak altı, sundurma ve oda içi kuru kalır.
T.ShaderChunk.clearcoat_normal_fragment_begin=`
#if defined(STANDARD) && defined(USE_FOG)
  float gecKar=0.;
  if(uGec.w>0.){
    float gU=gUzak(vSisYer),gK=smoothstep(.0,.55,uGec.z-gU);
    // Geçmişin kendi malı (ev, kişi, eşya) yalnız dalganın içinde vardır; iz ve leke kenarda silinir, kar tutmayan yere basılmaz
    #if defined(GECMIS_IZ)
      diffuseColor.a*=gK*smoothstep(.2,.8,gAcik(vSisYer+vec3(0.,.06,0.)));
    #elif defined(GECMIS_LEKE)
      diffuseColor.a*=gK;
    #elif defined(GECMIS_SIMDI)
      if(gK>.5)discard; // 1945'in yıkıntısı geçmişin içinde yoktur
    #elif defined(GECMIS_EV) || defined(GECMIS_ESKI) || defined(GECMIS_YOK) || defined(GECMIS_KISI)
      if(gK<.5&&uGec.w<1.5)discard; // w=2: 1943'ün kişisi, dalga aranmaz
    #elif !defined(GECMIS_YOK) && !defined(GECMIS_KISI)
      if(gK>.5&&uGecA.y>.5&&vSisYer.y>.012&&vSisYer.x>${s(EV.minX)}&&vSisYer.x<${s(EV.maxX)}&&vSisYer.z>${s(EV.minZ)}&&vSisYer.z<${s(EV.maxZ)})discard;
    #endif
    #if !defined(GECMIS_YOK) && !defined(GECMIS_SIMDI) && !defined(GECMIS_KARSIZ)
      if(gK>.0&&uGecA.x>0.){
        vec3 gN=inverseTransformDirection(normal,viewMatrix);
        vec2 gP=vSisYer.xz;float gn=gGur(gP*2.3+vSisYer.y*2.),gi=gGur(gP*11.),gt=gGur(gP*47.);
        float ust=gN.y+(gn-.5)*.42+(gi-.5)*.22;
        #ifdef GECMIS_KISI
          float kar=smoothstep(.74,1.05,ust)*.62*gAcik(vSisYer+vec3(0.,.4,0.));
        #else
          float yer=1.-smoothstep(.02,.34,vSisYer.y);
          float kar=smoothstep(mix(.52,.30,yer),mix(.82,.62,yer),ust)*gAcik(vSisYer);
          kar=max(kar,.34*smoothstep(.5,.86,gn+gi*.3)*step(-.2,gN.y)*gAcik(vSisYer+vec3(0.,1.6,0.))*step(vSisYer.y,30.)*uGecA.w);
        #endif
        #ifdef GECMIS_EV
          kar*=1.-smoothstep(.12,.7,uGecA.z+(gn-.5)*.5);
        #endif
        kar*=gK*uGecA.x;gecKar=kar;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.79,.9)*(.86+.10*gn+.07*gt),kar);
        roughnessFactor=mix(roughnessFactor,.78,kar);metalnessFactor*=1.-kar;
        float gd=2.2;vec2 ge=vec2(gGur(gP*gd+vec2(.35,0.))-gGur(gP*gd-vec2(.35,0.)),gGur(gP*gd+vec2(0.,.35))-gGur(gP*gd-vec2(0.,.35)))*.34
          +vec2(gGur(gP*13.+vec2(.4,0.))-gGur(gP*13.-vec2(.4,0.)),gGur(gP*13.+vec2(0.,.4))-gGur(gP*13.-vec2(0.,.4)))*.17;
        normal=normalize(mix(normal,normalize((viewMatrix*vec4(normalize(vec3(-ge.x,1.,-ge.y)),0.)).xyz),kar*.82));
        // Kar billuru: bakış değiştikçe göz kırpan nokta
        vec2 gq=gP*290.+vSisYer.y*190.,gc=floor(gq),gf=fract(gq)-.5;float gz=gHas(gc),gu2=length(vSisYer-cameraPosition);
        totalEmissiveRadiance+=vec3(.7,.86,1.1)*step(.9955,gz)*(1.-smoothstep(.12,.42,length(gf)))*kar*gHas(gc+floor(cameraPosition.xz*14.))*exp(-gu2*.42);
      }
    #endif
    // Dalganın ön yüzü: köz gibi parlayan ince bir hat
    float gh=uGec.z-gU;
    totalEmissiveRadiance+=vec3(2.6,1.15,.3)*(exp(-gh*gh*26.)+.35*exp(-abs(gh)*2.4)*gGur(vSisYer.xz*9.+vSisYer.y*7.))*smoothstep(.0,2.5,uGec.z)*(1.-smoothstep(40.,64.,uGec.z))*mix(.13,1.,step(.9,uGec.w)); // w<.9: oyuncunun kaldırdığı fener, sakin kenar
  }
#endif
`+T.ShaderChunk.clearcoat_normal_fragment_begin;

T.ShaderChunk.lights_physical_fragment+=`
#if defined(STANDARD) && defined(USE_FOG) && defined(USE_CLEARCOAT)
  material.clearcoat*=1.-gecKar;
#endif`;

// Ayın köye düşen gölgesi durağandır; kişilerin gölgesi kendi küçük haritasından eklenir.
T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin.replace(
  'getDirectionalLightInfo( directionalLight, directLight );',
  `getDirectionalLightInfo( directionalLight, directLight );
		#if defined(STANDARD) && defined(USE_FOG)
		if(uGec.w>0.)directLight.color*=gKisiGolge();
		#endif`);

/** Köyün tepeden yükseklik haritası: kar ve kar taneleri neyin çatı altında kaldığını buradan bilir. Bir kez çekilir. */
export async function gokHaritasi(renderer,scene,{gizle=[],goster=[],nefes=()=>{}}={}){
  const n=GOK.n,h=new T.WebGLRenderTarget(n,n,{type:T.FloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  const k=new T.OrthographicCamera(GOK.boy*-.5,GOK.boy*.5,GOK.boy*.5,GOK.boy*-.5,1,70);
  k.position.set(GOK.x0+GOK.boy/2,60,GOK.z0+GOK.boy/2);k.up.set(0,0,-1);k.lookAt(k.position.x,0,k.position.z);
  const m=new T.ShaderMaterial({side:T.DoubleSide,
    vertexShader:'varying float vY;\n#include <common>\nvoid main(){\n#include <begin_vertex>\n#include <project_vertex>\nvec4 w=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\nvY=(modelMatrix*w).y;}',
    fragmentShader:'varying float vY;void main(){gl_FragColor=vec4(vY,0.,0.,1.);}'});
  const sakli=[],eski=renderer.getRenderTarget(),arka=scene.background,sis=scene.fog,golge=renderer.shadowMap.autoUpdate;
  const sakla=o=>{if(o.visible){o.visible=false;sakli.push(o);}};
  scene.traverse(o=>{if(!o.isMesh&&!o.isPoints&&!o.isLine&&!o.isSprite)return;const a=o.material;if(o.isPoints||o.isLine||o.isSprite||Array.isArray(a)||!a.isMeshStandardMaterial||a.transparent||a.alphaTest>0||!o.castShadow&&!o.receiveShadow)sakla(o);});
  gizle.forEach(sakla);const acilan=goster.filter(o=>!o.visible);for(const o of acilan)o.visible=true;
  scene.background=null;scene.fog=null;scene.overrideMaterial=m;renderer.shadowMap.autoUpdate=false;
  renderer.setRenderTarget(h);renderer.setClearColor(0,1);renderer.clear();renderer.render(scene,k);
  scene.overrideMaterial=null;scene.background=arka;scene.fog=sis;renderer.shadowMap.autoUpdate=golge;
  renderer.setRenderTarget(eski);for(const o of sakli)o.visible=true;for(const o of acilan)o.visible=false;
  const v=new Float32Array(n*n*4),d=gokDoku.image.data;
  await renderer.readRenderTargetPixelsAsync(h,0,0,n,n,v);await nefes();
  let a=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++)a[y*n+x]=v[((n-1-y)*n+x)*4];
  // Telgraf teli ve ince dal karı tutmaz: iki karodan dar her şey silinir (önce en alçak, sonra en yüksek komşu)
  const suz=async(k,f)=>{for(const adim of [1,n]){const b=a.slice();for(let i=k*n+k;i<n*n-k*n-k;i++){if((i&32767)===0)await nefes();let m=a[i];for(let j=-k;j<=k;j++)m=f(m,a[i+j*adim]);b[i]=m;}a=b;}};
  await suz(3,Math.min);await suz(3,Math.max);
  for(let i=0;i<n*n;i++)d[i]=T.DataUtils.toHalfFloat(a[i]);
  gokDoku.needsUpdate=true;
  h.dispose();m.dispose();
}

/** Kişilerin ay gölgesi: yalnız iskeletli ağların çizildiği küçük bir derinlik haritası. */
export function kisiGolgesi(moonDir){
  const sahne=new T.Scene(),kam=new T.OrthographicCamera(-11,11,11,-11,1,60),mal=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide});
  const M=new T.Matrix4(),p=new T.Vector3();sahne.matrixAutoUpdate=false;
  return {
    ekle(ag){
      const g=new T.SkinnedMesh(ag.geometry,mal);g.skeleton=ag.skeleton;g.bindMatrix.copy(ag.bindMatrix);g.bindMatrixInverse.identity();
      g.frustumCulled=false;g.matrixAutoUpdate=false;sahne.add(g);ag.userData.golge=g;return g;
    },
    ciz(renderer,odak){
      // Doku ızgarasına oturan merkez: kişi yürürken gölge kenarı titremez
      const a=22/1024;p.set(Math.round(odak.x/a)*a,0,Math.round(odak.z/a)*a);
      kam.position.copy(moonDir).multiplyScalar(30).add(p);kam.lookAt(p);kam.updateMatrixWorld();kam.updateProjectionMatrix();
      M.multiplyMatrices(kam.projectionMatrix,kam.matrixWorldInverse).toArray(zaman.kisiM);
      const eski=renderer.getRenderTarget(),oto=renderer.shadowMap.autoUpdate;
      renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(kisiHedef);renderer.clear();renderer.render(sahne,kam);
      renderer.setRenderTarget(eski);renderer.shadowMap.autoUpdate=oto;
    },
    temizle(){mal.dispose();}
  };
}
