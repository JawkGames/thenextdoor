import * as T from 'three';
import {zar} from '../../koy3d/geometri.js';
import {gorselYolu} from '../../platform/gorseller.js';
import {eskiKagit} from '../nesneler.js';
import {OX,MY} from '../olcu.js';
import {YAN,yanda} from './yer.js';
import {pi,YAZI,tuvalYuz,sigan,cayKur} from './ortak.js';
import {radyoKur,RADYO_DUGMELER} from './radyo.js';
import {tupluKur} from './tuplu.js';
import {telefonKur} from './telefon.js';

// Masanın sola dönen kolu: giriş ekranı ve oyun içi menü burada durur. Her seçenek masadaki bir alettir.
// Yerel düzen: X ekranın sağı, Z oyuncuya doğru, y=0 masa üstü.
const V=T.Vector3,GX=2.36,GZ=.83,CX=YAN.x,CZ=YAN.z,LX=.86,LZ=.24,LY=1.01; // tabla ve üstündeki lamba
/** Aletlerin yeri: [x,z,dönüş] */
const YER={radyo:[-.60,-.20,.10],goruntu:[.06,-.20,-.04],yeni:[.60,.02,-.22],devam:[.10,.215,.07],kontrol:[-.46,.215,.12],kaynak:[.30,-1.05,0],cikis:[1.02,-.18,-.3]};
const KY=.20; // duvar dibindeki alçak dolabın masa üstünden yüksekliği

/** Kameranın bu yandaki durakları (dunya.js DURAK ile aynı biçim) */
const bak=(goz,hedef,fov,en,oyna=.02)=>({p:yanda(...goz),h:yanda(...hedef),fov,en,oyna});
export const YAN_DURAK={
  yan:{p:[.40,1.60,1.40],h:[-1.75,1.17,1.10],fov:45,en:1.02,oyna:.10},
  radyo:bak([-.60+.05,.33,.72],[-.595,.155,-.12],33,.29),
  goruntu:bak([.02,.30,.56],[.012,.165,-.05],33,.185),
  kontrol:bak([-.44,.66,.52],[-.455,0,.23],36,.16),
  kaynak:bak([.30,.70,-.02],[.30,.38,-1.0],34,.34)
};

export function yanMasaKur({kk,kok,lib,modeller,havuz}){
  const {mats:m,registerMat,registerTex}=lib,r=zar(4307),e=kk.kit(CX,CZ,pi/2,MY),M1=m.masaMese,oynar=new T.Group();
  oynar.position.set(CX,MY,CZ);oynar.rotation.y=pi/2;kok.add(oynar);
  const mal=(a,o)=>registerMat(new T.MeshStandardMaterial({roughness:.8,...o,map:a.t}));
  const yuz=(w,h,boya,o={})=>{const a=tuvalYuz(registerTex,w,h,boya);a.ciz();return mal(a,o);};

  // --- Tabla ve gövdesi ---
  e.box(M1,0,-.035,0,GX,.07,GZ,0,0,0,{yatay:true,pah:.010,tile:1.35});e.box(M1,0,-.10,0,GX-.10,.09,GZ-.10,0,0,0,{yatay:true});
  for(const s of [-1,1]){e.box(M1,s*(GX/2-.26),-.44,0,.44,.70,GZ-.14);for(const y of [-.63,-.40,-.18]){e.box(M1,s*(GX/2-.26),y,GZ/2-.055,.38,.19,.03,0,0,0,{yatay:true});e.box(m.pirinc,s*(GX/2-.26),y,GZ/2-.034,.11,.014,.018);}}
  // Kösele altlık: orta aletlerin altında
  const altlik=registerMat(m.deri.clone());e.box(altlik,-.05,.0018,.17,1.14,.0036,.42,0,0,0,{yatay:true,pah:.001,tile:.8});for(const s of [-1,1])e.box(m.kemer,-.05+s*.555,.0025,.17,.035,.0042,.42,0,0,0,{pah:.001});

  // --- Duvar dibi: alçak dolap, üstünde telsiz, kart dolabı, mikroskop ---
  const kz=-1.05,ky=KY;e.box(m.dolap,0,ky-.5+.0,kz,2.30,.99,.36,0,0,0,{pah:.01});e.box(M1,0,ky-.012,kz+.01,2.38,.035,.42,0,0,0,{yatay:true,pah:.006});
  for(let i=0;i<4;i++){const x=-.86+i*.573;e.box(M1,x,ky-.47,kz+.185,.53,.80,.022,0,0,0,{pah:.006});e.box(m.pirinc,x+(i%2?-.20:.20),ky-.42,kz+.202,.016,.10,.016);}
  e.model('vintage_radio_transceiver',-.66,ky+.006,kz+.02,.10,1.0);
  e.model('vintage_wooden_drawer_01',YER.kaynak[0],ky+.006,kz,0,.36);
  e.model('vintage_microscope',.93,ky+.006,kz+.03,-.5,.82);
  e.model('vintage_binocular',.70,ky+.006,kz+.08,.6,1);
  e.model('book_encyclopedia_set_01',-.17,ky+.006,kz-.02,0,.82);
  e.model('wooden_military_crate',-1.0,ky+.006,kz-.02,pi/2,.30);

  // --- Masadakiler: sabit süs eşyası ---
  e.model('alarm_clock_01',-.985,0,-.17,.35,1);e.model('Camera_01',-.94,0,.17,.30,1);
  e.model('signal_flashlight',-1.09,0,.30,.5,.9);e.model('vintage_pocket_watch',.80,0,.30,.3,1);e.model('round_spectacles',-.20,.004,.33,.35,1);
  cayKur({k:e,lib,grup:oynar,x:-.205,z:.10});
  { // kâğıt desteleri, zarflar, iple bağlı dosya
    const d=[[.98,.20,.32,.24,.05,.4],[.93,-.02,.20,.27,.026,-.18],[-.98,.055,.17,.10,.010,.25]];
    for(const [x,z,w,l,h,a] of d){const q=e.alt(x,0,z,a),n=Math.max(2,Math.round(h/.006));for(let i=0;i<n;i++)q.box(i%4===3?m.kitapKahve:m.kagit,(r()-.5)*.012,.003+i*h/n,(r()-.5)*.012,w-r()*.01,h/n,l-r()*.01,0,(r()-.5)*.07,0,{pah:0});}
    const q=e.alt(.98,0,.20,.4);for(const s of [0,1])q.box(m.ip,0,.053,0,s?.33:.006,.004,s?.006:.25,0,0,0,{pah:0});
    for(let i=0;i<7;i++){const g=new T.CylinderGeometry(.0052,.0052,.011,12);e.batch(g,m.pirinc,.74+r()*.05,.0052,.205+r()*.05,pi/2,0,r()*3);} // boş kovanlar: ilk davadan
  }
  { // kalemlik
    const x=.335,z=-.10;e.torna(m.koyuDemir,x,0,z,[[0,.003],[.031,.003],[.033,.006],[.033,.092],[.036,.095],[.032,.095],[.030,.008],[0,.006]]);
    for(let i=0;i<6;i++){const a=i*1.05+.3,k=.010+.008*r();e.cyl([m.masaMese,m.kitapYesil,m.kirmiziRaptiye][i%3],x+Math.cos(a)*k,.092+.008*r(),z+Math.sin(a)*k,.0032,.0032,.165,8,Math.sin(a)*.16,0,-Math.cos(a)*.16);}
  }
  const resim=ad=>registerMat(new T.MeshStandardMaterial({map:registerTex(new T.TextureLoader().load(gorselYolu(ad)),true),roughness:.42,color:0xd8c8a8}));
  // --- Banker lambası ---
  const lg=new T.Group();lg.position.set(YER.cikis[0],0,YER.cikis[1]);lg.rotation.y=YER.cikis[2];oynar.add(lg);
  const koy=(geo,mt,x=0,y=0,z=0,rx=0,ry=0,rz=0,ana=lg)=>{const o=new T.Mesh(geo,mt);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=!mt.transparent;o.receiveShadow=true;ana.add(o);return o;};
  koy(new T.LatheGeometry([[0,0],[.082,0],[.084,.006],[.078,.014],[.050,.022],[.022,.030],[.013,.044],[.011,.07],[.0095,.28],[.012,.30],[0,.302]].map(a=>new T.Vector2(...a)),44),m.pirinc);
  const yesil=registerMat(new T.MeshPhysicalMaterial({color:0x0e5a34,roughness:.12,clearcoat:1,envMapIntensity:1.3,emissive:0x0f6b38,emissiveIntensity:.55,side:T.DoubleSide})),beyaz=registerMat(new T.MeshStandardMaterial({color:0xfff1cf,emissive:0xffd58a,emissiveIntensity:.8,side:T.BackSide}));
  const sg=new T.CylinderGeometry(.060,.060,.245,30,1,true,0,pi);sg.rotateZ(pi/2);sg.scale(1,.82,1.12);const siper=koy(sg,yesil,0,.288,.028,.30);const ig=sg.clone();ig.scale(.97,.95,.95);koy(ig,beyaz,0,.288,.028,.30);
  for(const s of [-1,1])koy(new T.SphereGeometry(.0085,14,10),m.pirinc,s*.126,.300,.028);koy(new T.CylinderGeometry(.0045,.0045,.250,10),m.pirinc,0,.300,.028,0,0,pi/2);siper.castShadow=true;
  const zincir=new T.Group();zincir.position.set(.075,.272,.06);lg.add(zincir);for(let i=0;i<11;i++)koy(new T.SphereGeometry(.0021,8,6),m.pirinc,0,-i*.0068,0,0,0,0,zincir);koy(new T.SphereGeometry(.0052,12,10),m.pirinc,0,-.079,0,0,0,0,zincir);

  { // Çerçeveli fotoğraf: iki arkadaş, yangından önce
    const g=new T.Group();g.position.set(-.235,.001,-.20);g.rotation.y=.10;oynar.add(g);const c=new T.Group();c.rotation.x=-.20;g.add(c);
    koy(new T.BoxGeometry(.166,.182,.010),m.kitapKahve,0,.091,-.007,0,0,0,c);for(const s of [-1,1]){koy(new T.BoxGeometry(.014,.190,.016),M1,s*.080,.093,0,0,0,0,c);koy(new T.BoxGeometry(.174,.014,.016),M1,0,.093+s*.090,0,0,0,0,c);}
    koy(new T.PlaneGeometry(.148,.162),resim('arayuz/iki-arkadas'),0,.093,-.0010,0,0,0,c);koy(new T.BoxGeometry(.05,.15,.005),m.kitapKahve,0,.072,-.045,.40,0,0,c);
  }
  // --- Aletler ---
  const radyo=radyoKur({lib}),goruntu=tupluKur({lib}),telefon=telefonKur({lib});
  for(const [ad,o] of [['radyo',radyo],['goruntu',goruntu],['yeni',telefon]]){const [x,z,a]=YER[ad];o.g.position.set(x,0,z);o.g.rotation.y=a;oynar.add(o.g);}

  // Dosya: süren soruşturma. Üstünde ataçlı fotoğraf, mühür ve ip
  const dosya=new T.Group();dosya.position.set(YER.devam[0],.0036,YER.devam[1]);dosya.rotation.y=YER.devam[2];oynar.add(dosya);
  const karton=yuz(1024,768,(q,w,h)=>{eskiKagit(q,w,h,'#a98652',9);q.strokeStyle='rgba(60,36,12,.7)';q.lineWidth=5;q.strokeRect(34,34,w-68,h-68);q.fillStyle='#2a190b';q.textAlign='center';q.font=`700 54px ${YAZI}`;q.fillText('T.C. DAHİLİYE VEKÂLETİ',w*.60,128);q.font=`700 92px ${YAZI}`;q.fillText('SARIKUYU',w*.60,262);q.font=`700 50px ${YAZI}`;q.fillText('Dosya No: 43/7',w*.60,342);q.fillText('1943',w*.60,408);
    q.save();q.translate(w*.66,h*.75);q.rotate(-.13);q.strokeStyle=q.fillStyle='rgba(150,26,16,.88)';q.lineWidth=9;q.strokeRect(-210,-62,420,124);q.font=`700 84px ${YAZI}`;q.fillText('AÇIK',0,29);q.restore();});
  koy(new T.BoxGeometry(.335,.004,.250),m.kitapKahve,0,.002,0,0,0,0,dosya);for(let i=0;i<6;i++)koy(new T.BoxGeometry(.318-.004*r(),.0024,.236),m.kagit,(r()-.5)*.008,.0055+i*.0027,(r()-.5)*.006,0,(r()-.5)*.05,0,dosya);
  koy(new T.BoxGeometry(.335,.003,.250),m.kitapKahve,0,.0235,0,0,0,0,dosya);koy(new T.PlaneGeometry(.333,.248),karton,0,.0253,0,-pi/2,0,0,dosya);
  koy(new T.PlaneGeometry(.082,.100),resim('portre/arif'),-.108,.0275,-.040,-pi/2,0,.10,dosya);koy(new T.BoxGeometry(.090,.0008,.108),m.kagit,-.108,.0264,-.040,0,.10,0,dosya);koy(new T.TorusGeometry(.008,.0011,6,18),m.koyuDemir,-.108,.0285,-.094,pi/2,0,0,dosya).scale.set(.6,1.5,1);
  duvarKur(resim); // duvardaki soruşturma: harita, köylülerin fotoğrafları, kırmızı ip
  koy(new T.BoxGeometry(.005,.003,.262),m.ip,.150,.0262,0,0,.02,0,dosya);

  // Sıkıştırmalı altlık: tuşlar
  const [cx,cz,ca]=YER.kontrol;e.model('clipboard',cx,.004,cz,ca,1);
  const tuslar=yuz(720,1010,(q,w,h)=>{eskiKagit(q,w,h,'#d6c8a2',5);q.fillStyle='#20160d';q.textAlign='center';q.font=`700 58px ${YAZI}`;q.fillText('KONTROLLER',w/2,120);q.fillRect(80,146,w-160,4);
    const l=[['MASADA',null],['Tıkla','köylüyü çağır'],['Sürükle','kart, taş taşı'],['Esc','menü'],['O','tam ekran'],['KÖYDE',null],['W A S D','yürü'],['Shift','yavaş yürü'],['Fare','bak'],['E','al, konuş, aç'],['F','fener'],['Q','geçmişe bak'],['J / Tab','defter']];
    let y=206;for(const [a,b] of l){if(!b){q.textAlign='left';q.fillStyle='#8a2015';q.font=`700 38px ${YAZI}`;q.fillText(a,80,y+6);y+=58;}else{q.fillStyle='#20160d';q.textAlign='left';q.font=`700 38px ${YAZI}`;q.fillText(a,80,y);q.font=`400 36px ${YAZI}`;q.textAlign='right';q.fillText(b,w-80,y);y+=57;}}});
  koy(new T.PlaneGeometry(.192,.269),tuslar,cx,.0125,cz+.018,-pi/2,0,ca,oynar);

  // --- Küçük ipli etiketler: aletin adı üstünde yazar ---
  const etiket=(x,y,z,yazi,ry=0,rx=-.42,w=.145)=>{const p=yuz(420,132,(q,W,H)=>{eskiKagit(q,W,H,'#d9c89c',yazi.length);q.fillStyle='#1d130a';q.textAlign='center';q.textBaseline='middle';sigan(q,yazi,W-84,66);q.fillText(yazi,W/2+14,H/2+4);q.fillStyle='#3a2411';q.beginPath();q.arc(24,H/2,8,0,7);q.fill();});const g=new T.Group();g.position.set(x,y,z);g.rotation.set(0,ry,0);oynar.add(g);const o=koy(new T.PlaneGeometry(w,w*.314),p,0,w*.13,0,rx,0,0,g);o.material.side=T.DoubleSide;return g;};
  const etiketler=[etiket(-.60+.02,0,-.040,'SES',.10),etiket(.055,0,-.008,'GÖRÜNTÜ',-.04),etiket(.62,0,.170,'YENİ DAVA',-.2)];

  // --- Tavandan sarkan iki levha: üstte oyunun adı, altta seçili olan ---
  const levha=new T.Group(),alt=new T.Group();levha.add(alt);oynar.add(levha);
  const lw=.80,lh=.196,th=.262,levhaYuz=tuvalYuz(registerTex,1280,314,(q,w,h,ad='',alt='')=>{
    q.fillStyle='#20281f';q.fillRect(0,0,w,h);const k=zar(77);for(let i=0;i<900;i++){q.fillStyle=`rgba(${k()<.5?'10,14,9':'120,126,96'},${.03+.07*k()})`;q.fillRect(k()*w,k()*h,20+k()*160,1+k()*2);}
    q.strokeStyle='#b8975a';q.lineWidth=7;q.strokeRect(20,20,w-40,h-40);q.lineWidth=2;q.strokeRect(33,33,w-66,h-66);
    q.textAlign='center';q.textBaseline='middle';q.fillStyle='#f0dcae';sigan(q,ad,w-150,alt?122:140);q.fillText(ad,w/2,alt?128:h/2+6);if(alt){q.fillStyle='#cdbb8e';sigan(q,alt,w-120,56,9,400);q.fillText(alt,w/2,232);}
  });levhaYuz.ciz();
  const zincirler=(ana,y0,n)=>{for(const s of [-1,1])for(let i=0;i<n;i++)koy(new T.TorusGeometry(.0095,.0021,6,14),m.koyuDemir,s*(lw/2-.07),y0+i*.0255,-.010,0,(i%2)*pi/2,0,ana);};
  const bt=registerTex(new T.TextureLoader().load(gorselYolu('arayuz/baslik')),true),koyuTahta=registerMat(m.kapiAhsap.clone());koyuTahta.color.set(0x3a2a1e);
  koy(new T.BoxGeometry(lw+.05,th,.026),koyuTahta,0,-th/2,-.0145,0,0,0,levha);koy(new T.PlaneGeometry(lw-.02,(lw-.02)*.3175),registerMat(new T.MeshStandardMaterial({map:bt,transparent:true,roughness:.8,emissive:0xffd2a0,emissiveMap:bt,emissiveIntensity:.42,color:0xffe9cc})),0,-th/2,.001,0,0,0,levha).castShadow=false;zincirler(levha,.012,24);
  alt.position.y=-th-.062;koy(new T.BoxGeometry(lw+.02,lh+.03,.022),m.kapiAhsap,0,-lh/2,-.0125,0,0,0,alt);
  koy(new T.PlaneGeometry(lw-.02,lh),registerMat(new T.MeshStandardMaterial({map:levhaYuz.t,emissiveMap:levhaYuz.t,emissive:0xffe2b0,emissiveIntensity:.34,roughness:.72})),0,-lh/2,.0,0,0,0,alt);zincirler(alt,.018,2);

  // --- Sanayi lambası: bu masanın ışığı ---
  modeller.tak('hanging_industrial_lamp',oynar,g=>{g.position.set(LX,LY-.02,LZ);g.scale.setScalar(.78);});
  const ampul=koy(new T.SphereGeometry(.030,18,14),registerMat(new T.MeshBasicMaterial({color:new T.Color(5,3.6,1.9)})),LX,LY+.045,LZ,0,0,0,oynar);ampul.castShadow=false;

  function duvarKur(f){
    const DZ=-1.265+.012,d=e.alt(.25,0,DZ,0),w=1.56,h=.85,y=.93;
    const harita=yuz(2048,1112,haritaCiz,{roughness:.9});
    d.box(m.kitapKahve,0,y,-.004,w+.16,h+.16,.014,0,0,0,{pah:.002});for(const s of [-1,1]){d.box(M1,0,y+s*(h/2+.095),.004,w+.24,.036,.034,0,0,0,{yatay:true});d.box(M1,s*(w/2+.10),y,.004,.036,h+.19,.034);}
    const ag=new T.Group();ag.position.set(.25,0,DZ);oynar.add(ag);koy(new T.PlaneGeometry(w,h),harita,0,y,.0045,0,0,0,ag);
    const kisi=[['riza',-.62,.26,.05],['bekir',-.36,.30,-.06],['naciye',.60,.27,.07],['yusuf',.66,-.18,-.05],['emine',-.66,-.22,.06],['kadir',.30,-.30,-.04],['sultan',-.24,-.31,.03]],ig=[[-.02,.02],[.18,.10],[-.30,.02],[.34,-.06],[.04,-.14],[-.10,.17]];
    const igne=(x,y2,k=m.kirmiziRaptiye)=>{koy(new T.SphereGeometry(.0085,14,10),k,x,y+y2,.020,0,0,0,ag);koy(new T.CylinderGeometry(.0012,.0012,.014,6),m.pirinc,x,y+y2,.010,pi/2,0,0,ag);};
    const ipM=registerMat(new T.MeshStandardMaterial({color:0x9c1a12,roughness:.9})),ip=(a,b)=>{const o=new V((a[0]+b[0])/2,y+(a[1]+b[1])/2-.018,.021);koy(new T.TubeGeometry(new T.CatmullRomCurve3([new V(a[0],y+a[1],.020),o,new V(b[0],y+b[1],.020)]),18,.0016,5),ipM,0,0,0,0,0,0,ag);};
    kisi.forEach(([id,x,yy,a],i)=>{koy(new T.PlaneGeometry(.128,.156),registerMat(new T.MeshStandardMaterial({color:0xd8caa6,roughness:.8})),x,y+yy,.0085,0,0,a,ag).castShadow=true;koy(new T.PlaneGeometry(.112,.128),f('portre/'+id),x,y+yy+.006,.0092,0,0,a,ag);igne(x,yy+.068);ip([x,yy+.068],ig[i%ig.length]);});
    ig.forEach(([x,yy])=>igne(x,yy,m.kitapLacivert));ip(ig[0],ig[4]);ip(ig[1],ig[3]);
    // Not kâğıtları
    for(const [x,yy,a,yz] of [[-.02,.335,.04,'KİM ALKIŞLAMADI?'],[.02,-.355,-.05,'02.21 · KAPI KİLİTLİ']]){koy(new T.PlaneGeometry(.20,.075),yuz(512,192,(q,W,H)=>{eskiKagit(q,W,H,'#d8c48c',yz.length);q.fillStyle='#231509';q.textAlign='center';q.textBaseline='middle';let b=76;do q.font=`${b}px "Caveat","Marck Script",cursive`;while(q.measureText(yz).width>W-50&&--b>20);q.fillText(yz,W/2,H/2);}),x,y+yy,.011,0,0,a,ag);igne(x,yy+.028,m.pirinc);}
  }

  // --- Işıklar (havuza kayıtlı) ---
  const isik=(renk,guc,erim,x,y,z,kat)=>{const l=new T.PointLight(renk,guc,erim,1.7);l.position.set(...yanda(x,y,z));kok.add(l);havuz.ekle(l,null,true,kat);return l;};
  const vurgu=isik(0xffd9a0,0,1.5,0,.5,.3,5),banker=isik(0xffc87c,.55,1.5,YER.cikis[0]-.02,.20,YER.cikis[1]+.08,2),kadranI=isik(0xffa84c,.35,.9,YER.radyo[0]+.10,.20,YER.radyo[1]+.26,2),ekranI=isik(0x63ff9a,.30,.9,YER.goruntu[0]-.04,.17,YER.goruntu[1]+.30,2),duvarI=isik(0xffb878,1.5,3.0,.25,1.15,-.40,2);

  // --- Aletlerin kapladığı kutular: arayüz bunların üstüne görünmez düğme koyar ---
  const kutu=(x,y,z,w,h,d)=>[[x-w/2,y,z-d/2],[x+w/2,y+h,z+d/2]];
  const YUZ={
    yeni:{kutu:kutu(.60,0,.02,.27,.20,.22),odak:[.60,.12,.02]},devam:{kutu:kutu(.10,0,.215,.35,.03,.26),odak:[.10,.05,.215]},
    ses:{kutu:kutu(-.60,0,-.20,.50,.34,.22),odak:[-.60,.18,-.12]},goruntu:{kutu:kutu(.06,0,-.20,.37,.39,.30),odak:[.06,.18,-.10]},
    kontrol:{kutu:kutu(-.46,0,.225,.27,.03,.34),odak:[-.46,.04,.22]},kaynak:{kutu:kutu(YER.kaynak[0],KY,-1.05,.62,.39,.32),odak:[YER.kaynak[0],KY+.18,-.92]},
    cikis:{kutu:kutu(YER.cikis[0],0,YER.cikis[1],.28,.38,.20),odak:[YER.cikis[0],.18,YER.cikis[1]]}
  };
  const hv=new V(),vp=new V(...yanda(0,.4,.3));let secili=null,yakin=null,oran=2,sal=0,salH=0,vg=0,lampaAc=1,cek=0;
  const S={
    radyo,goruntu,telefon,YUZ,oynar,
    lambaYeri:new V(...yanda(LX,LY-.01,LZ)).setX(OX+CX+LZ),lambaHedef:new V(...yanda(LX-.62,0,-.06)).setX(OX+CX-.06),
    /** Seçili alet: ışığı ona kayar, levha onu yazar */
    sec(ad){secili=YUZ[ad]?ad:null;},
    /** Göz bir aletin dibinde: ışık önüne iner, etiketler kalkar */
    yaklas(ad){yakin=YUZ[ad]?ad:null;for(const x of etiketler)x.visible=!yakin;},
    /** Dar ekranda levha ortaya, yukarı çıkar */
    ekranOrani(v){if(Math.abs(v-oran)>.01||!levha.userData.kondu){oran=v;levha.userData.kondu=true;const u=T.MathUtils.clamp((1.62-v)/.7,0,1);levha.position.set(-.925+.90*u,1.225+.36*u,-.45);}},
    yaz(ad,alt){levhaYuz.ciz(ad,alt);salH=.06;},
    dosyaVar(v){dosya.visible=v;},
    isikKapa(v){lampaAc=v?0:1;},zincirCek(){cek=1;},
    radyoDugme:RADYO_DUGMELER,
    /** Aletin yerel noktasını odaya çevirir */
    noktasi(ad,p){const o=ad==='ses'?radyo.g:goruntu.g;hv.set(...p);o.localToWorld(hv);return [hv.x-OX,hv.y,hv.z];},
    /** on: bu masaya bakılıyor mu (0..1), g: odanın ışığı */
    update(t,dt,on,g){
      radyo.update(t,dt);goruntu.update(t,dt);telefon.update(t,dt);
      salH=Math.max(0,salH-dt*.022);sal=.008+salH;levha.rotation.x=.35*sal*Math.sin(t*2.6);levha.rotation.z=.12*sal*Math.sin(t*1.9+1);alt.rotation.x=1.5*sal*Math.sin(t*4.1);
      const o=(yakin||secili)&&YUZ[yakin||secili].odak;vg+=((o?1:0)-vg)*Math.min(1,dt*6);if(o){hv.set(...(yakin?yanda(o[0]+.10,o[1]+.26,o[2]+.52):yanda(o[0]-.04,o[1]+.30,o[2]+.26)));vp.lerp(hv,1-Math.exp(-dt*7));}vurgu.position.copy(vp);vurgu.intensity=(yakin?.42:.34)*vg*on;
      const ac=lampaAc*(1+.04*Math.sin(t*8.3)*.4);banker.intensity=.55*ac*(secili==='cikis'?1.6:1);yesil.emissiveIntensity=.55*ac;beyaz.emissiveIntensity=.8*ac;cek=Math.max(0,cek-dt*2.2);zincir.scale.y=1+.35*Math.sin(cek*pi);
      kadranI.intensity=.42*radyo.isik;ekranI.intensity=.30+.03*Math.sin(t*9);duvarI.intensity=1.5*g*(.55+.45*on);ampul.material.color.setRGB(5*g+.05,3.6*g+.04,1.9*g+.02);
    }
  };
  return S;
}

/** Köyün elle çizilmiş krokisi: eş yükselti çizgileri, dere, yollar, evler, kuyu. */
function haritaCiz(q,w,h){
  eskiKagit(q,w,h,'#bfa877',21);const r=zar(515);q.lineCap='round';
  q.strokeStyle='rgba(110,72,34,.42)';q.lineWidth=2.4;for(const [cx,cy,n,s] of [[w*.16,h*.20,9,52],[w*.86,h*.78,8,56],[w*.80,h*.14,6,48]])for(let i=1;i<=n;i++){q.beginPath();for(let a=0;a<=64;a++){const u=a/64*2*pi,R=i*s*(1+.13*Math.sin(u*3+cx)+.07*Math.sin(u*5+i*.3));q.lineTo(cx+Math.cos(u)*R*1.35,cy+Math.sin(u)*R);}q.stroke();}
  q.strokeStyle='rgba(48,86,104,.75)';q.lineWidth=13;q.beginPath();q.moveTo(-10,h*.86);q.bezierCurveTo(w*.22,h*.66,w*.30,h*.98,w*.52,h*.86);q.bezierCurveTo(w*.70,h*.74,w*.74,h*.98,w+10,h*.90);q.stroke();
  const yol=(p,k)=>{q.strokeStyle='rgba(74,46,20,.85)';q.lineWidth=k;q.beginPath();q.moveTo(p[0]*w,p[1]*h);for(let i=2;i<p.length;i+=4)q.quadraticCurveTo(p[i]*w,p[i+1]*h,p[i+2]*w,p[i+3]*h);q.stroke();q.strokeStyle='rgba(205,182,130,.95)';q.lineWidth=k-6;q.stroke();};
  yol([0,.52,.22,.40,.44,.50,.66,.58,1,.44],22);yol([.47,.50,.50,.28,.44,0],16);yol([.50,.52,.54,.74,.50,1],16);yol([.24,.45,.22,.68,.34,.80],12);yol([.70,.54,.78,.70,.72,.84],12);
  const ev=(x,y,ad,b=1,a=0)=>{q.save();q.translate(x*w,y*h);q.rotate(a);q.fillStyle='#7c4a2a';q.strokeStyle='#2f1a0b';q.lineWidth=4;q.fillRect(-26*b,-19*b,52*b,38*b);q.strokeRect(-26*b,-19*b,52*b,38*b);q.beginPath();q.moveTo(-26*b,0);q.lineTo(26*b,0);q.stroke();q.restore();if(ad){q.fillStyle='#24140a';q.textAlign='center';q.font=`italic 34px "Marck Script",Georgia,serif`;q.fillText(ad,x*w,y*h+52*b);}};
  for(const [x,y,ad,b,a] of [[.40,.38,'Müfettişlik',1.3,.1],[.57,.40,'Kahve',1.1,-.1],[.62,.66,'Demirci',1.1,.2],[.36,.62,'Bakkal',1.0,-.1],[.28,.28,'Muhtar',1.2,.2],[.74,.40,'Değirmen',1.1,-.2],[.16,.60,'Bağ evi',.9,.3],[.83,.56,'Samanlık',.9,.1],[.52,.14,'Okul',1.0,.05]])ev(x,y,ad,b,a);
  for(let i=0;i<22;i++){const x=.12+.76*r(),y=.10+.80*r();if(Math.abs(y-.5)<.08||Math.hypot(x-.5,y-.5)<.16)continue;ev(x,y,'',.5+.25*r(),r());}
  q.strokeStyle='#24140a';q.lineWidth=5;q.beginPath();q.arc(w*.49,h*.53,24,0,7);q.stroke();q.beginPath();q.arc(w*.49,h*.53,12,0,7);q.stroke();q.fillStyle='#24140a';q.font='700 38px "Marck Script",Georgia,serif';q.textAlign='left';q.fillText('Sarı kuyu',w*.515,h*.515);
  q.save();q.translate(w*.46,h*.72);q.beginPath();q.moveTo(-6,-40);q.lineTo(6,-40);q.lineTo(9,26);q.lineTo(-9,26);q.fill();q.beginPath();q.arc(26,14,20,pi,0);q.fill();q.fillRect(6,14,40,14);q.restore();q.font=`italic 34px "Marck Script",Georgia,serif`;q.fillText('Cami',w*.485,h*.745);
  for(let i=0;i<9;i++){const x=w*(.88+.03*(i%3)),y=h*(.20+.05*Math.floor(i/3));q.fillRect(x-2,y-14,5,28);q.fillRect(x-9,y-6,19,5);}q.fillText('Mezarlık',w*.865,h*.40);
  // Yanan ev: koyu yanık
  const g=q.createRadialGradient(w*.655,h*.27,6,w*.655,h*.27,92);g.addColorStop(0,'rgba(16,8,4,.96)');g.addColorStop(.55,'rgba(46,22,8,.80)');g.addColorStop(1,'rgba(80,40,12,0)');q.fillStyle=g;q.fillRect(w*.60,h*.16,240,220);q.strokeStyle='rgba(158,26,16,.9)';q.lineWidth=7;q.beginPath();q.ellipse(w*.655,h*.27,98,74,-.1,0,7);q.stroke();
  q.fillStyle='#8d1c12';q.font='44px "Caveat","Marck Script",cursive';q.fillText('1936',w*.71,h*.23);
  q.fillStyle='#24140a';q.textAlign='left';q.font=`700 46px ${YAZI}`;q.fillText('SARIKUYU KÖYÜ · KROKİ',w*.035,h*.955);q.font=`400 30px ${YAZI}`;q.textAlign='right';q.fillText('Müfettişlik · 1943',w*.965,h*.955);
  q.save();q.translate(w*.06,h*.80);q.strokeStyle='#24140a';q.lineWidth=4;q.beginPath();q.moveTo(0,40);q.lineTo(0,-50);q.moveTo(-14,-26);q.lineTo(0,-54);q.lineTo(14,-26);q.stroke();q.textAlign='center';q.fillText('K',0,-64);q.restore();
}
