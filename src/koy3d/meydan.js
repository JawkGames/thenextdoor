import {yasam} from './donem.js';
import * as T from 'three';
import {duvarYuzu,kemerTaslari,sivri} from './kemer.js';
import {zar} from './geometri.js';

// Meydanın ve bahçelerin ortak eşyası: çeşme, sokak fenerleri, kağnı, saman yığınları, taş duvarlar, çitler, baca dumanı.
const pi=Math.PI;
export async function meydanKur({nefes,kit:k,yeniKit,mats:m,uniforms,dis,doga,registerMat,registerTex,tabelaUret,scene,bacalar}){
  const r=zar(733);
  await nefes();
  // --- Telgraf direkleri ve sarkan teller ---
  const direkler=[-19,-8.2,5.6,15.4,25];
  for(const [i,z] of direkler.entries()){
    const x=-4.4,son=direkler[i+1];
    k.cyl(m.citAhsap,x,3.7,z,.085,.16,7.4,12);k.block(x,z,.28,.28);
    k.box(m.kirisAhsap,x,7,z,1.84,.13,.15,0,0,0,{yatay:true});
    for(const s of [-1,1])k.box(m.koyuDemir,x+s*.42,6.78,z,.52,.04,.04,0,0,-s*.62);
    for(const dx of [-.72,0,.72]){
      k.torna(m.sogukCam,x+dx,7.06,z,[[0,0],[.05,0],[.06,.05],[.05,.07],[.075,.12],[.05,.15],[.06,.2],[.03,.24],[0,.25]],14);
      if(son)k.batch(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(x+dx,7.26,z),new T.Vector3(x+dx,5.7,(z+son)/2),new T.Vector3(x+dx,7.26,son)),18,.012,5),m.koyuDemir);
    }
  }
  await nefes();
  // --- Sokak fenerleri ---
  const fener=(x,z,ry=0,guc=15)=>{
    const e=yeniKit(x,z,ry);e.block(0,0,.2,.2);
    e.box(m.kosetas,0,.12,0,.4,.3,.4,0,0,0,{pah:.03});e.box(m.kirisAhsap,0,1.5,0,.13,2.8,.13);
    e.box(m.kirisAhsap,.32,2.78,0,.86,.09,.09,0,0,0,{yatay:true});e.box(m.kirisAhsap,.22,2.5,0,.07,.62,.07,0,0,-.78);
    e.buk(m.koyuDemir,[[.62,2.74,0],[.62,2.66,0],[.62,2.6,0]],.01,3);e.model('wooden_lantern_01',.62,2.06,0,.3,1.05);
    yasam.gorunur(e.mesh(new T.SphereGeometry(.035,10,8),alevM,.62,2.22,0));
    e.lamba(0xffa04c,guc,11,.62,2.25,0);
  };
  const alevM=registerMat(new T.MeshBasicMaterial({color:new T.Color(3.6,1.9,.6)}));
  for(const [x,z,ry,g] of [[-4.2,12.2,0],[4.1,9.4,pi],[-8.6,4.4,-.4],[7.6,-6.6,2.4],[-9.7,-6.4,-.3],[3.5,-14.6,pi],[-3.3,-18.6,0],[16.6,2.6,1.2],[-16.4,2.7,1.6],[27.6,2.4,1.2],[-27.2,3.0,1.6],[-12.6,-21.4,.4],[18.6,15.2,2.2],[-8.2,17.2,.3],[20.2,-17.4,.9]])fener(x,z,ry,g);

  await nefes();
  // --- Çeşme: sivri kemerli taş ayna, kurna, bakır lüle ---
  const cs=yeniKit(-7.2,-9.0,.5);cs.block(0,0,2.8,1.6);
  cs.box(dis.kesme,0,1.5,-.3,2.7,3.0,.6,0,0,0,{pah:.04});cs.box(m.mermer,0,3.08,-.27,2.95,.18,.78,0,0,0,{yatay:true,pah:.035});
  {const g=new T.ExtrudeGeometry(new T.Shape([[-1.4,0],[1.4,0],[0,.62]].map(p=>new T.Vector2(...p))),{depth:.5,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1});cs.batch(g,dis.kesme,0,3.17,-.52);}
  cs.batch(duvarYuzu([[-.72,.5],[.72,.5],...sivri(1.44,.62,16,0,1.62).reverse()],[],1),m.cini,0,0,.012);
  kemerTaslari(cs.alt(0,1.62,.03),m.mermer,m.kosetas,{w:1.44,h:.62,kalin:.26,derin:.16,n:11});
  for(const s of [-1,1])cs.box(m.mermer,s*.85,1.05,.04,.24,1.2,.14,0,0,0,{pah:.02});
  cs.batch(new T.PlaneGeometry(1.3,.26),tabelaUret('HAYRAT  ·  1312',{stil:'mezar',genislik:900,yukseklik:180}),0,2.76,.012);
  for(const [x,w,d,z] of [[0,1.9,.14,1.02],[-.95,.14,.9,.58],[.95,.14,.9,.58]])cs.box(m.mermer,x,.3,z,w+.1,.62,d,0,0,0,{pah:.03});
  cs.box(dis.kesme,0,.06,.6,2.0,.14,1.0);cs.mesh(new T.PlaneGeometry(1.8,.86).rotateX(-pi/2),registerMat(Object.assign(m.su.clone(),{roughness:.22,clearcoat:.25,clearcoatRoughness:.3,defines:{...m.su.defines,GECMIS_KARSIZ:''}})),0,.48,.58); // akan su kar tutmaz
  cs.cyl(m.altin,0,1.02,.1,.026,.034,.2,14,pi/2);cs.torna(m.altin,0,1.02,.0,[[0,0],[.09,0],[.08,.012],[.05,.02],[0,.02]],20);cs.buk(m.altin,[[0,1.02,.19],[0,1.0,.25],[0,.95,.262]],.02,6);
  const suM=registerMat(new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uTime:uniforms.uTime},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float uTime;varying vec2 vUv;void main(){float a=.5+.5*sin(vUv.x*25.+sin(vUv.y*9.+uTime*11.)*1.3);float b=.5+.5*sin(vUv.y*24.+uTime*31.+vUv.x*18.);gl_FragColor=vec4(mix(vec3(.16,.2,.22),vec3(.66,.72,.76),a*b),.34+.4*a*b);}'}));
  cs.mesh(new T.CylinderGeometry(.013,.021,.47,10,1,true),suM,0,.715,.265).renderOrder=4;
  const halka=[0,1,2].map(i=>{const o=cs.mesh(new T.RingGeometry(.9,1,30).rotateX(-pi/2),registerMat(new T.MeshBasicMaterial({color:0x9fb4c4,transparent:true,opacity:.2,depthWrite:false})),0,.485,.27);o.renderOrder=4;return [o,i/3];});
  cs.model('metal_jug',.66,.62,.98,.8,1);cs.model('wooden_bucket_01',-1.35,.02,.8,2,1);
  doga.sarmasik(cs,-.9,.2,.02,0,1,2.6,.7);doga.sarmasik(cs,0,.1,-.62,pi,2.6,2.6,.8);

  await nefes();
  // --- Çınar sekisi ---
  {const e=yeniKit(-8.6,-13.2);for(let i=0;i<22;i++){const a=i*2*pi/22;e.box(dis.kesme,Math.sin(a)*1.95,.24,Math.cos(a)*1.95,.6,.52,.42,0,a,0,{pah:.035,uOff:i*.4});}
    for(const a of [.4,2.1,4.4]){e.model('painted_wooden_bench',Math.sin(a)*3,.0,Math.cos(a)*3,a,1.05,{renk:0x857460});e.block(Math.sin(a)*3,Math.cos(a)*3,.9,.6);}
    e.block(0,0,3.6,3.6);}

  await nefes();
  // --- Kağnı: masif tekerler, uzun ok ---
  const kagni=(x,z,ry,yuk)=>{
    const e=yeniKit(x,z,ry);e.block(0,0,1.7,2.6);
    e.box(m.citAhsap,0,.86,0,1.3,.07,2.5);for(const s of [-1,1]){e.box(m.kirisAhsap,s*.62,.92,0,.1,.13,2.8);for(let i=0;i<5;i++){e.box(m.citAhsap,s*.68,1.25,-1.1+i*.55,.05,.72,.06,0,0,-s*.14);}e.box(m.citAhsap,s*.73,1.5,0,.05,.07,2.5,0,0,-s*.14);
      const t=e.alt(s*.86,.56,-.1,pi/2);t.cyl(m.kirisAhsap,0,0,0,.56,.56,.09,30,pi/2);t.batch(new T.TorusGeometry(.56,.028,8,40),m.pasliDemir);for(const q of [-.24,.24])t.box(m.koyuDemir,q,0,.05*s,.05,.98,.014);t.cyl(m.kirisAhsap,0,0,0,.1,.1,.26,14,pi/2);}
    e.cyl(m.kirisAhsap,0,.56,-.1,.055,.055,1.9,12,0,0,pi/2);e.box(m.kirisAhsap,0,.62,2.35,.12,.12,2.4,.2);e.box(m.kirisAhsap,0,.4,3.4,1.5,.1,.1,0,0,0,{yatay:true});
    if(yuk==='saman'){const g=new T.SphereGeometry(1,26,14);g.scale(.72,.62,1.25);boz(g,.07);e.batch(uvK(g,2.2),m.saman,0,1.42,-.05);}
    else{for(let i=0;i<9;i++)e.cyl(m.kabuk,-.45+(i%4)*.3+(i>3?.14:0)+(i>7?.1:0),1.0+Math.floor(i/4)*.22,0,.11,.13,2.1+r()*.4,10,pi/2);}
  };
  function boz(g,k2){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),v=1+k2*(Math.sin(x*7+z*5)+.6*Math.sin(y*13+x*9)+.5*Math.sin(z*17));p.setXYZ(i,x*v,y*v,z*v);}g.computeVertexNormals();return g;}
  function uvK(g,s){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*s*2,u.getY(i)*s);return g;}
  kagni(-10.8,3.9,1.9,'odun');kagni(28.6,-5.2,-.7,'saman');
  await nefes();
  // Saman yığınları (tınaz)
  for(const [x,z,s] of [[31.4,-13.4,1.25],[29.0,-16.2,1],[-31.6,12.2,1.1]]){
    const e=yeniKit(x,z,r()*6),g=new T.LatheGeometry([[0,0],[1.35,0],[1.5,.35],[1.42,.9],[1.15,1.55],[.7,2.15],[.2,2.55],[0,2.6]].map(p=>new T.Vector2(p[0]*s,p[1]*s)),30);
    e.batch(uvK(boz(g,.035),3),m.saman,0,-.05,0);e.cyl(m.citAhsap,0,2.6*s,0,.035,.045,1.2,8);e.block(0,0,2.4*s,2.4*s);
    e.model('rusted_spade_01',1.45*s,0,.4,2,1.2,{rx:-.2});
  }
  await nefes();
  // --- Bahçe duvarları ve çitler ---
  function tasDuvar(x0,z0,x1,z1,h=.82){
    const L=Math.hypot(x1-x0,z1-z0),e=yeniKit((x0+x1)/2,(z0+z1)/2,Math.atan2(-(z1-z0),x1-x0));
    e.box(dis.sariTas,0,h/2-.06,0,L,h+.1,.44,0,0,0,{pah:.05});e.block(0,0,L,.44);
    for(let x=-L/2+.15;x<L/2;x+=.27+r()*.14)e.tas(dis.yosunTas,x,h+.02,(r()-.5)*.08,.19+r()*.06,.1+r()*.04,.22,r()*.6);
    for(let i=0;i<L*1.2;i++)e.tas(m.cakil,(r()-.5)*L,.05,(r()<.5?-1:1)*(.27+r()*.2),.06+r()*.09,.06,.08,r()*6);
    if(r()<.6)doga.sarmasik(e,(r()-.5)*L*.5,0,.24,0,Math.min(L*.5,2.6),h+.12,.9);
  }
  function cit(x0,z0,x1,z1){
    const L=Math.hypot(x1-x0,z1-z0),e=yeniKit((x0+x1)/2,(z0+z1)/2,Math.atan2(-(z1-z0),x1-x0));e.block(0,0,L,.18);
    for(let x=-L/2;x<=L/2+.01;x+=L/Math.round(L/2.3))e.box(m.citAhsap,x,.6,-.06,.12,1.25,.12,(r()-.5)*.06,0,(r()-.5)*.05,{tile:1.5});
    for(let x=-L/2+.16,i=0;x<L/2-.08;x+=.26,i++){if(r()<.07)continue;const h=.86+r()*.26;e.box(m.citAhsap,x,h/2-.02,.03,.17,h,.03,(r()-.5)*.05,0,(r()-.5)*.09,{tile:1.5,uOff:i*.29});}
    for(const y of [.32,.76])e.box(m.citAhsap,0,y,-.02,L,.1,.05,0,0,(r()-.5)*.012,{tile:1.5,yatay:true});
  }
  for(const a of [[-9.6,14.2,-9.6,23.8],[-9.6,14.2,-6.6,14.2],[9.6,14.6,9.6,24.6],[-16.2,-4.0,-9.2,-3.4],[11.6,-16.4,11.6,-26],[-17.8,4.6,-17.4,11],[19.6,12.2,29.6,12.2],[16.4,-5.2,16.4,-14.2],[-34,-14.6,-24.4,-14.6],[24.2,-29.6,34,-29.6]])tasDuvar(...a);
  for(const a of [[-10.2,5.9,-10.2,7.6],[-10.2,12.2,-10.2,14],[17.4,16.2,20.8,16.2],[-22.4,12.0,-22.4,14.4],[-22.4,18.8,-22.4,22.6],[20.6,4.0,23.2,4.0],[26.2,4.0,29.8,4.0],[29.8,4.0,29.8,11.8],[19.2,-5.4,21.8,-5.4],[25.0,-5.4,27,-5.4],[14.6,-18.6,14.6,-20.6],[14.6,-24.6,14.6,-30],[-25,-11.6,-25,-13.6],[-25,-5.4,-25,-3.4]])cit(...a);

  await nefes();
  // --- Eşya kümeleri ---
  const kume=(liste)=>{for(const [ad,x,z,ry=0,s=1,o={}] of liste){k.model(ad,x,o.y??0,z,ry,s,o);if(o.b)k.block(x,z,o.b,o.b);}};
  kume([
    ['wine_barrel_01',9.3,3.7,.4,1,{b:.7}],['wine_barrel_01',9.0,2.95,2,.9,{b:.6}],['wooden_crate_01',9.9,3.2,1.2,1,{b:.6}],
    ['wooden_bucket_02',2.75,-.55,.4,1,{b:.5}],['wooden_ladder',-10.0,12.9,1.6,1.2],['watering_can_metal_01',-9.9,8.2,.4,1],
    ['spinning_wheel_01',14.9,16.3,.8,1,{b:.8}],['wooden_broom',-10.05,10.9,1.3,1,{rx:.12}],['wooden_crate_01',-9.9,-5.4,.3,1,{b:.7}],
    ['wine_barrel_01',22.1,3.4,1,.95,{b:.7}],['wooden_military_crate',25.6,-6.1,.2,.9,{b:.8}],['picke_dirty_01',-23.6,14.6,1.1,1.1,{rx:.2}],['rusted_spade_01',-14.9,16.4,.2,1.2,{rx:.16}],
    ['wooden_bucket_01',24.0,16.0,.7,1],['ceramic_pot',-9.8,9.2,0,.8],['ceramic_pot',-9.75,10.3,2,.6],['wicker_basket_02',15.3,16.2,.4,1.4,{parca:0}]
  ]);
  await nefes();
  // Çamaşır ipi: iki direk arası, ıslak bezler
  {const e=yeniKit(27.2,14.2,.1);for(const x of [-1.9,1.9]){e.box(m.citAhsap,x,1.1,0,.09,2.2,.09);e.block(x,0,.12,.12);}
    e.buk(m.ip,[[-1.9,2.1,0],[0,1.9,0],[1.9,2.1,0]],.006,16);
    for(const [x,w,h,c] of [[-1.25,.62,.9,m.keten],[-.35,.7,1.1,m.keten],[.55,.5,.72,m.kumas],[1.25,.56,.8,m.keten]]){const g=new T.PlaneGeometry(w,h,10,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=.5-p.getY(i)/h;p.setZ(i,.05*Math.sin(p.getX(i)*14+x*5)*v+.03*v);}g.computeVertexNormals();const o=e.mesh(g,c,x,2.0-h/2-.02+.05*Math.abs(x),0);o.castShadow=o.receiveShadow=true;const a=e.mesh(g.clone(),c,x,o.position.y,-.004);a.rotation.y=pi;}}

  await nefes();
  // --- Baca dumanı: gürültüyle yükselen kartlar ---
  const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d',{willReadFrequently:true});
  for(let i=0;i<46;i++){const a=r()*6.28,d=r()*34,R=12+r()*20,g=q.createRadialGradient(64+Math.cos(a)*d,64+Math.sin(a)*d,0,64+Math.cos(a)*d,64+Math.sin(a)*d,R);g.addColorStop(0,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,128,128);}
  const duman=registerTex(new T.CanvasTexture(c)),dm=registerMat(new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:uniforms.uTime,uMap:{value:duman}},
    vertexShader:`attribute vec4 aD;uniform float uTime;varying vec2 vUv;varying float vA;
      void main(){float u=fract(uTime*.052*aD.w+aD.x);vUv=uv;float s=.35+2.3*u;float b=aD.y+u*2.;
        vec3 c=instanceMatrix[3].xyz+vec3(1.9*u*u+.18*sin(uTime*.7+aD.z*9.),4.6*u,.6*u*u);
        vec4 m=viewMatrix*vec4(c,1.);vec2 p=mat2(cos(b),-sin(b),sin(b),cos(b))*position.xy*s;m.xy+=p;
        vA=smoothstep(0.,.12,u)*(1.-u)*(1.-u)*exp(-dot(m.xyz,m.xyz)*.00035);gl_Position=projectionMatrix*m;}`,
    fragmentShader:`uniform sampler2D uMap;varying vec2 vUv;varying float vA;void main(){float a=texture2D(uMap,vUv).r*vA*.42;gl_FragColor=vec4(vec3(.16,.205,.25),a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`}));
  const yer=bacalar.filter((_,i)=>i%5!==4);
  if(yer.length){
    const n=11,g=new T.PlaneGeometry(1,1),a=[],o=new T.InstancedMesh(g,dm,yer.length*n),M=new T.Matrix4();
    yer.forEach((p,i)=>{for(let j=0;j<n;j++){o.setMatrixAt(i*n+j,M.makeTranslation(p.x,p.y,p.z));a.push(j/n+r()*.05,r()*6.28,r(),.85+.3*r());}});
    g.setAttribute('aD',new T.InstancedBufferAttribute(new Float32Array(a),4));o.frustumCulled=false;o.renderOrder=5;scene.add(o);yasam.gorunur(o);
  }

  await nefes();
  return {
    update(t){halka.forEach(([o,f])=>{const u=(t*.8+f)%1,s=.03+.32*u;o.scale.set(s,1,s*.8);o.material.opacity=.26*(1-u);});},
    interactables:[
      {id:'meydan-cesme',pos:cs.dunya(0,1.0,.3),maxDist:2.7,minDot:.6,getLabel:()=>'E &ensp; Çeşmenin kitabesini oku',onUse:({ui,ses})=>{ses('su');ui.belgeAc('meydan-cesme');}},
      {id:'meydan-cinar',pos:new T.Vector3(-8.6,1.5,-13.2),maxDist:3.2,minDot:.74,getLabel:()=>'E &ensp; Çınarın gövdesine bak',onUse:({ui})=>ui.gozlemGoster('Kabuğa çivilenmiş yedi küçük teneke parçası. Altıncısının altı kazınmış, yedincisi yeni.')},
      ...[[13.8,16.7,'Kapı ardına kadar açık. İçeride devrilmiş bir beşik var, sobanın külü çoktan ıslanmış.'],[23.2,-6.2,'Sofra kurulu kalmış. Tabaklarda yağmur suyu birikmiş.']]
        .map(([x,z,s],i)=>({id:'ev-kapi-'+i,pos:new T.Vector3(x,1.2,z),maxDist:2.7,minDot:.65,getLabel:()=>'E &ensp; Boş eve bak',onUse:({ui})=>ui.gozlemGoster(s)}))
    ]
  };
}
