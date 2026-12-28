import * as T from 'three';
import {sirayla} from './kademe.js';
import {resmiBirak} from './doku.js';

// Bir sahne parçasını ilk görüneceği andan önce ekran kartına hazırlar: gölgelendiriciler ikişer ikişer derlenir,
// dokular karede bir tane yüklenir, geometri küçük bir hedefe çizilerek ısıtılır. Parça açıldığında yapacak iş kalmaz.
const ISITMA=31; // yalnız ısıtma kamerasının gördüğü katman
const DOKU=['map','normalMap','roughnessMap','metalnessMap','emissiveMap','alphaMap','aoMap','clearcoatMap','clearcoatNormalMap','clearcoatRoughnessMap','bumpMap'];

const nokta=(r,g,b,renk)=>{const t=new T.DataTexture(new Uint8Array([r,g,b,255]),1,1);t.colorSpace=renk?T.SRGBColorSpace:T.NoColorSpace;t.needsUpdate=true;return t;};
let bos=null;
/** Eksik haritaya etkisiz tek piksellik doku: aynı işi yapan malzemeler tek gölgelendiriciyi paylaşır. */
function esitle(m){
  if(m.userData.esit)return;m.userData.esit=true;
  // İki yüzü ayrı ayrı çizmek her karede malzemeyi yeniden kurdurur
  if(m.transparent&&m.side===T.DoubleSide)m.forceSinglePass=true;
  if(!m.isMeshStandardMaterial)return;
  bos??={renk:nokta(255,255,255,true),veri:nokta(255,255,255,false),dik:nokta(128,128,255,false)};
  m.map??=bos.renk;m.roughnessMap??=bos.veri;m.metalnessMap??=bos.veri;
  if(!m.normalMap&&!m.bumpMap&&!m.flatShading&&!m.userData.ozelNormal){m.normalMap=bos.dik;m.normalScale.set(0,0);}
}
const cizilir=o=>o.isMesh||o.isPoints||o.isLine||o.isSprite;
const mallar=o=>Array.isArray(o.material)?o.material:[o.material];
const tur=(o,m)=>[m.uuid,o.type,o.isInstancedMesh?1:0,o.instanceColor?1:0,o.receiveShadow?1:0,o.geometry?.attributes.color?.itemSize??0,o.geometry?.morphAttributes?.position?1:0].join();

export function hazirlayiciKur({renderer,scene,camera,hedef,kademe,dokular}){
  const derlenen=new Set(),yuklenen=new WeakSet(),isinan=new WeakSet();
  const gl=renderer.getContext(),isinanProgram=new Set();let kucuk=null;const goz=new T.PerspectiveCamera(60,1,.05,400);goz.layers.set(ISITMA);
  // Isıtma hedefi gerçek hedefle aynı biçimde olmalı: bazı sürücüler çizim hattını hedefin biçimine göre derler
  function isitmaHedefi(){
    const h=hedef(),n=h?.samples??0;
    if(!kucuk||kucuk.samples!==n){kucuk?.dispose();kucuk=new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType,samples:n,depthTexture:new T.DepthTexture(16,16,T.UnsignedIntType)});}
    return kucuk;
  }
  /** Ekran kartı elindekini bitirene kadar bekler; ana iş parçacığı beklemez, kare çizimi sürer. */
  async function bosal(){
    const f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);if(!f)return;gl.flush();
    for(let i=0;i<600;i++){await kademe.sonraki();const d=gl.clientWaitSync(f,0,0);if(d!==gl.TIMEOUT_EXPIRED)break;}
    gl.deleteSync(f);
  }
  function isiklar(){scene.traverse(o=>{if(o.isLight)o.layers.enable(ISITMA);});}

  function derle(o,sahne,goz2){
    const eski=renderer.getRenderTarget();renderer.setRenderTarget(hedef());
    let s;try{s=renderer.compileAsync(o,goz2,sahne);}finally{renderer.setRenderTarget(eski);}
    return s;
  }
  const kullanilan=m=>{
    const l=new Set();for(const k of DOKU)if(m[k])l.add(m[k]);
    const u=renderer.properties.get(m).uniforms??m.uniforms;
    if(u)for(const k in u){const v=u[k]?.value;if(v?.isTexture)l.add(v);else if(Array.isArray(v))for(const x of v)if(x?.isTexture)l.add(x);}
    return l;
  };
  const yuklenir=t=>!t.isRenderTargetTexture&&!t.isDepthTexture&&!t.isCubeTexture;

  /**
   * kok: sahnenin doğrudan çocuğu ya da tamamı. paralel: aynı anda derlenen gölgelendirici. ilerle(0..1).
   * sahne: ışıkları veren sahne (elde fener için kendi sahnesi).
   */
  async function hazirla(kok,{paralel=1,ilerle=()=>{},sahne=scene,bak=camera,hizli=false}={}){
    const nesne=[];kok.traverse(o=>{if(cizilir(o)&&o.material)nesne.push(o);});
    // 1) Gölgelendiriciler
    const is=[],mal=new Set();
    for(const o of nesne)for(const m of mallar(o)){esitle(m);mal.add(m);const k=tur(o,m);if(!derlenen.has(k)){derlenen.add(k);is.push(o);}}
    let n=0;
    if(hizli){await derle(kok,sahne,bak);ilerle(.55);}else await sirayla(is,paralel,async o=>{await kademe.nefes();await derle(o,sahne,bak);await kademe.nefes();for(const m of mallar(o))renderer.properties.get(m).currentProgram?.getUniforms();ilerle(.55*++n/is.length);});
    // 2) Dokular: indir, çöz, karede bir tane yükle
    const doku=[];for(const m of mal){for(const t of kullanilan(m))if(yuklenir(t)&&!yuklenen.has(t)){yuklenen.add(t);doku.push(t);}await kademe.nefes();}
    let d=0;const pay=new Map();for(const t of doku)pay.set(t.source,(pay.get(t.source)??0)+1); // aynı resmi birden çok doku kullanabilir
    await sirayla(doku,3,async t=>{
      if(dokular.bekler(t))await dokular.indir([t]);
      const r=t.image,agir=(r?.width??0)*(r?.height??0)>=1<<18;
      if(agir&&!hizli)await kademe.sonraki();else await kademe.nefes();
      if(r&&t.version>0){renderer.initTexture(t);if(agir&&!hizli)await bosal();const k=pay.get(t.source)-1;pay.set(t.source,k);if(!k)resmiBirak(t);}
      ilerle(.55+.3*++d/doku.length);
    });
    // 3) Isıtma: tamponlar, köşe dizileri ve değişken konumları
    if(sahne===scene&&!hizli){
      isiklar();const soguk=nesne.filter(o=>!isinan.has(o));let i=0;
      while(i<soguk.length){
        await kademe.sonraki();
        const grup=[];let yuk=0;
        // Bir dilimde en çok bir yeni gölgelendirici ve birkaç yüz bin köşe
        while(i<soguk.length&&grup.length<14&&yuk<140000){
          const o=soguk[i],yeni=mallar(o).map(m=>renderer.properties.get(m).currentProgram).filter(p=>p&&!isinanProgram.has(p));
          if(yeni.length&&grup.length)break;
          i++;isinan.add(o);grup.push(o);yuk+=o.geometry?.attributes.position?.count??0;
          if(yeni.length){for(const p of yeni)isinanProgram.add(p);break;}
        }
        isit(grup);await bosal();ilerle(.85+.15*i/soguk.length);
      }
    }
    ilerle(1);
  }

  function isit(grup){
    const geri=[];
    for(const o of grup){
      geri.push([o,o.frustumCulled,o.visible]);o.frustumCulled=false;o.visible=true;o.layers.enable(ISITMA);
      for(let p=o.parent;p&&p!==scene;p=p.parent)if(!p.visible){geri.push([p,p.frustumCulled,false]);p.visible=true;}
    }
    const eski=renderer.getRenderTarget(),golge=renderer.shadowMap.autoUpdate,mat=scene.matrixWorldAutoUpdate,arka=scene.background;
    renderer.shadowMap.autoUpdate=false;scene.matrixWorldAutoUpdate=false;scene.background=null;
    try{renderer.setRenderTarget(isitmaHedefi());renderer.render(scene,goz);}
    finally{
      renderer.setRenderTarget(eski);renderer.shadowMap.autoUpdate=golge;scene.matrixWorldAutoUpdate=mat;scene.background=arka;
      for(let i=geri.length-1;i>=0;i--){const [o,f,v]=geri[i];o.frustumCulled=f;o.visible=v;}
      for(const o of grup)o.layers.disable(ISITMA);
    }
  }
  return {hazirla,temizle(){kucuk?.dispose();}};
}
