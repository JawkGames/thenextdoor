import * as T from 'three';
import {worldBoxGeo,zar} from '../koy3d/geometri.js';

// Olay yerinde bulunan eşyalar ve müfettişin taşları. Anahtar: src/tek/esyalar.js içindeki `iz`.
// Hepsi metre ölçeğinde, tabanı y=0'da, yerde nasıl duruyorsa öyle kurulur. boy: gözün seçebilmesi için küçük eşyanın büyütülmesi.
const pi=Math.PI,V2=a=>a.map(p=>new T.Vector2(...p));

function tuval(w,h,ciz){const c=document.createElement('canvas');c.width=w;c.height=h;ciz(c.getContext('2d',{willReadFrequently:true}),w,h);return c;}
/** Kâğıdın eskiliği: lif, leke, koyu kenar. */
export function eskiKagit(c,w,h,renk='#cdbb93',tohum=3){
  const r=zar(tohum*97+11);c.fillStyle=renk;c.fillRect(0,0,w,h);
  for(let i=0;i<w*h/260;i++){c.fillStyle=`rgba(${r()<.5?'70,48,24':'235,220,180'},${.03+.06*r()})`;c.fillRect(r()*w,r()*h,2+r()*9,1+r()*1.5);}
  for(let i=0;i<3;i++){const x=r()*w,y=r()*h,R=w*(.12+.2*r()),g=c.createRadialGradient(x,y,R*.4,x,y,R);g.addColorStop(0,'rgba(90,62,30,.05)');g.addColorStop(.9,'rgba(90,62,30,.14)');g.addColorStop(1,'rgba(90,62,30,0)');c.fillStyle=g;c.fillRect(0,0,w,h);}
  const g=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.hypot(w,h)*.55);g.addColorStop(0,'rgba(60,40,16,0)');g.addColorStop(1,'rgba(60,40,16,.42)');c.fillStyle=g;c.fillRect(0,0,w,h);
}

export function nesneAtolyesi(lib,atolye){
  const {M,grup,bitir,yap}=atolye,{registerMat,registerTex}=lib,onbellek=new Map();
  const R=(...a)=>new T.Color(...a),metal={metalness:.82,roughness:.42};
  const torna=(g,mat,kesit,x=0,y=0,z=0,rx=0,ry=0,rz=0,n=26)=>g.koy(new T.LatheGeometry(V2(kesit),n),mat,x,y,z,rx,ry,rz);
  /** Yere sinmiş leke, iz, kırıntı: zeminin üstüne yapışan saydam yüz. */
  function leke(ad,w,h,ciz,{puruz=.8,px=512,y=.004}={}){
    if(!onbellek.has(ad)){
      const t=registerTex(new T.CanvasTexture(tuval(px,Math.round(px*h/w),ciz)),true);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;
      const m=registerMat(new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:puruz,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.defines={...m.defines,GECMIS_YOK:''};onbellek.set(ad,m);
    }
    const g=new T.Group(),o=new T.Mesh(new T.PlaneGeometry(w,h),onbellek.get(ad));o.rotation.x=-pi/2;o.position.y=y;o.receiveShadow=true;o.renderOrder=2;g.add(o);return g;
  }
  const damla=(renk,tohum,n=9)=>(c,w,h)=>{ // ortada göl, çevrede sıçrantı
    const r=zar(tohum*31+5);c.fillStyle=renk;c.beginPath();for(let i=0;i<=40;i++){const a=i/40*2*pi,R2=w*(.20+.05*Math.sin(a*3+tohum)+.035*Math.sin(a*7+1)+.02*Math.sin(a*13));c.lineTo(w/2+Math.cos(a)*R2*1.2,h/2+Math.sin(a)*R2);}c.fill();
    for(let i=0;i<n*3;i++){const a=r()*2*pi,u=w*(.26+.22*r()),b=w*(.006+.022*r()*r());c.beginPath();c.ellipse(w/2+Math.cos(a)*u,h/2+Math.sin(a)*u*.9,b*1.5,b,a,0,2*pi);c.fill();}
  };
  const tutam=(g,mat,n,boy,r0,tohum=5,kal=.0011)=>{const r=zar(tohum);for(let i=0;i<n;i++){const a=r()*6.28,b=boy*(.5+r()*.7),x=(r()-.5)*r0,z=(r()-.5)*r0,k=(r()-.5)*2.6;g.boru([[x,.002+r()*.006,z],[x+Math.cos(a)*b*.4,.004+r()*.016,z+Math.sin(a)*b*.4],[x+Math.cos(a+k)*b*.8,.002+r()*.012,z+Math.sin(a+k)*b*.8],[x+Math.cos(a+k*1.4)*b,.002,z+Math.sin(a+k*1.4)*b]],kal,mat,12,5);}};
  const bez=(ad,w,h,ciz,kabar=.016)=>{ // yırtık kumaş parçası
    const g=grup(),geo=new T.PlaneGeometry(w,h,18,18),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i)/w,y=p.getY(i)/h;p.setZ(i,Math.max(.003,kabar*(.5+.5*Math.sin(x*9+y*4))*(.4+Math.abs(Math.sin(y*7-x*3)))));p.setX(i,p.getX(i)+.05*w*Math.sin(y*11));p.setY(i,p.getY(i)+.04*h*Math.sin(x*13));}
    geo.computeVertexNormals();
    if(!onbellek.has(ad)){const t=registerTex(new T.CanvasTexture(tuval(384,384,ciz)),true),m=registerMat(new T.MeshStandardMaterial({map:t,alphaTest:.5,side:T.DoubleSide,roughness:.95,normalMap:lib.mats.keten.normalMap}));m.defines={...m.defines,GECMIS_YOK:''};onbellek.set(ad,m);}
    g.koy(geo,onbellek.get(ad),0,0,0,-pi/2);return bitir(g);
  };
  const tabanIzi=(topuk,civi)=>(c,w,h)=>{ // çamurda ayak: topuk ve taban
    const iz=(x,y,a)=>{
      c.save();c.translate(x,y);c.rotate(a);
      const form=new Path2D();form.ellipse(0,-h*.10,w*.095,h*.15,0,0,2*pi);
      if(topuk){form.moveTo(w*.075,h*.145);form.ellipse(0,h*.145,w*.075,h*.07,0,0,2*pi);}
      else{form.rect(-w*.055,-h*.02,w*.11,h*.14);form.ellipse(0,h*.13,w*.07,h*.08,0,0,2*pi);form.moveTo(-w*.05,-h*.22);form.lineTo(0,-h*.285);form.lineTo(w*.05,-h*.22);form.closePath();}
      // A slightly raised muddy edge and darker interior give a natural
      // impression of depth. Every detail belongs to the print itself.
      c.fillStyle='rgba(24,15,8,.93)';c.fill(form);c.save();c.clip(form);
      const g=c.createLinearGradient(-w*.11,-h*.15,w*.11,h*.18);
      g.addColorStop(0,'rgba(127,97,58,.78)');g.addColorStop(.36,'rgba(66,43,24,.55)');g.addColorStop(.67,'rgba(29,19,12,.90)');g.addColorStop(1,'rgba(13,9,5,.88)');
      c.fillStyle=g;c.fillRect(-w*.13,-h*.30,w*.26,h*.57);
      c.translate(-w*.004,-h*.004);c.strokeStyle='rgba(167,137,89,.52)';c.lineWidth=w*.009;c.stroke(form);c.restore();
      if(topuk){c.globalCompositeOperation='destination-out';c.fillStyle='rgba(0,0,0,.58)';for(let i=-5;i<4;i++)c.fillRect(-w*.09,-h*.10+i*h*.032,w*.18,h*.009);c.globalCompositeOperation='source-over';}
      else{c.save();c.clip(form);c.strokeStyle='rgba(137,104,65,.42)';c.lineWidth=w*.0035;
        for(let i=0;i<5;i++){c.beginPath();c.moveTo(-w*.075,-h*.15+i*h*.044);c.quadraticCurveTo(0,-h*.12+i*h*.044,w*.075,-h*.15+i*h*.044);c.stroke();}c.restore();}
      if(civi){c.fillStyle='rgba(6,4,2,.9)';for(let i=0;i<7;i++){c.beginPath();c.arc(w*.05*Math.cos(i),-h*.10+h*.1*Math.sin(i*1.9),w*.008,0,7);c.fill();}}
      c.restore();
    };
    iz(w*.30,h*.66,-.10);iz(w*.68,h*.36,.12);
    const r=zar(17);c.fillStyle='rgba(30,19,10,.55)';for(let i=0;i<70;i++){c.beginPath();c.arc(w*(.12+.76*r()),h*(.1+.8*r()),w*.004+w*.010*r()*r(),0,7);c.fill();}
  };

  const yazili=(ad,w,h,ciz,{kivrim=.012,renk}={})=>{ // el yazılı kâğıt
    const g=grup(),geo=new T.PlaneGeometry(w,h,10,12),p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.003+kivrim*Math.abs(p.getY(i)/h*2)**2+.25*kivrim*(1+Math.sin(p.getX(i)*44)));geo.computeVertexNormals();
    if(!onbellek.has(ad)){const t=registerTex(new T.CanvasTexture(tuval(512,Math.round(512*h/w),(c,W,H)=>{eskiKagit(c,W,H,renk);ciz(c,W,H);})),true);const m=registerMat(new T.MeshStandardMaterial({map:t,roughness:.9,side:T.DoubleSide}));m.defines={...m.defines,GECMIS_YOK:''};onbellek.set(ad,m);}
    g.koy(geo,onbellek.get(ad),0,0,0,-pi/2);return bitir(g);
  };
  const makas=(boy,kara)=>{
    const g=grup(),m=kara?M('koyuDemir'):M('pasliDemir',{...metal,color:R(1.5,1.5,1.55)});
    for(const s of [-1,1]){const k=new T.Group();k.rotation.y=s*.20;g.add(k);const e=(geo,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);k.add(o);};
      e(new T.CylinderGeometry(.0015,.009,boy*.55,4),0,.006+s*.002,-boy*.27,-pi/2,pi/4*0,0);e(new T.CylinderGeometry(.0045,.0055,boy*.30,8),-s*.005,.006,boy*.14,pi/2,0,0);e(new T.TorusGeometry(boy*.085,.0042,8,22),-s*.012,.006,boy*.36,pi/2);}
    g.koy(new T.CylinderGeometry(.005,.005,.013,12),M('bronz'),0,.007,0);return bitir(g);
  };

  const kur={
    // --- iz ve leke ---
    'cizme-izi':()=>leke('cizme',.62,.62,tabanIzi(true,true)),'carik-izi':()=>leke('carik',.58,.58,tabanIzi(false,false)),
    'baston-izi':()=>leke('baston',.7,.35,(c,w,h)=>{for(let i=0;i<5;i++){const x=w*(.1+.2*i),y=h*(.5+.18*Math.sin(i*2.1));c.strokeStyle='rgba(22,14,7,.9)';c.lineWidth=w*.012;c.fillStyle='rgba(30,19,10,.72)';c.beginPath();c.ellipse(x,y,w*.026,w*.024,0,0,7);c.fill();c.stroke();}}),
    'esek-izi':()=>leke('esek',.62,.45,(c,w,h)=>{for(const [x,y,a] of [[.24,.62,-.2],[.52,.36,.1],[.78,.64,0]]){c.save();c.translate(w*x,h*y);c.rotate(a);c.strokeStyle='rgba(22,14,7,.9)';c.lineWidth=w*.026;c.lineCap='round';c.beginPath();c.ellipse(0,0,w*.055,w*.075,0,pi*.68,pi*2.32);c.stroke();c.fillStyle='rgba(30,19,10,.5)';c.beginPath();c.ellipse(0,0,w*.045,w*.062,0,0,7);c.fill();c.restore();}}),
    'mor-kalem-lekesi':()=>leke('mor',.26,.22,(c,w,h)=>{damla('rgba(82,30,122,.92)',4,6)(c,w,h);c.strokeStyle='rgba(82,30,122,.9)';c.lineWidth=5;c.beginPath();c.moveTo(w*.62,h*.6);c.quadraticCurveTo(w*.8,h*.5,w*.92,h*.82);c.stroke();},{puruz:.5}),
    'yesil-murekkep':()=>leke('yesil',.26,.22,damla('rgba(14,92,58,.94)',7,10),{puruz:.28}),'kurum-lekesi':()=>leke('kurum',.42,.34,(c,w,h)=>{const r=zar(9);for(let i=0;i<34;i++){const x=w*(.2+.6*r()),y=h*(.2+.6*r()),R2=w*(.05+.11*r()),g=c.createRadialGradient(x,y,0,x,y,R2);g.addColorStop(0,'rgba(8,7,7,.62)');g.addColorStop(1,'rgba(8,7,7,0)');c.fillStyle=g;c.fillRect(0,0,w,h);}for(let i=0;i<4;i++){c.fillStyle='rgba(6,5,5,.72)';c.beginPath();c.ellipse(w*(.34+.10*i),h*(.40-.05*Math.sin(i)),w*.026,h*.085,.1,0,7);c.fill();}},{puruz:1}),
    'gaz-yagi-lekesi':()=>leke('gaz',.44,.36,(c,w,h)=>{damla('rgba(34,24,10,.66)',2,12)(c,w,h);const g=c.createRadialGradient(w*.45,h*.45,2,w*.5,h*.5,w*.2);g.addColorStop(0,'rgba(196,150,70,.42)');g.addColorStop(1,'rgba(40,28,12,.1)');c.fillStyle=g;c.beginPath();c.arc(w/2,h/2,w*.19,0,7);c.fill();},{puruz:.08}),
    'tutun-kirintisi':()=>{const g=grup();tutam(g,M('ip',{color:R(.42,.24,.10)}),46,.030,.12,31,.0012);return bitir(g);},
    'kuru-ot':()=>{const g=grup(),m=M('ip',{color:R(.52,.55,.24)}),r=zar(6);tutam(g,m,16,.10,.07,12,.0014);for(let i=0;i<18;i++){const o=g.koy(new T.SphereGeometry(.0055,7,5),M('ip',{color:R(.40,.36,.62)}),(r()-.5)*.12,.007,(r()-.5)*.1);o.scale.set(1,.7,1.5);}return bitir(g);},
    'boya-kirintisi':()=>{const g=grup(),r=zar(8),l=[M('kagit',{color:0xa82b20}),M('kagit',{color:0x23568c}),M('kagit',{color:0xc99a2c})];for(let i=0;i<30;i++){const s=.006+r()*.013;g.koy(new T.CylinderGeometry(s*.6,s*.6,.0016,5),l[i%3],(r()-.5)*.16,.002+r()*.004,(r()-.5)*.13,(r()-.5)*.5,r()*6,(r()-.5)*.5);}return bitir(g);},
    // --- lif ve kumaş ---
    'kirmizi-yun-ipi':()=>{const g=grup(),m=M('ip',{color:R(1.5,.10,.09)});g.boru([[-.13,.004,.03],[-.07,.005,-.05],[0,.007,-.02],[.03,.005,.05],[-.03,.010,.06],[-.05,.012,-.01],[.03,.007,-.05],[.10,.004,-.01],[.16,.004,.05]],.0042,m,90,7);tutam(g,m,8,.02,.02,3,.0009);return bitir(g);},
    'boz-yun':()=>{const g=grup();tutam(g,M('keten',{color:R(.72,.66,.58)}),44,.06,.04,14,.0016);return bitir(g);},
    'kece-tuyu':()=>{const g=grup();tutam(g,M('keten',{color:R(1.25,1.12,.9)}),50,.045,.05,22,.0014);const o=g.koy(new T.IcosahedronGeometry(.018,2),M('keten',{color:R(1.2,1.08,.88)}),0,.009,0);o.scale.set(1.5,.55,1);return bitir(g);},
    'sari-yazma-parcasi':()=>bez('sariyazma',.17,.13,(c,w,h)=>{c.beginPath();c.moveTo(w*.06,h*.1);for(let i=0;i<=12;i++)c.lineTo(w*(.08+.84*i/12),h*(.08+(i%2)*.03));for(let i=0;i<=16;i++)c.lineTo(w*(.94-(i%3)*.04-.02*i),h*(.1+.82*i/16));for(let i=0;i<9;i++)c.lineTo(w*(.58-.06*i),h*(.93-(i%2)*.07));c.closePath();c.clip();c.fillStyle='#c79a2a';c.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<8;i++){c.fillStyle=(i+j)%2?'#8c2f1c':'#ead9a0';c.beginPath();c.arc(w*(i+.5)/8,h*(j+.5)/8,w*.022,0,7);c.fill();}}),
    'mor-oya':()=>{const g=bez('moroya',.15,.10,(c,w,h)=>{c.beginPath();c.moveTo(w*.1,h*.12);for(let i=0;i<=12;i++)c.lineTo(w*(.1+.8*i/12),h*(.12+(i%3)*.03));c.lineTo(w*.9,h*.62);for(let i=8;i>=0;i--){c.quadraticCurveTo(w*(.1+.1*i+.05),h*.98,w*(.1+.1*i),h*.66);}c.closePath();c.clip();c.fillStyle='#5a2f6e';c.fillRect(0,0,w,h);c.fillStyle='#c9b0d8';for(let i=0;i<9;i++){c.beginPath();c.arc(w*(.14+.09*i),h*.74,w*.018,0,7);c.fill();}});return g;},
    // --- eşya ---
    muska:()=>{const g=grup(),d=M('kemer');const s=new T.Shape();s.moveTo(-.034,-.03);s.lineTo(.034,-.03);s.lineTo(0,.034);s.closePath();g.koy(new T.ExtrudeGeometry(s,{depth:.007,bevelEnabled:true,bevelSize:.003,bevelThickness:.004,bevelSegments:3}),d,0,.004,0,-pi/2);g.boru([[-.004,.010,-.034],[-.05,.006,-.09],[-.13,.004,-.07],[-.14,.004,.03],[-.05,.004,.07],[.05,.004,.06],[.10,.004,-.03],[.05,.005,-.08],[.004,.010,-.034]],.0021,M('ip'),80,6);return bitir(g);},
    'defter-yapragi':()=>yazili('veresiye',.15,.20,(c,w,h)=>{c.strokeStyle='rgba(60,70,110,.4)';c.lineWidth=1.6;for(let y=96;y<h;y+=44){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}c.strokeStyle='rgba(150,40,30,.5)';c.beginPath();c.moveTo(w*.72,0);c.lineTo(w*.72,h);c.stroke();c.fillStyle='#4a2f6b';c.font='38px "Marck Script",cursive';[['Halil','2,50'],['İsmail','4,75'],['Kâzım','1,20'],['Hanımağa','—'],['Emine','0,85'],['Bekir','3,10'],['Süleyman','6,40'],['Dursun','—']].forEach(([a,b],i)=>{c.fillText(a,24,88+i*66);c.fillText(b,w*.75,88+i*66);});}),
    mektup:()=>{const g=yazili('mektup',.17,.105,(c,w,h)=>{c.strokeStyle='rgba(70,46,22,.6)';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(w/2,h*.56);c.lineTo(w,0);c.stroke();c.fillStyle='#2a2335';c.font='44px "Marck Script",cursive';c.fillText('Elif’e',w*.40,h*.84);},{kivrim:.003,renk:'#d9c8a0'});const k=M('kumas',{color:R(2.2,.25,.3)});g.koy(new T.BoxGeometry(.014,.0016,.107),k,-.03,.008,0);g.koy(new T.BoxGeometry(.172,.0016,.014),k,0,.0082,-.01);for(const s of [-1,1]){const o=g.koy(new T.TorusGeometry(.013,.0032,7,18),k,-.03+s*.015,.013,-.01,pi/2-.3,0,0);o.scale.set(1,.62,1);}return bitir(g);},
    cekic:()=>{const g=new T.Group(),m=atolye.model('cross_pein_hammer');const b=new T.Box3().setFromObject(m),c=b.getCenter(new T.Vector3());m.position.sub(c);const ic=new T.Group();ic.add(m);ic.rotation.x=pi/2;ic.scale.setScalar(1.15);const k=new T.Group();k.add(ic);k.position.y=.026;g.add(k);return g;},
    cingirak:()=>{const g=grup(),b=M('bronz');torna(g,b,[[0,.078],[.012,.077],[.026,.066],[.032,.040],[.040,.006],[.044,0],[.041,.001],[.030,.036],[.022,.062],[0,.068]],0,.034,0,0,0,1.25);g.koy(new T.TorusGeometry(.012,.003,8,18),b,-.082,.062,0,0,0,0);g.koy(new T.SphereGeometry(.011,12,9),M('koyuDemir'),.012,.018,.004);g.boru([[-.09,.062,.004],[-.13,.02,.03],[-.17,.004,.01],[-.21,.004,.05]],.004,M('kemer'),24,6);return bitir(g);},
    masrapa:()=>{const g=grup(),m=M('pasliDemir',{...metal,color:R(1.3,1.32,1.35)}),k=new T.Group();g.add(k);const o=new T.Mesh(new T.LatheGeometry(V2([[0,.002],[.040,.002],[.042,.006],[.042,.088],[.045,.091],[.040,.091],[.039,.008],[0,.006]]),30),m);k.add(o);const s=new T.Mesh(new T.TorusGeometry(.027,.0036,8,20,pi*1.1),m);s.position.set(.040,.046,0);s.rotation.z=-pi*.55;k.add(s);k.rotation.z=pi/2;k.position.set(.045,.043,0);return bitir(g);},
    cakmak:()=>{const g=grup(),p=M('pirinc',metal);g.koy(worldBoxGeo(.042,.013,.052,{tile:.2,pah:.003}),M('mermer',{roughness:.22,color:R(1.1,1.05,1.12)}),0,.007,.006);g.koy(worldBoxGeo(.043,.014,.016,{tile:.2,pah:.002}),p,0,.007,-.028);g.koy(new T.CylinderGeometry(.006,.006,.012,14),M('koyuDemir'),.010,.010,-.042,0,0,pi/2);for(const x of [-.0212,.0212])g.koy(new T.BoxGeometry(.0012,.0135,.053),p,x,.007,.006);return bitir(g);},
    muhur:()=>{const g=grup();const o=yap.muhur();o.rotation.z=pi/2;o.position.y=.0135;g.add(o);return g;},
    kasket:()=>sivilKasket(M('kumas',{color:R(2.5,2.45,2.4)})),
    sini:()=>{const g=grup(),m=M('pirinc',{color:0xb4603a,roughness:.40,metalness:.88});torna(g,m,[[0,.004],[.19,.004],[.205,.010],[.222,.026],[.228,.027],[.224,.022],[.208,.004],[.19,0],[0,0]],0,0,0,0,0,0,56);for(const r of [.06,.12,.17])g.koy(new T.TorusGeometry(r,.0013,6,56),m,0,.0048,0,pi/2);return bitir(g);},
    'mavi-boncuk':()=>{const g=grup(),c=(k)=>M('murekkepCam',{color:k,roughness:.12});g.koy(new T.SphereGeometry(.013,22,16),c(0x1238a0),0,.0115,0).scale.set(1,.88,1);const e=(r,k,y)=>g.koy(new T.CylinderGeometry(r,r,.0016,20),c(k),0,y,0);e(.0068,0xe8e8e4,.0226);e(.0046,0x4aa3d8,.0232);e(.0023,0x050812,.0238);g.boru([[.012,.012,0],[.03,.004,.012],[.055,.003,-.004]],.0009,M('ip'),12,5);return bitir(g);},
    gugum:()=>{const g=grup(),m=M('pirinc',{color:0xb4603a,roughness:.44,metalness:.86}),k=new T.Group();g.add(k);const o=new T.Mesh(new T.LatheGeometry(V2([[0,0],[.060,0],[.066,.01],[.092,.07],[.088,.12],[.05,.175],[.034,.21],[.040,.26],[.052,.275],[.046,.275],[.030,.24],[.028,.20],[.05,.16],[.08,.11],[.05,.012],[0,.01]]),36),m);k.add(o);const s=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[.04,.262,0],[.10,.25,0],[.118,.18,0],[.09,.10,0]].map(a=>new T.Vector3(...a))),20,.0062,8),m);k.add(s);k.rotation.z=pi/2+.10;k.rotation.y=.4;k.position.set(.13,.09,0);return bitir(g);},
    makas:()=>makas(.24,false),'gobek-makasi':()=>makas(.13,true),
    kama:()=>{const g=grup(),c=M('pasliDemir',{...metal,color:R(1.7,1.72,1.78)}),s=new T.Shape();s.moveTo(0,-.011);s.lineTo(.13,-.009);s.quadraticCurveTo(.165,-.004,.178,.006);s.quadraticCurveTo(.12,.013,0,.012);s.closePath();g.koy(new T.ExtrudeGeometry(s,{depth:.003,bevelEnabled:true,bevelSize:.0012,bevelThickness:.0011,bevelSegments:2}),c,.02,.006,0,-pi/2);g.koy(worldBoxGeo(.010,.014,.05,{tile:.2,pah:.002}),M('bronz'),.016,.008,0);g.boru([[.012,.009,0],[-.03,.010,.003],[-.075,.011,-.002],[-.105,.012,-.014]],.0115,M('kemer',{color:R(1.35,1.1,.78),roughness:.35}),22,10);g.koy(new T.SphereGeometry(.0125,12,9),M('bronz'),-.107,.012,-.015);return bitir(g);},
    kaval:()=>{const g=grup(),m=M('saman',{color:R(1.1,.86,.5)});g.koy(new T.CylinderGeometry(.0088,.0104,.42,16),m,0,.0105,0,0,0,pi/2);for(let i=0;i<7;i++)g.koy(new T.CylinderGeometry(.0031,.0031,.002,10),M('komur'),-.02+i*.026,.0200,0);for(const x of [-.19,-.08,.19])g.koy(new T.TorusGeometry(.0104,.0016,7,18),M('ip'),x,.0105,0,0,pi/2);return bitir(g);},
    orak:()=>{const g=grup(),c=M('pasliDemir',{metalness:.7,roughness:.5}),e=new T.CatmullRomCurve3([[.02,0],[.12,-.07],[.24,-.07],[.31,.02],[.28,.12],[.20,.17]].map(([x,z])=>new T.Vector3(x,.008,z))),n=46,p=[],ix=[];for(let i=0;i<=n;i++){const u=i/n,a=e.getPoint(u),t=e.getTangent(u),w=.020*(1-u)**.6+.0012;p.push(a.x-t.z*w,.007,a.z+t.x*w,a.x+t.z*w*.35,.011,a.z-t.x*w*.35);if(i<n){const j=i*2;ix.push(j,j+2,j+1,j+1,j+2,j+3);}}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.computeVertexNormals();geo.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===1?[]:[v*2]),2));const cc=c.clone();cc.side=T.DoubleSide;registerMat(cc);g.koy(geo,cc);g.koy(new T.CylinderGeometry(.013,.015,.13,14),M('ahsap'),-.05,.015,.012,0,.2,pi/2);for(let i=0;i<9;i++)g.koy(new T.TorusGeometry(.0155,.0028,6,16),M('keten',{color:R(1.3,1.1,.85)}),-.10+i*.0115,.015,.022-i*.0023,0,pi/2+.2);return bitir(g);},
    kirbac:()=>{const g=grup(),d=M('kemer');g.koy(new T.CylinderGeometry(.011,.014,.26,14),d,-.13,.014,0,0,0,pi/2);for(let i=0;i<12;i++)g.koy(new T.TorusGeometry(.0132,.0022,6,16),M('kemer',{color:0x4a2c1c}),-.24+i*.021,.014,0,0,pi/2);g.boru([[0,.013,0],[.10,.008,.05],[.20,.007,.02],[.22,.007,-.10],[.10,.008,-.14],[-.02,.007,-.09],[.02,.013,.03],[.14,.013,.09],[.28,.006,.08]],.0062,d,130,8);tutam(g,d,5,.05,.01,4,.0014);return bitir(g);},
    'raki-sisesi':()=>{const g=grup(),c=M('sirCam',{opacity:.42,color:0x9fc4b0}),k=new T.Group();g.add(k);const o=new T.Mesh(new T.LatheGeometry(V2([[0,0],[.038,0],[.041,.006],[.041,.12],[.030,.142],[.013,.158],[.013,.188],[.0155,.190],[.0155,.198],[0,.198]]),26),c);o.scale.z=.52;k.add(o);const t=new T.Mesh(new T.CylinderGeometry(.0100,.0100,.022,14),M('mantar'));t.position.y=.198;k.add(t);const e=new T.Mesh(new T.PlaneGeometry(.052,.058),M('kagit'));e.position.set(0,.066,.0222);k.add(e);k.rotation.set(-pi/2,0,.5);k.position.y=.022;return bitir(g);},
    'cep-saati':()=>{const g=grup(),m=M('pasliDemir',{...metal,roughness:.28,color:R(1.9,1.9,1.95)});torna(g,m,[[0,0],[.020,.001],[.0245,.005],[.0245,.009],[.021,.0125],[.0195,.0115],[0,.0115]]);const t=registerTex(new T.CanvasTexture(tuval(256,256,(c,w)=>{c.translate(w/2,w/2);c.fillStyle='#e6dec8';c.beginPath();c.arc(0,0,w/2,0,7);c.fill();c.fillStyle='#1c1712';c.font='bold 30px Georgia';c.textAlign='center';c.textBaseline='middle';['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((s,i)=>c.fillText(s,96*Math.sin(i*pi/6),-96*Math.cos(i*pi/6)));c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(34,-42);c.moveTo(0,0);c.lineTo(-20,-84);c.stroke();})),true);g.koy(new T.CircleGeometry(.0192,30),registerMat(new T.MeshStandardMaterial({map:t,roughness:.4})),0,.0119,0,-pi/2);g.koy(new T.CylinderGeometry(.003,.003,.007,10),m,0,.007,-.028,pi/2);g.koy(new T.TorusGeometry(.0062,.0013,7,18),m,0,.007,-.036,pi/2);for(let i=0;i<26;i++){const a=i*.2;g.koy(new T.TorusGeometry(.0034,.0009,6,12),m,.018*Math.sin(a*1.7)+i*.0036,.003,-.043-.018*Math.cos(a*1.3),i%2?pi/2:.3,a,0);}return bitir(g);},
    'tespih-tanesi':()=>{const g=grup(),t=M('pirinc',{color:0xb45a14,metalness:.05,roughness:.18});for(const [x,z] of [[0,0],[.028,.012],[-.022,.024],[.012,-.030],[-.034,-.014]])g.koy(new T.SphereGeometry(.0068,16,12),t,x,.0064,z).scale.set(1.12,.94,1);g.boru([[-.034,.004,-.014],[-.01,.003,0],[.02,.004,.02],[.05,.003,.006]],.0008,M('ip'),18,5);return bitir(g);},
    anahtar:()=>{const g=new T.Group(),o=yap.anahtar();o.position.y=.0045;o.scale.setScalar(1.25);g.add(o);return g;},
    'gozluk-cami':()=>{const g=grup(),c=M('sirCam',{opacity:.5,color:0xdff0f4}),m=M('pasliDemir',{...metal,color:R(1.4,1.4,1.45)}),r=zar(3);g.koy(new T.TorusGeometry(.020,.0011,7,30),m,0,.0025,0,pi/2);for(let i=0;i<6;i++){const a=i*1.05,s=new T.Shape();s.moveTo(0,0);s.lineTo(.018*Math.cos(a),.018*Math.sin(a));s.lineTo(.018*Math.cos(a+.8),.018*Math.sin(a+.8));g.koy(new T.ExtrudeGeometry(s,{depth:.0014,bevelEnabled:false}),c,(r()-.5)*.012,.002+r()*.002,(r()-.5)*.012,-pi/2+(r()-.5)*.2);}g.boru([[.020,.003,0],[.05,.003,-.012],[.085,.003,.0],[.098,.003,.016]],.0010,m,18,6);return bitir(g);},
    'bos-kovan':()=>{const g=grup(),p=M('pirinc',{...metal,roughness:.3});for(const [x,z,a] of [[0,0,.4],[.055,.03,1.7]]){const o=torna(g,p,[[0,0],[.0062,0],[.0062,.0018],[.0050,.0026],[.0058,.0036],[.0056,.046],[.0043,.050],[.0043,.058],[.0036,.058],[.0036,.049],[0,.048]],x,.0060,z,0,0,pi/2,20);o.rotation.set(pi/2,0,a);}return bitir(g);},
    duduk:()=>{const g=new T.Group(),o=yap.duduk();o.position.y=.0125;o.scale.setScalar(1.05);g.add(o);const p=o;p.rotation.x=.2;return g;},
    'asker-dugmesi':()=>{const g=new T.Group(),o=yap.dugme();o.position.y=.006;o.rotation.z=.25;g.add(o);return g;},
    bilezik:()=>{const g=grup(),a=M('altin'),p=[];for(let i=0;i<=120;i++){const u=i/120*2*pi;p.push(u);}for(const s of [0,pi]){const pts=p.map(u=>[(.031+.0024*Math.cos(u*22+s))*Math.cos(u),.0060+.0024*Math.sin(u*22+s),(.031+.0024*Math.cos(u*22+s))*Math.sin(u)]);g.boru(pts,.0023,a,260,7);}return bitir(g);}
  };
  /** Küçük şey uzaktan seçilsin diye büyür */
  const BOY={'mavi-boncuk':2.1,'asker-dugmesi':2.3,duduk:1.55,'tespih-tanesi':1.9,'bos-kovan':1.7,bilezik:1.45,'gozluk-cami':1.6,'cep-saati':1.6,cakmak:1.6,muhur:1.9,anahtar:1.35,muska:1.35,'gobek-makasi':1.3,'tutun-kirintisi':1.35,'boya-kirintisi':1.3,'kuru-ot':1.3,'kirmizi-yun-ipi':1.3,'boz-yun':1.5,'kece-tuyu':1.5,'sari-yazma-parcasi':1.5,'mor-oya':1.6,mektup:1.3,'defter-yapragi':1.25,cingirak:1.15};

  // --- Müfettişin taşları ---
  function sivilKasket(mal,siper=true){
    const g=grup();torna(g,mal,[[0,.092],[.06,.090],[.112,.078],[.134,.060],[.128,.046],[.104,.040],[.098,.030],[.098,0],[.094,0],[.094,.034]].reverse(),0,0,0,0,0,0,40);torna(g,M('kemer',{color:0x3a261c}),[[.0995,.002],[.1005,.004],[.1005,.024],[.0995,.026]],0,0,0,0,0,0,40);
    if(siper){const s=new T.Shape();s.absarc(0,0,.100,-.95,pi+.95,false);const geo=new T.RingGeometry(.092,.155,36,3,pi*1.14,pi*.72),p=geo.attributes.position;for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getY(i));p.setZ(i,-(r-.092)*.34);}geo.computeVertexNormals();const m=M('kemer',{color:0x2a1c16,roughness:.42,side:T.DoubleSide});g.koy(geo,m,0,.012,0,-pi/2);}
    g.koy(new T.SphereGeometry(.007,10,8),mal,0,.093,0);return bitir(g);
  }
  function kasket(mal,siper=true){
    const g=grup(),N=64;
    // Oval crown of a period peaked cap: raised front, low rear, rolled overhang.
    // Separate band and downward-curved leather peak, without badges or emblems.
    const halkalar=(rows)=>{const xyz=[],uv=[],ix=[];
      rows.forEach(([y,x,z,egim=0],j)=>{for(let i=0;i<=N;i++){const a=i/N*2*pi;xyz.push(Math.sin(a)*x,y+Math.cos(a)*egim,Math.cos(a)*z);uv.push(i/N,j/(rows.length-1));}});
      for(let j=0;j<rows.length-1;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;ix.push(a,b,c,b,d,c);}
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();return geo;
    };
    const deri=M('kemer',{color:0x3b424a,roughness:.35,metalness:.02,side:T.DoubleSide}),band=M('kumas',{color:0x434b56,roughness:.9,side:T.DoubleSide});
    g.koy(halkalar([[.040,.090,.108],[.047,.094,.114,.004],[.057,.110,.128,.013],[.076,.126,.145,.022],[.088,.126,.145,.021],[.094,.109,.130,.017],[.096,.064,.079,.007],[.095,0,0]]),mal);
    g.koy(halkalar([[.010,.091,.108],[.014,.095,.112],[.022,.095,.112],[.024,.096,.113],[.026,.095,.112],[.028,.096,.113],[.030,.095,.112],[.032,.096,.113],[.034,.095,.112],[.036,.096,.113],[.040,.095,.112],[.047,.090,.108,.004],[.040,.086,.103],[.012,.086,.103],[.010,.091,.108]]),band);
    g.koy(halkalar([[.008,.092,.109],[.010,.097,.114],[.023,.097,.114],[.026,.094,.111]]),deri);
    if(siper){
      const xyz=[],uv=[],ix=[],U=42,V=9,Q=(U+1)*(V+1);
      for(let k=0;k<2;k++)for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
        const a=-pi*.49+pi*.98*i/U,t=j/V,c=Math.cos(a);
        xyz.push(Math.sin(a)*(.091+.035*t),.020-.017*t+.003*(1-c)-.003*k,(.112+.061*t)*c);uv.push(i/U,t);
      }
      for(let k=0;k<2;k++)for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=k*Q+j*(U+1)+i,b=a+1,c=a+U+1,d=c+1;if(!k)ix.push(a,c,b,b,c,d);else ix.push(a,b,c,b,d,c);}
      for(let i=0;i<U;i++){const a=V*(U+1)+i,b=a+1,c=a+Q,d=c+1;ix.push(a,b,c,b,d,c);}
      for(let j=0;j<V;j++)for(const i of [0,U]){const a=j*(U+1)+i,b=a+U+1,c=a+Q,d=b+Q;ix.push(a,b,c,b,d,c);}
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();g.koy(geo,deri);
    }
    return bitir(g);
  }
  const tas={
    kelepce(){const g=grup(),m=M('pasliDemir',{...metal,roughness:.36,color:R(1.55,1.58,1.65)});for(const s of [-1,1]){g.koy(new T.TorusGeometry(.036,.0062,10,38),m,s*.062,.0066,s*.008,pi/2);g.koy(worldBoxGeo(.030,.015,.022,{tile:.2,pah:.004}),m,s*.034,.0085,s*.004);g.koy(new T.CylinderGeometry(.0026,.0026,.002,10),M('komur'),s*.034,.0168,s*.004);}for(let i=0;i<4;i++)g.koy(new T.TorusGeometry(.0078,.0022,7,16),m,-.0165+i*.011,.0078,0,i%2?pi/2:.35,0,0).scale.set(1.25,1,1);return bitir(g);},
    sapka:()=>kasket(M('kumas',{color:0x505b69,roughness:.9,side:T.DoubleSide})),
    'arama-izni'(){const g=yazili('arama',.15,.205,(c,w,h)=>{c.fillStyle=c.strokeStyle='#241c18';c.textAlign='center';c.font='700 34px "Courier Prime",monospace';c.fillText('T.C.',w/2,66);c.font='700 42px "Courier Prime",monospace';c.fillText('ARAMA İZNİ',w/2,122);c.lineWidth=3;c.beginPath();c.moveTo(60,146);c.lineTo(w-60,146);c.stroke();c.textAlign='left';c.font='25px "Courier Prime",monospace';['Sarıkuyu köyünde bir','hanenin aranmasına','Cumhuriyet Savcılığınca','izin verilmiştir.','Günde bir ev.'].forEach((s,i)=>c.fillText(s,56,206+i*44));c.save();c.translate(w*.66,h*.80);c.rotate(-.2);c.globalAlpha=.8;c.strokeStyle=c.fillStyle='#8a1f1a';c.lineWidth=8;c.beginPath();c.arc(0,0,72,0,7);c.stroke();c.lineWidth=3;c.beginPath();c.arc(0,0,58,0,7);c.stroke();c.textAlign='center';c.font='700 27px "Courier Prime",monospace';c.fillText('SAVCILIK',0,8);c.restore();},{kivrim:.006});return g;},
    buyutec(){const g=grup();g.koy(new T.TorusGeometry(.045,.0056,12,40),M('pirinc'),0,.009,-.045,pi/2);g.koy(new T.CylinderGeometry(.044,.044,.004,36),M('sirCam',{opacity:.30}),0,.009,-.045);g.koy(new T.CylinderGeometry(.0068,.0068,.020,14),M('pirinc'),0,.009,.012,pi/2);torna(g,M('masaMese'),[[0,0],[.0080,.001],[.0100,.014],[.0088,.045],[.0118,.082],[.0080,.096],[0,.098]],0,.0105,.020,pi/2);return bitir(g);},
    tebesir(){const g=grup();const o=g.koy(new T.CylinderGeometry(.0088,.0100,.085,16),M('mermer',{color:R(.80,.79,.74),roughness:1,map:null,normalMap:null,roughnessMap:null}),0,.010,0,pi/2);o.rotation.z=.0;g.koy(new T.CylinderGeometry(.0078,.0090,.004,16),M('mermer',{color:R(.86,.85,.80),roughness:1,map:null,normalMap:null,roughnessMap:null}),0,.010,.0435,pi/2);return bitir(g);}
  };
  return {
    var_:ad=>ad in kur,adlar:Object.keys(kur),
    kur(ad){const g=(kur[ad]??kur.mektup)();const d=new T.Group();g.scale.multiplyScalar(BOY[ad]??1);d.add(g);d.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=o.receiveShadow=true;}});return d;},
    tas:ad=>tas[ad](),leke,damla,grup,bitir,M,yazili,torna
  };
}
