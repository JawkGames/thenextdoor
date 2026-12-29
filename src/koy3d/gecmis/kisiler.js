import * as T from 'three';
import {gltfYukle} from '../yukleme/gltf.js';
import {sirayla} from '../yukleme/kademe.js';
import {resimCoz} from '../yukleme/resim.js';
import {hareketYukle} from './hareket.js';
import {bedenKur} from './beden.js';
import {terziUygula} from './terzi.js';
import hareketUrl from './hareket.bin?url';
import lisans from './ROCKETBOX-LICENSE.txt?url';
import aksRenk from './kisi/aks_renk.webp?url';
import aksOrm from './kisi/aks_orm.webp?url';

// 1936'nın ve 1943'ün kişileri. Taranmış baş, dokulu dönem giysisi, oyuncudan kaydedilmiş hareket.
const dosya=import.meta.glob('./kisi/*.glb',{eager:true,query:'?url',import:'default'});

/** Anıdaki kişinin ışığı: tozla gelir, tozla dağılır; gece karanlığında kenarından ay alır. */
function aniIsigi(m,u){
  // Kar omuza ve şapkaya oturur; saça ve yüze değil
  m.defines={...m.defines,[/^(govde|aks|ortu)$/.test(m.name)?'GECMIS_KISI':'GECMIS_YOK']:'',...(m.name==='kil'&&{GECMIS_SAC:''})};
  if(m.name==='kil')m.userData.ozelNormal=true; // etkisiz normal haritası, saç kartının düzeltilmiş yönünü geri çevirirdi
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u);
    s.fragmentShader='uniform float uVar,uTon,uNur;uniform vec3 uKenar;\n'+s.fragmentShader
      .replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
        float kz=gGur(vMapUv*41.)*.62+gGur(vMapUv*133.)*.38,kf=uVar*1.05-kz;
        if(kf<0.)discard;
        diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,uTon);`)
      // Saç kartının iki yüzü de dışarı bakar: normali başın yüzeyindendir, arka yüzde çevrilmez
      .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
        #if defined(GECMIS_SAC)&&defined(DOUBLE_SIDED)
        normal*=faceDirection;
        #endif`)
      // Kara saç teğet ışıkta cam gibi parlar; parlaması tenin dörtte birine iner
      .replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
        float ten=1.;
        #ifndef GECMIS_KISI
        ten=smoothstep(.015,.1,dot(diffuseColor.rgb,vec3(.3,.59,.11)));
        material.specularColor*=.3+.7*ten;material.specularF90*=.16+.84*ten;
        #endif`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        totalEmissiveRadiance+=vec3(3.,1.25,.3)*(1.-smoothstep(0.,.07,kf))*step(uVar,.995);`)
      .replace('#include <opaque_fragment>',`
        vec3 kv=normalize(vViewPosition);float kr=pow(1.-saturate(dot(normal,kv)),2.7);
        float ky=inverseTransformDirection(normal,viewMatrix).y*.5+.5;
        outgoingLight+=uKenar*kr*(.25+.75*ky)*(.12+.28*ten+.6*dot(diffuseColor.rgb,vec3(.33))*4.);
        #if defined(STANDARD)&&defined(USE_FOG)
        // Karlı yer ayı aşağıdan geri verir: çene altı ve koltuk altı kuyu gibi kararmaz
        outgoingLight+=diffuseColor.rgb*vec3(.034,.058,.092)*(1.15-.9*ky)*gAcik(vSisYer+vec3(0.,.35,0.))*smoothstep(0.,.55,uGec.z-gUzak(vSisYer))*uGecA.x;
        #endif
        outgoingLight=mix(outgoingLight,vec3(1.9,1.42,.86)*(.32+1.5*kr)*(.55+.6*dot(diffuseColor.rgb,vec3(.6))),uNur);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'ani-kisi-6';
}

/** Kişiler istendikçe iner: ilk sahne yalnız kendi oyuncularını bekler, ötekiler arkadan gelir. */
export function kadroKur({anisotropy=8}={}){
  const dokular=new Set(),mallar=new Set(),kaynak=new Map(),istek=new Map();
  let h=null,ortak=null;
  const doku=async(url,renk)=>{const t=new T.Texture(await resimCoz(url));t.needsUpdate=true;t.colorSpace=renk?T.SRGBColorSpace:T.NoColorSpace;t.flipY=false;t.anisotropy=anisotropy;dokular.add(t);return t;};
  const temel=()=>ortak??=Promise.all([hareketYukle(hareketUrl).then(v=>{h=v;}),doku(aksRenk,true),doku(aksOrm,false)]).then(([,renk,orm])=>({renk,orm}));
  const kisi=ad=>{
    if(!istek.has(ad))istek.set(ad,(async()=>{
      const url=dosya['./kisi/'+ad+'.glb'];if(!url)throw new Error('Eksik kişi: '+ad);
      const [{renk,orm},g]=await Promise.all([temel(),gltfYukle(url)]);
      g.scene.traverse(o=>{
        if(!o.isMesh)return;
        const m=o.material;
        for(const k of ['map','normalMap','roughnessMap','metalnessMap'])if(m[k]){m[k].anisotropy=anisotropy;dokular.add(m[k]);}
        if(m.name==='aks'){m.map=renk;m.roughnessMap=m.metalnessMap=orm;m.metalness=1;}
        if(m.name==='ortu')m.metalness=0;
        m.roughness=1;m.envMapIntensity=.8;m.side=T.FrontSide;
        if(m.name==='kil'||m.transparent){m.transparent=false;m.alphaTest=.34;m.side=T.DoubleSide;m.depthWrite=true;m.roughness=.7;}
        if(/^(govde|aks|ortu)$/.test(m.name))m.side=T.DoubleSide;
        m.normalScale?.setScalar(1.15);
      });
      for(const t of terziUygula(g.scene,ad,anisotropy))dokular.add(t);
      kaynak.set(ad,g);
    })());
    return istek.get(ad);
  };
  /** adlar verilmezse herkes. */
  async function yukle(adlar=Object.keys(dosya).map(a=>a.split('/').pop().slice(0,-4)),{nefes=()=>{},ilerle=()=>{}}={}){
    let n=0;await temel();await sirayla(adlar,2,async a=>{await nefes();await kisi(a);ilerle(++n/adlar.length);});
  }
  /** Yeni bir kişi. ton: kumaş rengi çarpanı. */
  function kur(kim,{olcek=1,ton=null}={}){
    const u={uVar:{value:1},uTon:{value:.8},uNur:{value:0},uKenar:{value:new T.Color(.16,.22,.34)}},b=bedenKur(kaynak.get(kim),h,{olcek});
    for(const a of b.aglar){
      a.material=a.material.clone();mallar.add(a.material);
      if(ton&&a.material.name==='govde')a.material.color.set(ton);
      aniIsigi(a.material,u);a.castShadow=a.receiveShadow=true;
    }
    return Object.assign(b,{kim,u});
  }
  return {get h(){return h;},yukle,kur,lisans,temizle(){
    for(const g of kaynak.values())g.scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
    for(const t of dokular)t.dispose();for(const m of mallar)m.dispose();
  }};
}
