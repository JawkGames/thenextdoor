import * as T from 'three';
import {MASA,izgaraKur,cizgiliIzgara,kareTarafi,enYakinKare,yerlesimKur,yerlesimOku,yerlesimYaz,karma,oluKartYeri} from '../arayuz/masa-duzeni.js';
import {gorselYolu} from '../platform/gorseller.js';
import {OX,MY,PX,masadan,masaya} from './olcu.js';
import {masaBelgeleriKur} from './masa-belgeleri.js';

// Masanın üstü: köylülerin fotoğraf kartları, tepsideki taşlar, ölenlerin kutusu, tebeşir çizgisi. Oyun kuralı bilmez.
// goster({kisiler, taslar, anahtar, cizgi, tikla(id), tasBirak(tas,id), tasTikla(tas), tarafBildir, rozetTikla(tas,id), bilgi(öğe|null)})
// Kart sürüklenip bırakılınca en yakın kareye oturur; taş ya karta sürüklenir ya da tıklanıp kart seçilir.
const V=T.Vector3,pi=Math.PI,KW=303,KH=366,O=1.34,yum=(a,b,u)=>a+(b-a)*u;

// Gerçek 3D eşyada kilitli görünüm: metin/doku ve ışık sonrasında gri ton.
// Yalnız tepsi örneğinin materyalini etkiler; başka sahnedeki aynı eşya renkli kalır.
export function tasGriMat(mat){
  const durum={value:1},once=mat.onBeforeCompile.bind(mat),anahtar=mat.customProgramCacheKey();
  mat.onBeforeCompile=shader=>{once(shader);shader.uniforms.uTasEtkin=durum;shader.fragmentShader='uniform float uTasEtkin;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(vec3(dot(outgoingLight,vec3(.2126,.7152,.0722)))*.62,outgoingLight,uTasEtkin);\n#include <opaque_fragment>');};
  mat.customProgramCacheKey=()=>anahtar+'-tas-gri-v1';mat.userData.tasEtkin=durum;return mat;
}
export function masaUstuKur({kok,lib,nesneler,ses,az=false}){
  const {registerMat,registerTex,mats:m}=lib,grup=new T.Group();kok.add(grup);
  const belgeler=masaBelgeleriKur({grup,lib,az,nesneler});
  const kartlar=new Map(),taslar=new Map(),resim=new Map();
  let D=null,iz=null,kapali=new Set(),yer={},etkin=false,ustunde=null,tut=null,cizim=null,cizgiHedef=0;

  // --- Kart: hafif kıvrık kâğıt; ön yüzü tuvale çizilir ---
  // Do not cache a failed download forever or leave a transparent card while
  // portraits decode. An independent fallback is painted synchronously below.
  const yukle=ad=>{
    if(resim.has(ad))return resim.get(ad);
    const url=gorselYolu(ad);if(!url)return Promise.resolve(null);
    const dene=(adres)=>new Promise(ok=>{
      const i=new Image();i.decoding='async';let bitti=false;
      const bitir=v=>{if(bitti)return;bitti=true;clearTimeout(zaman);i.onload=i.onerror=null;ok(v);};
      const zaman=setTimeout(()=>bitir(null),5000);
      i.onload=()=>{const tamam=()=>bitir(i.naturalWidth>0?i:null);if(i.decode)i.decode().then(tamam,tamam);else tamam();};
      i.onerror=()=>bitir(null);i.src=adres;
    });
    const p=(async()=>{const i=await dene(url);if(i)return i;
      await new Promise(r=>setTimeout(r,400));return dene(url+(url.includes('?')?'&':'?')+'kart-tekrar=1');})();
    resim.set(ad,p);p.then(i=>{if(!i&&resim.get(ad)===p)resim.delete(ad);});return p;
  };
  const kartGeo=new T.PlaneGeometry(1,KH/KW,8,10);
  {const p=kartGeo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,.034*(x*x*2.2+y*y*.8)-.012*Math.sin(x*3+y*2));}kartGeo.computeVertexNormals();kartGeo.rotateX(-pi/2);}
  const arkaMat=registerMat(m.kagit.clone());arkaMat.side=T.BackSide;
  const govdeKart=()=>{
    const c=document.createElement('canvas');c.width=KW*O;c.height=KH*O;const t=registerTex(new T.CanvasTexture(c),true);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;
    // Use the same opaque photograph shader path as the crime-scene photo,
    // avoiding alpha-test discard with some HDR/MSAA drivers. The canvas
    // contains the worn physical card and its name, never a transparent sheet.
    const mat=registerMat(new T.MeshBasicMaterial({map:t,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})),g=new T.Group(),on=new T.Mesh(kartGeo,mat),ark=new T.Mesh(kartGeo,arkaMat);
    on.castShadow=on.receiveShadow=true;g.add(on,ark);const rozet=new T.Group();g.add(rozet);grup.add(g);
    return {g,on,c,t,mat,rozet,imza:'',hedefImza:'',rev:0,bekliyor:false,tamam:false,p:new V(),hp:new V(),rx:0,rz:0,ry:0,boy:1,hBoy:1,kalk:0,parla:0,hParla:0,ilk:true};
  };
  function kartBoya(K,k,yuz,cer){
    const c=K.c.getContext('2d',{willReadFrequently:true});c.setTransform(1,0,0,1,0,0);c.fillStyle='#d2bb91';c.fillRect(0,0,K.c.width,K.c.height);c.scale(O,O);
    c.fillStyle='#ccb58d';c.fillRect(6,6,KW-12,KH-12);
    c.save();c.filter=!k.canli?'grayscale(1) contrast(1.12) brightness(.72)':k.sinif?.includes('temiz')?'saturate(.45) brightness(.92) hue-rotate(165deg)':k.geldi?'sepia(.55) brightness(.78)':'none';
    if(yuz?.naturalWidth&&yuz?.naturalHeight){const w=KW*.88,h=KH*.885,o=Math.max(w/yuz.naturalWidth,h/yuz.naturalHeight),sw=w/o,sh=h/o;c.drawImage(yuz,(yuz.naturalWidth-sw)/2,(yuz.naturalHeight-sh)*.2,sw,sh,KW*.06,KH*.05,w,h);}
    else{c.fillStyle='#5f5241';c.fillRect(KW*.06,KH*.05,KW*.88,KH*.78);c.fillStyle='#bdad8e';c.font='italic 22px "Courier Prime",serif';c.textAlign='center';c.textBaseline='middle';c.fillText('FOTOĞRAF',KW/2,KH*.4);}
    c.restore();if(cer?.naturalWidth)c.drawImage(cer,0,0,KW,KH);
    if(!k.canli){c.save();c.translate(KW/2,KH*.395);c.rotate(-.045);c.fillStyle='#0b0a09';c.fillRect(-KW*.32,-KH*.042,KW*.64,KH*.084);c.restore();}
    c.fillStyle='#e6d9b8';c.fillRect(KW*.045,KH*.835,KW*.91,KH*.115);c.fillStyle='#22170e';c.textAlign='center';c.textBaseline='middle';let b=31;do c.font=`700 ${b}px "Courier Prime","Courier New",monospace`;while(c.measureText(k.ad).width>KW*.87&&--b>15);c.fillText(k.ad,KW/2,KH*.895);
    if(k.durum){c.font='700 21px "Courier Prime",monospace';const w=c.measureText(k.durum).width+14;c.fillStyle='rgba(12,9,6,.80)';c.fillRect(KW*.075,KH*.065,w,29);c.fillStyle='#e2d2a6';c.textAlign='left';c.fillText(k.durum,KW*.075+7,KH*.065+16);}
    if(k.isaret){c.save();c.translate(KW*.70,KH*.72);c.rotate(-.20);c.font='700 31px "Courier Prime",monospace';const w=c.measureText(k.isaret.yazi).width+24,renk=k.isaret.sinif==='temiz'?'#1d4f63':'#9a1f16';c.globalAlpha=.94;c.fillStyle='rgba(232,220,190,.86)';c.fillRect(-w/2,-23,w,46);c.strokeStyle=c.fillStyle=renk;c.lineWidth=4;c.strokeRect(-w/2,-23,w,46);c.textAlign='center';c.fillText(k.isaret.yazi,0,2);c.restore();}
    K.t.needsUpdate=true;
  }
  async function kartCiz(K,k){
    const imza=JSON.stringify([k.canli,k.ad,k.isaret,k.durum,k.soluk,k.sinif,k.geldi]);
    if((K.bekliyor&&K.hedefImza===imza)||(!K.bekliyor&&K.imza===imza&&K.tamam))return;
    K.hedefImza=imza;K.bekliyor=true;const rev=++K.rev;
    // First frame has a correctly named physical card even with a slow CDN.
    if(!K.imza){kartBoya(K,k,null,null);K.imza=imza;}
    try{
      const [yuz,cer]=await Promise.all([yukle('portre/'+k.id),yukle('masa/kisi-karti')]);
      if(K.rev!==rev)return;
      try{kartBoya(K,k,yuz,cer);K.tamam=Boolean(yuz&&cer);}
      catch(e){console.warn('Kart resmi hazırlanamadı: '+k.id,e);kartBoya(K,k,null,null);K.tamam=false;}
      K.imza=imza;
    }finally{if(K.rev===rev)K.bekliyor=false;}
  }
  // --- Taş: üç boyutlu nesne, kilitliyken karanlıkta ---
  function tasAl(ad){
    if(!taslar.has(ad)){
      const g=new T.Group(),n=nesneler.tas(ad),ic=new T.Group();ic.add(n);g.add(ic);grup.add(g);const mal=[];
      n.traverse(o=>{if(!o.isMesh)return;o.material=registerMat(tasGriMat(o.material.clone()));o.material.userData.renk=o.material.color.clone();mal.push(o.material);o.castShadow=!o.material.transparent;o.receiveShadow=true;});
      const b=new T.Box3().setFromObject(n),s=b.getSize(new V());const isabet=new T.Mesh(new T.BoxGeometry(Math.max(.11,s.x),Math.max(.05,s.y),Math.max(.11,s.z)),new T.MeshBasicMaterial({visible:false}));isabet.position.y=s.y/2;ic.add(isabet);
      const c=document.createElement('canvas');c.width=320;c.height=56;const t=registerTex(new T.CanvasTexture(c),true),et=new T.Mesh(new T.PlaneGeometry(.132,.0231),registerMat(new T.MeshStandardMaterial({map:t,roughness:.9})));et.rotation.x=-pi/2;et.visible=false;grup.add(et);
      const sigma=Math.min(1,(MASA.tepsi.w*PX*.90)/s.x,(MASA.tepsi.h/5*PX*.84)/s.z);
      taslar.set(ad,{ad,g,ic,isabet,mal,et,c,t,sigma,p:new V(),hp:new V(),boy:sigma,kalk:0,ilk:true,etiket:null});
    }
    return taslar.get(ad);
  }
  const tasDon={kelepce:.45,sapka:.25,'arama-izni':.06,buyutec:-.35,tebesir:.5};
  // --- Tebeşir çizgisi ---
  const cizgiT=registerTex(new T.TextureLoader().load(gorselYolu('masa/tebesir-izi')),true);cizgiT.wrapS=cizgiT.wrapT=T.ClampToEdgeWrapping;
  const [cx,cz0]=masadan(MASA.alan.x+MASA.alan.w/2,MASA.h*.16),cz1=masadan(0,MASA.h*.96)[1],cGeo=new T.PlaneGeometry(.030,1,1,1);cGeo.rotateX(-pi/2);cGeo.translate(0,0,.5);
  const cizgi=new T.Mesh(cGeo,registerMat(new T.MeshStandardMaterial({map:cizgiT,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-3})));cizgi.position.set(cx,MY+.0014,cz0);cizgi.visible=false;cizgi.renderOrder=2;grup.add(cizgi);
  const cizgiCiz=f=>{cizgi.visible=f>.003;cizgi.scale.z=Math.max(.001,(cz1-cz0)*f);const u=cGeo.attributes.uv;u.setY(0,1);u.setY(1,1);u.setY(2,1-f);u.setY(3,1-f);u.needsUpdate=true;};

  const kareye=(K,id)=>{const c=iz.kareler[yer[id]],[x,z]=masadan(c.x,c.y);K.hp.set(x,MY+.012,z);};
  const taraflar=()=>D.tarafBildir?.(Object.fromEntries(Object.entries(yer).map(([id,i])=>[id,kareTarafi(iz,i)])));
  function goster(o){
    D=o;etkin=true;grup.visible=true;belgeler.goster(o.belgeler);const canli=o.kisiler.filter(k=>k.canli),olu=o.kisiler.filter(k=>!k.canli),n=Math.max(o.kisiler.length,1);
    ({iz,kapali}=o.cizgi?cizgiliIzgara(n):{iz:izgaraKur(n),kapali:new Set()});
    yer=yerlesimKur(canli.map(k=>k.id),iz.kareler.length,o.anahtar?yerlesimOku(o.anahtar):{},kapali);
    for(const [id,K] of kartlar)K.g.visible=o.kisiler.some(k=>k.id===id);
    for(const k of o.kisiler){
      if(!kartlar.has(k.id))kartlar.set(k.id,govdeKart());
      const K=kartlar.get(k.id);K.k=k;K.g.visible=true;K.ry=(karma(k.id)-.5)*.09;void kartCiz(K,k);
      K.on.userData.kart=k.id;K.hParla=k.sinif?.includes('hedef')?.5:0;K.kapali=k.sinif?.includes('kapali');
      const ro=(k.rozetler||[]).map(r=>r.ad).join();if(K.ro!==ro){K.ro=ro;K.rozet.clear();(k.rozetler||[]).forEach((r,i,l)=>{const g=nesneler.tas(r.ad),q=new T.Group(),b=new T.Box3().setFromObject(g).getSize(new V());q.add(g);const s=.42/Math.max(b.x,b.z);q.scale.setScalar(s);q.position.set((i-(l.length-1)/2)*.40,.03,.10);q.rotation.y=.25;q.traverse(a=>{if(a.isMesh){a.userData.rozet=[r.ad,k.id,r.ipucu];a.castShadow=true;}});K.rozet.add(q);});}
      K.gen=iz.w*PX;
      if(k.canli){if(tut?.K!==K)kareye(K,k.id);K.olu=false;}
    }
    olu.forEach((k,i)=>{const K=kartlar.get(k.id),y=oluKartYeri(i),[x,z]=masadan(y.x,y.y);K.olu=true;K.gen=y.w*PX;K.hp.set(x,MY+.014+i*.001,z);K.ry=(karma(k.id)-.5)*.12;});
    const pay=MASA.tepsi.h/Math.max(o.taslar.length,1);
    o.taslar.forEach((t,i)=>{
      const S=tasAl(t.ad);S.k=t;const [x,z]=masadan(MASA.tepsi.x+MASA.tepsi.w/2,MASA.tepsi.y+pay*(i+.5));S.ev=new V(x,MY+.008,z);if(tut?.S!==S&&cizim?.S!==S)S.hp.copy(S.ev);S.isabet.userData.tas=t.ad;
      for(const a of S.mal){a.color.copy(a.userData.renk).multiplyScalar(t.etkin?1.15:.85);a.userData.tasEtkin.value=t.etkin?1:0;}
      S.et.visible=Boolean(t.etiket);if(t.etiket){S.et.position.set(x,MY+.030,z+pay*PX*.40);if(S.etiket!==t.etiket){S.etiket=t.etiket;const c=S.c.getContext('2d');c.fillStyle='#17110b';c.fillRect(0,0,320,56);c.fillStyle='#e8d9b0';let b=30;do c.font=`700 ${b}px "Courier New",monospace`;while(c.measureText(t.etiket).width>308&&--b>12);c.textAlign='center';c.textBaseline='middle';c.fillText(t.etiket,160,30);S.t.needsUpdate=true;}}
    });
    cizgiHedef=o.cizgi?1:0;if(!cizim)cizgiCiz(cizgiHedef);taraflar();
  }

  // --- İşaretçi: kamera her karede dünyadan verilir ---
  const isin=new T.Raycaster(),fare=new T.Vector2(),duzlem=new T.Plane(new V(0,1,0),-(MY+.05)),nokta=new V();
  let kamera=null,tuval=null;
  const oku=e=>{const r=tuval.getBoundingClientRect();fare.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);isin.setFromCamera(fare,kamera);};
  function neVar(e){
    oku(e);const l=[];for(const K of kartlar.values())if(K.g.visible&&!K.olu){l.push(K.on);K.rozet.traverse(o=>{if(o.isMesh)l.push(o);});}for(const S of taslar.values())if(S.k)l.push(S.isabet);
    const h=isin.intersectObjects(l,false)[0];if(!h)return null;const u=h.object.userData;return u.rozet?{rozet:u.rozet}:u.kart?{K:kartlar.get(u.kart)}:u.tas?{S:taslar.get(u.tas)}:null;
  }
  const masada=e=>{oku(e);if(!isin.ray.intersectPlane(duzlem,nokta))return null;const a=masaya(nokta.x-OX,nokta.z);return a;};
  const tasHedefi=(S,e)=>{const h=(oku(e),isin.intersectObjects([...kartlar.values()].filter(K=>K.g.visible&&!K.olu&&S.k.kabul(K.k)).map(K=>K.on),false)[0]);return h?kartlar.get(h.object.userData.kart):null;};
  function bilgiVer(n,e){
    if(!n){D.bilgi?.(null);return;}
    if(n.S)D.bilgi?.({baslik:'',satirlar:[n.S.k.ipucu],x:e.clientX,y:e.clientY});
    else if(n.rozet)D.bilgi?.({baslik:'',satirlar:[n.rozet[2]],x:e.clientX,y:e.clientY});
    else if(n.K.k.ozet?.length)D.bilgi?.({baslik:n.K.k.ad,satirlar:n.K.k.ozet,x:e.clientX,y:e.clientY});else D.bilgi?.(null);
  }
  function asagi(e){
    if(!etkin||cizim||e.button>0)return;const n=neVar(e),p=masada(e);if(!n||!p)return;
    if(n.rozet){D.rozetTikla?.(n.rozet[0],n.rozet[1]);return;}
    if(n.S&&!n.S.k.etkin)return;
    const o=n.K??n.S,c=masaya(o.hp.x,o.hp.z);tut={...n,bas:p,fark:{x:c.x-p.x,y:c.y-p.y},oynadi:false,son:p.x};
  }
  function hareket(e){
    if(!etkin||cizim)return;
    if(!tut){const n=e.pointerType==='touch'?null:neVar(e);const a=n?.K??n?.S??null;if(a!==ustunde){ustunde=a;if(n?.K)ses('kart-ustu');}bilgiVer(n,e);tuval.style.cursor=n?(n.S?(n.S.k.etkin?'grab':'help'):n.rozet||n.K.k.tiklanir?'pointer':'grab'):'';if(n?.K){const g=n.K,q=masada(e),c=masaya(g.hp.x,g.hp.z);g.fx=T.MathUtils.clamp((q.x-c.x)/iz.w,-.5,.5);g.fy=T.MathUtils.clamp((q.y-c.y)/iz.h,-.5,.5);}return;}
    const p=masada(e);if(!p)return;
    if(!tut.oynadi){if(Math.hypot(p.x-tut.bas.x,p.y-tut.bas.y)<9)return;tut.oynadi=true;ses(tut.K?'kart-al':'tas-al');D.bilgi?.(null);tuval.style.cursor='grabbing';}
    const A=MASA.alan,kis=T.MathUtils.clamp,X=tut.K?kis(p.x+tut.fark.x,A.x-40,A.x+A.w+40):p.x,Y=tut.K?kis(p.y+tut.fark.y,A.y-30,A.y+A.h+30):p.y,[x,z]=masadan(X,Y),o=tut.K??tut.S;
    o.hp.x=x;o.hp.z=z;tut.sav=kis((p.x-tut.son)*.05,-.4,.4);tut.son=p.x;
    if(tut.S){const h=tut.S.ad==='tebesir'?null:tasHedefi(tut.S,e);tut.hedef=h;for(const K of kartlar.values()){const u=tut.S.ad!=='tebesir'&&!K.olu&&tut.S.k.kabul(K.k);K.hParla=h===K?1.3:u?.45:0;K.kararsin=tut.S.ad!=='tebesir'&&!u;}}
  }
  function yukari(e,iptal=false){
    if(!tut)return;const b=tut;tut=null;tuval.style.cursor='';
    for(const K of kartlar.values()){K.kararsin=false;K.hParla=K.k?.sinif?.includes('hedef')?.5:0;}
    if(b.K){const k=b.K.k;
      if(!b.oynadi){if(!iptal&&k.tiklanir)D.tikla(k.id);return;}
      const c=masaya(b.K.hp.x,b.K.hp.z),hedef=enYakinKare(iz.kareler,c.x,c.y,kapali),eski=yer[k.id],o=Object.keys(yer).find(id=>yer[id]===hedef&&id!==k.id);
      yer[k.id]=hedef;if(o){yer[o]=eski;kareye(kartlar.get(o),o);}kareye(b.K,k.id);if(D.anahtar)yerlesimYaz(D.anahtar,yer);taraflar();ses('kart-birak');return;}
    const S=b.S;S.hp.copy(S.ev);
    if(S.ad==='tebesir'){if(!iptal)tebesirCek(S);return;}
    if(!b.oynadi){if(!iptal)D.tasTikla?.(S.ad);return;}
    if(!iptal&&b.hedef)D.tasBirak?.(S.ad,b.hedef.k.id);
  }
  /** Tebeşir kendisi masanın ortasına gider, ses boyunca çizgiyi çeker. */
  function tebesirCek(S){cizim={S,t:0,f:0,ses:false};}

  const hedef=new V();
  function update(t,dt){
    belgeler.update(dt);
    const u=az?1:1-Math.exp(-dt*13),uy=az?1:1-Math.exp(-dt*9);
    if(cizim){
      cizim.t+=dt;const f=T.MathUtils.clamp((cizim.t-.34)/.89,0,1),S=cizim.S;S.hp.set(cx+.016,MY+.012,yum(cz0,cz1,f));if(f>0&&!cizim.ses){cizim.ses=true;ses('tebesir');}
      if(f>0)cizgiCiz(f);if(cizim.t>1.42){cizim=null;S.hp.copy(S.ev);D.tasBirak?.('tebesir',null);}
    }
    for(const K of kartlar.values()){
      if(!K.g.visible)continue;const el=tut?.K===K&&tut.oynadi,us=ustunde===K&&!tut&&etkin&&!K.olu;
      const kalk=el?.085:us?.045:0;K.kalk+=(kalk-K.kalk)*u;K.hBoy=el?1.16:us?1.12:1;K.boy+=(K.hBoy-K.boy)*u;
      hedef.copy(K.hp);if(K.ilk){K.p.copy(hedef);K.ilk=false;}K.p.x+=(hedef.x-K.p.x)*(el?Math.min(1,u*1.8):uy);K.p.z+=(hedef.z-K.p.z)*(el?Math.min(1,u*1.8):uy);K.p.y+=(hedef.y-K.p.y)*uy;
      const uzak=Math.hypot(hedef.x-K.p.x,hedef.z-K.p.z);K.g.position.set(K.p.x,K.p.y+K.kalk+(el?0:Math.min(.05,uzak*.35)),K.p.z);
      K.rx+=((us?(K.fy??0)*.30:0)-K.rx)*u;K.rz+=((us?-(K.fx??0)*.34:el?-(tut.sav??0):0)-K.rz)*u;K.g.rotation.set(K.rx,-K.ry*(el||us?.3:1),K.rz,'YXZ');K.g.scale.setScalar(K.gen*K.boy);
      K.parla+=((K.hParla??0)-K.parla)*u;const sol=K.kararsin||K.kapali?.42:1;K.mat.color.setScalar(Math.min(.94,(.78+.055*K.parla+.05*(us||el?1:0))*sol));
    }
    if(tut)tut.sav=(tut.sav??0)*Math.exp(-dt*6);
    for(const S of taslar.values()){
      if(!S.k)continue;const el=tut?.S===S&&tut.oynadi,us=ustunde===S&&!tut&&S.k.etkin,ciz=cizim?.S===S;S.kalk+=((el?.095:us||S.k.secili?.030:0)-S.kalk)*u;
      if(S.ilk){S.p.copy(S.hp);S.ilk=false;}S.p.lerp(S.hp,el?Math.min(1,u*1.8):ciz?Math.min(1,dt*(cizim.t<.34?14:40)):uy);S.g.position.set(S.p.x,S.p.y+S.kalk,S.p.z);
      const b=S.sigma*(el?1.25:us?1.12:S.k.secili?1.16:1);S.boy+=(b-S.boy)*u;S.ic.scale.setScalar(S.boy);S.ic.rotation.set(ciz?-.9:0,(tasDon[S.ad]??0)*(el?.4:1)+(S.k.secili?.12*Math.sin(t*3):0),ciz?.25:0);
    }
  }
  return {
    goster,update,asagi,hareket,yukari,belgeler,
    bagla(k,c){kamera=k;tuval=c;},
    /** Sorgu ve kâğıt sırasında masa görünür ama dokunulmaz. */
    kilitle(){etkin=false;belgeler.sec(null);ustunde=null;tut=null;D?.bilgi?.(null);if(tuval)tuval.style.cursor='';},
    /** Kilidi kaldırır: son gösterilen düzenle sürer */
    ac(){if(D)etkin=true;},
    gizle(v=true){grup.visible=!v;},
    /** Sınama: karta tıklanmış gibi */
    dene:id=>D.tikla(id),
    async hazir(){await Promise.all([...resim.values()]);},
    /** QA: actual loaded card artwork, not clickable DOM overlays. */
    kartDurumlari(){return [...kartlar].map(([id,K])=>({id,tamam:K.tamam,bekliyor:K.bekliyor,gorunur:K.g.visible}));},
    onYukle(ids){return Promise.all(['masa/kisi-karti',...ids.map(i=>'portre/'+i)].map(yukle));},
    grup
  };
}
