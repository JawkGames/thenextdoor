import * as T from 'three';
import {gorselYolu} from '../platform/gorseller.js';

// Menü karesi ve oynanabilen oda aynı desteyi kullanır. Tek atlas, tek çizim.
export function kartlariDiz({loader,registerTex,registerMat,mesh,box}){
  const adlar='kadir elif abdullah emine bekir fadime arif hatice kazim naciye'.split(' ');
  const c=document.createElement('canvas');
  c.width=1520;c.height=736;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  const map=registerTex(new T.CanvasTexture(c),true);
  const resimler=[];
  const oku=new T.ImageLoader(loader.manager);
  for(const [i,yol] of ['masa/kisi-karti',...adlar.map(a=>'portre/'+a)].entries()){
    oku.load(gorselYolu(yol),img=>{
      resimler[i]=img;
      for(const [j,ad] of adlar.entries()){
        if(!resimler[0]||!resimler[j+1]||(i&&i!==j+1))continue;
        ctx.save();ctx.translate(j%5*304,Math.floor(j/5)*368);
        ctx.drawImage(resimler[j+1],18,18,267,319);
        ctx.drawImage(resimler[0],0,0,303,366);
        ctx.fillStyle='#dbc797';ctx.fillRect(13,302,277,45);
        ctx.fillStyle='#29140c';ctx.font='bold 28px serif';ctx.textAlign='center';
        ctx.fillText(ad.toLocaleUpperCase('tr'),151,335);
        ctx.restore();
      }
      map.needsUpdate=true;
    });
  }
  const mat=registerMat(new T.MeshStandardMaterial({map,alphaTest:.3,roughness:.8}));
  const alt=registerMat(new T.MeshBasicMaterial({color:0x281507}));
  const points=[],uv=[],index=[];
  for(let i=0;i<adlar.length;i++){
    const x=-1.99+i%5*.193,z=18.09+Math.floor(i/5)*.242,a=Math.sin(i*21)*.058;
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const dx=(u-.5)*.171,dz=(v-.5)*.207;
      points.push(x+dx*Math.cos(a)+dz*Math.sin(a),.926,z+dz*Math.cos(a)-dx*Math.sin(a));
      uv.push((i%5*304+u*303)/c.width,1-(Math.floor(i/5)*368+v*366)/c.height);
    }
    const k=i*4;
    index.push(k,k+2,k+1,k,k+3,k+2);
    box(alt,x,.922,z,.17,.006,.205,0,a);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(index);g.computeVertexNormals();
  mesh(g,mat,0,0,0).receiveShadow=true;
}
