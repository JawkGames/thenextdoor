import * as T from 'three';
import {kitKur} from '../koy3d/kit.js';
import {modelAtolyesi} from '../koy3d/modeller.js';
import {zar} from '../koy3d/geometri.js';
import {yagmurluCamMateryali} from '../koy3d/shaderler.js';
import {alev} from '../koy3d/ates.js';
import {MASA} from '../arayuz/masa-duzeni.js';
import {OX,MY,MGEN,MDER,MZ,PX,masadan,KAPI,SANDALYE} from './olcu.js';

// Müfettişliğin odası, 1943. Masa, sorgu sandalyesi, köylünün girdiği kapı, yağmurlu pencere, asılı lamba.
// Menü, masa, sorgu ve gece hep bu odada geçer; yalnız kamera yer değiştirir.
const pi=Math.PI,V=T.Vector3,W=5.6,H=3.0,LZ=.16,Z0=KAPI.z,Z1=2.7;

export async function odaKur({scene,lib,uniforms,havuz,spot,nefes,ilerle}){
  const {mats:m,registerMat,registerTex,tabelaUret}=lib,r=zar(1943),kok=new T.Group();kok.name='oda';kok.position.x=OX;kok.visible=false;scene.add(kok);
  const modeller=modelAtolyesi({scene:kok,registerMat}),kk=kitKur({scene:kok,modeller,isikHavuz:havuz,duvarlar:[]}),k=kk.kit();
  const siva=registerMat(m.siva.clone());siva.color.set(0x8f8775);const alt=registerMat(m.icSiva.clone());alt.color.set(0x53604f); // alt yarısı küf yeşili yağlıboya

  // --- Kabuk ---
  k.box(m.zeminMese,0,-.05,(Z0+Z1)/2,W,.1,Z1-Z0,0,0,0,{yatay:true});k.box(m.kirisAhsap,0,H+.05,(Z0+Z1)/2,W+.4,.1,Z1-Z0+.4,0,0,0,{yatay:true});
  for(let i=0;i<6;i++)k.box(m.kirisAhsap,0,H-.09,Z0+.45+i*1.02,W,.18,.16,0,0,0,{yatay:true});
  const duvar=(x0,x1,y0,y1)=>{const a=(x0+x1)/2,w=x1-x0;if(y0<1.12)k.box(alt,a,(y0+Math.min(y1,1.12))/2,Z0-.1,w,Math.min(y1,1.12)-y0,.2);if(y1>1.12)k.box(siva,a,(Math.max(y0,1.12)+y1)/2,Z0-.1,w,y1-Math.max(y0,1.12),.2);};
  const kx=KAPI.x,pen={x:-1.45,y:1.72,w:1.16,h:1.3};
  duvar(-W/2,pen.x-pen.w/2,0,H);duvar(pen.x-pen.w/2,pen.x+pen.w/2,0,pen.y-pen.h/2);duvar(pen.x-pen.w/2,pen.x+pen.w/2,pen.y+pen.h/2,H);duvar(pen.x+pen.w/2,kx-.5,0,H);duvar(kx-.5,kx+.5,2.12,H);duvar(kx+.5,W/2,0,H);
  for(const s of [-1,1]){k.box(alt,s*(W/2+.1),.56,(Z0+Z1)/2,.2,1.12,Z1-Z0);k.box(siva,s*(W/2+.1),(1.12+H)/2,(Z0+Z1)/2,.2,H-1.12,Z1-Z0);}
  k.box(alt,0,.56,Z1+.1,W,1.12,.2);k.box(siva,0,(1.12+H)/2,Z1+.1,W,H-1.12,.2);
  // Boya çizgisi ve süpürgelik
  for(const [x,z,w,ry] of [[-W/2+.012,(Z0+Z1)/2,Z1-Z0,pi/2],[W/2-.012,(Z0+Z1)/2,Z1-Z0,pi/2]]){k.alt(x,0,z,ry).box(m.pencereAhsap,0,1.12,0,w,.035,.02,0,0,0,{yatay:true});k.alt(x,0,z,ry).box(m.pencereAhsap,0,.07,0,w,.14,.03,0,0,0,{yatay:true});}
  for(const [a,b] of [[-W/2,kx-.58],[kx+.58,W/2]]){k.box(m.pencereAhsap,(a+b)/2,.07,Z0+.012,b-a,.14,.03,0,0,0,{yatay:true});if(a<0){k.box(m.pencereAhsap,(a+pen.x-pen.w/2-.1)/2,1.12,Z0+.01,pen.x-pen.w/2-.1-a,.035,.02,0,0,0,{yatay:true});k.box(m.pencereAhsap,(pen.x+pen.w/2+.1+b)/2,1.12,Z0+.01,b-pen.x-pen.w/2-.1,.035,.02,0,0,0,{yatay:true});}else k.box(m.pencereAhsap,(a+b)/2,1.12,Z0+.01,b-a,.035,.02,0,0,0,{yatay:true});}
  await nefes();
  // --- Pencere: demirli, arkasında yağmur ve uzakta bir ışık ---
  {
    const {x,y,w,h}=pen,a=m.pencereAhsap;for(const s of [-1,1])k.box(a,x+s*(w/2+.045),y,Z0+.01,.11,h+.2,.12);k.box(a,x,y+h/2+.05,Z0+.01,w+.26,.11,.13,0,0,0,{yatay:true});k.box(a,x,y-h/2-.05,Z0+.06,w+.34,.07,.26,0,0,0,{yatay:true});
    k.box(a,x,y,Z0-.09,.05,h,.05);for(const q of [-.22,.22])k.box(a,x,y+q*h*1.0,Z0-.09,w,.036,.04,0,0,0,{yatay:true});for(let i=0;i<5;i++)k.cyl(m.koyuDemir,x-w/2+.12+i*(w-.24)/4,y,Z0-.16,.010,.010,h,8);
    const cam=new T.Mesh(new T.PlaneGeometry(w,h),registerMat(yagmurluCamMateryali(uniforms)));cam.position.set(x,y,Z0-.07);cam.renderOrder=4;kok.add(cam);
    const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d',{willReadFrequently:true}),g=q.createLinearGradient(0,0,0,512);g.addColorStop(0,'#0b131d');g.addColorStop(.6,'#152231');g.addColorStop(1,'#0a0d11');q.fillStyle=g;q.fillRect(0,0,512,512);
    q.fillStyle='#070b10';q.beginPath();q.moveTo(0,360);for(let i=0;i<=16;i++)q.lineTo(i*32,340-26*Math.sin(i*.8)-14*r());q.lineTo(512,512);q.lineTo(0,512);q.fill();for(const [ex,ey,ew,eh] of [[60,330,130,110],[250,300,150,150],[410,340,120,110]]){q.fillStyle='#0a0f15';q.fillRect(ex,ey,ew,eh);q.beginPath();q.moveTo(ex-12,ey);q.lineTo(ex+ew/2,ey-44);q.lineTo(ex+ew+12,ey);q.fill();}
    q.fillStyle='rgba(255,176,90,.85)';q.fillRect(300,352,20,28);const e=q.createRadialGradient(310,366,2,310,366,70);e.addColorStop(0,'rgba(255,170,80,.4)');e.addColorStop(1,'rgba(255,170,80,0)');q.fillStyle=e;q.fillRect(230,290,160,160);
    const o=new T.Mesh(new T.PlaneGeometry(3.4,3.4),registerMat(new T.MeshBasicMaterial({map:registerTex(new T.CanvasTexture(c),true),fog:false})));o.position.set(x-.1,1.8,Z0-2.2);kok.add(o);
  }
  // --- Kapı: kasası sabit, kanadı döner ---
  const kapi=new T.Group();kapi.position.set(kx-.46,0,Z0-.06);kok.add(kapi);
  {
    const a=m.pencereAhsap;for(const s of [-1,1])k.box(a,kx+s*.54,1.09,Z0+.01,.12,2.18,.14);k.box(a,kx,2.18,Z0+.01,1.26,.13,.15,0,0,0,{yatay:true});k.box(m.kesmeTas,kx,-.005,Z0-.12,1.0,.05,.34);
    const q=kitKur({scene:kapi,modeller:{koy(){},tak(){}},isikHavuz:{ekle:l=>l},duvarlar:[]}),e=q.kit();for(let i=0;i<5;i++)e.box(m.kapiAhsap,.092+i*.184,1.04,0,.181,2.07,.045,0,0,0,{tile:1.4,uOff:i*.31});
    for(const y of [.28,1.04,1.80])e.box(m.kapiAhsap,.46,y,.032,.90,.11,.028,0,0,0,{yatay:true});for(const y of [.28,1.80]){e.box(m.koyuDemir,.24,y,.050,.46,.036,.008);e.cyl(m.koyuDemir,0,y,.03,.014,.014,.11,10);}
    e.torna(m.pirinc,.83,1.06,.03,[[0,0],[.026,.0]]);e.box(m.pirinc,.83,1.06,.034,.04,.17,.010);e.cyl(m.pirinc,.80,1.09,.075,.010,.010,.12,12,0,0,pi/2);e.cyl(m.pirinc,.84,1.09,.055,.009,.009,.05,10,pi/2);q.bitir();
    // Eşiğin ardı: karanlık koridor, sis gibi mavi bir ışık
    const kar=registerMat(new T.MeshBasicMaterial({color:0x05070a,fog:false})),o=new T.Mesh(new T.PlaneGeometry(1.6,2.6),kar);o.position.set(kx,1.2,Z0-1.7);kok.add(o);for(const s of [-1,1])k.box(siva,kx+s*.72,1.2,Z0-1.0,.1,2.5,1.5);k.box(m.zeminMese,kx,-.05,Z0-1.0,1.5,.1,1.6);k.box(siva,kx,2.4,Z0-1.0,1.6,.1,1.6);
  }
  await nefes();
  // --- Masa ---
  const M1=m.masaMese;
  k.box(M1,0,MY-.035,MZ,MGEN,.07,MDER,0,0,0,{yatay:true,pah:.010,tile:1.35});k.box(M1,0,MY-.10,MZ,MGEN-.14,.09,MDER-.12,0,0,0,{yatay:true});
  for(const s of [-1,1]){k.box(M1,s*(MGEN/2-.24),.36,MZ,.40,.70,MDER-.20);for(const y of [.17,.40,.62]){k.box(M1,s*(MGEN/2-.24),y,MDER-.085,.34,.19,.03,0,0,0,{yatay:true});k.box(m.pirinc,s*(MGEN/2-.24),y,MDER-.060,.11,.014,.018);}}
  k.box(m.lambri,0,.42,.12,MGEN-.8,.58,.04);
  // Soldaki keçeli tepsi, sağdaki kutu ve kapağı
  const kutuYap=(b,d,ic,kapak=false)=>{const [x0,z0]=masadan(b.x,b.y),w=b.w*PX,l=b.h*PX,x=x0+w/2,z=z0+l/2,h=kapak?.018:.040,q=.014;k.box(ic,x,MY+.004,z,w-.01,.006,l-.01,0,0,0,{pah:0});for(const s of [-1,1]){k.box(d,x+s*(w/2-q/2),MY+h/2,z,q,h,l);k.box(d,x,MY+h/2,z+s*(l/2-q/2),w-2*q,h,q,0,0,0,{yatay:true});}};
  const kece=registerMat(m.kumas.clone());kece.color.set(0x3f7a4c);const astar=registerMat(m.kumas.clone());astar.color.set(0x8a8174);
  kutuYap(MASA.tepsi,m.dolap,kece);kutuYap(MASA.kutu[0],m.dolap,astar);kutuYap(MASA.kutu[1],m.dolap,astar,true);
  {const [x,z]=masadan(MASA.kutu[0].x+MASA.kutu[0].w/2,(MASA.kutu[1].y+MASA.kutu[1].h+MASA.kutu[0].y)/2);for(const s of [-1,1])k.cyl(m.pirinc,x+s*.14,MY+.012,z,.007,.007,.07,10,0,0,pi/2);}
  // Masanın üstündekiler: gaz lambası, hokka, kalem, evrak iğnesi, tütün tablası
  {
    const [lx,lz]=masadan(MASA.lamba.x+18,MASA.lamba.y+66);
    k.model('vintage_oil_lamp',lx,MY,lz,.4,.95);
    const [hx,hz]=masadan(1395,58);k.torna(m.murekkepCam,hx,MY,hz,[[0,0],[.034,0],[.038,.014],[.034,.048],[.019,.055],[.019,.065],[0,.065]]);k.torna(m.pirinc,hx,MY+.063,hz,[[0,0],[.021,0],[.021,.012],[.010,.020],[0,.020]]);
    const [kx2,kz2]=masadan(1215,45);k.alt(kx2,MY+.009,kz2,.06).cyl(m.masaMese,0,0,0,.0052,.0068,.19,12,0,0,pi/2);k.alt(kx2,MY+.009,kz2,.06).cyl(m.pirinc,.108,0,0,.0012,.0050,.030,10,0,0,-pi/2);
  }
  {const [dx,dz]=masadan(1440,815),e=k.alt(dx,MY,dz,-.16);e.box(m.kitapKahve,0,.012,0,.30,.022,.21,0,0,0,{pah:.004});e.box(m.kagit,.004,.028,0,.288,.012,.198,0,0,0,{pah:0});e.box(m.kitapBordo,0,.038,0,.30,.009,.21,0,0,0,{pah:.003});e.box(m.kemer,.085,.0435,0,.020,.0035,.214,0,0,0,{pah:0});}
  await nefes();
  // --- Sandalyeler ---
  k.model('painted_wooden_chair_02',SANDALYE.x,0,SANDALYE.z-.03,0,1.0);k.model('GreenChair_01',.10,0,2.18,pi+.12,1);
  // --- Duvarlar: tabela, harita, saat, dolap, kitaplık, soba, askı ---
  k.batch(new T.PlaneGeometry(1.0,.21),tabelaUret('MÜFETTİŞLİK',{stil:'pirinc',genislik:900,yukseklik:190}),kx,2.47,Z0+.016);
  {const hx=.02,hy=1.92;k.box(m.pencereAhsap,hx,hy+.46,Z0+.03,.92,.035,.035,0,0,0,{yatay:true});k.box(m.pencereAhsap,hx,hy-.46,Z0+.03,.92,.035,.035,0,0,0,{yatay:true});k.batch(new T.PlaneGeometry(.86,.90),m.harita,hx,hy,Z0+.03);}
  {const e=k.alt(-W/2+.24,0,-1.55,pi/2);e.box(m.dolap,0,.95,0,1.25,1.9,.44,0,0,0,{pah:.012});for(const s of [-1,1]){e.box(M1,s*.31,1.0,.225,.56,1.66,.025);e.box(m.pirinc,s*.06,1.0,.245,.018,.12,.02);for(const y of [.55,1.42])e.box(M1,s*.31,y,.243,.42,.62,.016,0,0,0,{pah:.007});}e.box(M1,0,1.94,.02,1.35,.06,.5,0,0,0,{yatay:true});for(let i=0;i<5;i++)e.box(m.kagit,-.3+(r()-.5)*.03,1.985+i*.020,0,.34,.018,.26,0,(r()-.5)*.25);e.model('vintage_suitcase',.30,1.97,.0,.06,.8,{parca:0});}
  {const e=k.alt(W/2-.20,0,-1.15,-pi/2),cl=[m.kitapBordo,m.kitapKahve,m.kitapYesil,m.kitapLacivert];for(const s of [-1,1])e.box(M1,s*.72,1.0,0,.04,2.0,.32);for(const y of [.06,.50,.92,1.34,1.76,2.0])e.box(M1,0,y,0,1.46,.032,.32,0,0,0,{yatay:true});e.box(m.lambri,0,1.0,-.15,1.44,1.96,.02);
    for(const y of [.08,.52,.94,1.36]){let x=-.68;while(x<.60){if(r()<.12){x+=.06+r()*.1;continue;}const w=.026+r()*.038,h=.22+r()*.12;e.box(cl[Math.floor(r()*4)],x+w/2,y+h/2,.0,w-.002,h,.20,0,0,0,{pah:.004});x+=w;}}e.model('brass_candleholders',.3,1.78,.0,.4,.40);e.model('ceramic_pot',-.40,1.78,.0,0,.55);}
  {const e=k.alt(-W/2+.62,0,1.35,pi/2);e.cyl(m.koyuDemir,0,.55,0,.22,.25,.78,24);e.cyl(m.koyuDemir,0,.13,0,.27,.27,.06,24);for(let i=0;i<4;i++)e.cyl(m.koyuDemir,.18*Math.cos(i*pi/2+.7),.06,.18*Math.sin(i*pi/2+.7),.016,.012,.14,8);e.torna(m.koyuDemir,0,.94,0,[[.25,0],[.25,.03],[.12,.07],[0,.08]]);e.cyl(m.koyuDemir,0,1.9,-.02,.062,.062,2.2,16);e.box(m.koyuDemir,0,.52,.235,.17,.19,.03,0,0,0,{pah:.008});e.halka(m.pirinc,.055,.52,.262,.012,.003,0);k.model('brass_pot_01',-W/2+.62,1.01,1.35,.3,.8);}
  {const e=k.alt(2.05,0,Z0+.03,0);e.box(M1,0,1.72,.0,.80,.09,.03,0,0,0,{yatay:true});for(const x of [-.28,0,.28])e.buk(m.pirinc,[[x,1.72,.02],[x,1.69,.08],[x,1.75,.10]],.006,8);
    const g=new T.CylinderGeometry(.12,.25,1.02,30,14,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),y=p.getY(i),q=1+.10*Math.sin(a*7+1)*(.5-y)+.05*Math.sin(a*13);p.setXYZ(i,p.getX(i)*q*1.15,y,p.getZ(i)*q*.5);}g.computeVertexNormals();const o=new T.Mesh(g,registerMat(Object.assign(m.kumas.clone(),{side:T.DoubleSide,color:new T.Color(0x6a6052)})));o.position.set(2.05-.28,1.18,Z0+.17);o.castShadow=o.receiveShadow=true;kok.add(o);}
  k.model('vintage_telephone_wall_clock',-.72,1.72,Z0+.10,0,1);
  k.model('wooden_stool_02',2.25,0,.95,.5,1);k.model('wooden_bucket_01',-1.92,0,2.0,.3,.8);
  for(let i=0;i<14;i++){const x=(r()-.5)*4.4,z=Z0+.6+r()*4.6;if(Math.abs(x)<1.2&&z>-.9&&z<2)continue;k.box(m.kagit,x,.006+i*.0003,z,.20,.0015,.28,0,r()*3,0,{pah:0});}
  await nefes();
  // --- Asılı lamba: sorgunun ışığı. Zinciri tavandan iner, siperi ışığı masaya ve sandalyeye toplar ---
  const asili=new T.Group();asili.position.set(0,H-.18,LZ);kok.add(asili);
  const AY=-.80; // siperin sarkma boyu
  {
    const q=kitKur({scene:asili,modeller:{koy(){},tak(){}},isikHavuz:{ekle:l=>l},duvarlar:[]}),e=q.kit();for(let i=0;i<14;i++)e.halka(m.koyuDemir,0,-.02-i*.044,0,.016,.0032,0,(i%2)*pi/2);
    e.torna(m.koyuDemir,0,AY+.06,0,[[0,.14],[.03,.135],[.036,.07],[.05,.05],[0,.05]]);q.bitir();
    const sip=new T.Mesh(new T.LatheGeometry([[.05,.115],[.07,.105],[.15,.055],[.225,-.015],[.232,-.022]].map(a=>new T.Vector2(...a)),44),registerMat(Object.assign(m.koyuDemir.clone(),{side:T.DoubleSide,color:new T.Color(0x3c5546)})));sip.position.y=AY;asili.add(sip);
    const ic=new T.Mesh(new T.LatheGeometry([[.048,.108],[.146,.049],[.222,-.020]].map(a=>new T.Vector2(...a)),40),registerMat(new T.MeshStandardMaterial({color:0xd8ccb0,roughness:.5,side:T.BackSide,emissive:0xffc070,emissiveIntensity:.9})));ic.position.y=AY-.002;asili.add(ic);
    const amp=new T.Mesh(new T.SphereGeometry(.030,18,14),registerMat(new T.MeshBasicMaterial({color:new T.Color(5.2,3.7,1.9)})));amp.position.y=AY+.018;asili.add(amp);amp.name='ampul';asili.userData={amp,ic};
  }
  kk.bitir();
  // --- Işıklar ---
  const [lx,lz]=masadan(MASA.lamba.x+18,MASA.lamba.y+66),L=(renk,guc,erim,x,y,z,kat=1)=>{const l=new T.PointLight(renk,guc,erim,1.7);l.position.set(x,y,z);kok.add(l);havuz.ekle(l,null,true,kat);return l;};
  const gaz=L(0xff9a48,.62,2.4,lx+.03,MY+.34,lz-.02,1),ay=L(0x6f93bd,2.4,4.4,pen.x,1.9,Z0+.55,2),dolgu=L(0xffb878,2.4,6.0,.2,2.2,1.7),arka=L(0xffb070,2.6,4.6,1.5,2.2,-2.1) ,yuzI=L(0xffc490,1.5,2.9,-.62,1.42,.34,2),koridor=L(0x7f9cc0,0,3.2,kx,1.9,Z0-.7,2);
  const alevE=alev(kok,registerMat,m.akis,uniforms.uTime,lx,MY+.112,lz,.030,.075,.030);
  await modeller.kur(nefes,ilerle);
  // Tebeşir çizgisi
  let isik=1,titre=1,kapiAc=0,kapiHedef=0,sal=0;
  const S={
    kok,kapi,asili,
    /** 0: karanlık, 1: normal */
    isikAyar(v){isik=v;},titreme:true,
    kapiyi(v){kapiHedef=v;},get kapiAcik(){return kapiAc;},
    salla(v=1){sal=Math.max(sal,v);},
    lambaYeri:new V(OX,H-.18+AY,LZ),
    update(t,dt){
      titre=S.titreme?1+.018*Math.sin(t*9.1)+.013*Math.sin(t*23.7)-(Math.sin(t*.61)>.985?.35*Math.abs(Math.sin(t*41)):0):1;
      sal=Math.max(0,sal-dt*.10);const a=(.006+.05*sal)*Math.sin(t*1.75),b=(.004+.03*sal)*Math.sin(t*1.41+1);asili.rotation.set(b,0,a);
      const g=isik*titre;spot.color.setHex(0xffc27c);spot.intensity=8*g;spot.distance=7.5;spot.angle=1.16;spot.penumbra=.62;spot.decay=1.55;
      spot.position.set(OX-Math.sin(a)*AY*-1,H-.18+AY*Math.cos(a)-.02,LZ+Math.sin(b)*AY*-1);spot.target.position.set(OX+.9*a,.2,-.10-.9*b);spot.target.updateMatrixWorld();
      asili.userData.amp.material.color.setRGB(5.2*g+.05,3.7*g+.04,1.9*g+.03);asili.userData.ic.material.emissiveIntensity=.9*g;
      gaz.intensity=.62*(.35+.65*isik)*(1+.10*Math.sin(t*7.3)+.06*Math.sin(t*17));alevE.material.uniforms.power.value=.35+.65*isik;dolgu.intensity=2.4*g;arka.intensity=2.6*g;yuzI.intensity=.75*g;ay.intensity=2.4*(1+.7*(1-isik));
      kapiAc+=(kapiHedef-kapiAc)*Math.min(1,dt*(kapiHedef?2.6:3.6));kapi.rotation.y=-1.62*kapiAc;koridor.intensity=2.2*kapiAc;
    }
  };
  return S;
}
