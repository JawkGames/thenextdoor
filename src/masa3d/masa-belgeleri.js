import * as T from 'three';
import {MY,PX,masadan} from './olcu.js';
// Gerçek masada, kart/taş alanının dışındaki fiziksel etkileşim noktaları.
// Sol üst koordinatları değil merkezleri kullanır; fotoğraflar yeni günün gerçek 3D karesidir.
export const BELGELER={foto:{x:1434,y:525,w:298,h:238,a:-.035},telgraf:{x:1434,y:861,w:228,h:102,a:.02},hukum:{x:1347,y:732,w:181,h:126,a:.08},gece:{x:1539,y:732,w:161,h:112,a:-.06}};
export const belgeKoseleri=ad=>{const {x,y,w,h,a}=BELGELER[ad], [X,Z]=masadan(x,y),c=Math.cos(a),s=Math.sin(a);return [-1,1].flatMap(i=>[-1,1].map(j=>[X+(i*w*c+j*h*s)*PX/2,MY+(ad==='hukum'?.080:.045),Z+(-i*w*s+j*h*c)*PX/2]));};
export function masaBelgeleriKur({grup,lib,az,nesneler}){
  const {registerMat,registerTex}=lib;const belgeler=new Map(),c=document.createElement('canvas');c.width=960;c.height=768;
  const t=registerTex(new T.CanvasTexture(c),true),mat=registerMat(new T.MeshBasicMaterial({map:t,toneMapped:false}));t.anisotropy=4;
  const f=BELGELER.foto,geo=new T.PlaneGeometry(f.w*PX,f.h*PX),foto=new T.Mesh(geo,mat),g=new T.Group();const [x,z]=masadan(f.x,f.y);g.position.set(x,MY+.012,z);g.rotation.y=f.a;foto.rotation.x=-Math.PI/2;foto.receiveShadow=true;g.add(foto);grup.add(g);g.visible=false;belgeler.set('foto',g);
  const q=c.getContext('2d');q.setTransform(1.5,0,0,1.5,0,0);let imza=null;
  function fotoCiz(o){const k=o?.anahtar??null;if(k===imza)return;imza=k;q.fillStyle='#e0d0aa';q.fillRect(0,0,640,512);q.fillStyle='#332b20';q.fillRect(22,22,596,438);if(o?.resim){q.save();q.filter='grayscale(.86) sepia(.23) contrast(1.12)';const w=o.resim.width,h=o.resim.height,s=Math.max(596/w,438/h);q.beginPath();q.rect(22,22,596,438);q.clip();q.drawImage(o.resim,320-w*s/2,241-h*s/2,w*s,h*s);q.restore();}else{q.fillStyle='#b8ab91';q.font='23px serif';q.textAlign='center';q.fillText('FOTOĞRAFI AÇ',320,250);}q.font='bold 22px "Courier Prime",monospace';q.textAlign='center';q.fillStyle='#492e23';q.fillText(o?.etiket??'OLAY YERİ',320,494);t.needsUpdate=true;}
  const {mats:m}=lib;
  const esya=(ad,y=0)=>{const d=BELGELER[ad],[x,z]=masadan(d.x,d.y),gg=new T.Group();gg.position.set(x,MY+y,z);gg.rotation.y=d.a;gg.visible=false;grup.add(gg);belgeler.set(ad,gg);return gg;};
  const koy=(g,geo,mal,x,y,z,rx=0)=>{const n=new T.Mesh(geo,mal);n.position.set(x,y,z);n.rotation.x=rx;n.castShadow=n.receiveShadow=true;g.add(n);return n;};
  // Hüküm: el mühürü ve ıstampa. Dönemin müfettiş odasına uygun ahşap tutamak,
  // ağır pirinç mühür yüzü ve koyu mürekkepli keçe; kâğıt levha/defter değil.
  const hukum=esya('hukum',.002),kasa=registerMat(m.koyuDemir.clone()),kece=registerMat(m.kumas.clone());kece.color.set(0x241d2a);
  const metal=registerMat(m.pirinc.clone());metal.roughness=.62;metal.envMapIntensity=.44;
  const ahsap=registerMat(m.masaMese.clone());ahsap.color.multiplyScalar(.55);ahsap.roughness=.72;
  koy(hukum,new T.BoxGeometry(.208,.018,.132),kasa,0,.009,0);
  koy(hukum,new T.BoxGeometry(.186,.006,.110),kece,0,.021,0);
  for(const x of [-.096,.096])for(const z of [-.056,.056])koy(hukum,new T.CylinderGeometry(.005,.005,.002,12),metal,x,.019,z);
  const muhur=new T.Group();muhur.position.set(-.062,.067,0);muhur.rotation.z=-Math.PI/2+.10;hukum.add(muhur);
  const torna=(l,mal)=>koy(muhur,new T.LatheGeometry(l.map(a=>new T.Vector2(...a)),48),mal,0,0,0);
  torna([[0,-.009],[.039,-.009],[.041,-.005],[.041,.006],[.035,.012],[.018,.018],[.012,.024],[.012,.032]],metal);
  torna([[0,.030],[.013,.030],[.012,.046],[.019,.064],[.024,.086],[.029,.106],[.026,.124],[.013,.132],[0,.135]],ahsap);
  torna([[.012,.029],[.016,.031],[.016,.039],[.012,.041]],metal);
  // Küçük gerçek mühür tabanı; gece seçeneğinde zincirli cep saati.
  const gece=esya('gece',.002),saat=nesneler.kur('cep-saati'),saatKutu=new T.Box3().setFromObject(saat),saatBoy=saatKutu.getSize(new T.Vector3()),saatMerkez=saatKutu.getCenter(new T.Vector3()),saatOlcek=Math.min(.190/saatBoy.x,.122/saatBoy.z),ic=new T.Group();
  saat.position.sub(saatMerkez);ic.add(saat);ic.scale.setScalar(saatOlcek);ic.position.y=Math.max(0,saatBoy.y*saatOlcek/2);gece.add(ic);
  // Telgraf üzerindeki başlık evrağın kendi yüzeyine oturur; dışarı taşmaz.
  const d=BELGELER.telgraf,cc=document.createElement('canvas');cc.width=512;cc.height=96;const ctx=cc.getContext('2d');ctx.fillStyle='#cdbb90';ctx.fillRect(0,0,512,96);ctx.strokeStyle='#887044';ctx.lineWidth=3;ctx.strokeRect(5,5,502,86);ctx.fillStyle='#38291b';ctx.font='bold 34px "Courier Prime",monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('TELGRAF',256,48);const tex=registerTex(new T.CanvasTexture(cc),true),m2=registerMat(new T.MeshBasicMaterial({map:tex,toneMapped:false}));const tg=esya('telgraf',.058);koy(tg,new T.PlaneGeometry(d.w*PX*.54,d.w*PX*.10),m2,0,0,0,-Math.PI/2);
  let secili=null;const zemin=new Map([...belgeler].map(([k,v])=>[k,v.position.y]));
  return {goster(o){for(const [k,v] of belgeler)v.visible=!!o?.[k];if(o?.foto)fotoCiz(o.foto);},sec(k){secili=k;},update(dt){for(const [k,v] of belgeler){const y=zemin.get(k)+(k===secili&&k!=='telgraf'?.008:0);v.position.y=az?y:T.MathUtils.lerp(v.position.y,y,1-Math.exp(-dt*12));}},belgeler};
}
