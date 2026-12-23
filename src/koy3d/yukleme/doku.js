import * as T from 'three';
import {sirayla} from './kademe.js';
import {resimCoz} from './resim.js';

// Doku yükleyici. Doku nesnesi hemen döner ama dosyası ancak istenince iner; resim ana iş parçacığının dışında çözülür
// ve ekran kartına geçince ana bellekten silinir.
export function dokuYukleyici({yarim=false}={}){
  const kayit=new Map(); // kaynak → {url,t:Set,soz}
  const hepsi=new Set();
  function load(url,hazir){
    const t=new T.Texture();hepsi.add(t);
    kayit.set(t.source,{url,soz:null,hazir});
    return t;
  }
  async function indir(t){
    const k=kayit.get(t.source);if(!k)return;
    return k.soz??=(async()=>{
      const b=await resimCoz(k.url,{cevir:t.flipY,yarim});
      t.source.data=b;for(const x of hepsi)if(x.source===t.source)x.needsUpdate=true;
      k.hazir?.(t);
    })().catch(e=>{console.warn('Doku inmedi: '+k.url,e);});
  }
  return {
    load,
    /** Aynı kaynağı kullanan kopya da haber alsın */
    izle(t){hepsi.add(t);},
    bekler:t=>kayit.has(t.source)&&!t.source.data,
    indir:(liste,n=4)=>sirayla(liste.filter(t=>kayit.has(t.source)),n,indir)
  };
}

/** Yüklendi: çözülmüş resim ana bellekte durmasın. */
export function resmiBirak(t){const b=t.source?.data;if(typeof ImageBitmap!=='undefined'&&b instanceof ImageBitmap)b.close();}
