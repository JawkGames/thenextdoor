import * as T from 'three';
import {kitKur} from '../kit.js';
import {worldBoxGeo,zar} from '../geometri.js';
import {kartlariDiz} from '../masaKartlari.js';
import {yagmurluCamMateryali} from '../shaderler.js';
import {gorselYolu} from '../../platform/gorseller.js';
import {evrakCiz} from '../evrak.js';

// Bizim ofisimiz: şehirde, vilayet caddesine bakan küçük oda. 1945. Masada kapanmış dosya, bugün gelen mektup ve kutu.
const pi=Math.PI,V=T.Vector3,OX=300;
export function ofisimizKur({scene,lib,uniforms,loader,spot,havuz,fenerModeli,mahkum}){
  const {mats:m,registerMat,registerTex}=lib,r=zar(1906),kok=new T.Group();kok.position.set(OX,0,0);kok.visible=false;scene.add(kok);
  const kk=kitKur({scene:kok,modeller:{koy(){},tak(){}},isikHavuz:{ekle:l=>l},duvarlar:[]}),k=kk.kit();
  const sivaM=registerMat(m.icSiva.clone());sivaM.color.set(0x7f8577);const yer=m.zeminMese,W=5.4,H=3.35,Z0=-2.9,Z1=2.5;
  // --- Oda ---
  k.box(yer,0,-.04,-.2,W,.08,Z1-Z0,0,0,0,{yatay:true});k.box(m.icSiva,0,H+.04,-.2,W,.08,Z1-Z0);
  const pen={x:-1.18,y:1.92,w:1.5,h:1.9},duv=(x,y,w,h)=>k.box(sivaM,x,y,Z0-.1,w,h,.2);
  duv((-W/2+pen.x-pen.w/2)/2,H/2,pen.x-pen.w/2+W/2,H);duv((W/2+pen.x+pen.w/2)/2,H/2,W/2-pen.x-pen.w/2,H);duv(pen.x,(pen.y-pen.h/2)/2,pen.w,pen.y-pen.h/2);duv(pen.x,(H+pen.y+pen.h/2)/2,pen.w,H-pen.y-pen.h/2);
  for(const s of [-1,1])k.box(sivaM,s*(W/2+.1),H/2,-.2,.2,H,Z1-Z0);k.box(sivaM,0,H/2,Z1+.1,W,H,.2);
  for(const [x,z,w,ry] of [[0,Z0+.03,W,0],[-W/2+.03,-.2,Z1-Z0,pi/2],[W/2-.03,-.2,Z1-Z0,pi/2]]){k.alt(x,0,z,ry).box(m.lambri,0,.52,0,w,1.04,.05);k.alt(x,0,z,ry).box(m.masaMese,0,1.06,.01,w,.07,.09,0,0,0,{yatay:true});k.alt(x,0,z,ry).box(m.masaMese,0,.08,.01,w,.16,.08,0,0,0,{yatay:true});}
  k.box(m.icSiva,0,H-.06,Z0+.05,W,.12,.14,0,0,0,{pah:.03});for(const s of [-1,1])k.box(m.icSiva,s*(W/2-.06),H-.06,-.2,.14,.12,Z1-Z0,0,0,0,{pah:.03});
  // Pencere: çift kanat, yarım kalkık perde; arkasında yağmurlu cadde
  {
    const {x,y,w,h}=pen,a=m.masaMese;
    for(const s of [-1,1]){k.box(a,x+s*(w/2+.05),y,Z0+.02,.13,h+.24,.16);k.box(a,x+s*w*.25,y,Z0-.06,.03,h,.04);}
    k.box(a,x,y+h/2+.06,Z0+.02,w+.3,.14,.18,0,0,0,{yatay:true});k.box(a,x,y-h/2-.05,Z0+.08,w+.36,.08,.34,0,0,0,{yatay:true});k.box(a,x,y,Z0-.06,.07,h,.07);k.box(a,x,y+.32,Z0-.06,w,.05,.05,0,0,0,{yatay:true});
    const cam=new T.Mesh(new T.PlaneGeometry(w,h),registerMat(yagmurluCamMateryali(uniforms)));cam.position.set(x,y,Z0-.04);cam.renderOrder=4;kok.add(cam);
    for(const s of [-1,1]){
      const g=new T.PlaneGeometry(.52,2.5,26,20),p=g.attributes.position;
      for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i),t=1-.34*Math.exp(-(((v+.55)/.28)**2));p.setX(i,u*t+s*(1-t)*.24);p.setZ(i,.035*Math.sin(u*44+s)+.012*Math.sin(u*90+v*3));}g.computeVertexNormals();
      const o=new T.Mesh(g,registerMat(Object.assign(m.kumas.clone(),{side:T.DoubleSide,color:new T.Color(0x6a2b26)})));o.position.set(x+s*(w/2+.16),1.92,Z0+.17);o.castShadow=o.receiveShadow=true;kok.add(o);
    }
    k.cyl(m.pirinc,x,3.18,Z0+.17,.014,.014,w+1.1,12,0,0,pi/2);
    // Karşı kaldırım: tuval üstünde evler, yanan birkaç pencere, sokak lambası
    const c=document.createElement('canvas');c.width=1024;c.height=1024;const q=c.getContext('2d',{willReadFrequently:true}),gg=q.createLinearGradient(0,0,0,1024);gg.addColorStop(0,'#0a1018');gg.addColorStop(.55,'#101a26');gg.addColorStop(1,'#0b0d10');q.fillStyle=gg;q.fillRect(0,0,1024,1024);
    let bx=-30;while(bx<1050){const bw=120+r()*130,bh=430+r()*260;q.fillStyle=`rgb(${9+r()*7|0},${13+r()*8|0},${19+r()*9|0})`;q.fillRect(bx,900-bh,bw,bh+124);
      for(let j=0;j<Math.floor(bh/88);j++)for(let i=0;i<Math.floor(bw/42);i++){const yan=r()<.13;q.fillStyle=yan?`rgba(${225+r()*30|0},${150+r()*40|0},80,${.55+.4*r()})`:'rgba(38,52,68,.5)';q.fillRect(bx+13+i*41,900-bh+26+j*86,20,38);if(yan){const e=q.createRadialGradient(bx+23+i*41,900-bh+45+j*86,4,bx+23+i*41,900-bh+45+j*86,64);e.addColorStop(0,'rgba(255,180,90,.28)');e.addColorStop(1,'rgba(255,180,90,0)');q.fillStyle=e;q.fillRect(bx-60+i*41,850-bh+j*86,170,170);}}
      bx+=bw;}
    for(const [lx,ly,lr] of [[330,560,190],[830,600,130]]){const e=q.createRadialGradient(lx,ly,3,lx,ly,lr);e.addColorStop(0,'rgba(255,226,170,1)');e.addColorStop(.08,'rgba(255,196,110,.75)');e.addColorStop(.35,'rgba(255,170,80,.16)');e.addColorStop(1,'rgba(255,170,80,0)');q.fillStyle='#05070a';q.fillRect(lx-4,ly,8,360);q.fillStyle=e;q.fillRect(lx-lr,ly-lr,lr*2,lr*2);const y2=q.createLinearGradient(0,905,0,1024);y2.addColorStop(0,'rgba(255,190,110,.5)');y2.addColorStop(1,'rgba(255,190,110,0)');q.fillStyle=y2;q.fillRect(lx-26,905,52,119);}
    const t=registerTex(new T.CanvasTexture(c),true),o=new T.Mesh(new T.PlaneGeometry(5.4,5.4),registerMat(new T.MeshBasicMaterial({map:t,fog:false})));o.material.color.setScalar(.85);o.position.set(x-.3,2.0,Z0-4.2);kok.add(o);
  }
  // --- Masa ---
  const MY=.905;
  k.box(m.masaMese,0,.85,0,2.4,.11,1.06);k.box(m.masaMese,0,.80,0,2.3,.05,.98);k.box(m.lambri,0,.50,-.44,2.1,.62,.05);
  for(const s of [-1,1]){k.box(m.masaMese,s*.90,.42,0,.52,.78,.92);for(const y of [.22,.45,.67]){k.box(m.masaMese,s*.90,y,.47,.46,.2,.04,0,0,0,{yatay:true});k.box(m.pirinc,s*.90,y,.50,.14,.016,.018);}}
  k.box(m.deri,.04,MY+.003,.12,1.1,.012,.66,0,0,0,{pah:.003});
  // Masa oyunundan kalan şüpheli kartları ve kapanmış dosya
  {const q=k.alt(.86,0,-18.36);kartlariDiz({loader,registerTex,registerMat,mesh:q.mesh,box:q.box});}
  const dosyaC=document.createElement('canvas');dosyaC.width=768;dosyaC.height=560;const dosyaT=registerTex(new T.CanvasTexture(dosyaC),true);
  {
    const c=dosyaC.getContext('2d',{willReadFrequently:true});c.fillStyle='#8a7146';c.fillRect(0,0,768,560);for(let i=0;i<2600;i++){c.fillStyle=`rgba(${r()<.5?40:190},${r()<.5?28:160},${r()<.5?14:110},${.03+.05*r()})`;c.fillRect(r()*768,r()*560,2+r()*12,1+r()*2);}
    c.fillStyle='#d8c8a0';c.fillRect(60,56,430,150);c.fillStyle='#2b2118';c.font='700 34px "Courier Prime",monospace';c.fillText('SARIKUYU KÖYÜ',84,108);c.font='26px "Courier Prime",monospace';c.fillText('Dosya no 43/7',84,150);c.fillText('22.I.1943 - 29.I.1943',84,186);
    c.save();c.translate(500,372);c.rotate(-.16);c.globalAlpha=.8;c.strokeStyle=c.fillStyle='#8f1f18';c.lineWidth=9;c.strokeRect(-190,-62,380,124);c.font='700 76px "Courier Prime",monospace';c.textAlign='center';c.fillText('KAPANDI',0,26);c.restore();
  }
  for(let i=0;i<4;i++)k.box(m.kagit,.40+(r()-.5)*.01,MY+.013+i*.004,.30,.30,.004,.22,0,.10+(r()-.5)*.03);
  const dosya=new T.Mesh(worldBoxGeo(.33,.012,.24,{tile:1,pah:.003}),m.kemer);dosya.position.set(.40,MY+.034,.30);dosya.rotation.y=.10;const dy=new T.Mesh(new T.PlaneGeometry(.322,.232),registerMat(new T.MeshStandardMaterial({map:dosyaT,roughness:.85})));dy.rotation.x=-pi/2;dy.position.y=.0066;dosya.add(dy);dosya.castShadow=dosya.receiveShadow=dy.receiveShadow=true;kok.add(dosya);
  // Bankacı lambası (spot ışığı köyle ortak)
  const LX=-.62,LZ=-.30;
  k.torna(m.pirinc,LX,MY,LZ,[[0,0],[.12,0],[.12,.014],[.09,.036],[.04,.05],[.02,.1],[.015,.3],[.018,.34],[.013,.40],[0,.42]]);k.buk(m.pirinc,[[LX,1.29,LZ],[LX,1.41,LZ+.02],[LX,1.44,LZ+.08],[LX,1.37,LZ+.11]],.010);
  const yesil=registerMat(new T.MeshPhysicalMaterial({color:0x156942,emissive:0x1c9a58,emissiveIntensity:.34,roughness:.16,clearcoat:1,side:T.DoubleSide,envMapIntensity:1.3})),golgelik=new T.Mesh(new T.CylinderGeometry(.115,.115,.36,32,1,false,0,pi),yesil);golgelik.rotation.z=pi/2;golgelik.position.set(LX,1.36,LZ+.10);golgelik.castShadow=true;kok.add(golgelik);
  const ampul=new T.Mesh(new T.SphereGeometry(.032,14,10),registerMat(new T.MeshBasicMaterial({color:new T.Color(3.2,2.3,1.1)})));ampul.position.set(LX,1.335,LZ+.10);kok.add(ampul);
  // Mürekkep, kalem, kül tablası, fincan, telefon
  k.torna(m.murekkepCam,.16,MY,-.28,[[0,0],[.05,0],[.056,.02],[.05,.07],[.028,.08],[.028,.094],[0,.094]]);k.alt(.30,MY+.012,-.26,.5).cyl(m.masaMese,0,0,0,.006,.007,.19,10,0,0,pi/2);
  k.torna(m.pirinc,-.94,MY,.30,[[0,0],[.07,0],[.076,.022],[.068,.022],[.06,.006],[0,.006]]);for(let i=0;i<3;i++)k.alt(-.94+.03*Math.cos(i*2.2),MY+.016,.30+.03*Math.sin(i*2.2),i*2.1).cyl(m.kagit,0,0,0,.004,.004,.045,8,0,0,pi/2-.2);
  k.torna(m.kagit,-.30,MY+.012,.44,[[0,0],[.055,.004],[.06,.012],[.02,.008],[.024,.012],[.034,.05],[.031,.05],[.02,.014],[0,.014]]);k.cyl(m.komur,-.30,MY+.052,.44,.030,.030,.002,20);
  {const e=k.alt(.98,MY,-.22,-.5);e.box(m.koyuDemir,0,.045,0,.19,.09,.20,0,0,0,{pah:.022});e.cyl(m.koyuDemir,0,.10,.02,.055,.066,.03,24);e.halka(m.pirinc,0,.118,.02,.044,.006);for(const s of [-1,1]){e.box(m.koyuDemir,s*.05,.12,-.05,.02,.05,.05);e.torna(m.koyuDemir,s*.105,.142,-.05,[[0,0],[.026,.002],[.03,.02],[.02,.036],[0,.038]],18);}e.cyl(m.koyuDemir,0,.168,-.05,.012,.012,.20,12,0,0,pi/2);}
  // --- Duvardaki pano: kapanan davanın yüzleri; mahkûmun resmi ortada, üstü çizili ---
  {
    const bx=1.18,by=1.92,z=Z0+.03;k.box(m.masaMese,bx,by,z,1.86,1.26,.05);k.box(m.mantar,bx,by,z+.02,1.74,1.14,.03);
    const [a1,a2,a3,a4,a5]=['arif','bekir','abdullah','dursun','riza','hasan'].filter(a=>a!==mahkum),adlar=[a1,a2,a3,mahkum,a4,a5],yer=[[-.62,.26],[0,.34],[.62,.24],[0,-.20],[-.60,-.28],[.60,-.26]],ip=[];
    adlar.forEach((ad,i)=>{
      const [dx,dyy]=yer[i],b=ad===mahkum?1.28:1,o=new T.Group();o.position.set(bx+dx,by+dyy,z+.042);o.rotation.z=(r()-.5)*.12;kok.add(o);
      const kt=new T.Mesh(worldBoxGeo(.25*b,.31*b,.004,{tile:1,pah:0}),m.kagit),t=registerTex(loader.load(gorselYolu('portre/'+ad)),true),ph=new T.Mesh(new T.PlaneGeometry(.215*b,.245*b),registerMat(new T.MeshStandardMaterial({map:t,color:0xc4aa84,roughness:.85,transparent:true})));ph.position.set(0,.018,.004);o.add(kt,ph);
      const rp=new T.Mesh(new T.SphereGeometry(.013,10,8),m.kirmiziRaptiye);rp.position.set(0,.135*b,.010);o.add(rp);ip.push(new V(bx+dx,by+dyy+.135*b,z+.056));
      if(ad===mahkum){const c=document.createElement('canvas');c.width=256;c.height=96;const q=c.getContext('2d',{willReadFrequently:true});q.strokeStyle=q.fillStyle='#8f1f18';q.lineWidth=6;q.strokeRect(6,6,244,84);q.font='700 46px "Courier Prime",monospace';q.textAlign='center';q.fillText('MAHKÛM',128,63);const e=new T.Mesh(new T.PlaneGeometry(.21,.079),registerMat(new T.MeshStandardMaterial({map:registerTex(new T.CanvasTexture(c),true),transparent:true,roughness:.9})));e.position.set(.02,-.07,.007);e.rotation.z=-.2;o.add(e);}
    });
    for(const [i,p] of ip.entries())if(i!==3){const q=ip[3],o=p.clone().lerp(q,.5);o.y-=.03;const l=new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(p,o,q),10,.0032,5),m.kirmiziRaptiye);kok.add(l);}
  }
  // Dolap, raflar ve askıda palto
  const palto=new T.Group();palto.position.set(W/2-.07,0,-1.3);palto.rotation.y=-pi/2;kok.add(palto);
  {const e=k.alt(-W/2+.32,0,.35,pi/2);e.box(m.dolap,0,.72,0,1.5,1.44,.5,0,0,0,{pah:.01});for(let i=0;i<3;i++)for(let j=0;j<4;j++){e.box(m.masaMese,-.5+i*.5,.22+j*.34,.255,.46,.30,.02,0,0,0,{yatay:true});e.box(m.pirinc,-.5+i*.5,.22+j*.34,.272,.12,.016,.02);}
    const cl=[m.kitapBordo,m.kitapKahve,m.kitapYesil,m.kitapLacivert];let x=-.68;while(x<.5){const w=.03+r()*.035,h=.2+r()*.1;e.box(cl[Math.floor(r()*4)],x+w/2,1.44+h/2,0,w-.002,h,.2,0,0,0,{pah:.004});x+=w;}}
  {const e=k.alt(W/2-.07,0,-1.3,-pi/2);e.box(m.masaMese,0,1.86,.02,.9,.11,.03,0,0,0,{yatay:true});for(const x of [-.3,0,.3])e.buk(m.pirinc,[[x,1.86,.03],[x,1.82,.10],[x,1.88,.12]],.007,8);
    const g=new T.CylinderGeometry(.13,.27,1.12,30,16,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),y=p.getY(i),q=1+.10*Math.sin(a*7+1)*(.5-y)+.05*Math.sin(a*13);p.setXYZ(i,p.getX(i)*q*1.15,y,p.getZ(i)*q*.52);}g.computeVertexNormals();{const o=new T.Mesh(g,registerMat(Object.assign(m.kumas.clone(),{side:T.DoubleSide,color:new T.Color(0x4b5563)})));o.position.set(0,1.26,.15);o.castShadow=o.receiveShadow=true;palto.add(o);}
    e.torna(m.kumas,.31,1.80,.13,[[0,.10],[.085,.095],[.095,.03],[.16,.012],[.165,0],[0,.004]],26);}
  // Odanın kapısı: paltonun yanında, sağ duvarda
  {const e=k.alt(W/2-.03,0,.55,-pi/2),a=m.masaMese;e.box(m.kapiAhsap,0,1.05,.02,.92,2.1,.05);for(const s of [-1,1])e.box(a,s*.52,1.09,.04,.13,2.18,.09);e.box(a,0,2.21,.04,1.2,.13,.10,0,0,0,{yatay:true});
    for(const [y,h] of [[.52,.72],[1.52,.86]])for(const s of [-1,1]){e.box(a,s*.22,y,.05,.33,h,.018,0,0,0,{pah:.008});}e.box(m.pirinc,-.38,1.05,.055,.045,.20,.012);e.cyl(m.pirinc,-.38,1.08,.085,.011,.011,.06,12,pi/2);e.cyl(m.pirinc,-.33,1.08,.11,.010,.010,.11,12,0,0,pi/2);}
  // --- Kutu: ip bağlı tahta sandık; kapağı arkadan menteşeli ---
  const KX=.02,KZ=-.13,kw=.27,kh=.23,kd=.25,kal=.012,t=m.citAhsap,B=k.alt(KX,MY,KZ,-.06);
  B.box(t,0,.008,0,kw,.016,kd);for(const s of [-1,1]){B.box(t,s*(kw/2-kal/2),kh/2,0,kal,kh,kd);B.box(t,0,kh/2,s*(kd/2-kal/2),kw-kal*2,kh,kal,0,0,0,{yatay:true});for(const y of [.05,kh-.05])B.box(m.koyuDemir,s*(kw/2+.001),y,0,.004,.024,kd+.006);}
  for(let i=0;i<34;i++)B.alt((r()-.5)*.2,.03+r()*.05,(r()-.5)*.19,r()*3).box(m.saman,0,0,0,.10,.004,.006,0,0,(r()-.5)*.6);
  const kapak=new T.Group();kapak.position.set(KX-.06*-.125,MY+kh,KZ-kd/2);kapak.rotation.y=-.06;kok.add(kapak);{const o=new T.Mesh(worldBoxGeo(kw+.01,.014,kd+.01,{tile:1.2,yatay:true,pah:.003}),t);o.position.set(0,.007,kd/2);o.castShadow=true;kapak.add(o);for(const s of [-1,1]){const d=new T.Mesh(new T.BoxGeometry(.03,.004,kd+.012),m.koyuDemir);d.position.set(s*.09,.016,kd/2);kapak.add(d);}}
  const ip=new T.Group();ip.position.set(KX,MY,KZ);ip.rotation.y=-.06;kok.add(ip);for(const [w,d] of [[kw+.02,.006],[.006,kd+.02]]){const o=new T.Mesh(new T.BoxGeometry(w,.005,d),m.ip);o.position.y=kh+.022;ip.add(o);}for(const s of [-1,1]){const o=new T.Mesh(new T.BoxGeometry(.006,kh+.02,.005),m.ip);o.position.set(0,kh/2,s*(kd/2+.004));const q=o.clone();q.rotation.y=pi/2;q.position.set(s*(kw/2+.006),kh/2,0);ip.add(o,q);}
  const kutuFener=new T.Group();kutuFener.position.set(KX,MY+.33,KZ);kok.add(kutuFener);{const f=fenerModeli();f.scale.setScalar(.80);f.position.y=.0;kutuFener.add(f);}
  // --- Mektup: kapalı zarf, sonra açık kâğıt ---
  const zarfC=document.createElement('canvas');zarfC.width=512;zarfC.height=320;{const c=zarfC.getContext('2d',{willReadFrequently:true});c.fillStyle='#d6c49a';c.fillRect(0,0,512,320);for(let i=0;i<900;i++){c.fillStyle=`rgba(90,64,34,${.03+.05*r()})`;c.fillRect(r()*512,r()*320,2+r()*8,1);}c.strokeStyle='rgba(80,56,30,.35)';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(256,170);c.lineTo(512,0);c.stroke();c.fillStyle='#2a2335';c.font='38px "Marck Script",cursive';c.fillText('Müfettiş Bey’e',150,214);c.font='26px "Marck Script",cursive';c.fillText('elden',236,256);const g=c.createRadialGradient(256,150,2,256,150,30);g.addColorStop(0,'#9c2a20');g.addColorStop(1,'#5d130d');c.fillStyle=g;c.beginPath();c.arc(256,150,27,0,7);c.fill();}
  const zarfT=registerTex(new T.CanvasTexture(zarfC),true),zarf=new T.Mesh(worldBoxGeo(.225,.005,.14,{tile:1,pah:.001}),m.kagit);{const o=new T.Mesh(new T.PlaneGeometry(.223,.138),registerMat(new T.MeshStandardMaterial({map:zarfT,roughness:.85})));o.rotation.x=-pi/2;o.position.y=.003;o.receiveShadow=true;zarf.add(o);}zarf.position.set(.04,MY+.014,.29);zarf.rotation.y=.13;zarf.castShadow=true;kok.add(zarf);
  kk.bitir();
  const mektup=new T.Mesh(new T.PlaneGeometry(.21,.29,8,12),registerMat(new T.MeshStandardMaterial({color:0xffffff,roughness:.9,side:T.DoubleSide})));{const p=mektup.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.010*(p.getY(i)/.145)**2+.003*Math.sin(p.getX(i)*40));mektup.geometry.computeVertexNormals();}mektup.rotation.set(-pi/2,0,.10);mektup.position.set(.04,MY+.018,.27);mektup.visible=false;mektup.castShadow=mektup.receiveShadow=true;kok.add(mektup);
  evrakCiz('mektup45').then(c=>{const x=registerTex(new T.CanvasTexture(c),true);x.flipY=true;mektup.material.map=x;mektup.material.needsUpdate=true;}).catch(()=>{});

  // --- Işık ---
  const cadde=new T.PointLight(0x6f93bd,2.6,6.5,1.5),sokak=new T.PointLight(0xffa860,1.5,5.5,1.6),dolgu=new T.PointLight(0xffc48c,2.1,6.5,1.7),fenerI=new T.PointLight(0xffa862,0,6,1.7),aplik=new T.PointLight(0xffbf80,3.4,5.5,1.6);aplik.position.set(1.75,2.65,-1.35);kok.add(aplik);havuz.ekle(aplik,null,true,2);
  cadde.position.set(pen.x,2.3,Z0+.5);sokak.position.set(pen.x-.5,1.7,Z0+.35);dolgu.position.set(-.35,1.55,.05);fenerI.position.set(KX,MY+.30,KZ+.05);kok.add(cadde,sokak,dolgu,fenerI);for(const l of [cadde,sokak,dolgu,fenerI])havuz.ekle(l,null,true,2);

  let ac=0,acHedef=0,yuk=0,yukHedef=0;
  const S={
    kok,OX,
    goz:new V(OX+1.72,1.66,1.05),yon:.86,
    /** Yürünebilir mi? Dünya koordinatı. */
    bos(x,z){x-=OX;const p=.26;return x>-W/2+.62+p&&x<W/2-.10-p&&z>Z0+.12+p&&z<Z1-.06-p&&!(Math.abs(x)<1.2+p&&Math.abs(z)<.53+p)&&!(x>W/2-.42-p&&Math.abs(z+1.3)<.30);},
    paltoAl(){palto.visible=false;},
    hedef:{mektup:new V(OX+.04,MY,.28),kutu:new V(OX+KX,MY+.24,KZ),palto:new V(OX+W/2-.2,1.5,-1.3),pano:new V(OX+1.18,1.9,Z0),dosya:new V(OX+.40,MY,.30)},
    mektupAc(){zarf.position.set(-.16,MY+.014,.36);zarf.rotation.y=-.5;mektup.visible=true;},
    kutuAc(){acHedef=1;ip.visible=false;},fenerAl(){yukHedef=1;},
    get kutuAcik(){return ac>.8;},get fenerAlindi(){return yuk>.98;},
    update(t,dt){
      ac+=(acHedef-ac)*Math.min(1,dt*2.6);kapak.rotation.x=-1.95*ac;yuk=Math.min(1,yuk+(yukHedef?dt*.85:0));
      kutuFener.position.y=MY+.33+.20*yuk*yuk;kutuFener.position.z=KZ+.30*yuk*yuk;kutuFener.visible=ac>.22&&yuk<.98;
      fenerI.intensity=0;
      spot.color.setHex(0xffbe62);spot.intensity=6.4*(1+.01*Math.sin(t*3.1));spot.distance=5.5;spot.angle=1.02;spot.penumbra=.72;spot.decay=1.65;spot.position.set(OX+LX,1.33,LZ+.11);spot.target.position.set(OX+.02,.9,.14);spot.target.updateMatrixWorld();
      sokak.intensity=1.5*(1+.05*Math.sin(t*1.3)*Math.sin(t*4.1));
    }
  };
  return S;
}
