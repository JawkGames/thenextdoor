import {Document,NodeIO} from '@gltf-transform/core';import {EXTMeshoptCompression,EXTTextureWebP,KHRMeshQuantization} from '@gltf-transform/extensions';import {MeshoptEncoder} from 'meshoptimizer';import {quantize,reorder} from '@gltf-transform/functions';import fs from 'fs';import sharp from 'sharp';import * as T from 'three';
await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions([EXTMeshoptCompression,EXTTextureWebP,KHRMeshQuantization]).registerDependencies({'meshopt.encoder':MeshoptEncoder});
const D='/home/claude/thenextdoor/src/koy3d/gecmis/kisi/';
for(const f of process.argv.slice(2)){
 const j=JSON.parse(fs.readFileSync('cik/'+f+'.json')),d=new Document(),b=d.createBuffer(),s=d.createScene();d.createExtension(EXTTextureWebP).setRequired(true);d.createExtension(KHRMeshQuantization).setRequired(true);d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:'quantize'});
 const N=j.nodes.map(n=>d.createNode(n.ad).setTranslation(n.t).setRotation(n.q).setScale(n.s)),W=[];
 j.nodes.forEach((n,i)=>n.ust<0?s.addChild(N[i]):N[n.ust].addChild(N[i]));
 const sk=d.createSkin(),ib=[];for(const k of j.kem){sk.addJoint(N[k]);const m=new T.Matrix4().fromArray(N[k].getWorldMatrix()).invert();ib.push(...m.elements);}
 sk.setInverseBindMatrices(d.createAccessor().setType('MAT4').setArray(new Float32Array(ib)).setBuffer(b));
 const me=d.createMesh(f),A=(t,a)=>d.createAccessor().setType(t).setArray(a).setBuffer(b);
 for(const a of j.ag){const m=d.createMaterial(a.mal).setDoubleSided(true).setMetallicFactor(a.mal==='aks'?1:0).setRoughnessFactor(1),t=j.doku[a.mal]??{};
  for(const [k,yol] of Object.entries(t)){if(typeof yol!=='string')continue;const q=k==='renk'?82:k==='normal'?80:70,x=d.createTexture(f+'_'+a.mal+'_'+k).setMimeType('image/webp').setImage(new Uint8Array(await sharp(yol).webp({quality:q,effort:5,alphaQuality:80}).toBuffer()));if(k==='renk')m.setBaseColorTexture(x);if(k==='normal')m.setNormalTexture(x);if(k==='orm')m.setMetallicRoughnessTexture(x);}
  if(a.mal==='kil')m.setAlphaMode('BLEND');
  me.addPrimitive(d.createPrimitive().setMaterial(m).setIndices(A('SCALAR',new Uint16Array(a.ix))).setAttribute('POSITION',A('VEC3',new Float32Array(a.p))).setAttribute('NORMAL',A('VEC3',new Float32Array(a.n))).setAttribute('TEXCOORD_0',A('VEC2',new Float32Array(a.uv))).setAttribute('JOINTS_0',A('VEC4',new Uint8Array(a.si))).setAttribute('WEIGHTS_0',A('VEC4',new Float32Array(a.sw))));}
 let tasi=N.find(n=>n.getName()===j.nodes[0].ad);const mn=d.createNode(f).setMesh(me).setSkin(sk);s.addChild(mn);
 await d.transform(reorder({encoder:MeshoptEncoder,target:'size'}),quantize({quantizePosition:14,quantizeTexcoord:12,quantizeNormal:10}));
 await io.write(D+f+'.glb',d);console.log(f,fs.statSync(D+f+'.glb').size);
}
