import {it,expect} from 'vitest';
import {readFile} from 'node:fs/promises';
import * as T from 'three';
import {GOVDE,BOY} from '../src/koy3d/kadro.js';
import {hareketYukle,pozKur,ornekle} from '../src/koy3d/gecmis/hareket.js';
import {bedenKur} from '../src/koy3d/gecmis/beden.js';
import {sorguMizaci,elleriOtur} from '../src/masa3d/sorgu-hareketi.js';
// Read the actual GLB skeleton nodes without GPU textures, preserving the exact
// joint transforms used by every model in the game.
async function iskelet(ad){
 const b=await readFile(new URL('../src/koy3d/gecmis/kisi/'+ad+'.glb',import.meta.url));
 const g=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12))),nodes=g.nodes.map(n=>{
  const o=new T.Object3D();o.name=(n.name??'').replace(/ /g,'_');
  if(n.matrix)new T.Matrix4().fromArray(n.matrix).decompose(o.position,o.quaternion,o.scale);
  else{if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale);}
  return o;
 });
 g.nodes.forEach((n,i)=>n.children?.forEach(j=>nodes[i].add(nodes[j])));
 const scene=new T.Group();g.scenes[g.scene??0].nodes.forEach(i=>scene.add(nodes[i]));return {scene};
}
it('24 gerçek iskelet üzerinde tüm mizaçlarda el desteği diz/kucak alanında kalır',async()=>{
 const bytes=await readFile(new URL('../src/koy3d/gecmis/hareket.bin',import.meta.url)),h=await hareketYukle('data:application/octet-stream;base64,'+bytes.toString('base64'));
 const V=T.Vector3,M=['korkak','saf','sakin','ofkeli','sert','gururlu','kurnaz','dedikoducu'];
 let en=0;
 for(const [id,[ad]] of Object.entries(GOVDE)){
   const b=bedenKur(await iskelet(ad),h,{olcek:BOY[id]??1});
   for(const mizac of M){
     const m=sorguMizaci(id,mizac),p=pozKur(h),klip=h.klip.get(m.durus);
     ornekle(h,klip,klip.sure*(.23+.09*Math.sin(m.faz)),p);p.yon=0;
     b.pozla(p);b.guncelle();b.yasla(m.egim);b.guncelle();elleriOtur(b,m,1);
     for(const y of ['L','R']){
       const a=b.kol[y],w=a.el.getWorldPosition(new V()),e=a.dirsek.getWorldPosition(new V()),s=a.omuz.getWorldPosition(new V()),hip=b.K(y+'_Thigh').getWorldPosition(new V()),knee=b.K(y+'_Calf').getWorldPosition(new V()),n=w.clone().sub(hip),d=knee.clone().sub(hip),q=Math.max(0,Math.min(1,n.dot(d)/d.lengthSq())),dist=w.distanceTo(hip.clone().addScaledVector(d,q));en=Math.max(en,dist);
       expect(dist,id+' '+mizac+' '+y+' '+JSON.stringify({w:w.toArray(),e:e.toArray(),s:s.toArray(),hip:hip.toArray(),knee:knee.toArray()})).toBeLessThan(.26);
       expect(e.y,id+' '+mizac+' '+y).toBeLessThan(s.y+.02);
     }
   }
 }
 console.log('maximum supported wrist distance',en);
},30000);
