import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);fs.mkdirSync('hamg',{recursive:true});
for(const f of fs.readdirSync('acik')){const ad=f.slice(0,-4),d=await io.read('acik/'+f),R=d.getRoot(),L=R.listNodes(),ix=new Map(L.map((n,i)=>[n,i]));
 const ust=new Map();for(const n of L)for(const c of n.listChildren())ust.set(c,n);
 const nodes=L.map(n=>({ad:n.getName(),ust:ust.has(n)?ix.get(ust.get(n)):-1,t:n.getTranslation(),q:n.getRotation(),s:n.getScale(),w:n.getWorldMatrix()}));
 const sk=R.listSkins()[0],kem=sk.listJoints().map(j=>ix.get(j)),ib=sk.getInverseBindMatrices(),ibm=kem.map((_,i)=>ib.getElement(i,[]));const ag=[];
 for(const m of R.listMeshes())for(const p of m.listPrimitives()){const M=p.getMaterial(),q=a=>{const x=p.getAttribute(a);if(!x)return null;const o=[];for(let i=0;i<x.getCount();i++)o.push(...x.getElement(i,[]));return o;};
  ag.push({mal:M.getName(),p:q('POSITION'),n:q('NORMAL'),uv:q('TEXCOORD_0'),c:q('COLOR_0'),cn:p.getAttribute('COLOR_0')?.getElementSize(),si:q('JOINTS_0'),sw:q('WEIGHTS_0'),ix:[...p.getIndices().getArray()],kem,ibm});
  for(const [k,t] of [['renk',M.getBaseColorTexture()],['normal',M.getNormalTexture()],['orm',M.getMetallicRoughnessTexture()]])if(t)fs.writeFileSync(`hamg/${ad}_${M.getName()}_${k}.webp`,t.getImage());
  console.log(ad,M.getName(),t(M),q('COLOR_0')?.slice(0,4));function t(M){return [M.getBaseColorTexture()?.getSize(),M.getAlphaMode(),M.getRoughnessFactor()].join(' ')}}
 fs.writeFileSync('hamg/'+ad+'.json',JSON.stringify({nodes,ag}));}
