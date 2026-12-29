// Compare real WebGL output with and without the physical card meshes. This
// detects invisible/occluded textures even when labels and click targets exist.
import assert from 'node:assert/strict';
export async function kartGorunur(page,etiket,{tamam=true}={}){
 if(tamam)await page.waitForFunction(()=>window.oyun.dunya.masa.kartDurumlari().every(k=>!k.gorunur||k.tamam),{},{timeout:120000});
 const r=await page.evaluate(()=>{
  const D=window.oyun.dunya,T=D.camera.position.constructor,canvas=D.canvas,w=canvas.width,h=canvas.height;
  D.durdur(true);
  const expected=D.masa.kartDurumlari().filter(x=>x.gorunur).length;
  const cards=[];D.masa.grup.traverse(o=>{
   if(!o.userData.kart||!o.parent.visible)return;
   const uv=[[-.32,-.37],[-.32,.37],[.32,-.37],[.32,.37]].map(([x,z])=>o.localToWorld(new T(x,0,z)).project(D.camera));
   const a=o.localToWorld(new T()).project(D.camera);
   const r=Math.max(2,Math.min(Math.max(...uv.map(p=>p.x))-Math.min(...uv.map(p=>p.x)),(Math.max(...uv.map(p=>p.y))-Math.min(...uv.map(p=>p.y)))*h/w)*w*.22);
   const tex=o.material.map.image,ctx=tex.getContext('2d'),p=ctx.getImageData(Math.floor(tex.width*.24),Math.floor(tex.height*.2),Math.floor(tex.width*.52),Math.floor(tex.height*.48)).data;
   let alpha=0,min=255,max=0;for(let i=0;i<p.length;i+=4){alpha+=p[i+3];const lumin=(p[i]+p[i+1]+p[i+2])/3;min=Math.min(min,lumin);max=Math.max(max,lumin);}
   cards.push({id:o.userData.kart,o,x:(a.x+1)*w/2,y:(1-a.y)*h/2,r,alpha:alpha/(p.length/4),variation:max-min});
  });
  const capture=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d',{willReadFrequently:true});D.ciz();q.drawImage(canvas,0,0);return q.getImageData(0,0,w,h).data;};
  try{
   const withCards=capture();for(const c of cards)c.o.parent.visible=false;
   const without=capture();
   const stats=cards.map(c=>{
    let ndry=0,sum=0,count=0;
    for(let y=Math.max(0,Math.floor(c.y-c.r));y<Math.min(h,c.y+c.r);y++)for(let x=Math.max(0,Math.floor(c.x-c.r));x<Math.min(w,c.x+c.r);x++){
     const i=(y*w+x)*4,d=(Math.abs(withCards[i]-without[i])+Math.abs(withCards[i+1]-without[i+1])+Math.abs(withCards[i+2]-without[i+2]))/3;sum+=d;count++;if(d>10)ndry++;
    }
    return {id:c.id,alpha:c.alpha,variation:c.variation,count,delta:sum/Math.max(1,count),fraction:ndry/Math.max(1,count)};
   });
   return {stats,quality:D.istatistik().quality,width:w,height:h,expected};
  }finally{for(const c of cards)c.o.parent.visible=true;D.ciz();D.durdur(false);}
 });
 assert.ok(r.stats.length>=20,etiket+' unexpected card count '+JSON.stringify(r));assert.equal(r.stats.length,r.expected);
 assert.ok(r.stats.every(c=>c.alpha>250&&c.count>3&&c.delta>3&&c.fraction>.12),etiket+' invisible card '+JSON.stringify(r.stats.filter(c=>!(c.alpha>250&&c.count>3&&c.delta>3&&c.fraction>.12))));
 if(tamam)assert.ok(r.stats.every(c=>c.variation>25),etiket+' empty portrait '+JSON.stringify(r.stats));
 console.log('VISIBLE PHOTO CARDS',etiket,r.quality,r.stats.length,r.width,r.height,'min fraction',Math.min(...r.stats.map(c=>c.fraction)).toFixed(2));
 return r;
}
