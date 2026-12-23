import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {resimCoz} from './resim.js';

// Bütün modeller tek yükleyiciden geçer; sıkıştırma ve resimler ayrı iş parçacıklarında açılır.
const resimYukleyici={isImageBitmapLoader:true,load(url,ok,_ilerle,hata){resimCoz(url).then(ok,hata);}};
let yukleyici=null;
export function gltfYukle(url){
  if(!yukleyici){
    try{MeshoptDecoder.useWorkers?.(2);}catch{/* işçi yoksa ana iş parçacığında açılır */}
    yukleyici=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);yukleyici.register(p=>{p.textureLoader=resimYukleyici;return {name:'koy-resim'};});
  }
  return yukleyici.loadAsync(url);
}
