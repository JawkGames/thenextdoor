import * as T from 'three';
import {MY,PX,masadan} from './olcu.js';
// Gerçek masada, kart/taş alanının dışındaki fiziksel etkileşim noktaları.
// Sol üst koordinatları değil merkezleri kullanır; fotoğraflar yeni günün gerçek 3D karesidir.
export const BELGELER={foto:{x:1322,y:803,w:132,h:114,a:-.12},telgraf:{x:1559,y:67,w:180,h:100,a:.10},hukum:{x:1510,y:812,w:190,h:140,a:.16},gece:{x:665,y:65,w:150,h:105,a:-.05}};
export const belgeKoseleri=ad=>{const {x,y,w,h,a}=BELGELER[ad], [X,Z]=masadan(x,y),c=Math.cos(a),s=Math.sin(a);return [-1,1].flatMap(i=>[-1,1].map(j=>[X+(i*w*c+j*h*s)*PX/2,MY+.066,Z+(-i*w*s+j*h*c)*PX/2]));};
export function masaBelgeleriKur({grup,lib,az}){
  const {registerMat,registerTex}=lib;const belgeler=new Map(),c=document.createElement('canvas');c.width=640;c.height=512;
  const t=registerTex(new T.CanvasTexture(c),true),mat=registerMat(new T.MeshStandardMaterial({map:t,roughness:.85,envMapIntensity:.1}));t.anisotropy=4;
  const f=BELGELER.foto,geo=new T.PlaneGeometry(f.w*PX,f.h*PX),foto=new T.Mesh(geo,mat),g=new T.Group();const [x,z]=masadan(f.x,f.y);g.position.set(x,MY+.012,z);g.rotation.y=f.a;foto.rotation.x=-Math.PI/2;foto.receiveShadow=true;g.add(foto);grup.add(g);g.visible=false;belgeler.set('foto',g);
  const q=c.getContext('2d');let imza=null;
  function fotoCiz(o){const k=o?.anahtar??null;if(k===imza)return;imza=k;q.fillStyle='#e0d0aa';q.fillRect(0,0,640,512);q.fillStyle='#332b20';q.fillRect(22,22,596,438);if(o?.resim){q.save();q.filter='grayscale(.86) sepia(.23) contrast(1.12)';const w=o.resim.width,h=o.resim.height,s=Math.max(596/w,438/h);q.beginPath();q.rect(22,22,596,438);q.clip();q.drawImage(o.resim,320-w*s/2,241-h*s/2,w*s,h*s);q.restore();}else{q.fillStyle='#b8ab91';q.font='23px serif';q.textAlign='center';q.fillText('FOTOĞRAF HAZIRLANIYOR',320,250);}q.font='bold 22px "Courier Prime",monospace';q.textAlign='center';q.fillStyle='#492e23';q.fillText(o?.etiket??'OLAY YERİ',320,494);t.needsUpdate=true;}
  // Mevcut sağdaki bağlı evrak ve hüküm defteri üstüne, çok alçak kâğıt etiketler.
  for(const [ad,etiket] of [['telgraf','TELGRAF'],['hukum','HÜKÜM'],['gece','GECE RAPORU']]){
    const d=BELGELER[ad],c=document.createElement('canvas');c.width=512;c.height=112;const ctx=c.getContext('2d');ctx.fillStyle='#cdbb90';ctx.fillRect(0,0,512,112);ctx.strokeStyle='#887044';ctx.lineWidth=4;ctx.strokeRect(9,9,494,94);ctx.fillStyle='#38291b';ctx.font='bold 43px "Courier Prime",monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(etiket,256,56);const tex=registerTex(new T.CanvasTexture(c),true),m2=registerMat(new T.MeshStandardMaterial({map:tex,roughness:.91}));const mesh=new T.Mesh(new T.PlaneGeometry(d.w*PX*.8,d.w*PX*.175),m2);mesh.rotation.x=-Math.PI/2;const [x,z]=masadan(d.x,d.y);const gg=new T.Group();gg.position.set(x,MY+(ad==='gece'?.022:ad==='telgraf'?.057:.049),z);gg.rotation.y=d.a;gg.add(mesh);grup.add(gg);gg.visible=false;belgeler.set(ad,gg);
  }
  let secili=null;const zemin=new Map([...belgeler].map(([k,v])=>[k,v.position.y]));
  return {goster(o){for(const [k,v] of belgeler)v.visible=!!o?.[k];if(o?.foto)fotoCiz(o.foto);},sec(k){secili=k;},update(dt){for(const [k,v] of belgeler){const y=zemin.get(k)+(k===secili?.018:0);v.position.y=az?y:T.MathUtils.lerp(v.position.y,y,1-Math.exp(-dt*12));}},belgeler};
}
