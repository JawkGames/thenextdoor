import * as T from 'three';
import {kitKur} from '../koy3d/kit.js';
import {modelAtolyesi} from '../koy3d/modeller.js';
import {zar} from '../koy3d/geometri.js';
import {alev} from '../koy3d/ates.js';
import {GOVDE,BOY} from '../koy3d/kadro.js';
import {pozKur,ornekle} from '../koy3d/gecmis/hareket.js';
import {esyaIzi} from '../tek/esyalar.js';
import {MEKAN3D} from './mekanlar.js';
import {OX} from './olcu.js';
import {yuzKur} from './yuz.js';
import {ortuKur} from './ortu.js';
import {delilleriYerlestir,delilGoz,delilBak} from './delil-yerlesimi.js';
import {delilHalkasi,delilHalkalariGuncelle} from './delil-isareti.js';

// Olay yeri: fotoğrafın içi üç boyutludur. Sürükleyince etrafa bakılır, tekerlek yakınlaştırır; yerdeki eşyaya ya da örtüye dokunulur.
// Aynı mekân kayıp filminde gece hâliyle yeniden kullanılır: mum, geride kalan eşya, bekleyenler.
const V=T.Vector3,pi=Math.PI,OZ=60,yum=(a,b,t)=>{const u=T.MathUtils.clamp((t-a)/(b-a),0,1);return u*u*(3-2*u);},kis=T.MathUtils.clamp;
const karma=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};

export function olayYeriKur(D){
  const {scene,lib,uniforms,havuz,kadro,nesneler,atolye,spot,moon,hemi,nefes,hazirla,camera,canvas,her}=D,{mats:m,registerMat,tabelaUret}=lib;
  let S=null,P=null,sayac=0,durum='beklemede';const ciftler=new Map(),raycaster=new T.Raycaster(),fare=new T.Vector2();
  const cift=a=>{if(!ciftler.has(a)){const c=registerMat(a.clone());c.side=T.DoubleSide;ciftler.set(a,c);}return ciftler.get(a);};
  const gokMat=registerMat(new T.MeshBasicMaterial({color:0xffffff,fog:false}));
  const halkaMat=registerMat(new T.MeshBasicMaterial({color:0xb8a587,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false,depthTest:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:false}));

  /** Mekânı kurar; ışık ve kamera çağıranındır. gece: kayıp filmi */
  async function mekanKur(id,gece){
    const ad=MEKAN3D[id]?id:'halil-evi',kok=new T.Group();kok.position.set(OX,0,OZ);kok.visible=false;scene.add(kok);
    const modeller=modelAtolyesi({scene:kok,registerMat}),kk=kitKur({scene:kok,modeller,isikHavuz:havuz,duvarlar:[]}),isiklar=[],lekeler=new Map();
    const isik=(renk,guc,erim,x,y,z,kat=2)=>{const l=new T.PointLight(renk,guc,erim,1.7);l.position.set(x,y,z);kok.add(l);const k=havuz.ekle(l,null,true,kat);isiklar.push({l:k,guc,e:x*7+z*3});return l;};
    const yan=(x,y,z,w,h,d,odun)=>alev(kok,registerMat,m.akis,uniforms.uTime,x,y,z,w,h,d,false,odun);
    const b={T,k:kk.kit(),m,r:zar(karma(ad)%9973+7),cift,tabela:(y,stil,w,h)=>tabelaUret(y,{stil,genislik:w,yukseklik:h}),gok:{geo:(w,h)=>new T.PlaneGeometry(w,h),mat:gokMat},
      ates(x,y,z,w,h,d){yan(x,y,z,w,h,d,true);isik(0xff8a3c,3.4,5,x,y+.45,z+.35);},mum(x,y,z){yan(x,y,z,.026,.060,.026);isik(0xffa552,1.5,3.2,x,y+.14,z+.10);},
      kandil(x,y,z){b.k.torna(m.pirinc,x,y,z,[[0,0],[.06,.01],[.13,.07],[.14,.10],[.12,.08],[0,.02]],24);for(const a of [0,2.1,4.2])b.k.cyl(m.koyuDemir,x+.10*Math.cos(a),y+.5,z+.10*Math.sin(a),.003,.003,.85,6);b.mum(x,y+.08,z);},
      leke(n,w,h,ciz,ek){const g=nesneler.leke(n,w,h,ciz,ek),o=g.children[0];lekeler.set(n,o.material);return new T.PlaneGeometry(w,h);},lekeMat:n=>lekeler.get(n)};
    await nefes();const Y=MEKAN3D[ad](b);await nefes();kk.bitir();await modeller.kur(nefes);
    if(Y.dis){ // ufuk: puslu tepeler
      const g=new T.PlaneGeometry(60,18,60,1),p=g.attributes.position;for(let i=0;i<=60;i++){const x=p.getX(i);p.setY(i,2.2+1.3*Math.sin(x*.16)+.6*Math.sin(x*.41+2));}const o=new T.Mesh(g,registerMat(new T.MeshBasicMaterial({color:gece?0x0c131b:0x6f6a60,fog:false})));o.position.set(0,0,-26);if(!Y.kapali)kok.add(o);
    }
    return {kok,Y,isiklar,isik,yan,ad,gece};
  }
  async function kisiKoy(kok,id,ton=.9){const [ad,renk]=GOVDE[id];await kadro.yukle([ad]);const b=kadro.kur(ad,{olcek:BOY[id]??1,ton:renk});b.u.uKenar.value.setScalar(.02);b.u.uTon.value=ton;kok.add(b.kok);b.p=pozKur(kadro.h);b.yuz=yuzKur(b);return b;}

  const kimlik=o=>o?`${o.tohum}:${o.gun}:${o.mekan}`:null;
  function yokEt(s){if(!s)return;s.kok.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isSkinnedMesh)o.skeleton.dispose();else o.geometry?.dispose?.();});s.kok.removeFromParent();for(const i of s.isiklar??[])havuz.cikar(i.l);}
  function temizleSahne(sakla=false){
    if(!S)return;const s=S;S=null;D.dokunma(null);canvas.style.cursor='';canvas.style.filter='';D.kamera(null);bas=null;
    if(sakla&&!s.film){if(P&&P!==s)yokEt(P);s.kok.visible=false;for(const i of s.isiklar)i.l.intensity=0;P=s;}else yokEt(s);
    D.oda.kok.visible=true;scene.fog.color.setHex(0x0b0d10);scene.fog.density=.011;scene.background.setHex(0x030405);hemi.intensity=.62;hemi.color.setHex(0x8a94a0);moon.intensity=0;scene.environmentIntensity=.42;
  }
  function gorun(s,gece){
    D.oda.kok.visible=false;s.kok.visible=true;const dis=s.Y.dis&&!s.Y.kapali;
    gokMat.color.setHex(gece?0x0c131b:0xe9e2d2).multiplyScalar(gece?1:1.7);scene.background.setHex(gece?0x0a121b:dis?0x9a958a:0x14110d);scene.fog.color.setHex(gece?0x0a121b:dis?0x928d82:0x1a1612);scene.fog.density=gece?.02:dis?.030:.010;
    hemi.color.setHex(gece?0x4a6688:0xd8d4c8);hemi.intensity=gece?(dis?.50:.26):dis?1.9:1.5;scene.environmentIntensity=gece?.20:.9;
    moon.color.setHex(gece?0x8fb4e6:0xfff0da);moon.intensity=gece?(dis?1.5:1.9):dis?2.3:3.4;const y=gece?[-5.2,8.5,-9]:dis?[-6.5,9,5]:[-3.4,7.2,-10];moon.position.set(OX+y[0],y[1],OZ+y[2]);moon.target.position.set(OX,0,OZ);moon.target.updateMatrixWorld();moon.shadow.needsUpdate=true;
  }

  // --- Olay yeri ---
  async function ac(o){
    const no=++sayac;temizleSahne(true);D.butce(20);durum='mekan';let yarim=null;try{
    if(P&&kimlik(P.o)===kimlik(o)){const s=P;P=null;s.o=o;s.ac=s.acHedef=o.ortusuAcildi?1:0;s.ortu?.ac(s.ac);s.odak=null;s.t=0;s.fov=s.hFov=56;D.butce();return etkinlestir(s);}
    if(P){yokEt(P);P=null;}
    const M=await mekanKur(o.mekan,false),{kok,Y}=M;yarim=M;if(no!==sayac){yokEt(M);return null;}
    const r=zar(karma(o.tohum+'|'+o.gun)%99991+3),[bx,bz,ba]=Y.beden,s={...M,o,hedefler:[],t:0,ac:o.ortusuAcildi?1:0,acHedef:o.ortusuAcildi?1:0,nesne:new Map(),halkalar:new Map(),yaw:0,pitch:-.36,fov:56,hFov:56,odak:null};
    kok.updateMatrixWorld(true);const engeller=[];kok.traverse(a=>{if(a.isMesh)engeller.push(a);});
    let bedenKutu=null;
    if(o.olum){
      durum='kisi';const b=await kisiKoy(kok,o.kisi,.42),boy=1.75*(BOY[o.kisi]??1);ornekle(kadro.h,kadro.h.klip.get('dur'),0,b.p);b.p.yon=0;
      const yat=new T.Group();yat.position.set(bx-boy*.5*Math.cos(ba),0,bz+boy*.5*Math.sin(ba));yat.rotation.y=pi/2+ba;kok.add(yat);
      const ic=new T.Group();ic.rotation.x=-pi/2;ic.position.set(0,.105,boy);yat.add(ic);ic.add(b.kok);b.pozla(b.p);b.guncelle();
      b.yuz.uygula(0,0,{kapali:1,agiz:.10});b.guncelle();s.beden=b;const mat=registerMat(m.cuval.clone());mat.color.set(0x9a8a70);mat.side=T.DoubleSide;const ortu=ortuKur(yat,b,mat);yat.add(ortu.ag);ortu.ag.userData.kurban=true;s.ortu=ortu;s.hedefler.push(ortu.ag);kok.updateMatrixWorld(true);bedenKutu=new T.Box3().setFromObject(ortu.ag);
      // Stable invisible hit target also covers the body after the cloth folds;
      // repeat clicks are harmless and cannot rediscover clues.
      const hit=new T.Mesh(new T.BoxGeometry(...bedenKutu.getSize(new V()).toArray()),new T.MeshBasicMaterial({visible:false}));
      hit.position.copy(bedenKutu.getCenter(new V()).sub(kok.position));hit.userData.kurban=true;kok.add(hit);s.hedefler.push(hit);s.kurbanHit=hit;ortu.ac(s.ac);
      if(o.yontem!=='bogma'){const l=nesneler.leke('kan',.85,.70,nesneler.damla('rgba(52,10,7,.90)',3,10),{puruz:.35});l.position.set(o.yontem==='darbe'?.10:.34,.002,o.yontem==='darbe'?.10:.55);yat.add(l);}
    }
    // Deliller örtünün dışında, kamera tarafında ve gerçek zemin üzerinde kalır.
    const esyalar=o.nesneler.map(n=>({n,g:nesneler.kur(n.anahtar)}));
    for(const {n,g,yer,merkez,boy} of delilleriYerlestir({Y,konum:kok.position,beden:bedenKutu,engeller,esyalar,r})){
      g.position.copy(yer);kok.add(g);
      // Solid clues cast/receive real scene shadows, including small props.
      // No light, outline or marker reveals an undiscovered location.
      g.traverse(x=>{if(x.isMesh){x.receiveShadow=true;if(!x.material.transparent)x.castShadow=true;}});
      g.updateMatrixWorld(true);const zemin=new T.Box3().setFromObject(g).min.y;
      const halka=delilHalkasi({id:n.id,merkez,boy,taban:zemin,mat:halkaMat});
      kok.add(halka);s.halkalar.set(n.id,halka);
      const is=new T.Mesh(new T.BoxGeometry(boy.x,boy.y,boy.z),new T.MeshBasicMaterial({visible:false}));is.position.copy(merkez);is.userData.iz=n.id;kok.add(is);s.hedefler.push(is);s.nesne.set(n.id,g);
    }
    durum='gpu';await hazirla(kok,{paralel:4,hizli:true,ilerle:v=>{if(no===sayac)durum='gpu:'+Math.round(v*100);}});if(no!==sayac){yokEt(s);return null;}
    return etkinlestir(s);
    }catch(e){yokEt(yarim);if(no===sayac)durum='hata';throw e;}finally{if(no===sayac)D.butce();}
  }
  function etkinlestir(s){
    durum='hazir';
    const {Y}=s;S=s;delilHalkalariGuncelle(s.halkalar,s.o.isaretliDeliller);gorun(s,false);s.goz=new V(...delilGoz(Y));const h=new V(...delilBak(Y));s.yaw0=Math.atan2(-(h.x-s.goz.x),-(h.z-s.goz.z));s.pitch0=Math.atan2(h.y-s.goz.y,Math.hypot(h.x-s.goz.x,h.z-s.goz.z));s.yaw=s.hYaw=s.yaw0;s.pitch=s.hPitch=s.pitch0;
    canvas.style.filter='sepia(.28) saturate(.78) contrast(1.04)';canvas.style.cursor='crosshair';D.kamera(kameraOlay);D.dokunma(dokun);
    return {halkaDurumlari:()=>[...s.halkalar].map(([id,m])=>({id,gorunur:m.visible})),kurbanEkrani(){if(!s.kurbanHit)return null;const v=s.kurbanHit.getWorldPosition(new V()).project(camera);return {x:(v.x+1)/2,y:(1-v.y)/2};},ortununEkrani(){if(!s.ortu)return null;const g=s.ortu.ag,p=g.geometry.attributes.position,i=Math.floor(p.count/2),v=new V().fromBufferAttribute(p,i);g.localToWorld(v).project(camera);return {x:(v.x+1)/2,y:(1-v.y)/2};},ortuDurumu:()=>s.ac,yakinMi:()=>s.hFov<50,yakinlas(v){s.hFov=v?26:56;s.odak=null;if(!v){s.hYaw=s.yaw0;s.hPitch=s.pitch0;}},ortuAc(){if(s.acHedef||!s.ortu)return false;s.acHedef=1;const p=s.beden.basYeri(new V());odakla(s,p,30,3.2);return true;},
      bulundu(id){const g=s.nesne.get(id);if(g){const halka=s.halkalar.get(id);if(halka)halka.visible=true;odakla(s,g.getWorldPosition(new V()),15,2.1);}},ekranda(id){const g=s.hedefler.find(h=>h.userData.iz===id);if(!g)return null;const p=g.getWorldPosition(new V()).project(camera);return {x:(p.x+1)/2,y:(1-p.y)/2};},fotograf:()=>{const konum=new V(OX+s.goz.x,s.goz.y,OZ+s.goz.z),hedef=new V(OX+h.x,h.y,OZ+h.z),isaret=[...s.halkalar.values()].filter(m=>m.visible);
      // The physical photographic print always remains the original image,
      // without the interactive confirmation rings or the later cloth reveal.
      try{for(const m of isaret)m.visible=false;s.ortu?.ac(0);return D.fotografCek({konum,hedef,fov:56},960,720);}
      finally{for(const m of isaret)m.visible=true;s.ortu?.ac(yum(0,1,s.ac));}}};
  }
  function odakla(s,p,fov,sure){const g=v1.copy(s.goz).add(v2.set(OX,0,OZ));s.odak={yaw:Math.atan2(-(p.x-g.x),-(p.z-g.z)),pitch:Math.atan2(p.y-g.y,Math.hypot(p.x-g.x,p.z-g.z)),fov,t:sure};}
  const v1=new V(),v2=new V(),v3=new V();
  function kameraOlay(c,t,dt,f){
    const s=S;if(!s)return;let y=s.hYaw,p=s.hPitch,a=s.hFov;if(s.odak){y=s.odak.yaw;p=s.odak.pitch;a=Math.min(a,s.odak.fov);s.odak.t-=dt;if(s.odak.t<0)s.odak=null;}
    const u=1-Math.exp(-dt*(s.odak?3.4:9));s.yaw+=(y-s.yaw)*u;s.pitch+=(p-s.pitch)*u;s.fov+=(a-s.fov)*(1-Math.exp(-dt*5));
    c.position.set(OX+s.goz.x+.05*f.x,s.goz.y+.004*Math.sin(t*.9),OZ+s.goz.z);c.rotation.set(s.pitch-.012*f.y*(s.fov/56),s.yaw-.02*f.x*(s.fov/56),0,'YXZ');
    const g=Math.max(s.fov,2*Math.atan(Math.tan(s.fov*pi/360)*Math.max(1,1.35/c.aspect))*180/pi);if(Math.abs(c.fov-g)>.001){c.fov=g;c.updateProjectionMatrix();}
  }
  let bas=null;
  const dokun={
    asagi(e){if(e.button>0||!S)return;bas={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,suruk:false};},
    hareket(e){if(!bas||!S)return;if(Math.hypot(e.clientX-bas.sx,e.clientY-bas.sy)>7){bas.suruk=true;S.odak=null;canvas.style.cursor='grabbing';}if(!bas.suruk)return;const k=S.fov*pi/180/innerHeight;S.hYaw=kis(S.hYaw+(e.clientX-bas.x)*k,S.yaw0-1.05,S.yaw0+1.05);S.hPitch=kis(S.hPitch+(e.clientY-bas.y)*k,-1.25,.35);bas.x=e.clientX;bas.y=e.clientY;},
    yukari(e,iptal){const b=bas;bas=null;canvas.style.cursor='crosshair';if(!b||b.suruk||iptal||!S)return;const r=canvas.getBoundingClientRect();fare.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);raycaster.setFromCamera(fare,camera);
      const l=raycaster.intersectObjects(S.hedefler,false),h=l.find(x=>x.object.userData.iz)??l[0];S.o.dokunuldu?.(h?(h.object.userData.iz??'kurban'):null);},
    teker(e){if(!S)return;e.preventDefault();S.odak=null;S.hFov=kis(S.hFov*Math.exp(e.deltaY*.0012),14,60);S.o.yakinlik?.(S.hFov<50);}
  };
  canvas.addEventListener('wheel',e=>{if(S?.o)e.preventDefault();},{passive:false});

  // --- Kayıp filmi: gece, aynı ev; mum, geride kalan eşya, bekleyenler ---
  async function kayip({kisi,mekan,bekleyenler=[],esya,sure=13,bitti}){
    const no=++sayac;temizleSahne();if(P){yokEt(P);P=null;}D.butce(20);try{const M=await mekanKur(mekan,true),{kok,Y}=M;if(no!==sayac){kok.removeFromParent();return;}
    const [bx,bz]=Y.beden,s={...M,film:true,t:0,sure,bitti,kisiler:[]};
    const ax=bx+.15,az=bz+.45,k=kitKur({scene:kok,modeller:{koy(){},tak(){}},isikHavuz:havuz,duvarlar:[]}),q=k.kit();q.box(m.masaMese,ax,.44,az,.52,.035,.38,0,.12,0,{yatay:true});for(const x of [-1,1])for(const z of [-1,1])q.box(m.masaMese,ax+x*.21,.21,az+z*.14,.035,.43,.035,0,.12);k.bitir();
    const mum=atolye.yap.mum();mum.position.set(ax-.16,.4875,az-.04);mum.scale.setScalar(1.05);kok.add(mum);M.yan(ax-.16,.605,az-.04,.024,.058,.024,false);M.isik(0xffa04c,3.6,5.2,ax-.12,.80,az+.05,3);
    const n=nesneler.kur(esyaIzi(esya).iz);n.position.set(ax+.06,.459,az+.03);n.rotation.y=.4;kok.add(n);
    const L=bekleyenler.length;for(const [i,id] of bekleyenler.entries()){const b=await kisiKoy(kok,id,.8),a=(i-(L-1)/2)*.95+(i%2?.12:-.05);b.kok.position.set(ax+a,0,az-.98-.12*(i%2));b.kok.rotation.y=-a*.35;s.kisiler.push({b,e:i*2.3+kisi.length,ritim:.84+(karma(id)%31)/100,klip:['yas','tedirgin','dur2'][karma(id)%3]});}
    await hazirla(kok,{paralel:4,hizli:true});D.butce();if(no!==sayac){yokEt(s);return;}
    S=s;gorun(s,true);canvas.style.filter='saturate(.80) contrast(1.04)';
    const hedef=new V(OX+ax,.62,OZ+az),A=new V(OX+ax+1.25,1.62,OZ+az+2.55),B=L?new V(OX+ax+.62,1.28,OZ+az+1.95):new V(OX+ax+.34,1.06,OZ+az+1.28);
    D.kamera((c,t)=>{const u=yum(0,sure*.92,s.t);c.position.lerpVectors(A,B,u);c.position.y+=.004*Math.sin(t*.8);v3.copy(hedef);v3.y+=L?.42-.06*u:.12*(1-u*.45);c.lookAt(v3);const f=Math.max(46-8*u,2*Math.atan(Math.tan((46-8*u)*pi/360)*Math.max(1,1.2/c.aspect))*180/pi);if(Math.abs(c.fov-f)>.001){c.fov=f;c.updateProjectionMatrix();}});
    }finally{if(no===sayac)D.butce();}
  }
  her.add((t,dt)=>{
    const s=S;if(!s)return;s.t+=dt;
    for(const i of s.isiklar)i.l.intensity=i.guc*(1+.09*Math.sin(t*8.3+i.e)+.06*Math.sin(t*19.1+i.e));
    if(s.film){
      spot.color.setHex(0xffa657);spot.intensity=5.5*(1+.06*Math.sin(t*11));spot.distance=7;spot.angle=1.0;spot.penumbra=.9;const [bx,bz]=s.Y.beden;spot.position.set(OX+bx+.55,1.75,OZ+bz+1.5);spot.target.position.set(OX+bx+.1,.55,OZ+bz-.2);spot.target.updateMatrixWorld();
      for(const {b,e,ritim,klip} of s.kisiler){ornekle(kadro.h,kadro.h.klip.get(klip)??kadro.h.klip.get('yas'),t*ritim+e,b.p);b.p.yon=0;b.pozla(b.p);b.guncelle();b.yuz.uygula(t+e,dt,{cat:.5,bakY:-.1});b.guncelle();}
      if(!s.son&&s.t>s.sure){s.son=true;s.bitti?.();}
      return;
    }
    // Fotoğrafçının lambası: gözün biraz solundan ve yukarısından
    spot.color.setHex(0xfff2dc);spot.intensity=s.Y.dis&&!s.Y.kapali?14:52;spot.distance=11;spot.angle=.95;spot.penumbra=.75;spot.position.set(OX-1.05,2.35,OZ+3.0);spot.target.position.set(OX+.1,.2,OZ-.4);spot.target.updateMatrixWorld();
    if(s.acHedef&&s.ac<1){s.ac=Math.min(1,s.ac+dt/1.05);s.ortu.ac(yum(0,1,s.ac));}
  });
  return {ac,kayip,dokunmaAc(){if(S&&!S.film)D.dokunma(dokun);},kapat(){sayac++;D.butce();durum='beklemede';temizleSahne(true);},temizle(){sayac++;temizleSahne();if(P){yokEt(P);P=null;}},get acik(){return Boolean(S);},get durum(){return durum;},mekanVar:id=>id in MEKAN3D};
}
