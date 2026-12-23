import * as T from 'three';
import {zaman,gokDoku,GECMIS_GLSL} from './zaman.js';

// Kar, nefes, duman, kıvılcım ve ayak izi. Hepsi hikâye saatinin işlevidir: zaman geri sarılınca kar göğe yükselir.
const pi=Math.PI;

export function karYagisi(registerMat,uniforms){
  const N=5200,g=new T.InstancedBufferGeometry(),k=new T.PlaneGeometry(1,1),a=new Float32Array(N*4);
  g.index=k.index;g.setAttribute('position',k.attributes.position);
  let s=7919;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<a.length;i++)a[i]=r();
  g.setAttribute('aS',new T.InstancedBufferAttribute(a,4));g.instanceCount=N;
  const u={uGec:{value:zaman.dalga},uGecA:{value:zaman.ayar},uGok:{value:gokDoku},uT:{value:0},uGoz:{value:new T.Vector3()},uIsikY:uniforms.uLampPos,uIsikR:{value:new T.Color(0,0,0)},uSiddet:{value:1}};
  const m=registerMat(new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
    vertexShader:`${GECMIS_GLSL}
      attribute vec4 aS;uniform float uT,uSiddet;uniform vec3 uGoz,uIsikY;uniform vec3 uIsikR;varying vec2 vP;varying vec4 vR;
      void main(){
        vec3 kutu=vec3(24.,11.,24.);float buyuk=step(.86,aS.w);
        vec3 b=vec3(aS.x,aS.y,aS.z)*kutu;
        b.y-=uT*(.72+.5*aS.w+.7*(uSiddet-1.));
        b.x+=uT*(.34+1.9*(uSiddet-1.))+.34*sin(uT*.9+aS.w*61.)+.1*sin(uT*2.3+aS.x*40.);
        b.z+=uT*(.18+.8*(uSiddet-1.))+.30*cos(uT*.8+aS.x*77.);
        vec3 o=uGoz-vec3(12.,3.2,12.),p=o+mod(b-o,kutu);
        float uz=length(p-uGoz),boy=mix(.010,.021,aS.w)*(1.+buyuk*.45);
        vec4 v=viewMatrix*vec4(p,1.);
        float d=max(.3,-v.z);boy=max(boy,d*.0021);
        v.xy+=position.xy*boy;gl_Position=projectionMatrix*v;vP=position.xy*2.;
        float ic=gAcik(p),gu=smoothstep(0.,.4,uGec.z-gUzak(p));
        float al=smoothstep(.45,1.3,uz)*(1.-smoothstep(7.,12.,uz))*ic*gu*uGec.w*step(aS.x*.93+aS.z*.07,uSiddet*.7+.2)*step(.02,p.y);
        vec3 L=p-uIsikY;float l=1./(1.+dot(L,L)*.55);
        vR=vec4(vec3(.42,.52,.70)+uIsikR*l,al*.9);
        if(al<.004)gl_Position=vec4(2.,2.,2.,1.);
      }`,
    fragmentShader:`varying vec2 vP;varying vec4 vR;void main(){float r=dot(vP,vP);if(r>1.)discard;gl_FragColor=vec4(vR.rgb,vR.a*(1.-r)*(1.-r*.4));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=6;o.visible=false;
  return {o,u};
}

/** Olay parçacıkları: doğum anı, ömür, yer, hız. tur 0 yumuşak bulut, 1 kıvılcım. */
export function bulutlar(registerMat,uniforms,akis,N=1400){
  const g=new T.InstancedBufferGeometry(),k=new T.PlaneGeometry(1,1);g.index=k.index;g.setAttribute('position',k.attributes.position);
  const A={aP:3,aV:3,aT:4,aR:4,aB:4},d={};
  for(const [ad,n] of Object.entries(A)){d[ad]=new Float32Array(N*n);g.setAttribute(ad,new T.InstancedBufferAttribute(d[ad],n).setUsage(T.DynamicDrawUsage));}
  g.instanceCount=0;
  const u={uT:{value:0},uIsikY:uniforms.uLampPos,uIsikR:{value:new T.Color(0,0,0)},uAtesY:{value:new T.Vector3()},uAtesR:{value:new T.Color(0,0,0)},uAkis:{value:akis},uGuc:{value:1},uGec:{value:zaman.dalga}};
  const m=registerMat(new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,premultipliedAlpha:true,
    vertexShader:`attribute vec3 aP,aV;attribute vec4 aT,aR,aB;uniform float uT;uniform vec3 uIsikY,uIsikR,uAtesY,uAtesR;uniform vec4 uGec;varying vec2 vP;varying vec4 vR;varying vec3 vK;
      void main(){
        float y=(uT-aT.x)/aT.y;if(aT.z>0.)y=(uT<aT.x||uT>aT.z)?-1.:fract(y);
        gl_Position=vec4(2.,2.,2.,1.);vP=position.xy*2.;vR=vec4(0.);vK=vec3(0.);
        if(y<0.||y>1.)return;
        float s=y*aT.y,tur=aB.w;
        vec3 p=aP+aV*(tur>.5?s:(1.-exp(-s*1.1))/1.1)+vec3(0.,aB.z*s*s*.5,0.);
        p.xz+=vec2(sin(s*2.1+aT.w*40.),cos(s*1.7+aT.w*31.))*.09*s*(tur>.5?1.5:1.);
        if(tur>.5)p.y=max(p.y,.02);
        if(uGec.w<.9&&distance(p.xz,uGec.xy)>uGec.z-.3)return;
        float b=mix(aB.x,aB.y,pow(y,.6)),a=aR.a*(tur>.5?(1.-y*y):smoothstep(0.,.16,y)*(1.-y)*(1.-y*.3));
        vec4 v=viewMatrix*vec4(p,1.);float c=cos(aT.w*20.+s*.35),n=sin(aT.w*20.+s*.35);
        vec2 q=tur>.5?position.xy:mat2(c,-n,n,c)*position.xy;
        v.xy+=q*b;gl_Position=projectionMatrix*v;
        vec3 L=p-uIsikY,F=p-uAtesY;
        vec3 is=tur>.5?vec3(1.):vec3(.17,.21,.28)+uIsikR/(1.+dot(L,L)*.8)+uAtesR/(1.+dot(F,F)*.09);
        vR=vec4(aR.rgb*is,a);vK=vec3(aT.w*9.,y,tur);
      }`,
    fragmentShader:`uniform sampler2D uAkis;uniform float uGuc;varying vec2 vP;varying vec4 vR;varying vec3 vK;
      void main(){
        float r=length(vP);if(r>1.||vR.a<.002)discard;float a;
        if(vK.z>.5){a=vR.a*(1.-r);a*=a;gl_FragColor=vec4(vR.rgb*a*4.5*uGuc,0.);}
        else{
          vec2 n=texture2D(uAkis,vP*.16+vK.x+vec2(0.,-vK.y*.13)).rg-.5,n2=texture2D(uAkis,vP*.41-vK.x*1.7+n*.3).rg-.5;
          a=(1.-smoothstep(.15,1.,r+n.x*1.25+n2.y*.7))*(.62+n2.x*1.1)*vR.a*uGuc;a=clamp(a,0.,1.);
          gl_FragColor=vec4(vR.rgb*(.75+.5*(1.-r)+n.y*.8)*a,a);
        }
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=4;
  function yaz(liste){
    const n=Math.min(N,liste.length);
    for(let i=0;i<n;i++){
      const e=liste[i];
      d.aP.set(e.p,i*3);d.aV.set(e.v??[0,0,0],i*3);d.aT.set([e.t,e.omur,e.son??0,e.s??((i*.618)%1)],i*4);
      d.aR.set([...(e.renk??[1,1,1]),e.a??1],i*4);d.aB.set([e.b0,e.b1,e.g??0,e.tur??0],i*4);
    }
    for(const ad in A)g.attributes[ad].needsUpdate=true;
    g.instanceCount=n;
  }
  return {o,u,yaz};
}

/** Yerde koyulaşan ıslaklık: gazyağı damlaları, dökülen birikinti. */
export function lekeler(registerMat,registerTex,N=420){
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d',{willReadFrequently:true});
  for(let i=0;i<11;i++){const a=i*2.4,r=i?26*Math.sqrt(i/11):0,b=i?9+7*Math.sin(i*3.3)**2:34,g=x.createRadialGradient(64+r*Math.cos(a),64+r*Math.sin(a),0,64+r*Math.cos(a),64+r*Math.sin(a),b);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.7,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);}
  const m=registerMat(new T.MeshStandardMaterial({map:registerTex(new T.CanvasTexture(c),true),color:0x2a2217,roughness:.12,metalness:.0,envMapIntensity:1.6,transparent:true,opacity:.86,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
  m.defines={...m.defines,GECMIS_YOK:'',GECMIS_LEKE:''};
  const g=new T.PlaneGeometry(1,1);g.rotateX(-pi/2);const o=new T.InstancedMesh(g,m,N);o.frustumCulled=false;o.count=0;o.renderOrder=1;o.receiveShadow=true;
  const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),b=new T.Vector3();let l=[];
  return {o,yaz(liste,yukseklik){l=liste.slice(0,N).map(i=>({...i,y:yukseklik(i.x,i.z)+.010}));},
    guncelle(t){let n=0;for(const i of l){const u=Math.min(1,(t-i.t)/(i.sure??.25));if(u<=0)continue;const s=i.boy*Math.sqrt(u);o.setMatrixAt(n++,M.compose(v.set(i.x,i.y,i.z),q.setFromEuler(e.set(0,i.yon??0,0)),b.set(s,1,s*(i.uz??1))));}o.count=n;o.instanceMatrix.needsUpdate=true;}};
}

/** Karda ayak izleri. Herkesin izi kalır; saat ilerledikçe köy, kimin nereye gittiğini yazar. */
export function ayakIzleri(registerMat,registerTex,N=900){
  const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d',{willReadFrequently:true}),yk=new Float32Array(128*256);
  // Kunduranın tabanı: burun, bel, ökçe. Yükseklik haritasından normal çıkar.
  const taban=(px,py)=>{
    const u=(px/128-.5)*2,v=py/256;const gen=v<.66?.30+.17*Math.sin(Math.min(1,v/.60)*pi)**.8:.30;const kay=.05*Math.sin(v*pi);
    const govde=v>.07&&v<.61?gen-Math.abs(u-kay)-.10*Math.max(0,(.16-v)/.09)**2:-1,okce=v>.69&&v<.93?.285-Math.abs(u-kay*.4)-.12*Math.max(0,(v-.86)/.07)**2:-1;
    return Math.max(govde,okce);
  };
  const im=x.createImageData(128,256);
  for(let j=0;j<256;j++)for(let i=0;i<128;i++){const d=taban(i,j)+.03*Math.sin(i*.9)*Math.sin(j*.7)*.3;yk[j*128+i]=Math.min(1,Math.max(0,d/.13))**.8;}
  const nm=document.createElement('canvas');nm.width=128;nm.height=256;const nx=nm.getContext('2d',{willReadFrequently:true}),ni=nx.createImageData(128,256);
  for(let j=0;j<256;j++)for(let i=0;i<128;i++){
    const k=(j*128+i)*4,h=(a,b)=>yk[Math.min(255,Math.max(0,b))*128+Math.min(127,Math.max(0,a))],w=h(i,j);
    im.data[k]=im.data[k+1]=im.data[k+2]=255;im.data[k+3]=0;
    const gx=(h(i+2,j)-h(i-2,j))*1.7,gy=(h(i,j+2)-h(i,j-2))*1.7,l=1/Math.hypot(gx,gy,1);
    ni.data[k]=127+127*gx*l;ni.data[k+1]=127-127*gy*l;ni.data[k+2]=127+127*l;ni.data[k+3]=255;
    im.data[k+3]=255*Math.min(1,w*w*1.1);
  }
  x.putImageData(im,0,0);nx.putImageData(ni,0,0);
  const map=registerTex(new T.CanvasTexture(c),true),normalMap=registerTex(new T.CanvasTexture(nm),false);
  map.wrapS=map.wrapT=normalMap.wrapS=normalMap.wrapT=T.ClampToEdgeWrapping;
  const m=registerMat(new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(2.3,2.3),color:0x8fa2c0,opacity:.74,roughness:.94,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
  m.defines={...m.defines,GECMIS_YOK:'',GECMIS_IZ:''};
  const g=new T.PlaneGeometry(.135,.31);g.rotateX(-pi/2);g.rotateY(pi);
  const o=new T.InstancedMesh(g,m,N);o.frustumCulled=false;o.receiveShadow=true;o.count=0;o.renderOrder=1;
  const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),b=new T.Vector3();let an=[];
  return {o,yaz(liste,yukseklik){
    an=liste.slice(0,N).map(i=>i.t);
    liste.slice(0,N).forEach((i,j)=>o.setMatrixAt(j,M.compose(v.set(i.x,yukseklik(i.x,i.z)+.012,i.z),q.setFromEuler(e.set(0,i.yon,0)),b.set((i.sag?1:-1)*i.o,1,i.o*(i.kos?1.06:1)))));
    o.instanceMatrix.needsUpdate=true;
  },guncelle(t){let a=0,z=an.length;while(a<z){const k=a+z>>1;if(an[k]<=t)a=k+1;else z=k;}o.count=a;}};
}
