import fs from 'fs';import * as T from 'three';
const el=()=>({addEventListener(){},removeEventListener(){},set src(v){},style:{}});globalThis.document={createElementNS:el,createElement:el};globalThis.window=globalThis;globalThis.self=globalThis;
const {FBXLoader}=await import('three/examples/jsm/loaders/FBXLoader.js');
fs.mkdirSync('ham',{recursive:true});
for(const f of fs.readdirSync('/tmp/rb/av').filter(f=>f.endsWith('.fbx')&&!fs.existsSync('ham/'+f.slice(0,-4)+'.json'))){
  const b=fs.readFileSync('/tmp/rb/av/'+f),g=new FBXLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'');g.updateMatrixWorld(true);
  const nodes=[],ix=new Map();g.traverse(o=>{ix.set(o,nodes.length);nodes.push({ad:o.name,ust:o.parent?ix.get(o.parent):-1,t:o.position.toArray(),q:o.quaternion.toArray(),s:o.scale.toArray(),w:o.matrixWorld.toArray(),kemik:!!o.isBone});});
  const ag=[];g.traverse(o=>{if(!o.isMesh)return;const G=o.geometry,m=Array.isArray(o.material)?o.material:[o.material];
    ag.push({ad:o.name,mal:m.map(a=>a.name),grup:G.groups,p:[...G.attributes.position.array],n:[...G.attributes.normal.array],uv:[...G.attributes.uv.array],si:o.isSkinnedMesh?[...G.attributes.skinIndex.array]:null,sw:o.isSkinnedMesh?[...G.attributes.skinWeight.array]:null,kem:o.isSkinnedMesh?o.skeleton.bones.map(b=>ix.get(b)):null,ibm:o.isSkinnedMesh?o.skeleton.boneInverses.map(b=>b.toArray()):null,bind:o.isSkinnedMesh?o.bindMatrix.toArray():null,w:o.matrixWorld.toArray()});});
  fs.writeFileSync('ham/'+f.slice(0,-4)+'.json',JSON.stringify({nodes,ag}));
  console.log(f,nodes.length,ag.map(a=>a.ad+':'+a.mal.join('/')+':'+a.p.length/9+':'+(a.si?'skin':'-')).join(' | '));
  if(f==='Male_Adult_08.fbx')for(const n of nodes.filter(n=>/Bip01$|Pelvis|Head$|MJaw|L_Hand|L_UpperArm/.test(n.ad)))console.log(n.ad,n.t.map(v=>+v.toFixed(2)).join(),n.q.map(v=>+v.toFixed(3)).join(),n.s[0]);
}
