import {yasam} from './donem.js';
import * as T from 'three';
import {alev} from './ates.js';
import {worldBoxGeo} from './geometri.js';
import {pencere} from './evler.js';
import {tahtaCak} from './yikinti.js';
import {yikikTavan,dokuntu,devrikSoba,devrikMasa,devrikSandalye,camKirigi,kirikCam,kagitlar,aglar,otlar,sarkikTabela,egik,bosCuval} from './harabe.js';
import {yagmurluCamMateryali} from './shaderler.js';

import {kilimMateryali} from './dokuma.js';

// Çınaraltı Kahvesi (köy odası). Yerel eksende ön yüz -x'e, meydana bakar. 7,2 x 8 m.
const pi=Math.PI;
export async function kahveKur({nefes,kit:k,mats:m,uniforms,registerMat,dis,cati,ridge,doga,esya:E,tabelaUret,oda,pbr,litMat}){
  const X=3.6,Z=4,H=3.1,r=E.r,cam=registerMat(yagmurluCamMateryali(uniforms));
  k.box(m.zeminMese,0,.03,0,2*X,.08,2*Z);
  const eskide=()=>k.donem('ESKI'),bugun=()=>k.donem('SIMDI'),hep=()=>k.donem(),delik=[[-1.35,1.6,1.3],[1.9,2.5,.75]];
  eskide();k.box(m.kirisAhsap,0,H+.05,0,2*X+.3,.12,2*Z+.3,0,0,0,{yatay:true});
  bugun();yikikTavan(k,m,0,H+.05,0,2*X+.3,2*Z+.3,{delik,tohum:6});hep();
  for(let z=-3.4;z<3.8;z+=1.12)k.box(m.kirisAhsap,0,H-.1,z,2*X,.18,.16,0,0,0,{yatay:true});
  ridge(0,H+.12,0,2*X,2*Z,dis.siva,delik);
  const duvar=(x,z,w,d,y0=0,y1=H)=>{
    const alt=Math.min(y1,1.1);
    if(y0<1.1){k.box(dis.yosunTas,x,(y0+alt)/2,z,w,alt-y0,d);}
    if(y1>1.1){const b=Math.max(y0,1.1);k.donem('ESKI').box(m.maviSiva,x,(b+y1)/2,z,w-.02,y1-b,d-.02);k.donem('SIMDI').box(m.tuglaSiva,x,(b+y1)/2,z,w-.02,y1-b,d-.02);k.donem();}
  };
  duvar(X,0,.26,2*Z);k.block(X,0,.26,2*Z);
  for(const s of [-1,1]){duvar(0,s*Z,2*X,.26);k.block(0,s*Z,2*X,.26);}
  await nefes();
  // Ön cephe: kapı ortada, iki yanda geniş pencere
  for(const s of [-1,1]){
    duvar(-X,s*.98,.26,.36);duvar(-X,s*3.5,.26,1.0);duvar(-X,s*2.08,.26,1.84,0,.96);duvar(-X,s*2.08,.26,1.84,2.36,H);k.block(-X,s*2.4,.26,3.2);
    k.box(m.pencereAhsap,-X-.03,.99,s*2.08,.42,.08,1.96);k.box(m.kirisAhsap,-X,2.42,s*2.08,.34,.14,2.1);
    for(const q of [-.9,-.3,.3,.9])k.box(m.pencereAhsap,-X,1.67,s*2.08+q,.09,1.36,.06);for(const y of [1.44,1.9])k.box(m.pencereAhsap,-X,y,s*2.08,.07,.04,1.8);
    bugun();kirikCam(k,m,-X,1.67,s*2.08,-pi/2,1.8,1.36,{tohum:40+s});camKirigi(k,m,-X+.55,s*2.08,.5,16,{tohum:44+s});if(s>0)tahtaCak(k,m,[[-X-.12,1.67,s*2.08,-pi/2,1.8,1.36]],9);eskide();
    const g=k.mesh(new T.PlaneGeometry(1.8,1.36),cam,-X,1.67,s*2.08);g.rotation.y=pi/2;g.renderOrder=4;hep();
    k.box(m.lambri,-X+.17,.52,s*2.4,.06,1.0,3.1);
  }
  duvar(-X,0,.26,1.6,2.3,H);k.box(m.kirisAhsap,-X,2.3,0,.36,.14,1.72);for(const s of [-1,1])k.box(m.kirisAhsap,-X,1.15,s*.78,.32,2.3,.13);
  k.box(dis.kesme,-X-.42,.05,0,.7,.12,1.9,0,0,0,{pah:.03});
  k.box(m.lambri,X-.16,.55,0,.06,1.05,2*Z-.3);for(const s of [-1,1])k.box(m.lambri,0,.55,s*(Z-.16),2*X-.3,1.05,.06);
  for(const s of [-1,1])k.box(m.masaMese,0,1.1,s*(Z-.14),2*X-.3,.07,.11,0,0,0,{yatay:true});k.box(m.masaMese,X-.14,1.1,0,.11,.07,2*Z-.3);
  for(const z of [-2.2,2.2])pencere(k.alt(X+.13,1.75,z,pi/2),m,{w:.8,h:1.1,litMat,isik:true});

  await nefes();
  // Kapı
  const kapi=new T.Group();kapi.position.set(-X,0,-.71);k.scene.add(kapi);
  const kp=(mat,x,y,z,w,h,d)=>{const o=new T.Mesh(worldBoxGeo(w,h,d,{tile:1.4}),mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;kapi.add(o);};
  kp(m.kapiAhsap,0,.72,.71,.07,1.34,1.4);kp(m.kapiAhsap,0,2.16,.71,.07,.16,1.4);
  for(const z of [.07,.71,1.35])kp(m.masaMese,0,1.12,z,.09,2.2,.1);for(const y of [.12,1.4,2.18])kp(m.masaMese,0,y,.71,.085,.1,1.4);
  for(const z of [.39,1.03]){const o=new T.Mesh(new T.PlaneGeometry(.56,.7),m.kapiCam);o.position.set(0,1.76,z);o.rotation.y=pi/2;kapi.add(o);const p=o.clone();p.rotation.y=-pi/2;kapi.add(p);}
  kp(m.pirinc,-.06,1.06,1.33,.03,.2,.05);kp(m.pirinc,.06,1.06,1.33,.03,.2,.05);

  await nefes();
  // Çay ocağı: taş ocak, bakır semaver, demlikler
  {
    const e=k.alt(X-.55,0,1.1,-pi/2);k.block(X-.62,1.1,1.1,2.5);
    e.box(dis.sariTas,0,.5,0,2.4,.96,.9,0,0,0,{pah:.03});e.box(m.mermer,0,1.0,0,2.5,.06,.98,0,0,0,{yatay:true});
    e.box(m.komur,-.62,.52,.44,.62,.5,.06);eskide();e.box(m.kozMat,-.62,.4,.46,.46,.12,.04);hep();
    for(const x of [-.95,-.29])e.box(m.kosetas,x,.52,.47,.1,.62,.06);e.box(m.kosetas,-.62,.86,.47,.78,.1,.07);
    e.box(dis.siva,-.62,2.4,-.12,1.1,1.5,.66,0,0,0,{pah:.03});e.box(m.kirisAhsap,-.62,1.68,.02,1.3,.12,.86,0,0,0,{yatay:true});
    // Semaver, demlik ve bardaklar; bugün semaver yerde, raflar düşmüş
    eskide();
    e.torna(m.altin,.42,1.03,-.05,[[0,0],[.17,0],[.17,.03],[.1,.06],[.09,.1],[.13,.14],[.19,.22],[.215,.36],[.2,.5],[.15,.57],[.1,.6],[.075,.64],[.075,.78],[.1,.8],[.1,.83],[0,.83]],34);
    e.buk(m.altin,[[.42,1.28,.13],[.42,1.27,.24],[.42,1.22,.27]],.014,6);e.box(m.masaMese,.42,1.33,.235,.018,.07,.018);
    for(const s of [-1,1])e.buk(m.altin,[[.42+s*.2,1.35,-.05],[.42+s*.29,1.41,-.05],[.42+s*.27,1.52,-.05],[.42+s*.18,1.5,-.05]],.012,8);
    e.model('ceramic_pot',.42,1.86,-.05,.6,.3);
    for(const [x,z,s] of [[-.82,.1,.75],[-.45,.02,.85]])e.model('brass_pot_01',x,1.03,z,x*5,s);
    for(let i=0;i<12;i++)bardak(e,.78+(i%4)*.1,1.03,-.24+Math.floor(i/4)*.12,i%3===0);
    e.box(m.altin,.92,1.036,.24,.42,.012,.3,0,.2);
    for(const y of [1.62,2.02]){e.box(m.masaMese,.55,y,-.36,1.2,.035,.24,0,0,0,{yatay:true});E.raf(e.alt(.55,0,-.36),-.58,.58,y+.02,.38,.2,y>2?2:0);}
    for(let i=0;i<4;i++)e.model('brass_pan_01',-.05+i*.27,2.34,-.38,0,.62,{rx:-pi/2});
    bugun();
    e.batch(new T.LatheGeometry([[0,0],[.17,0],[.17,.03],[.1,.06],[.09,.1],[.13,.14],[.19,.22],[.215,.36],[.2,.5],[.15,.57],[.1,.6],[.075,.64],[.075,.78],[.1,.8],[.1,.83]].map(p=>new T.Vector2(...p)),30),m.pasliDemir,.1,.29,1.0,.1,.7,pi/2-.08);
    egik(e,m.masaMese,[-.02,1.62,-.36],[1.12,1.1,-.3],.035,.24);e.box(m.masaMese,.35,2.02,-.36,.8,.035,.24,0,0,.05,{yatay:true});
    camKirigi(e,m,.6,.0,.5,26,{y:1.036,tohum:46});e.model('can_rusted',.95,1.03,.1,1,1.1);e.model('brass_pot_01',-.6,1.12,.1,2,.7,{rz:1.45,renk:0x5d5442});
    for(let i=0;i<12;i++)e.tas(i%2?dis.siva:m.kosetas,-.6+(r()-.5)*.9,1.06+r()*.05,(r()-.5)*.6,.05+r()*.07,.04,.05+r()*.05,r()*6);
    hep();
  }
  function bardak(e,x,y,z,dolu=true){
    e.torna(m.kagit,x,y,z,[[0,0],[.03,.002],[.046,.009],[.047,.012],[.03,.007],[0,.006]],18);
    if(dolu)e.batch(new T.LatheGeometry([[0,.012],[.021,.012],[.0245,.03],[.018,.055],[.022,.074],[0,.075]].map(p=>new T.Vector2(...p)),16),E.boya(0x7a2408,.18),x,y,z);
    e.batch(new T.LatheGeometry([[0,.009],[.024,.01],[.0275,.03],[.0205,.055],[.027,.09]].map(p=>new T.Vector2(...p)),18),m.sirCam,x,y,z);
    e.box(m.pirinc,x+.034,y+.012,z,.004,.003,.075,0,.4,0,{pah:0});
  }
  const kilim=kilimMateryali(pbr);
  await nefes();
  // Duvar sedirleri
  for(const s of [-1,1]){
    const e=k.alt(-.3,0,s*(Z-.5),s>0?pi:0),L=s>0?5.6:6.2;k.block(-.3,s*(Z-.5),L,.75);
    e.box(m.masaMese,0,.24,0,L,.4,.62,0,0,0,{yatay:true});bugun();e.box(m.citAhsap,L*.1,.455,0,L*.6,.03,.6,0,0,.006,{yatay:true});egik(e,m.citAhsap,[-L*.46,.44,0],[-L*.2,.1,.1],.03,.55);e.alt(L*.3,.49,.05,.12).box(kilim,0,0,0,1.1,.05,.6,.04,0,0,{pah:.02,tile:1.1,yatay:true});
    eskide();e.box(kilim,0,.5,.02,L-.04,.13,.66,0,0,0,{pah:.045,tile:1.1,yatay:true});
    for(let i=0;i<5;i++){const x=-L/2+.6+i*(L-1.2)/4;e.box(kilim,x,.76,-.2,.56,.42,.15,-.16+.05*(i%2),0,(r()-.5)*.1,{pah:.06,tile:1.0,uOff:i*.3});}
    hep();
  }
  await nefes();
  // Masalar
  const masa=(x,z,n,ry)=>{
    k.model('round_wooden_table_01',x,.07,z,ry,.74);
    for(let i=0;i<n;i++){const a=ry+i*2*pi/n;k.model('painted_wooden_chair_02',x+Math.cos(a)*.86,.07,z+Math.sin(a)*.86,-a-pi/2+(r()-.5)*.5,.72,{renk:[0x6b4a34,0x5a4636,0x74563c][i%3]});}
  };
  eskide();masa(-1.7,-1.5,3,.4);masa(1.0,-1.9,4,.9);masa(-1.6,1.55,3,2.0);
  // Bugün yalnız tavlanın masası ayakta; ötekiler ve iskemleler devrik
  bugun();
  k.model('round_wooden_table_01',1.0,.07,-1.9,.9,.74,{renk:0x8a7d6c});k.block(1.0,-1.9,.8,.8);devrikMasa(k,-1.9,-1.5,.7,.74,{renk:0x8a7d6c});k.block(-1.9,-1.5,.8,.8);devrikMasa(k,-2.1,1.7,2.3,.74,{renk:0x8a7d6c});k.block(-2.1,1.7,.8,.7);
  for(const [x,z,ry] of [[1.75,-2.5,.3],[.2,-1.2,2.2],[-.9,-2.5,4],[-2.7,-.8,1.2],[-.8,2.6,5.2],[.6,1.4,2.9]])devrikSandalye(k,x,z,ry);
  k.model('painted_wooden_chair_02',1.9,.07,-1.35,2.2,.72,{renk:0x5a4838});
  eskide();
  const M=.07+.74;
  for(const [x,z] of [[-1.9,-1.62],[-1.5,-1.3],[-1.72,-1.24],[1.24,-1.72],[-1.42,1.7],[-1.8,1.4]])bardak(k,x,M,z,r()<.7);
  k.model('vintage_oil_lamp',-1.55,M,-1.66,0,.62);hep();
  await nefes();
  // Tavla: açık yarım kalmış oyun
  {
    const e=k.alt(.95,M,-1.95,.35);
    for(const s of [-1,1]){
      e.box(m.masaMese,s*.175,.02,0,.34,.04,.44,0,0,0,{yatay:true});e.box(m.dolap,s*.175,.041,0,.3,.004,.4);
      for(const t of [-1,1])for(let i=0;i<6;i++){const g=new T.BufferGeometry(),x0=s*.175-.15+i*.05;g.setAttribute('position',new T.Float32BufferAttribute(t>0?[x0,0,.2,x0+.048,0,.2,x0+.024,0,.05]:[x0+.048,0,-.2,x0,0,-.2,x0+.024,0,-.05],3));e.batch(g,i%2?E.boya(0xcfb27a,.6):E.boya(0x4a1c14,.6),0,.0438,0);}
      for(const q of [-1,1]){e.box(m.masaMese,s*.175,.05,q*.21,.34,.03,.02);e.box(m.masaMese,s*.175+q*.16,.05,0,.02,.03,.44);}
    }
    [[-.3,.17,0],[-.3,.135,0],[-.25,.17,1],[-.1,-.17,1],[-.1,-.135,1],[-.1,-.1,1],[.05,.17,0],[.1,-.17,0],[.1,-.135,0],[.2,.17,1],[.2,.135,1],[.3,-.17,1],[.3,-.135,0],[.02,.02,0]].forEach(([x,z,b])=>e.torna(b?E.boya(0xd9cda8,.4):E.boya(0x2a1710,.4),x,.043,z,[[0,0],[.017,0],[.018,.005],[.0165,.009],[.012,.007],[0,.007]],20));
    for(const [x,z,a] of [[.16,.03,.3],[.2,-.01,1]])e.box(E.boya(0xe6dcc4,.5),x,.052,z,.016,.016,.016,0,a,0,{pah:.003});
  }
  await nefes();
  // Orta soba
  {
    const x=1.9,z=-.2;k.block(x,z,.75,.75);bugun();devrikSoba(k,m,x-.1,z,.5,{tavan:H});eskide();
    k.torna(m.koyuDemir,x,.07,z,[[0,.1],[.24,.1],[.29,.14],[.27,.2],[.26,.7],[.3,.74],[.3,.78],[.2,.82],[.09,.86],[0,.86]],26);for(let i=0;i<3;i++)k.box(m.koyuDemir,x+Math.cos(i*2.1)*.22,.1,z+Math.sin(i*2.1)*.22,.05,.16,.05);
    k.box(m.kozMat,x-.27,.42,z,.03,.16,.2);for(let i=0;i<5;i++)k.cyl(m.koyuDemir,x-.292,.42,z-.08+i*.04,.006,.006,.18,6);
    k.cyl(m.koyuDemir,x,2.0,z,.075,.075,2.3,16);for(const y of [1.2,1.9,2.6])k.halka(m.koyuDemir,x,y,z,.08,.009);k.halka(m.koyuDemir,x,3.05,z,.12,.02);
    k.model('brass_pot_01',x,.93,z,0,.7);k.model('wicker_basket_01',x+.1,.07,z-.75,.3,1.3);for(let i=0;i<7;i++)k.cyl(m.kabuk,x-.08+(i%4)*.11,.16+Math.floor(i/4)*.1,z-.75,.045,.05,.36,8,pi/2,.2);
  }
  await nefes();
  // Nargile
  {const x=-2.75,z=-3.15;k.torna(m.sirCam,x,.57,z,[[0,0],[.1,0],[.13,.06],[.11,.14],[.05,.2],[.04,.26]],26);k.torna(m.altin,x,.81,z,[[0,0],[.045,0],[.03,.05],[.04,.09],[.018,.13],[.02,.3],[.035,.33],[.02,.38],[.05,.44],[.052,.47],[0,.47]],20);
    k.buk(m.kirmiziRaptiye,[[x+.03,.92,z],[x+.2,.98,z+.12],[x+.3,.7,z+.3],[x+.5,.58,z+.15],[x+.62,.6,z-.05]],.012,24);k.cyl(m.kozMat,x,1.29,z,.036,.04,.02,12);}
  bugun();yikik();hep();
  await nefes();
  // Duvarlar: ilan tahtası, saat, aynalar, asılı lambalar
  const ilan=k.alt(1.5,1.95,-Z+.16,0);
  ilan.box(m.masaMese,0,0,0,1.5,.98,.05);ilan.box(m.mantar,0,0,.026,1.38,.86,.02);
  [[-.46,.14,.34,.44,m.zabit,.05],[-.06,.1,.3,.38,m.mektup,-.06],[.34,.16,.36,.44,m.harita,.03],[-.4,-.28,.26,.2,m.hesap,-.1],[.06,-.26,.3,.24,m.aile,.12],[.46,-.27,.24,.22,m.zabit,-.04]].forEach(([x,y,w,h,mat,a])=>{ilan.batch(new T.PlaneGeometry(w,h),mat,x,y,.04,0,0,a);ilan.batch(new T.SphereGeometry(.011,8,6),m.kirmiziRaptiye,x,y+h/2-.02,.045);});
  eskide();k.batch(new T.PlaneGeometry(.9,.26),tabelaUret('AÇIK ÇAY 2½ KURUŞ\nKONUŞULAN BURADA KALIR',{stil:'tebesir',genislik:900,yukseklik:260}),X-.13,2.45,-1.3,0,-pi/2);hep();
  k.model('vintage_telephone_wall_clock',-1.4,1.62,Z-.2,pi,.9,{renk:0x3a3532});
  const lambalar=[];
  const erim={...oda,erim:6};
  eskide();
  for(const [x,z] of [[-1.6,1.7],[1.2,-1.7],[-1.7,-2.0],[1.6,2.3]]){
    k.model('wooden_lantern_01',x,2.24,z,x,1);k.cyl(m.koyuDemir,x,2.9,z,.005,.005,.36,5);
    const a=alev(k.scene,registerMat,m.akis,uniforms.uTime,x,2.29,z,.1,.17,.1);yasam.gorunur(a);lambalar.push([k.lamba(0xffb066,9.5,7,x,2.36,z,erim),a]);
  }
  k.lamba(0xff8a42,4,4,1.55,.6,-.2,erim);k.lamba(0xffa050,4,4,2.4,1.5,1.7,erim);

  await nefes();
  // Dışarı: asma çardak, alçak iskemleler, tabela
  hep();
  k.box(dis.kesme,-5.3,.03,0,3.1,.12,7.6,0,0,0,{pah:.03});
  bugun();
  // Çardak çökmüş: üç direk ayakta, kirişler çapraz inmiş, asma kurumuş
  for(const [x,z,e] of [[-4.0,-3.5,.04],[-6.7,-3.5,-.1],[-6.7,3.5,.07]]){k.box(m.citAhsap,x-e*1.35,1.35,z,.14,2.7,.14,0,0,e);k.block(x,z,.18,.18);}
  k.box(m.citAhsap,-4.0,.5,3.5,.14,1.0,.14,0,0,.05);egik(k,m.citAhsap,[-4.05,2.72,-3.8],[-4.4,.1,2.6],.14,.12);egik(k,m.citAhsap,[-6.8,2.75,3.6],[-6.3,.12,-1.2],.14,.12);
  for(const [a,b] of [[[-4.1,2.7,-3.3],[-6.8,2.65,-3.4]],[[-4.15,2.2,-2.6],[-6.2,.12,-2.2]],[[-4.3,1.4,-.6],[-5.9,.1,-1.1]],[[-6.6,2.3,2.9],[-4.9,.1,2.2]],[[-6.5,1.5,1.4],[-5.0,.1,.9]],[[-5.9,.12,3.3],[-4.3,.16,1.6]]])egik(k,m.citAhsap,a,b,.07,.07);
  k.buk(m.kabuk,[[-6.6,0,-3.4],[-6.56,.9,-3.5],[-6.75,1.8,-3.34],[-6.6,2.7,-3.4],[-6.0,2.3,-2.9],[-5.6,1.1,-2.4],[-5.3,.1,-2.0]],.045,30);
  devrikMasa(k,-5.5,-.4,1.1,.52,{renk:0x857a68});k.block(-5.5,-.4,.6,.6);for(const [x,z,a] of [[-4.8,1.4,.4],[-6.0,2.0,2]])k.model('wooden_stool_02',x,.24,z,a,1.75,{rz:pi/2});
  sarkikTabela(k,tabelaUret('ÇINARALTI KAHVESİ',{stil:'tabela'}),m.kirisAhsap,-6.82,2.5,-1.7,-pi/2,2.8,.36,-.34);
  otlar(k,-5.4,0,3,7.4,22,{y:.07,tohum:47});otlar(k,-3.0,2.6,1,2.4,5,{y:.07,tohum:48,s:.8});
  eskide();
  for(const x of [-4.0,-6.7])for(const z of [-3.5,0,3.5]){if(x>-5&&z===0)continue;k.box(m.citAhsap,x,1.35,z,.14,2.7,.14);}
  for(const x of [-4.0,-6.7])k.box(m.citAhsap,x,2.72,0,.12,.14,7.8);
  for(let z=-3.8;z<=3.9;z+=.55)k.box(m.citAhsap,-5.35,2.83,z,3.3,.07,.07,0,0,0,{yatay:true});
  for(let x=-6.5;x<=-4;x+=.62)k.box(m.citAhsap,x,2.89,0,.05,.045,7.8);
  for(const [x,z,f] of [[-6.6,3.4,1],[-6.6,-3.4,-1]])k.buk(m.kabuk,[[x+.12,0,z],[x+.16,.9,z+.1*f],[x-.05,1.8,z-.06*f],[x+.1,2.7,z],[x+.6,2.96,z-.9*f],[x+1.3,2.98,z-2.2*f],[x+1.7,2.96,z-3.6*f]],.045,40);
  doga.sarmasik(k.alt(-5.3,2.95,-3.7,0),0,0,0,0,2.4,.4,2.2);
  for(const [x,z] of [[-5.4,-2.2],[-5.3,2.3]]){k.model('round_wooden_table_01',x,.09,z,1,.52,{renk:0x9a8a76});for(let i=0;i<4;i++){const a=i*pi/2+.5;k.model('wooden_stool_02',x+Math.cos(a)*.66,.09,z+Math.sin(a)*.66,a,1.75);}bardak(k,x+.12,.61,z,false);}
  k.box(m.kirisAhsap,-6.8,2.48,0,.06,.44,3.0,0,0,0,{yatay:true});
  k.batch(new T.PlaneGeometry(2.8,.36),tabelaUret('ÇINARALTI KAHVESİ',{stil:'tabela'}),-6.835,2.48,0,0,-pi/2);
  k.model('wooden_lantern_01',-6.0,2.32,0,.4,1.1);k.lamba(0xffa04a,16,10,-6.2,2.3,0);hep();
  doga.sarmasik(k,X+.16,.1,-1,pi/2,5,3.2,.7);doga.sarmasik(k,0,.1,-Z-.16,pi,6,3,.6);

  function yikik(){
    dokuntu(k,m,-1.35,1.7,1.4,{n:120,tavan:H,kiris:3,tohum:49});dokuntu(k,m,1.9,2.5,.8,{n:36,tohum:50});
    camKirigi(k,m,-2.7,-3.0,.4,22,{tohum:51});kagitlar(k,m,1.4,-3.1,.7,10,{tohum:52});kagitlar(k,m,-.3,.4,1.6,10,{tohum:53});bosCuval(k,m,2.6,-3.0,{tohum:54});
    k.model('wooden_lantern_01',-.4,.2,-.6,1,1,{rz:1.4,renk:0x7a6a58});for(const [x,z] of [[-1.6,1.7],[1.2,-1.7],[-1.7,-2.0],[1.6,2.3]])k.cyl(m.pasliDemir,x,2.86,z,.005,.005,.42,5);
    aglar(k,m,[[3.3,2.8,-3.7,-pi*.75,1.2],[3.3,2.8,3.7,-pi*.25,1.1],[-3.3,2.8,-3.7,pi*.75,1.2],[-3.3,2.8,3.7,pi*.25,1.1]]);
    otlar(k,-1.4,1.7,2.4,2.2,9,{y:.06,tohum:55,s:.85});
  }
  let acik=false,ses2=null;
  await nefes();
  return {
    door:kapi,
    setDoorOpen(v){acik=Boolean(v);kapi.rotation.y=acik?pi*.55:0;},
    update(t,dt){
      const h=acik?pi*.55:0;kapi.rotation.y=T.MathUtils.damp(kapi.rotation.y,h,6,dt);
      if(ses2&&Math.abs(kapi.rotation.y-h)<.02){ses2();ses2=null;}
      lambalar.forEach(([l],i)=>{l.intensity=9.5*(1+.05*Math.sin(t*7+i*2)+.03*Math.sin(t*13.7+i));});
    },
    freeDoor:(x,z)=>!(kapi.rotation.y<1.1&&Math.abs(x+X)<.42&&Math.abs(z)<.8),
    interactables:[
      {id:'kahve-kapi',pos:new T.Vector3(-X,1.2,0),maxDist:2.6,minDot:.56,getLabel:()=>acik?'E &ensp; Kahvenin kapısını kapat':'E &ensp; Kahvenin kapısını aç',onUse:({ses})=>{acik=!acik;if(acik)ses('kapi-ac');ses2=()=>ses(acik?'kapi-acildi':'kapi-kapa');}},
      {id:'kahve-tavla',pos:new T.Vector3(.95,M+.05,-1.95),maxDist:2.3,minDot:.7,getLabel:()=>'E &ensp; Yarım kalmış tavlaya bak',onUse:({ui})=>ui.belgeAc('kahve-tavla')},
      {id:'kahve-ilan',pos:new T.Vector3(1.5,1.95,-Z+.2),maxDist:2.7,minDot:.72,getLabel:()=>'E &ensp; İlan tahtasını oku',onUse:({ui})=>ui.gozlemGoster('Tarla satışı, kayıp eşek, jandarma duyurusu. Köşede eski bir not: “Yanan yer için sorulmaya.”')},
      {id:'kahve-telefon',pos:new T.Vector3(-1.4,1.85,Z-.25),maxDist:2.2,minDot:.72,getLabel:()=>'E &ensp; Manyetolu telefonu kaldır',onUse:({ui,ses})=>{ses('dugme');ui.gozlemGoster('Hat ölü. Kablosu duvarın dibinden bıçakla kesilmiş, uçları hâlâ parlak.');}},
      {id:'kahve-semaver',pos:new T.Vector3(X-1.55,.35,1.2),maxDist:2.6,minDot:.7,getLabel:()=>'E &ensp; Yerdeki semavere bak',onUse:({ui})=>ui.gozlemGoster('Tezgâhtan yuvarlanmış, karnı göçmüş. İçinde kireç ve iki kışın suyu var.')}
    ]
  };
}
