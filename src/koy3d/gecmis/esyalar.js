import * as T from 'three';
import {gltfYukle} from '../yukleme/gltf.js';
import {worldBoxGeo,sabitParcalar} from '../geometri.js';
import {alev,korYuzeyi} from '../ates.js';

// Elden ele geçen eşyalar. Hepsi metre ölçeğinde; tutma noktası kendi sıfırındadır.
const pi=Math.PI,V2=(a)=>a.map(p=>new T.Vector2(...p)),V3=a=>a.map(p=>new T.Vector3(...p));
const model=import.meta.glob('../model/{cross_pein_hammer,brass_diya_lantern}.glb',{eager:true,query:'?url',import:'default'});

function tuval(w,h,ciz){const c=document.createElement('canvas');c.width=w;c.height=h;ciz(c.getContext('2d',{willReadFrequently:true}),w,h);return c;}

export function esyaAtolyesi(lib,{fener,saat}){
  const onbellek=new Map(),hazir=new Map();
  /** Köyün malzemesi, ama kar ve yıkıntı örtüsünden etkilenmez. */
  const M=(ad,ek={})=>{
    const k=(typeof ad==='string'?ad:ad.uuid)+JSON.stringify(ek);if(onbellek.has(k))return onbellek.get(k);
    const m=lib.registerMat((typeof ad==='string'?lib.mats[ad]:ad).clone());m.defines={...m.defines,GECMIS_YOK:''};
    for(const [a,b] of Object.entries(ek))if(m[a]?.isColor)m[a].set(b);else m[a]=b;
    onbellek.set(k,m);return m;
  };
  const grup=()=>{
    const g=new T.Group();
    g.koy=(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o;};
    g.boru=(p,r,mat,n=24,k=7)=>g.koy(new T.TubeGeometry(new T.CatmullRomCurve3(V3(p)),n,r,k),mat);
    return g;
  };
  const bitir=g=>{sabitParcalar(g);g.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.transparent;o.receiveShadow=true;}});return g;};
  const doku=(c,renk=true)=>lib.registerTex(new T.CanvasTexture(c),renk);

  const yap={
    duduk(ipli=true){
      const g=grup(),p=M('pirinc');
      g.koy(new T.CylinderGeometry(.0125,.0125,.058,20),p,0,0,0,0,0,pi/2);
      g.koy(new T.BoxGeometry(.016,.012,.012),M('koyuDemir'),.013,.0105,0);
      g.koy(new T.CircleGeometry(.008,18),M('komur'),.0292,0,0,0,pi/2);
      for(const x of [-.022,.0245])g.koy(new T.TorusGeometry(.0123,.0014,7,20),M('bronz'),x,0,0,0,pi/2);
      g.koy(new T.TorusGeometry(.0085,.0016,8,22),p,-.036,0,0,pi/2);
      if(ipli)g.boru([[-.044,0,0],[-.06,-.03,.012],[-.05,-.075,.004],[-.012,-.098,-.01],[.02,-.07,-.004],[.012,-.03,.01],[-.03,-.004,.012]],.0016,M('ip'),48,5);
      return bitir(g);
    },
    ip(){ // kopuk düdük ipi
      const g=grup(),m=M('ip');
      g.boru([[-.09,.004,.02],[-.05,.005,-.03],[.0,.004,-.036],[.036,.006,.004],[.0,.008,.028],[-.024,.006,.006],[.012,.005,-.012],[.07,.004,-.006],[.105,.005,.03]],.0024,m,72,6);
      for(const [x,z,a] of [[-.09,.02,2.4],[.105,.03,.5]])for(let i=-1;i<=1;i++)g.boru([[x,.005,z],[x+.012*Math.cos(a+i*.4),.006,z+.012*Math.sin(a+i*.4)],[x+.022*Math.cos(a+i*.6),.004+.003*i,z+.022*Math.sin(a+i*.6)]],.0008,m,8,4);
      return bitir(g);
    },
    dugme(){
      const g=grup(),p=M('pirinc');
      g.koy(new T.LatheGeometry(V2([[0,-.003],[.0115,-.003],[.0128,-.0014],[.0124,.0012],[.0102,.0026],[0,.0034]]),28),p);
      const ay=g.koy(new T.TorusGeometry(.0056,.0011,7,20,pi*1.38),M('bronz'),-.0006,.0032,0,-pi/2);ay.rotation.z=.97;
      const y=new T.Shape();for(let j=0;j<10;j++){const a=j*pi/5,r=j%2?.0012:.003;y[j?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a));}
      g.koy(new T.ShapeGeometry(y),M('bronz'),.0036,.0036,0,-pi/2);
      g.koy(new T.TorusGeometry(.003,.0007,6,14),p,0,-.005,0);
      g.boru([[0,-.006,0],[.004,-.012,.003],[-.002,-.018,.004],[.006,-.022,.0]],.0005,M('kumas'),14,4);
      return bitir(g);
    },
    kapak(){
      const g=grup(),m=M('pasliDemir',{color:new T.Color(1.5,1.35,1.1),metalness:.5,roughness:.55});
      g.koy(new T.LatheGeometry(V2([[0,0],[.017,0],[.0185,.002],[.0185,.012],[.017,.014],[0,.0135]]),30),m);
      for(let i=0;i<24;i++){const a=i*pi/12;g.koy(new T.BoxGeometry(.0016,.010,.0014),m,.0187*Math.sin(a),.007,.0187*Math.cos(a),0,a);}
      g.koy(new T.TorusGeometry(.0092,.0011,7,22),m,0,.0142,0,pi/2);
      g.boru([[.0,.0145,0],[.02,.018,.006],[.034,.006,.018],[.05,.002,.012]],.0006,M('koyuDemir'),14,4);
      return bitir(g);
    },
    kibrit(yanik=true){
      const g=grup();
      g.koy(worldBoxGeo(.026,.0026,.0026,{tile:.2,pah:0}),M('ahsap'),-.009,0,0);
      g.koy(worldBoxGeo(.018,.0022,.0022,{tile:.2,pah:0}),M(yanik?'komur':'ahsap'),.0125,yanik?.0008:0,0,0,0,yanik?.12:0);
      g.koy(new T.SphereGeometry(.0024,10,8),M(yanik?'yanikAhsap':'kirmiziRaptiye'),.0222,yanik?.002:0,0).scale.set(1.35,1,1);
      return bitir(g);
    },
    kirikAnahtar(){
      const g=grup(),m=M('pasliDemir',{metalness:.45,color:new T.Color(1.7,1.4,1.05)});
      g.koy(new T.CylinderGeometry(.0042,.0042,.03,12),m,0,0,0,0,0,pi/2);
      g.koy(new T.CylinderGeometry(.0044,.0024,.004,9),M('koyuDemir'),-.0165,.0004,0,0,.3,pi/2);
      for(const x of [.002,.0105])g.koy(new T.BoxGeometry(.0046,.0034,.017),m,x,0,.0098);
      g.koy(new T.BoxGeometry(.013,.0034,.0036),m,.0062,0,.0165);
      return bitir(g);
    },
    anahtar(){
      const g=grup(),m=M('pasliDemir',{metalness:.45,color:new T.Color(1.7,1.4,1.05)});
      g.koy(new T.TorusGeometry(.0165,.0033,9,26),m,-.052,0,0,pi/2);
      g.koy(new T.CylinderGeometry(.0042,.0042,.082,12),m,.004,0,0,0,0,pi/2);
      for(const x of [-.03,-.024])g.koy(new T.CylinderGeometry(.0062,.0062,.0032,12),m,x,0,0,0,0,pi/2);
      for(const x of [.028,.0385])g.koy(new T.BoxGeometry(.0048,.0036,.018),m,x,0,.0102);
      g.koy(new T.BoxGeometry(.0148,.0036,.0038),m,.0335,0,.0175);
      return bitir(g);
    },
    kilit(){ // gövde altta, halka üstte: sıfır noktası halkanın tepesi
      const g=grup(),m=M('pasliDemir',{metalness:.75,color:0xb8aa96});
      g.koy(new T.TorusGeometry(.024,.0056,10,26,pi),m,0,-.026,0);
      for(const s of [-1,1])g.koy(new T.CylinderGeometry(.0056,.0056,.022,10),m,s*.024,-.036,0);
      g.koy(worldBoxGeo(.074,.066,.026,{tile:.3,pah:.006}),m,0,-.077,0);
      for(const s of [-1,1])for(const y of [-.053,-.101])g.koy(new T.SphereGeometry(.0042,10,8),M('pirinc'),s*.029,y,.0135);
      g.koy(new T.CylinderGeometry(.009,.009,.003,16),M('pirinc'),0,-.074,.0145,pi/2);g.koy(new T.BoxGeometry(.0026,.009,.001),M('komur'),0,-.076,.0166);
      return bitir(g);
    },
    teneke(){ // on sekiz litrelik gaz tenekesi; sıfır noktası sapın ortası
      const g=grup(),m=M('pasliDemir',{metalness:.55,roughness:.74,color:0xc9c2b0}),Y=-.47;
      g.koy(worldBoxGeo(.236,.35,.236,{tile:.7,pah:.012}),m,0,Y+.175,0);
      for(const y of [.012,.338])for(const s of [0,1])g.koy(worldBoxGeo(.246,.014,.246,{tile:.6,pah:.004}),m,0,Y+y,0,0,s*pi/2);
      for(let i=0;i<4;i++){
        const a=i*pi/2,n=[Math.sin(a),Math.cos(a)];
        for(const s of [-1,1]){const o=g.koy(new T.CylinderGeometry(.0044,.0044,.34,8),m,n[0]*.1185,Y+.175,n[1]*.1185);o.rotation.set(0,a,0,'YXZ');o.rotateZ(s*.56);}
      }
      const t=doku(tuval(256,160,(c,w,h)=>{c.fillStyle='#7c3a22';c.fillRect(0,0,w,h);c.strokeStyle='#e8d9b0';c.lineWidth=5;c.strokeRect(9,9,w-18,h-18);c.fillStyle='#ecdcb4';c.textAlign='center';c.font='700 58px Georgia';c.fillText('GAZ',w/2,74);c.font='22px Georgia';c.fillText('18 LİTRE',w/2,112);
        c.globalCompositeOperation='destination-out';for(let i=0;i<420;i++){c.globalAlpha=.12+.5*((i*37)%10)/10;c.fillRect((i*97)%w,(i*61)%h,2+(i%5),1+(i%3)*2);}}));
      g.koy(new T.PlaneGeometry(.15,.094),M(new T.MeshStandardMaterial({map:t,transparent:true,roughness:.8,metalness:.2,polygonOffset:true,polygonOffsetFactor:-2}),{etiket:1}),0,Y+.19,.1195);
      g.koy(new T.CylinderGeometry(.019,.021,.03,20),m,.07,Y+.362,.07);
      g.boru([[-.075,Y+.35,0],[-.07,-.035,0],[-.03,-.004,0],[.03,-.004,0],[.07,-.035,0],[.075,Y+.35,0]],.0056,M('koyuDemir'),30,8);
      return bitir(g);
    },
    bebek(){ // Zehra'nın bez bebeği
      const R=(a,b,c)=>new T.Color(a,b,c),g=grup(),b=M('keten',{color:R(1.75,1.42,1.08)}),e=M('kumas',{color:R(2.3,.62,.42)}),s=M('ip',{color:R(.62,.36,.2)}),o=M('keten',{color:R(1.9,1.8,1.6)});
      g.koy(new T.SphereGeometry(.03,20,16),b,0,.105,0).scale.set(1,1.08,.9);
      g.koy(new T.LatheGeometry(V2([[0,-.034],[.057,-.034],[.055,-.03],[.038,.02],[.028,.05],[.026,.066],[.014,.08],[0,.082]]),20),e);
      g.koy(new T.LatheGeometry(V2([[.0475,-.012],[.0385,.022],[.0275,.052]]),12,-.8,1.6),M('keten',{color:R(1.9,1.8,1.6),side:T.DoubleSide}));
      for(const k of [-1,1]){
        g.boru([[k*.022,.07,0],[k*.048,.052,.008],[k*.072,.022,.012]],.0092,e,12,9);g.koy(new T.SphereGeometry(.0098,10,8),b,k*.075,.017,.012);
        g.boru([[k*.018,-.03,0],[k*.022,-.062,.004],[k*.024,-.094,.0]],.0102,b,12,9);g.koy(new T.SphereGeometry(.0125,10,8),M('kemer'),k*.025,-.1,.005).scale.set(1,.8,1.4);
        g.boru([[k*.024,.115,-.006],[k*.036,.092,.004],[k*.038,.062,.012],[k*.034,.042,.016]],.0062,s,18,7);g.koy(new T.TorusGeometry(.0062,.002,6,12),e,k*.036,.052,.014,pi/2);
        g.koy(new T.SphereGeometry(.0034,10,8),M('komur'),k*.0105,.109,.0262);
      }
      g.koy(new T.SphereGeometry(.0315,20,12,0,2*pi,0,pi*.52),s,0,.1075,-.0035).rotation.x=-.32;
      g.koy(new T.TorusGeometry(.0305,.0052,8,24),o,0,.113,-.002,pi/2-.35);
      g.boru([[-.008,.0925,.0262],[0,.0905,.0272],[.008,.0925,.0262]],.0009,M('kirmiziRaptiye'),10,5);
      return bitir(g);
    },
    mendil(){
      const g=grup(),n=26,geo=new T.PlaneGeometry(.24,.24,n,n),p=geo.attributes.position;
      for(let i=0;i<p.count;i++){
        const x=p.getX(i)/.12,y=p.getY(i)/.12,r=Math.hypot(x,y),a=Math.atan2(y,x);
        const k=1-.34*r*(.5+.5*Math.sin(a*5+1.3)),z=.012+.016*Math.sin(x*6+y*2)*Math.cos(y*5-x*1.6)*r+.012*Math.sin(a*5+1.3)*r*r-.006*r;
        p.setXYZ(i,x*.12*k,y*.12*k,Math.max(.0015,z));
      }
      geo.computeVertexNormals();
      const t=doku(tuval(512,512,(c,w,h)=>{
        c.fillStyle='#d9d3c4';c.fillRect(0,0,w,h);for(let i=0;i<w;i+=3){c.fillStyle=`rgba(120,110,96,${.05+.04*Math.sin(i)})`;c.fillRect(i,0,1,h);c.fillRect(0,i,w,1);}
        c.strokeStyle='#6d7f94';c.lineWidth=5;c.strokeRect(24,24,w-48,h-48);c.lineWidth=2;c.strokeRect(36,36,w-72,h-72);
        for(const [x,y,r] of [[270,250,74],[214,292,46],[330,214,40],[258,330,30],[360,300,16],[180,220,14],[300,370,10]]){const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(92,22,16,.92)');q.addColorStop(.72,'rgba(104,30,20,.78)');q.addColorStop(.93,'rgba(74,18,12,.7)');q.addColorStop(1,'rgba(110,40,28,0)');c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,7);c.fill();}
        c.font='italic 40px Georgia';c.fillStyle='#5d6f88';c.fillText('S',w-84,h-58);}));
      g.koy(geo,M(new T.MeshStandardMaterial({map:t,normalMap:lib.mats.keten.normalMap,roughness:.95,side:T.DoubleSide}),{mendil:1}),0,0,0,-pi/2);
      return bitir(g);
    },
    kagit(){ // yedi isim
      const g=grup(),t=doku(tuval(384,512,(c,w,h)=>{
        c.fillStyle='#cdbb93';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=`rgba(80,58,30,${.03+.06*((i*31)%9)/9})`;c.fillRect((i*83)%w,(i*139)%h,3,2);}
        c.fillStyle='#3a2a52';c.font='italic 42px Georgia';for(let i=0;i<7;i++){const y=86+i*58;c.globalAlpha=.9;c.beginPath();c.moveTo(56,y);for(let x=56;x<150+((i*67)%150);x+=7)c.lineTo(x,y-9*Math.abs(Math.sin(x*.09+i*2))-5*Math.sin(x*.31+i));c.strokeStyle='#2f2348';c.lineWidth=3.4;c.stroke();c.fillText(String(i+1),22,y+5);if(i<1){c.beginPath();c.moveTo(20,y-8);c.lineTo(280,y-4);c.lineWidth=5;c.stroke();}}}));
      const geo=new T.PlaneGeometry(.15,.2,6,8),p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.007*Math.sin(p.getX(i)*30)+.02*(p.getY(i)*5)**2);geo.computeVertexNormals();
      g.koy(geo,M(new T.MeshStandardMaterial({map:t,roughness:.9,side:T.DoubleSide}),{kagit7:1}),0,.02,0);return bitir(g);
    },
    surgu(){ // cami kapısının içerideki sürgüsü
      const g=grup();g.koy(worldBoxGeo(1.62,.105,.07,{tile:.8,pah:.008}),M('masaMese'));
      for(const x of [-.6,.6]){g.koy(worldBoxGeo(.055,.18,.02,{tile:.4,pah:.003}),M('koyuDemir'),x,0,-.052);g.koy(worldBoxGeo(.055,.02,.1,{tile:.4,pah:.003}),M('koyuDemir'),x,-.066,-.008);g.koy(worldBoxGeo(.055,.07,.016,{tile:.4,pah:.003}),M('koyuDemir'),x,-.038,.044);}
      return bitir(g);
    },
    tespih(){ // otuz üç kehribar tane, imame ve püskül; sıfır noktası halkanın tepesi
      const g=grup(),t=M('pirinc',{color:0x9a4a16,metalness:.05,roughness:.22}),n=33,R=.043;
      const b=new T.InstancedMesh(new T.SphereGeometry(.0048,12,9),t,n),X=new T.Matrix4();for(let i=0;i<n;i++){const a=(i+.5)/n*2*pi;b.setMatrixAt(i,X.makeTranslation(Math.sin(a)*R*.82,Math.cos(a)*R*1.25-R*1.25,.0016*Math.sin(i*2.1)));}b.castShadow=true;b.computeBoundingSphere();g.add(b);
      g.koy(new T.LatheGeometry(V2([[0,-.014],[.0032,-.013],[.0042,-.004],[.003,.006],[.0046,.010],[0,.013]]),14),t,0,-R*2.5-.013,0);
      for(let i=0;i<9;i++){const a=i*.7;g.boru([[0,-R*2.5-.026,0],[Math.cos(a)*.004,-R*2.5-.042,Math.sin(a)*.004],[Math.cos(a)*.007,-R*2.5-.060,Math.sin(a)*.007]],.0009,M('ip',{color:0x7c2a22}),6,4);}
      return g;
    },
    tespihYerde(){ // karın üstüne serilmiş hâli
      const g=grup(),t=M('pirinc',{color:0x9a4a16,metalness:.05,roughness:.22}),n=33,b=new T.InstancedMesh(new T.SphereGeometry(.0048,12,9),t,n),X=new T.Matrix4();
      for(let i=0;i<n;i++){const a=i/n*2*pi,q=.040*(1+.22*Math.sin(a*2+.6)+.12*Math.sin(a*3));b.setMatrixAt(i,X.makeTranslation(Math.cos(a)*q,.0046,Math.sin(a)*q*.8));}b.castShadow=true;b.computeBoundingSphere();g.add(b);
      g.koy(new T.CylinderGeometry(.003,.0042,.026,12),t,.066,.005,.004,0,0,pi/2);for(let i=0;i<9;i++)g.boru([[.079,.005,.004],[.092,.003,.004+(i-4)*.0016],[.110,.002,.004+(i-4)*.0036]],.0009,M('ip',{color:0x7c2a22}),6,4);
      return g;
    },
    bakrac(){ // bakır su bakracı; sıfır noktası kulpun ortası
      const g=grup(),m=M('pirinc',{color:0xb4603a,roughness:.46,metalness:.86}),Y=-.33;
      g.koy(new T.LatheGeometry(V2([[0,0],[.088,0],[.104,.012],[.122,.09],[.118,.15],[.098,.19],[.108,.205],[.104,.207],[.092,.19],[.112,.15],[.115,.09],[.098,.018],[0,.010]]),36),m,0,Y,0);
      g.koy(new T.TorusGeometry(.107,.004,8,36),m,0,Y+.206,0,pi/2);for(const k of [-1,1])g.koy(new T.TorusGeometry(.012,.0036,8,16),M('koyuDemir'),k*.106,Y+.19,0,0,pi/2);
      g.boru([[-.106,Y+.20,0],[-.094,Y+.28,0],[-.05,-.006,0],[0,0,0],[.05,-.006,0],[.094,Y+.28,0],[.106,Y+.20,0]],.0042,M('koyuDemir'),34,8);
      return bitir(g);
    },
    emir(){ // muhtarın mühürlü emri
      const g=grup(),t=doku(tuval(384,512,(c,w,h)=>{
        c.fillStyle='#d2c29c';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=`rgba(80,58,30,${.03+.05*((i*31)%9)/9})`;c.fillRect((i*83)%w,(i*139)%h,3,2);}
        c.fillStyle=c.strokeStyle='#241c33';c.textAlign='center';c.font='600 26px Georgia';c.fillText('SARIKUYU MUHTARLIĞI',w/2,66);c.textAlign='left';c.font='italic 25px Georgia';['Onbaşı Rıza’ya,','Köy kıyısındaki boş ev','bu gece yakılacaktır.','İçinde kimse yoktur.','22.I.1936'].forEach((s,i)=>c.fillText(s,40,136+i*46));
        c.save();c.translate(262,410);c.rotate(-.2);c.globalAlpha=.78;c.strokeStyle=c.fillStyle='#8a1f1a';c.lineWidth=7;c.beginPath();c.arc(0,0,62,0,7);c.stroke();c.lineWidth=2;c.beginPath();c.arc(0,0,50,0,7);c.stroke();c.textAlign='center';c.font='700 24px Georgia';c.fillText('MUHTAR',0,-2);c.font='600 17px Georgia';c.fillText('D. YILDIZ',0,22);c.restore();}));
      const geo=new T.PlaneGeometry(.15,.2,6,8),p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.006*Math.sin(p.getX(i)*26)+.016*Math.abs(p.getY(i)*6)**1.4*.4);geo.computeVertexNormals();
      g.koy(geo,M(new T.MeshStandardMaterial({map:t,roughness:.9,side:T.DoubleSide}),{emir36:1}),0,.02,0);return bitir(g);
    },
    muhur(){ // pirinç mühür
      const g=grup();g.koy(new T.LatheGeometry(V2([[0,-.03],[.0135,-.03],[.0135,-.022],[.007,-.018],[.006,-.004],[.0115,.008],[.012,.018],[.006,.026],[0,.027]]),22),M('pirinc'));return bitir(g);
    },
    kupe(){ // ince altın küpe: halka ve sallanan damla
      const g=grup(),a=M('altin');g.koy(new T.TorusGeometry(.0085,.0009,8,28),a,0,-.0085,0);g.koy(new T.SphereGeometry(.0032,12,10),a,0,-.0205,0);g.koy(new T.LatheGeometry(V2([[0,-.012],[.0044,-.009],[.0052,-.004],[.002,.003],[0,.004]]),14),a,0,-.0275,0);g.koy(new T.SphereGeometry(.0022,10,8),M('kirmiziRaptiye'),0,-.0315,.0046);return bitir(g);
    },
    eldiven(){ // çırağın deri eldiveni, avuç yukarı
      const g=grup(),d=M('kemer',{color:0xe0a878});g.koy(worldBoxGeo(.085,.022,.10,{tile:.4,pah:.010}),d,0,.012,0);
      for(let i=0;i<4;i++){const x=-.031+i*.0205,b=.058+(i===1||i===2?.012:i===3?-.006:0);g.boru([[x,.013,-.045],[x*1.08,.022,-.045-b*.55],[x*1.12,.016,-.045-b]],.0098,d,10,9);g.koy(new T.SphereGeometry(.0098,10,8),d,x*1.12,.016,-.045-b);}
      g.boru([[.038,.012,.012],[.064,.018,-.010],[.072,.014,-.040]],.0112,d,10,9);g.koy(new T.SphereGeometry(.0112,10,8),d,.072,.014,-.040);
      g.koy(new T.CylinderGeometry(.046,.052,.055,20,1,true),M('kemer',{color:0xc08a5e,side:T.DoubleSide}),0,.014,.072,pi/2).scale.set(1,1,.34);return bitir(g);
    },
    // Öfkeli kalabalığın elindekiler. Sıfır noktası tutulan yer; sap +y'ye uzanır.
    sopa(){
      const g=grup(),k=M('kirisAhsap');g.koy(new T.LatheGeometry(V2([[0,-.17],[.017,-.168],[.019,-.10],[.018,.1],[.022,.38],[.027,.62],[.024,.70],[0,.715]]),11),k).rotation.z=.03;
      for(const [y,a] of [[.24,.6],[.44,2.9],[.56,4.6]])g.koy(new T.SphereGeometry(.013,9,7),k,.021*Math.sin(a),y,.021*Math.cos(a)).scale.set(1,1.5,1);return bitir(g);
    },
    dirgen(){ // üç çatallı ot dirgeni
      const g=grup(),d=M('pasliDemir');g.boru([[.006,-1.05,0],[-.004,-.5,.004],[.004,0,0],[0,.62,0]],.0155,M('citAhsap'),26,9);
      g.koy(new T.CylinderGeometry(.013,.020,.15,12),d,0,.63,0);
      for(const k of [-1,0,1])g.boru([[0,.68,0],[k*.055,.72,.004],[k*.088,.80,.016],[k*.092,.94,.030],[k*.086,1.07,.022]],.0062,d,20,7);return bitir(g);
    },
    tas(){ // avuca sığan moloz
      const g=grup(),b=new T.IcosahedronGeometry(.044,3),p=b.attributes.position;
      for(let i=0;i<p.count;i++){const x=p.getX(i)/.044,y=p.getY(i)/.044,z=p.getZ(i)/.044,k=1+.16*Math.sin(x*3.1+1)*Math.cos(y*2.7)+.10*Math.sin(z*5.3+x*2)+.04*Math.sin(x*11+y*9);p.setXYZ(i,p.getX(i)*k*1.15,p.getY(i)*k*.86,p.getZ(i)*k);}
      b.computeVertexNormals();g.koy(b,M('kesmeTas'));return bitir(g);
    },
    zar(){return zarYap(6);},
    zarBir(){return zarYap(1);},
    mum(){
      const g=grup();
      g.koy(new T.LatheGeometry(V2([[0,-.03],[.034,-.03],[.04,-.024],[.012,-.018],[.011,.004],[.016,.008],[.016,.02],[0,.02]]),24),M('bronz'));
      g.koy(new T.LatheGeometry(V2([[0,.02],[.0105,.02],[.0112,.05],[.0098,.105],[.0104,.112],[.006,.114],[0,.108]]),18),M('keten',{color:0xe8d9b4}));
      g.koy(new T.CylinderGeometry(.0009,.0009,.012,6),M('komur'),0,.119,0);
      return bitir(g);
    }
  };
  function zarYap(ust){ // karşılıklı yüzlerin toplamı yedi
    const g=grup(),b=.0174,h=b/2+.0002,nk=M('komur'),y=ust===6?[6,1,2,5,3,4]:[1,6,3,4,2,5];
    g.koy(worldBoxGeo(b,b,b,{tile:.1,pah:.0022}),M('keten',{color:0xf0e6cd,roughness:.42}));
    const yer={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,1],[-1,1],[1,-1]],5:[[-1,-1],[1,1],[-1,1],[1,-1],[0,0]],6:[[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]};
    const yuz=[[-pi/2,0,(u,v)=>[u,h,v]],[pi/2,0,(u,v)=>[u,-h,v]],[0,0,(u,v)=>[u,v,h]],[0,pi,(u,v)=>[u,v,-h]],[0,pi/2,(u,v)=>[h,u,v]],[0,-pi/2,(u,v)=>[-h,u,v]]];
    yuz.forEach(([rx,ry,f],i)=>{for(const [u,v] of yer[y[i]])g.koy(new T.CircleGeometry(y[i]===1?.0024:.00165,12),nk,...f(u*.0046,v*.0046),rx,ry);});
    return bitir(g);
  }
  // Köydeki hazır parçalardan türeyenler
  const ozel={
    fener(){
      const g=fener.clone(true),at=[];g.position.set(0,0,0);g.rotation.set(0,0,0);
      g.traverse(o=>{if(o.isLight)at.push(o);else if(o.isMesh&&o.material.isMeshStandardMaterial){o.material=M(o.material,{fenerlik:1});o.castShadow=false;}});
      for(const o of at)o.removeFromParent();return g;
    },
    mesale(){ // elde yukarı tutulur: sap, gazlı bez, alev
      const g=grup();g.koy(new T.CylinderGeometry(.016,.021,.62,12),M('kirisAhsap'),0,.10,0);
      g.koy(new T.SphereGeometry(.05,14,10).scale(1,1.45,1),M('komur'),0,.45,0);for(const y of [.40,.45,.50])g.koy(new T.TorusGeometry(.049,.007,7,18),M('pasliDemir'),0,y,0,pi/2);
      bitir(g);alev(g,lib.registerMat,lib.mats.akis,saat,0,.42,0,.24,.46,.24,false,true);return g;
    },
    cekic(){ // sap elde, baş başparmak tarafında
      const g=new T.Group(),m=hazir.get('cross_pein_hammer').clone(true),k=new T.Box3().setFromObject(m),o=k.getCenter(new T.Vector3());
      const ic=new T.Group();m.position.sub(o).setY(m.position.y-k.min.y+o.y*0);ic.add(m);ic.scale.setScalar(1.2);ic.rotation.x=pi/2;ic.position.z=-.09;g.add(ic);return g;
    },
    kiris(){ // yanarak inen tavan kirişi; boyu z ekseninde
      const g=grup(),m=M('yanikAhsap',{emissive:0xffffff,emissiveIntensity:1.5});korYuzeyi(m,lib.mats.akis,saat);
      g.koy(worldBoxGeo(.19,.17,2.7,{tile:.8,pah:.014}),m);g.koy(worldBoxGeo(.11,.1,1.1,{tile:.8,pah:.01}),m,.06,.13,.5,.24,.2,.1);bitir(g);
      for(const [z,w,h] of [[-.95,.62,.95],[-.15,.74,1.3],[.75,.66,1.05]])alev(g,lib.registerMat,lib.mats.akis,saat,0,.0,z,w,h,w,false,true);
      return g;
    },
    alevcik(){ // kibrit alevi
      const g=new T.Group();alev(g,lib.registerMat,lib.mats.akis,saat,0,-.006,0,.034,.062,.034);return g;
    },
    mumAlevi(){const g=new T.Group();alev(g,lib.registerMat,lib.mats.akis,saat,0,-.004,0,.042,.085,.042);return g;},
    demir(){ // ocaktan yeni çıkmış kor demir
      const g=grup();g.koy(worldBoxGeo(.028,.012,.30,{tile:.4,pah:.003}),M('koyuDemir'),0,0,.05);
      g.koy(worldBoxGeo(.030,.013,.12,{tile:.4,pah:.003}),M('koyuDemir',{emissive:0xff5a14,emissiveIntensity:3.2}),0,0,.20);return bitir(g);
    }
  };
  async function modelYukle(){
    await Promise.all(Object.entries(model).map(async([yol,url])=>{
      const g=await gltfYukle(url);g.scene.traverse(o=>{if(o.isMesh){lib.registerMat(o.material);o.material.defines={...o.material.defines,GECMIS_YOK:''};o.castShadow=o.receiveShadow=true;}});
      hazir.set(yol.split('/').pop().slice(0,-4),g.scene);
    }));
  }
  return {M,yap,ozel,grup,bitir,modelYukle,model:ad=>hazir.get(ad)?.clone(true)};
}
