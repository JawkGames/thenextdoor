// Poly Haven modelini oyunun biçimine indirir: node model-kucult.mjs <gltf ya da glb klasörü> <çıkış klasörü> <ad[:renk boyu[:üçgen oranı]]>...
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTMeshoptCompression,EXTTextureWebP,KHRMeshQuantization} from '@gltf-transform/extensions';
import {dedup,prune,weld,quantize,reorder,textureCompress,simplify} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
await MeshoptEncoder.ready;await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder}),[K,C,...L]=process.argv.slice(2);
for(const x of L){
  const [ad,b='1024',or='1']=x.split(':'),boy=Number(b),d=await io.read(fs.existsSync(`${K}/${ad}.glb`)?`${K}/${ad}.glb`:`${K}/${ad}/${ad}.gltf`);
  for(const n of d.getRoot().listNodes())if(n.getMesh()&&!n.getMesh().listPrimitives().some(p=>p.getAttribute('POSITION')?.getCount()))n.dispose();
  // Cam: Poly Haven'ın dokusu saydamlık taşımaz, kapkara çıkar; dokusuz ince cam olur
  for(const m of d.getRoot().listMaterials())if(/_glass$/i.test(m.getName()))m.setBaseColorTexture(null).setMetallicRoughnessTexture(null).setNormalTexture(null).setBaseColorFactor([1,1,1,.12]).setRoughnessFactor(.06).setMetallicFactor(0).setAlphaMode('BLEND');
  await d.transform(dedup(),weld(),...(Number(or)<1?[simplify({simplifier:MeshoptSimplifier,ratio:Number(or),error:.0006})]:[]),prune(),
    textureCompress({encoder:sharp,targetFormat:'webp',resize:[boy,boy],slots:/baseColor|normal|emissive/,quality:84}),textureCompress({encoder:sharp,targetFormat:'webp',resize:[boy/2,boy/2],slots:/metallic|occlusion/,quality:72}));
  d.createExtension(EXTTextureWebP).setRequired(true);d.createExtension(KHRMeshQuantization).setRequired(true);d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});
  await d.transform(reorder({encoder:MeshoptEncoder,target:'size'}),quantize({quantizePosition:14,quantizeTexcoord:12,quantizeNormal:10}));
  await io.write(`${C}/${ad}.glb`,d);console.log(ad,Math.round(fs.statSync(`${C}/${ad}.glb`).size/1024)+' KB');
}
