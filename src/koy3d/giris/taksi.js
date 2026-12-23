import * as T from 'three';
import {kitKur} from '../kit.js';
import {worldBoxGeo,zar} from '../geometri.js';
import {ornekle} from '../modeller.js';
import {koknar,kisAgaci,dalKartlari} from '../agac.js';
import {hacimselIsikMateryali} from '../shaderler.js';
import {pozKur,ornekle as klipOku} from '../gecmis/hareket.js';

// Yağmurlu orman yolu ve taksi. Yol köyün çok uzağında aynı sahnede durur; araba gerçekten yol alır.
const pi=Math.PI,V=T.Vector3,kis=(v,a,b)=>Math.min(b,Math.max(a,v)),yum=(a,b,t)=>{const u=kis((t-a)/(b-a),0,1);return u*u*(3-2*u);};
const X0=620,BOY=640,ON=90,W1=2*pi/BOY; // yol BOY metrede bir kendini yineler: araba dikişsiz başa sarar
export const yolMerkez=z=>X0+13*Math.sin(z*W1)+6*Math.sin(z*W1*3+1)+2.4*Math.sin(z*W1*7);
const yolYon=z=>Math.atan2(yolMerkez(z+.6)-yolMerkez(z-.6),1.2); // ilerleme -z yönünde
const engebe=(u,z)=>{ // yolun yanı: hendek, sonra yükselen orman tabanı
  const a=Math.abs(u),s=Math.sign(u);if(a<2.9)return -.035*(a/2.9)**2+.018*Math.sin(z*1.9+u*2.3);
  const h=-.42*Math.exp(-(((a-3.9)/.62)**2)),y=yum(4.4,16,a)*(2.6+1.9*Math.sin(z*W1*5+s*1.7)+1.2*Math.sin(z*W1*13+s))+.16*Math.sin(z*.9+u*1.3)*yum(3.4,6,a);
  return h+y-.035;
};

function silecekliCam(uniforms,pivot,yari){
  // Silecek yayı: her açının son silinme anı kapalı biçimde bulunur, damlalar o andan beri birikir
  return new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{uTime:uniforms.uTime,uP:{value:new T.Vector3(pivot[0],pivot[1],yari)},uHiz:{value:1.9},uIsik:{value:.30}},
    vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uTime,uHiz,uIsik;uniform vec3 uP;varying vec2 vP;
      float ha(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float gecen(vec2 p){ // saniye: bu noktadan silecek geçeli ne kadar oldu
        vec2 d=p-uP.xy;float r=length(d),a=atan(d.x,d.y),A=.98;
        if(r>uP.z||r<.06||abs(a)>A)return 9.;
        float s=asin(clamp(a/A,-1.,1.)),P=6.2832/uHiz;
        return min(mod(uTime-s/uHiz,P),mod(uTime-(3.14159-s)/uHiz,P));
      }
      vec2 damla(vec2 p,float n,float yas,float tohum){
        vec2 g=p*n,c=floor(g),f=fract(g)-.5;float h=ha(c+tohum),dog=ha(c.yx+tohum*1.7)*2.6;
        vec2 o=(vec2(ha(c+3.1+tohum),ha(c+7.7+tohum))-.5)*.62;float b=(.05+.22*h*h*h)*smoothstep(dog,dog+.22,yas)*step(.30,ha(c+tohum*2.3));
        vec2 k=(f-o)/max(b,.001);float u=length(k);if(u>1.)return vec2(0.);
        return vec2((1.-smoothstep(.72,1.,u))*step(.02,b),.35+.65*clamp(.5-.5*k.y+.25*k.x,0.,1.)*smoothstep(.2,.95,u)+1.4*smoothstep(.34,.0,length(k-vec2(-.35,.42))));
      }
      void main(){
        float yas=gecen(vP);vec2 a=damla(vP,46.,yas,1.),b=damla(vP+.37,82.,yas*1.3,5.),e=damla(vP-.21,22.,yas-.9,9.);
        // Süzülen damla
        float s=floor(vP.x*30.),k=ha(vec2(s,4.)),y=fract(vP.y*1.4+uTime*(.10+.16*k)+k*7.);float suz=step(.72,k)*smoothstep(.42,.05,abs(fract(vP.x*30.)-.5+.2*sin(vP.y*40.+s)))*smoothstep(.10,.0,abs(y-.12))*step(1.2,yas);
        float o=max(max(a.x,b.x*.8),max(e.x,suz)),p=max(max(a.x*a.y,b.x*b.y),max(e.x*e.y,suz*.8));
        float bugu=.055*smoothstep(.0,2.6,yas)+.03;
        vec3 r=mix(vec3(.05,.075,.10),vec3(.62,.66,.68),p*uIsik);
        gl_FragColor=vec4(mix(vec3(.26,.30,.34)*uIsik,r,o),clamp(bugu+o*(.10+.42*p),0.,.7));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
}

// Kucaktaki fener ve onu tutan eller, araba koordinatında: [el, bilek, parmak yönü, avuç yönü, kavrama]
const YASLAN=.30,FENER_BOY=.92,FENER=[.03,1.07,-.27],TUTUS=[['R',[.075,1.115,-.195],[-.42,-.30,-.86],[-.15,-1,.2],.95],['L',[-.135,.86,-.20],[.30,-.10,-.95],[1,.1,.3],.42]];
export function taksiKur({scene,lib,uniforms,spot,havuz,tesbih}){
  const {mats,registerMat,registerTex}=lib,r=zar(1945),kok=new T.Group();kok.visible=false;scene.add(kok);
  // --- Yol ve orman tabanı ---
  const serit=(us,mat,dz,uv,ek=0)=>{
    const nz=Math.round((BOY+ON*2)/dz),P=[],U=[],I=[],n=us.length;
    for(let j=0;j<=nz;j++){const z=ON-j*dz,c=yolMerkez(z);us.forEach((u,i)=>{P.push(c+u,engebe(u,z)+ek,z);U.push(u*uv,z*uv);if(i&&j){const k=j*n+i;I.push(k-n-1,k-n,k-1,k-n,k,k-1);}});}
    const hucre=new T.Group();
    // Görünmeyen yol çizilmesin: 40 metrelik dilimler
    const dilim=Math.round(40/dz);
    const g0=new T.BufferGeometry();g0.setAttribute('position',new T.Float32BufferAttribute(P,3));g0.setAttribute('uv',new T.Float32BufferAttribute(U,2));g0.setIndex(I);g0.computeVertexNormals();
    for(let j=0;j<nz;j+=dilim){
      const a=j*n,b=Math.min(nz,j+dilim),g=new T.BufferGeometry(),say=(b-j+1)*n,idx=[];
      for(const ad of ['position','normal','uv'])g.setAttribute(ad,new T.BufferAttribute(g0.attributes[ad].array.slice(a*g0.attributes[ad].itemSize,(a+say)*g0.attributes[ad].itemSize),g0.attributes[ad].itemSize));
      for(let y=1;y<=b-j;y++)for(let i=1;i<n;i++){const k=y*n+i;idx.push(k-n-1,k-n,k-1,k-n,k,k-1);}
      g.setIndex(idx);g.computeBoundingSphere();const o=new T.Mesh(g,mat);o.receiveShadow=true;hucre.add(o);
    }
    g0.dispose();kok.add(hucre);return hucre;
  };
  // Islak yol: tekerlek izlerinde su durur
  const yolM=registerMat(mats.camur.clone());yolM.color.set(0x5d5348);yolM.envMapIntensity=1.3;yolM.defines={...yolM.defines,GECMIS_YOK:''};
  yolM.onBeforeCompile=s=>{
    s.uniforms.uYt=uniforms.uTime;
    s.vertexShader='varying vec2 vYu;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvYu=uv;');
    s.fragmentShader='uniform float uYt;varying vec2 vYu;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      float yu=vYu.x*2.6,iz=exp(-pow((abs(yu)-.78)/.24,2.)),su=smoothstep(.42,.72,iz*.62+.55*gGur(vYu*vec2(4.,2.1)));
      float cim=(1.-smoothstep(.10,.42,abs(yu)))*.5;
      diffuseColor.rgb*=mix(1.,.34,su)*(1.-.35*iz);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.86,.5),cim);
      roughnessFactor=mix(roughnessFactor*.72,.045,su);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {vec2 h=floor(vYu*31.),f=fract(vYu*31.)-.5;float k=gHas(h),u=fract(uYt*1.7+k*9.),d=length(f)-u*.45;float ha=exp(-d*d*260.)*(1.-u)*step(.45,k)*su;
      normal=normalize(mix(normal,normalize(vNormal),su*.92)+(viewMatrix*vec4(f.x*ha*5.,0.,f.y*ha*5.,0.)).xyz);}`);
  };
  serit([-3.4,-2.6,-1.9,-1.3,-.65,0,.65,1.3,1.9,2.6,3.4],yolM,1,1/2.6);
  const taban=registerMat(mats.yaprakli.clone());taban.color.set(0x8a7d68);taban.defines={...taban.defines,GECMIS_YOK:''};
  for(const s of [-1,1])serit((s<0?[-38,-28,-21,-16,-12,-9,-7,-5.6,-4.6,-3.9,-3.3,-2.9]:[2.9,3.3,3.9,4.6,5.6,7,9,12,16,21,28,38]),taban,2,1/3.1,-.012);
  // --- Ağaçlar: yol boyunca iki sıra, arkada orman ---
  const yer=(u,z)=>[yolMerkez(z)+u,engebe(u,z)-.12,z],agac=[[],[],[]],kuru=[[],[]],ot=[],direk=[];
  const tekrar=f=>{for(const k of [1,0,-1]){f(k*BOY);}}; // araba başa sardığında ileride aynı orman görünür
  const ekle=(l,u,z,...ek)=>tekrar(d=>{const q=z-d;if(q<ON&&q>-BOY-ON)l.push([...yer(u,q),...ek]);});
  for(let z=0;z>-BOY;z-=2.1){
    for(const s of [-1,1]){
      if(r()<.82)ekle(agac[Math.floor(r()*3)],s*(5.8+r()*3.2),z+r()*1.6,r()*6.28,.8+r()*.75);
      if(r()<.9)ekle(agac[Math.floor(r()*3)],s*(10+r()*7),z+r()*2,r()*6.28,.95+r()*.9);
      if(r()<.6)ekle(agac[Math.floor(r()*3)],s*(18+r()*12),z+r()*2,r()*6.28,1.1+r()*.9);
      if(r()<.16)ekle(kuru[Math.floor(r()*2)],s*(4.9+r()*2.2),z+r(),r()*6.28,.8+r()*.4);
      for(let k=0;k<3;k++)ekle(ot,s*(3.1+r()*3.6),z+r()*2.1,r()*6.28,.35+r()*.6);
    }
  }
  const hucreler=[];
  [9.6,12.4,7.6].forEach((h,i)=>{const {govde,tac}=koknar(h,r);hucreler.push(...ornekle(kok,govde,mats.kabuk,agac[i],{hucre:36,golge:false}),...ornekle(kok,tac,mats.ibre,agac[i],{hucre:36,golge:false}));});
  kuru.forEach((l,i)=>{const uc=[],g=kisAgaci(new V(),new V(i?.7:-.6,2.9,i?-.4:.5),r,{kok:.2,kat:4,uclar:uc});hucreler.push(...ornekle(kok,g,mats.kabuk,l,{hucre:36,golge:false}),...ornekle(kok,dalKartlari(uc,r,1),mats.dalcik,l,{hucre:36,golge:false}));});
  {
    const g=new T.BufferGeometry(),P=[],N=[],U=[],I=[];
    for(let k=0;k<3;k++){const a=k*pi/3,c=Math.cos(a)*.55,s=Math.sin(a)*.55,o=P.length/3;for(const [u,v] of [[-1,0],[1,0],[-1,1],[1,1]]){P.push(u*c,v*.8,u*s);N.push(0,1,0);U.push(u*.5+.5,v);}I.push(o,o+1,o+2,o+2,o+1,o+3);}
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);
    hucreler.push(...ornekle(kok,g,mats.otObek,ot,{hucre:36,golge:false}));
  }
  // Telgraf direkleri ve sarkan tel
  for(let z=0;z>-BOY;z-=32)ekle(direk,4.7,z,0,1);
  {
    const kutu=(w,h,d,y,x=0)=>{const g=worldBoxGeo(w,h,d,{tile:1.4});g.translate(x,y,0);return g;};
    hucreler.push(...ornekle(kok,kutu(.17,6.2,.17,3),mats.kirisAhsap,direk,{hucre:36,golge:false}),...ornekle(kok,kutu(1.3,.1,.1,5.7),mats.kirisAhsap,direk,{hucre:36,golge:false}));
    const tel=registerMat(new T.LineBasicMaterial({color:0x0a0c0e})),P=[],l=direk.map(d=>d.slice(0,3)).sort((a,b)=>b[2]-a[2]);
    for(let i=1;i<l.length;i++)for(const x of [-.55,.55])for(let k=0;k<8;k++)for(const u of [k/8,(k+1)/8]){const a=l[i-1],b=l[i];P.push(a[0]+x+(b[0]-a[0])*u,a[1]+5.8+(b[1]-a[1])*u-1.1*4*u*(1-u)*.5,a[2]+(b[2]-a[2])*u);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));const o=new T.LineSegments(g,tel);o.frustumCulled=false;kok.add(o);
  }

  const yanC=registerMat(yanCamMateryali(uniforms));
  // --- Araba: ileri -z, sürücü solda, biz sağda. Sıfır noktası yerde, bizim gözümüzün altında ---
  const araba=new T.Group();kok.add(araba);
  const hic={koy(){},tak(){}},kk=kitKur({scene:araba,modeller:hic,isikHavuz:{ekle:l=>l},duvarlar:[]}),k=kk.kit();
  const boya=registerMat(new T.MeshPhysicalMaterial({color:0x11161a,roughness:.32,metalness:.35,clearcoat:1,clearcoatRoughness:.12,roughnessMap:mats.kir,envMapIntensity:1.6}));
  const krom=registerMat(new T.MeshStandardMaterial({color:0xb9bdc0,roughness:.24,metalness:1,envMapIntensity:1.5})),panel=registerMat(new T.MeshPhysicalMaterial({color:0x2b2019,roughness:.42,metalness:.15,clearcoat:.6,clearcoatRoughness:.3,roughnessMap:mats.kir}));
  const bakalit=registerMat(new T.MeshStandardMaterial({color:0x0c0b0a,roughness:.34,envMapIntensity:1.2})),doseme=mats.kemer,kumas=registerMat(mats.kumas.clone());kumas.color.set(0x8d8474);
  for(const m of [boya,krom,panel,bakalit,kumas])m.defines={...m.defines,GECMIS_YOK:''};
  const C=-.36,ex=(nokta,en,mal,x0=C-en/2)=>{ // kesit (z,y) düzleminde, x boyunca uzar
    const s=new T.Shape(nokta.map(([z,y])=>new T.Vector2(-z,y))),g=new T.ExtrudeGeometry(s,{depth:en,bevelEnabled:false,curveSegments:10});g.rotateY(pi/2);
    const p=g.attributes.position,q=g.attributes.uv;for(let i=0;i<p.count;i++)q.setXY(i,p.getX(i)*.9,(p.getY(i)+p.getZ(i))*.9);k.batch(g,mal,x0,0,0);
  };
  // Zemin, ön göğüs, konsol
  k.box(kumas,C,.33,.2,1.42,.05,2.5);
  const yay=(cz,cy,rz,ry,a,b,n=9)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [cz+Math.cos(t)*rz,cy+Math.sin(t)*ry];});
  ex([[-.98,.36],[-.98,1.13],...yay(-.70,1.03,.10,.105,pi*.62,0),[-.60,.80],[-.66,.74],[-.80,.72],[-.86,.36]],1.42,panel);
  k.batch(new T.CylinderGeometry(.011,.011,1.38,12),krom,C,.985,-.594,0,0,pi/2);k.batch(new T.CylinderGeometry(.006,.006,1.38,10),krom,C,.835,-.598,0,0,pi/2);
  // Göstergeler
  const kadran=(w,ciz)=>{const c=document.createElement('canvas');c.width=c.height=w;const x=c.getContext('2d',{willReadFrequently:true});x.translate(w/2,w/2);x.scale(w/256,w/256);ciz(x);const t=registerTex(new T.CanvasTexture(c),true),m=registerMat(new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffb35a,emissiveIntensity:.85,roughness:.5}));m.defines={GECMIS_YOK:''};return m;};
  const hizG=kadran(256,x=>{x.fillStyle='#17120c';x.beginPath();x.arc(0,0,127,0,7);x.fill();x.strokeStyle=x.fillStyle='#f0dcae';x.textAlign='center';x.textBaseline='middle';x.font='600 22px Georgia';for(let i=0;i<=12;i++){const a=pi*.78+i/12*pi*1.44;x.lineWidth=i%2?3:5;x.beginPath();x.moveTo(Math.cos(a)*116,Math.sin(a)*116);x.lineTo(Math.cos(a)*(i%2?104:98),Math.sin(a)*(i%2?104:98));x.stroke();if(!(i%2))x.fillText(i*10,Math.cos(a)*78,Math.sin(a)*78);}x.font='14px Georgia';x.fillText('km',0,44);x.fillStyle='#241b10';x.fillRect(-36,58,72,22);x.fillStyle='#e8d3a0';x.font='600 17px monospace';x.fillText('080419',0,70);});
  const kucukG=kadran(160,x=>{x.fillStyle='#17120c';x.beginPath();x.arc(0,0,127,0,7);x.fill();x.strokeStyle='#f0dcae';x.lineWidth=7;x.beginPath();x.arc(0,0,92,pi*1.2,pi*1.8);x.stroke();for(const a of [1.2,1.5,1.8]){x.beginPath();x.moveTo(Math.cos(a*pi)*112,Math.sin(a*pi)*112);x.lineTo(Math.cos(a*pi)*78,Math.sin(a*pi)*78);x.stroke();}});
  const gosterge=(x,y,q,m)=>{k.batch(new T.TorusGeometry(q,.007,10,34),krom,x,y,-.590);const o=new T.Mesh(new T.CircleGeometry(q,32),m);o.position.set(x,y,-.592);araba.add(o);};
  gosterge(-.72,.905,.072,hizG);for(const [i,x] of [-.855,-.585].entries()){gosterge(x,.905,.038,kucukG);void i;}
  const ibre=new T.Mesh(new T.BoxGeometry(.004,.052,.002),registerMat(new T.MeshBasicMaterial({color:0xff5a30})));ibre.geometry.translate(0,.022,0);ibre.position.set(-.72,.905,-.588);araba.add(ibre);
  // Radyo ızgarası, düğmeler, torpido kapağı, kül tablası
  for(let i=0;i<7;i++)k.box(krom,-.36,.858+i*.0165,-.594,.19,.006,.012);k.box(bakalit,-.36,.907,-.602,.21,.13,.012);
  for(const x of [-.475,-.245]){k.batch(new T.CylinderGeometry(.014,.017,.022,18),bakalit,x,.90,-.582,pi/2);k.batch(new T.TorusGeometry(.017,.002,6,20),krom,x,.90,-.592);}
  k.box(panel,.04,.905,-.597,.36,.125,.012,0,0,0,{pah:.006});k.box(krom,.04,.862,-.587,.05,.012,.012);for(const y of [.838,.972])k.box(bakalit,.04,y,-.594,.37,.004,.006);
  for(let i=0;i<4;i++)k.batch(new T.CylinderGeometry(.011,.013,.026,14),bakalit,-.56+i*.052,.80,-.585,pi/2);
  // Direksiyon: ince büyük simit, üç kol
  const dir=new T.Group();dir.position.set(-.72,.985,-.395);dir.rotation.x=-.42;araba.add(dir);
  const D=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;dir.add(o);return o;};
  D(new T.TorusGeometry(.196,.0115,12,56),bakalit);D(new T.CylinderGeometry(.036,.044,.03,24),bakalit,0,0,.004,pi/2);D(new T.CylinderGeometry(.024,.024,.012,20),krom,0,0,.022,pi/2);
  for(const a of [pi*1.5,pi*.12,pi*.88])for(const e of [-.009,0,.009])D(new T.CylinderGeometry(.0028,.0028,.165,8),krom,Math.cos(a)*.112-Math.sin(a)*e,Math.sin(a)*.112+Math.cos(a)*e,0,0,0,a-pi/2);
  D(new T.TorusGeometry(.112,.004,8,40),krom,0,0,.012);
  k.alt(-.72,.93,-.52).batch(new T.CylinderGeometry(.024,.03,.36,16),bakalit,0,0,0,pi/2-.42);
  // Vites kolu ve el freni
  k.batch(new T.CylinderGeometry(.008,.010,.42,10),krom,-.40,.56,-.40,-.30,0,.10);k.batch(new T.SphereGeometry(.024,18,14),bakalit,-.421,.765,-.466);k.batch(new T.CylinderGeometry(.03,.055,.05,16),bakalit,-.385,.37,-.34);
  // Ön cam çerçevesi: iki parça cam, orta kayıt, direkler, tavan
  const camTaban=[1.135,-.93],camTepe=[1.545,-.565],camBoy=Math.hypot(camTepe[0]-camTaban[0],camTepe[1]-camTaban[1]),egim=Math.atan2(camTepe[1]-camTaban[1],camTepe[0]-camTaban[0]);
  const boru=(p,q,m=boya)=>k.batch(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new V(...a))),20,q,9),m);
  for(const x of [-1.055,.335])boru([[x,1.09,-.97],[x*.995-.001,1.34,-.76],[x>0?.315:-1.035,1.585,-.53]],.036,panel);
  boru([[C,1.10,-.945],[C,1.56,-.55]],.017,panel);boru([[-1.05,1.115,-.93],[C,1.125,-.955],[.33,1.115,-.93]],.022,bakalit);boru([[-1.04,1.572,-.545],[C,1.585,-.56],[.32,1.572,-.545]],.028,kumas);
  const camlar=[-1,1].map(s=>{
    const m=registerMat(silecekliCam(uniforms,[s*-.02,-camBoy/2-.02],.46)),o=new T.Mesh(new T.PlaneGeometry(.665,camBoy),m);
    o.position.set(C+s*.345,(camTaban[0]+camTepe[0])/2,(camTaban[1]+camTepe[1])/2);o.rotation.x=egim;o.renderOrder=6;araba.add(o);
    // Silecek kolu camın dışında
    const g=new T.Group(),kol=new T.Mesh(new T.BoxGeometry(.008,.42,.008),bakalit),lastik=new T.Mesh(new T.BoxGeometry(.012,.30,.006),bakalit);kol.position.y=.21;lastik.position.set(0,.30,.006);g.add(kol,lastik);
    g.position.set(s*-.02,-camBoy/2-.02,-.016);o.add(g);return {m,g};
  });
  // Tavan döşemesi ve yan pervazlar
  {
    const h=new T.PlaneGeometry(1.46,2.3,20,14);h.rotateX(pi/2);const q=h.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i)/.73,z=q.getZ(i);q.setY(i,1.665-.12*x**4-.035*x*x-.05*yum(.7,1.15,Math.abs(z)));}h.computeVertexNormals();
    k.batch(h,kumas,C,0,.58);
  }
  for(let i=0;i<4;i++)boru([[-1.03,1.575,-.2+i*.44],[C,1.655,-.2+i*.44],[.31,1.575,-.2+i*.44]],.006,kumas);
  // Kapılar: deri kaplı alt, cam çerçevesi, kol, cam kolu
  for(const s of [-1,1]){
    const x=C+s*.705,ic=x-s*.028;
    k.box(boya,x+s*.02,.68,-.12,.05,.86,1.62,0,0,0,{pah:.01});k.box(doseme,ic,.72,-.14,.02,.66,1.42,0,0,0,{pah:.008,tile:.8});k.box(kumas,ic-s*.004,1.02,-.14,.02,.10,1.42,0,0,0,{pah:.006});
    k.box(panel,x-s*.012,1.10,-.14,.07,.05,1.60,0,0,0,{pah:.014});
    boru([[x,1.11,.62],[x-s*.03,1.36,.62],[x-s*.055,1.575,.56]],.040,panel);boru([[x-s*.045,1.578,-.55],[x-s*.05,1.59,0],[x-s*.05,1.585,.62]],.026,panel);
    boru([[ic-s*.02,.78,.02],[ic-s*.062,.80,.06],[ic-s*.062,.80,.34],[ic-s*.02,.78,.38]],.014,doseme);
    k.batch(new T.CylinderGeometry(.021,.024,.02,18),krom,ic-s*.02,.90,-.16,0,0,pi/2);boru([[ic-s*.034,.90,-.16],[ic-s*.040,.86,-.10],[ic-s*.044,.83,-.07]],.006,krom);k.batch(new T.SphereGeometry(.013,14,10),bakalit,ic-s*.054,.828,-.066);
    k.batch(new T.CylinderGeometry(.016,.019,.018,18),krom,ic-s*.02,.93,-.36,0,0,pi/2);boru([[ic-s*.034,.93,-.36],[ic-s*.038,.925,-.30],[ic-s*.036,.915,-.25]],.0062,krom);
    // Kelebek cam ve büyük cam
    boru([[x-s*.01,1.12,-.47],[x-s*.045,1.57,-.47]],.010,krom);
    const c=new T.Mesh(new T.PlaneGeometry(1.42,.46),yanC);c.position.set(x-s*.022,1.345,-.12);c.rotation.y=-s*pi/2;c.rotation.x=0;c.renderOrder=6;araba.add(c);
    // Arka yan
    k.box(boya,x+s*.02,.72,1.2,.05,.94,1.1,0,0,0,{pah:.01});k.box(kumas,ic,.86,1.2,.02,1.0,1.1);k.box(kumas,x-s*.03,1.40,1.35,.05,.42,.8,0,0,-s*.08);
  }
  // Koltuklar: ön tek parça, arka kanepe, arka cam
  k.box(doseme,C,.56,.16,1.30,.24,.62,-.06,0,0,{pah:.055,tile:.9});k.box(doseme,C,.93,.50,1.30,.62,.16,-.20,0,0,{pah:.06,tile:.9});
  for(let i=0;i<9;i++)k.box(bakalit,C-.56+i*.14,.93,.412,.004,.50,.006,-.20);
  k.box(doseme,C,.58,1.36,1.28,.26,.58,0,0,0,{pah:.05,tile:.9});k.box(doseme,C,.96,1.66,1.28,.62,.16,-.16,0,0,{pah:.05,tile:.9});
  k.box(kumas,C,1.26,1.80,1.40,.08,.24);k.box(kumas,C-.52,1.44,1.80,.36,.34,.05);k.box(kumas,C+.52,1.44,1.80,.36,.34,.05);k.box(boya,C,.7,1.92,1.44,.9,.08);
  const arkaCam=new T.Mesh(new T.PlaneGeometry(.70,.32),yanC);arkaCam.position.set(C,1.44,1.81);arkaCam.rotation.y=pi;arkaCam.renderOrder=6;araba.add(arkaCam);
  // Dikiz aynası ve asılı tespih
  k.box(bakalit,C,1.515,-.535,.20,.052,.018,.18,0,0,{pah:.012});k.batch(new T.PlaneGeometry(.184,.040),krom,C,1.515,-.5245,.18);k.batch(new T.CylinderGeometry(.005,.005,.07,8),krom,C,1.555,-.552,.4);
  // Tespihin ipi aynanın sapına dolanır; bütün salınım bu düğümden olur
  const sarkac=new T.Group();sarkac.position.set(C,1.534,-.540);araba.add(sarkac);
  if(tesbih){const b=tesbih();b.position.set(0,-.052,.030);b.scale.setScalar(.72);sarkac.add(b);
    for(const s of [-1,1]){const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0,.004,-.007],[s*.007,.002,.004],[s*.006,-.018,.024],[0,-.052,.030]].map(p=>new V(...p))),14,.0011,5),bakalit);sarkac.add(o);}}
  // Kaput, çamurluk, farlar
  {
    const g=new T.CylinderGeometry(.50,.40,1.42,30,10,false,-pi/2,pi);g.rotateX(-pi/2);const p=g.attributes.position;
    for(let i=0;i<p.count;i++){const z=p.getZ(i);p.setY(i,Math.max(0,p.getY(i))**1.0*.46*(1-.12*((-z+.71)/1.42)**2));}g.computeVertexNormals();
    k.batch(g,boya,C,.80,-1.70);
    k.box(boya,C,.66,-1.66,1.02,.34,1.46,0,0,0,{pah:.04});boru([[C,1.04,-1.0],[C,1.035,-1.7],[C,.965,-2.40]],.008,krom);
    k.batch(new T.ConeGeometry(.016,.16,14),krom,C,1.005,-2.34,-pi/2+.1);k.batch(new T.SphereGeometry(.02,14,10),krom,C,1.0,-2.27);
    for(const s of [-1,1]){const q=new T.SphereGeometry(1,30,20);q.scale(.21,.25,.72);k.batch(q,boya,C+s*.62,.66,-1.92);
      k.batch(new T.SphereGeometry(.105,24,16),boya,C+s*.56,.90,-2.12);k.batch(new T.TorusGeometry(.10,.010,10,30),krom,C+s*.56,.90,-2.205);}
    k.box(boya,C,1.09,-1.0,1.36,.05,.14,0,0,0,{pah:.02});
  }
  kk.bitir();
  const farCam=registerMat(new T.MeshBasicMaterial({color:new T.Color(5,3.9,2.4)})),hu=registerMat(hacimselIsikMateryali(0xffdca6,.34)),huzme=[];
  for(const s of [-1,1]){
    const o=new T.Mesh(new T.CircleGeometry(.095,24),farCam);o.position.set(C+s*.56,.90,-2.212);o.rotation.y=pi;araba.add(o);
    const h=new T.CylinderGeometry(.09,2.1,13,26,1,true);h.translate(0,-6.5,0);h.rotateX(pi/2);const m=new T.Mesh(h,hu);m.position.set(C+s*.56,.90,-2.22);m.rotation.set(-.045,-s*.03,0);m.renderOrder=5;m.frustumCulled=false;araba.add(m);huzme.push(m);
  }
  const stopM=registerMat(new T.MeshBasicMaterial({color:new T.Color(2.6,.12,.05)}));for(const s of [-1,1]){const o=new T.Mesh(new T.CircleGeometry(.05,18),stopM);o.position.set(C+s*.58,.86,1.97);araba.add(o);}
  // Işık havuzuna: gösterge aydınlığı, arka lambaların kızılı
  const goster=new T.PointLight(0xffa44c,.24,1.7,1.6),stop=new T.PointLight(0xff2a12,.9,4,1.8),tavanI=new T.PointLight(0x86a6c8,.75,2.8,1.4),torpido=new T.PointLight(0xffb878,.55,1.5,1.3);torpido.position.set(.10,1.16,-.44);
  goster.position.set(-.62,.96,-.44);stop.position.set(C,.6,3.3);tavanI.position.set(-.1,1.35,-.75);araba.add(goster,stop,tavanI,torpido);for(const l of [goster,stop,tavanI,torpido])havuz.ekle(l,null,true,2);

  // --- Sürücü ve biz ---
  let surucu=null,yolcu=null;const h1=new V(),h2=new V(),hb=new V(),hq=new T.Quaternion(),hq2=new T.Quaternion(),M2=new T.Matrix4();
  const oturt=(kadro,kim,x,ton)=>{const b=kadro.kur(kim,{ton});b.kok.position.set(x,kim==='ben'?.185:.10,.10);b.kok.rotation.y=pi;araba.add(b.kok);b.u.uTon.value=.9;b.u.uKenar.value.setRGB(.02,.03,.045);return {b,h:kadro.h,p:pozKur(kadro.h)};};
  function surucuKoy(kadro){surucu=oturt(kadro,'aga2',-.72);}
  /** Kendi bedenimiz: paltolu, kucağında sönük fener. Kamera başın yerindedir; baş çizilmez. */
  function yolcuKoy(kadro,fenerModeli){
    yolcu=oturt(kadro,'ben',.02,0x4b5563);yolcu.b.bas.scale.setScalar(.001);
    yolcu.fener=fenerModeli();yolcu.fener.scale.setScalar(FENER_BOY);araba.add(yolcu.fener);
  }
  /** Simidi kavrayan el: parmaklar simidi dolanır, avuç göbeğe bakar. a: simit üstünde açı (0 sağ, 90 üst) */
  const DIZ=new V(-.565,.735,-.30),vq=new T.Quaternion();
  /** dizde: 0 el simitte, 1 dizinin üstünde. Bize dönünce sağ omuz geride kalır, o el simide yetişmez. */
  function simidiTut(b,y,a,dizde=0){
    const c=Math.cos(a),n=Math.sin(a);h1.set(c,n,0);h2.set(-c*.10,-n*.10+.22,-1).normalize(); // dışa bakan yön; parmakların uzandığı yön
    const palm=hb.copy(h1).negate().addScaledVector(h2,h1.dot(h2)).normalize(),z=new V().crossVectors(h2,palm);
    hq.setFromRotationMatrix(M2.makeBasis(h2,palm,z)).premultiply(dir.getWorldQuaternion(hq2));
    const p=h1.clone().multiplyScalar(.196).addScaledVector(h2,-.082).addScaledVector(palm,-.030).applyMatrix4(dir.matrixWorld);
    if(dizde>0){
      h2.set(.05,-.10,-.99).normalize();const asagi=hb.set(0,-1,0).addScaledVector(h2,h2.y).normalize();
      vq.setFromRotationMatrix(M2.makeBasis(h2,asagi,new V().crossVectors(h2,asagi))).premultiply(araba.quaternion);
      const s=dizde*dizde*(3-2*dizde);h1.copy(DIZ).addScaledVector(h2,-.085).addScaledVector(asagi,-.03).applyMatrix4(araba.matrixWorld);
      p.lerp(h1,s);p.y+=.05*Math.sin(s*pi);hq.slerp(vq,s);
    }
    b.uzan(y,p,1,{yon:hq,kutup:new V(y==='L'?-.55:.55,-1,.25).applyQuaternion(araba.quaternion)});b.kavra(y,.95-.72*dizde);
  }
  // Yol kenarındaki kişi: fenerini kaldırır, far geçince yoktur
  let golgeKisi=null,golgeZ=null;const golgeFener=new T.PointLight(0xffa050,0,9,1.6);kok.add(golgeFener);havuz.ekle(golgeFener,null,true,2);
  function golgeKoy(kadro,kim='karalti'){const b=kadro.kur(kim);b.kok.visible=false;kok.add(b.kok);golgeKisi={b,h:kadro.h,p:pozKur(kadro.h)};}

  let z=-8,hizi=0,bakis=0,bakisH=0;const goz=new V(),gozE=new T.Euler(0,0,0,'YXZ');
  const S={
    kok,araba,
    surucuKoy,yolcuKoy,golgeKoy,
    get z(){return z;},get hiz(){return hizi;},get sina(){return {surucu,yolcu,bakis,bakisH,goz};},
    /** Oyuncunun gözü: baş boyundan döner, göz onunla birlikte yer değiştirir. yaw, pitch arabaya göredir. */
    goz(v,yaw=0,pitch=0){
      v.set(0,.115,-.105).applyEuler(gozE.set(pitch*.8,yaw*.85,0));
      if(yolcu)v.add(araba.worldToLocal(yolcu.b.basYeri(h2)));else v.add(h2.set(.02,1.27,.12));
      return v.applyMatrix4(araba.matrixWorld);
    },
    get yon(){return araba.rotation.y;},
    /** 0 yola, 1 bize bakar */
    bak(v){bakisH=v;},
    kisiCikar(ileri=46){golgeZ=z-ileri;},
    get kisiUzak(){return golgeZ===null?null:z-golgeZ;},
    update(t,dt,hedef=9){
      hizi+=(hedef-hizi)*Math.min(1,dt*.55);
      {
        z-=hizi*dt;if(z<-BOY+2){z+=BOY;if(golgeZ!==null)golgeZ+=BOY;}
        const s=.4+.6*Math.min(1,hizi/9),x=yolMerkez(z)+.55;
        araba.position.set(x,-.02+s*(.010*Math.sin(z*2.9)+.007*Math.sin(z*7.7+1)),z);
        araba.rotation.set(s*(.006*Math.sin(z*1.7)+.004*Math.sin(z*4.9)),yolYon(z-1.4),s*(.008*Math.sin(z*1.3+2)+.005*Math.sin(z*5.3)),'YXZ');
      }
      araba.updateMatrixWorld(true);
      for(const o of hucreler){const c=o.boundingSphere.center;o.visible=c.z<z+34&&c.z>z-82;}
      dir.rotation.z=kis((yolYon(z-7)-yolYon(z-1))*2.6,-.5,.5)*Math.min(1,hizi/3)+.018*Math.sin(t*1.3)*Math.min(1,hizi/3);
      ibre.rotation.z=-(-pi*.72+pi*1.44*kis(hizi*3.6/120,0,1))+.02*Math.sin(t*23);
      const a=.98*Math.sin(t*1.9);for(const c of camlar)c.g.rotation.z=-a;
      sarkac.rotation.set(.10*Math.sin(t*3.1)+.05*Math.sin(z*1.7),0,.09*Math.sin(t*2.7+1)+.06*Math.sin(z*1.3));
      const f=1+.03*Math.sin(t*31)+.05*Math.sin(t*3.7)*Math.sin(t*11);
      spot.intensity=1500*f;spot.color.setHex(0xffe6c4);spot.distance=70;spot.angle=.56;spot.penumbra=.85;spot.decay=1.5;
      spot.position.set(C,1.45,-2.6).applyMatrix4(araba.matrixWorld);spot.target.position.set(C+.1,-.4,-17).applyMatrix4(araba.matrixWorld);spot.target.updateMatrixWorld();
      if(surucu){
        // Eller direksiyonda, onunla birlikte döner; bize bakarken omuzları da çevrilir
        const {b,h,p}=surucu;bakis+=(bakisH-bakis)*Math.min(1,dt*3.2);
        klipOku(h,h.klip.get('otur'),t,p);p.yon=0;b.pozla(p);b.guncelle();b.yasla(YASLAN+.10);b.cevir(-.55*bakis);
        h1.set(-.72,1.33,-9).applyMatrix4(araba.matrixWorld);b.bak(h1,.9*(1-bakis));if(bakis>.01)for(let i=0;i<2;i++)b.bak(S.goz(goz),bakis,1.1);
        simidiTut(b,'R',pi*.13,bakis);simidiTut(b,'L',pi*.87); // bakış gövdeyi de çevirir; eller en son oturur
      }
      if(yolcu){
        const {b,h,p,fener}=yolcu;klipOku(h,h.klip.get('otur'),t*.8+3,p);p.yon=0;b.pozla(p);b.guncelle();b.yasla(YASLAN);
        // Fener iki bacağın arasında, kucakta: sağ el kulpta, sol el gövdesinde
        fener.position.set(FENER[0],FENER[1],FENER[2]);fener.rotation.set(.05*Math.sin(z*1.7)*Math.min(1,hizi/5),.5,.04*Math.sin(z*1.3+1)*Math.min(1,hizi/5));fener.updateMatrixWorld(true);
        for(const [y,q,x,u,w] of TUTUS){h1.set(...q).applyMatrix4(araba.matrixWorld);h2.set(...x).normalize();hb.set(...u);hb.addScaledVector(h2,-hb.dot(h2)).normalize();
          hq.setFromRotationMatrix(M2.makeBasis(h2,hb,new V().crossVectors(h2,hb))).premultiply(araba.quaternion);b.uzan(y,h1,1,{yon:hq,kutup:new V(y==='L'?-.5:.5,-1,.35).applyQuaternion(araba.quaternion)});b.kavra(y,w);}
      }
      if(golgeKisi){
        const u=golgeZ===null?null:z-golgeZ,g=golgeKisi,acik=u!==null&&u>4.6&&u<60;g.b.kok.visible=acik;golgeFener.intensity=acik?3.2*(1+.1*Math.sin(t*13)):0;
        if(acik){
          const gx=yolMerkez(golgeZ)+3.35;g.b.kok.position.set(gx,engebe(3.35,golgeZ),golgeZ);g.b.kok.rotation.y=Math.atan2(araba.position.x-gx,z-golgeZ);
          klipOku(g.h,g.h.klip.get('dur2'),t,g.p);g.p.yon=0;g.b.pozla(g.p);g.b.guncelle();S.goz(goz);h1.set(gx-.42,1.42,golgeZ+.34);g.b.egil('R',h1,1);g.b.uzan('R',h1,1,{kutup:hb.set(-.5,-.7,0)});g.b.kavra('R',.9);g.b.bak(goz,.9);golgeFener.position.set(gx-.46,1.24,golgeZ+.4);
        }else if(u!==null&&u<=4.6)golgeZ=null;
      }
    }
  };
  return S;
}
/** Yan cam: içeriden buğulu, dışından yağmur süzülür */
function yanCamMateryali(uniforms){
  return new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uTime:uniforms.uTime},
    vertexShader:'varying vec2 vP,vU;void main(){vU=uv;vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uTime;varying vec2 vP,vU;float ha(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      vec2 d(vec2 p,float n,float s){vec2 g=p*n,c=floor(g),f=fract(g)-.5,o=(vec2(ha(c+s),ha(c+s+4.))-.5)*.6;float b=(.05+.24*ha(c+s+9.)*ha(c+s+2.))*step(.34,ha(c+s+13.));vec2 k=(f-o)/b;float u=length(k);return u>1.?vec2(0.):vec2(1.-smoothstep(.7,1.,u),.3+.7*smoothstep(.2,.9,u)*(.5-.5*k.y)+1.2*smoothstep(.35,.0,length(k-vec2(-.3,.4))));}
      void main(){
        // Rüzgâr damlaları geriye yatırır
        vec2 p=vec2(vP.x+vP.y*.5,vP.y);float s=floor(p.x*26.),k=ha(vec2(s,2.)),y=fract(p.y*1.6+uTime*(.22+.5*k)+k*5.),q=step(.55,k)*smoothstep(.4,.05,abs(fract(p.x*26.)-.5+.22*sin(p.y*36.+s)))*(smoothstep(.09,.0,abs(y-.1))+.35*smoothstep(.1,.5,y)*(1.-smoothstep(.5,.8,y)));
        vec2 a=d(vP,38.,1.),b=d(vP,74.,6.);float o=max(max(a.x,b.x*.7),q),l=max(max(a.x*a.y,b.x*b.y),q*.7);
        float e=max(abs(vU.x-.5),abs(vU.y-.5))*2.,bu=.035+.07*smoothstep(.7,1.,e);
        gl_FragColor=vec4(mix(vec3(.09,.115,.14),mix(vec3(.03,.045,.06),vec3(.17,.20,.23),l),o),clamp(bu*.8+o*(.10+.34*l),0.,.7));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
}
