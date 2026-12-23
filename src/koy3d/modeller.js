import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {gltfYukle} from './yukleme/gltf.js';
import {sirayla} from './yukleme/kademe.js';

// Taranmış modeller (Poly Haven, CC0). Aynı model köyün her yerinde tek geometri ve tek dokuyu paylaşır;
// yerleşimler bölge bölge örneklenir, görünmeyen bölge çizilmez.
const dosyalar=import.meta.glob('./model/*.glb',{eager:true,query:'?url',import:'default'});
const HUCRE=21;
// İnce tek yüzlü ağlar iki yüzlü kalır; kapalı gövdeler tek yüzle çizilir.
const CIFT=/basket|fern|shrub|weed|nettle|bed_frame|broom|spectacles|lantern|iron_gate|wheel/;

// Sıkıştırılmış (tamsayı) öznitelikleri açar, yerel dönüşümü köşelere işler.
function duz(g,M){
  const n=new T.BufferGeometry();
  if(g.index)n.setIndex(Array.from(g.index.array));
  for(const ad of ['position','normal','uv']){
    const a=g.attributes[ad];if(!a)continue;
    const d=new Float32Array(a.count*a.itemSize);
    for(let i=0;i<a.count;i++)for(let k=0;k<a.itemSize;k++)d[i*a.itemSize+k]=a.getComponent(i,k);
    n.setAttribute(ad,new T.BufferAttribute(d,a.itemSize));
  }
  return n.applyMatrix4(M);
}

export function modelAtolyesi({scene,registerMat,donemler=null}){
  const istek=new Map(),tekil=[];
  const kayit=ad=>{
    if(!dosyalar['./model/'+ad+'.glb'])throw new Error('Eksik model: '+ad);
    if(!istek.has(ad))istek.set(ad,[]);
    return istek.get(ad);
  };
  /** Sabit nesne. y taban yüksekliğidir. parca: takımın kaçıncı üyesi (yoksa tamamı). donem: yalnız ESKI ya da SIMDI zamanda görünür. */
  function koy(ad,x,y,z,ry=0,s=1,{rx=0,rz=0,parca=-1,renk=null,golge=true,donem=null}={}){
    kayit(ad).push({x,y,z,ry,s,rx,rz,parca,renk,golge,donem});
  }
  /** Hareketli nesne: yüklendiğinde ebeveyne asılır, hazir(nesne) çağrılır. */
  function tak(ad,parent,hazir=()=>{},parca=-1,donem=null){kayit(ad);tekil.push({ad,parent,hazir,parca,donem});}

  function hazirla(ad,gltf){
    const kok=gltf.scene;
    kok.updateMatrixWorld(true);
    kok.traverse(o=>{
      if(!o.isMesh)return;
      const m=registerMat(o.material);
      if(!m.transparent&&!m.alphaTest&&!CIFT.test(ad))m.side=T.FrontSide;
      if(m.alphaTest)m.alphaTest=.42;
      m.envMapIntensity=.72;
      // Işık geçiren cam bütün sahneyi ikinci kez çizdirir; ince saydam cam aynı görünür
      if(m.transmission>0){m.transmission=0;m.thickness=0;m.transparent=true;m.opacity=.2;m.depthWrite=false;}
    });
    const takim=new Map();
    return parca=>{
      if(takim.has(parca))return takim.get(parca);
      const govde=parca<0?kok:kok.children[parca%kok.children.length];
      const kutu=new T.Box3().setFromObject(govde),orta=kutu.getCenter(new T.Vector3());
      const taban=new T.Matrix4().makeTranslation(-orta.x,-kutu.min.y,-orta.z),aglar=[];
      govde.traverse(o=>{if(o.isMesh)aglar.push({g:o.geometry,m:o.material,M:taban.clone().multiply(o.matrixWorld)});});
      // Aynı malzemeli parçalar (ciltler, menteşeler, yapraklar) tek ağa iner
      const tek=[];
      for(const m of new Set(aglar.map(a=>a.m))){
        const l=aglar.filter(a=>a.m===m);
        if(l.length===1){tek.push(l[0]);continue;}
        const g=mergeGeometries(l.map(a=>duz(a.g,a.M)));
        if(g)tek.push({g,m,M:new T.Matrix4()});else tek.push(...l);
      }
      takim.set(parca,tek);
      return tek;
    };
  }
  /** Modelleri ikişer ikişer indirip yerleştirir; ilerle(0..1). */
  async function kur(nefes,ilerle=()=>{}){
    let biten=0;
    await sirayla([...istek],2,async([ad,liste])=>{
      const gltf=await gltfYukle(dosyalar['./model/'+ad+'.glb']);await nefes();
      const parcalar=hazirla(ad,gltf),grup=new Map();
      for(const k of liste){
        const anahtar=[k.parca,k.golge,k.donem,Math.floor(k.x/HUCRE),Math.floor(k.z/HUCRE)].join();
        if(!grup.has(anahtar))grup.set(anahtar,[]);
        grup.get(anahtar).push(k);
      }
      const M=new T.Matrix4(),S=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),renk=new T.Color();
      for(const uyeler of grup.values()){
        await nefes();const D=donemler?.[uyeler[0].donem];
        for(const {g,m,M:yerel} of parcalar(uyeler[0].parca)){
          const im=new T.InstancedMesh(g,D?D.cevir(m):m,uyeler.length);
          uyeler.forEach((k,i)=>{
            M.compose(new T.Vector3(k.x,k.y,k.z),q.setFromEuler(e.set(k.rx,k.ry,k.rz)),new T.Vector3(k.s,k.s,k.s));
            im.setMatrixAt(i,S.multiplyMatrices(M,yerel));
            if(uyeler.some(u=>u.renk!==null))im.setColorAt(i,renk.set(k.renk??0xffffff));
          });
          im.castShadow=uyeler[0].golge&&!m.transparent;im.receiveShadow=true;
          im.computeBoundingSphere();im.computeBoundingBox();
          (D?D.grup:scene).add(im);
        }
      }
      for(const t of tekil.filter(a=>a.ad===ad)){
        const g=new T.Group(),D=donemler?.[t.donem];
        for(const a of parcalar(t.parca)){
          const o=new T.Mesh(a.g,D?D.cevir(a.m):a.m);
          o.matrixAutoUpdate=false;o.matrix.copy(a.M);o.castShadow=o.receiveShadow=true;g.add(o);
        }
        t.parent.add(g);t.hazir(g);
      }
      ilerle(++biten/istek.size);
    });
  }
  return {koy,tak,kur};
}

/** Aynı geometrinin çok sayıda kopyası: bölge bölge InstancedMesh. liste: [x,y,z,ry,s,renk?,rx?,rz?] */
export function ornekle(scene,g,m,liste,{golge=true,hucre=HUCRE,al=true}={}){
  const grup=new Map(),M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),renk=new T.Color(),sonuc=[];
  for(const k of liste){
    const a=Math.floor(k[0]/hucre)+','+Math.floor(k[2]/hucre);
    if(!grup.has(a))grup.set(a,[]);
    grup.get(a).push(k);
  }
  for(const uye of grup.values()){
    const im=new T.InstancedMesh(g,m,uye.length);
    uye.forEach(([x,y,z,ry=0,s=1,c=null,rx=0,rz=0],i)=>{
      const o=Array.isArray(s)?s:[s,s,s];
      im.setMatrixAt(i,M.compose(new T.Vector3(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),new T.Vector3(...o)));
      if(c!==null)im.setColorAt(i,renk.set(c));
    });
    im.castShadow=golge;im.receiveShadow=al;im.computeBoundingSphere();im.computeBoundingBox();
    scene.add(im);sonuc.push(im);
  }
  return sonuc;
}
