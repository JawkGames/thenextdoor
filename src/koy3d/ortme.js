import * as T from 'three';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';

// Ortam örtme (ambient occlusion): köşe, raf altı, saçak ve taş aralarına temas gölgesi düşürür.
// Yarı çözünürlükte, yalnız derinlikten hesaplanır; saydam kart ve rüzgârlı dallarda da doğru çalışır.
const VERT='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DERINLIK=`
  uniform sampler2D tDerin;uniform mat4 uTersIzdusum;uniform vec2 uYakinUzak;
  // Yarı çözünürlüğün örneği tam dört pikselin köşesine düşer; hangisinin okunacağı karta göre değişip zeminde yatay bant yapardı.
  // Bu yüzden piksel elle seçilir ve konum o pikselin kendi merkezinden kurulur.
  vec3 gor(vec2 uv){ivec2 b=textureSize(tDerin,0),i=clamp(ivec2(uv*vec2(b)),ivec2(0),b-1);uv=(vec2(i)+.5)/vec2(b);float d=texelFetch(tDerin,i,0).x;vec4 p=uTersIzdusum*vec4(vec3(uv,d)*2.-1.,1.);return p.xyz/p.w;}
  float uzak(vec2 uv){float d=texture2D(tDerin,uv).x;return uYakinUzak.x*uYakinUzak.y/(uYakinUzak.y-d*(uYakinUzak.y-uYakinUzak.x));}`;

export class OrtmePass extends Pass{
  constructor(camera){
    super();
    this.camera=camera;
    const hedef=()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:T.UnsignedByteType});
    this.a=hedef();this.b=hedef();
    this.ortak={tDerin:{value:null},uTersIzdusum:{value:new T.Matrix4()},uYakinUzak:{value:new T.Vector2()},uPiksel:{value:new T.Vector2()}};
    this.ham=new T.ShaderMaterial({uniforms:{...this.ortak,uOlcek:{value:1}},vertexShader:VERT,depthTest:false,depthWrite:false,fragmentShader:`
      varying vec2 vUv;uniform vec2 uPiksel;uniform float uOlcek;${DERINLIK}
      void main(){
        vec3 p=gor(vUv);
        if(p.z<-46.){gl_FragColor=vec4(1.);return;}
        // Kenarda taşmasın diye iki yandan yakın komşu seçilir
        vec3 r=gor(vUv+vec2(uPiksel.x,0.))-p,l=p-gor(vUv-vec2(uPiksel.x,0.)),u=gor(vUv+vec2(0.,uPiksel.y))-p,d=p-gor(vUv-vec2(0.,uPiksel.y));
        vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(d.z)?u:d));
        float a0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853;
        // Yakın planda yarıçap küçülür: insan bedeninde koltuk altı kara delik olmaz
        float yari=min(.62,.16+.23*-p.z),piks=min(.16,yari*uOlcek/-p.z),top=0.;
        for(int i=0;i<14;i++){
          float t=(float(i)+.5)/14.,a=a0+float(i)*2.3999632;
          vec2 uv=vUv+vec2(cos(a),sin(a)*uPiksel.y/uPiksel.x)*piks*t;
          vec3 v=gor(uv)-p;float vv=dot(v,v),vn=dot(v,n)-.012-.0016*-p.z;
          float f=max(yari*yari-vv,0.);
          top+=f*f*f*max(vn/(vv+.012),0.);
        }
        float o=top*5./(14.*pow(yari,6.))*1.05,ao=o<.6?1.-o:.16+.24*exp((.6-o)/.24);
        gl_FragColor=vec4(vec3(mix(ao,1.,smoothstep(26.,45.,-p.z))),1.);
      }`});
    this.bula=new T.ShaderMaterial({uniforms:{...this.ortak,tAo:{value:null},uYon:{value:new T.Vector2()}},vertexShader:VERT,depthTest:false,depthWrite:false,fragmentShader:`
      varying vec2 vUv;uniform sampler2D tAo;uniform vec2 uYon,uPiksel;${DERINLIK}
      void main(){
        float z=uzak(vUv),s=0.,w=0.;
        for(int i=-3;i<=3;i++){
          vec2 uv=vUv+uYon*uPiksel*float(i);
          float k=exp(-float(i*i)*.16)*exp(-abs(uzak(uv)-z)*14./(1.+z*.35));
          s+=texture2D(tAo,uv).r*k;w+=k;
        }
        gl_FragColor=vec4(vec3(s/w),1.);
      }`});
    this.birlesim=new T.ShaderMaterial({uniforms:{tRenk:{value:null},tAo:{value:null},uGuc:{value:.92}},vertexShader:VERT,depthTest:false,depthWrite:false,fragmentShader:`
      varying vec2 vUv;uniform sampler2D tRenk,tAo;uniform float uGuc;
      void main(){
        vec4 c=texture2D(tRenk,vUv);float ao=mix(1.,texture2D(tAo,vUv).r,uGuc),l=dot(c.rgb,vec3(.3,.59,.11));
        // Işık kaynağının kendisi kararmaz; örtülen yer hafif sıcak kalır
        ao=mix(ao,1.,smoothstep(.75,1.6,l));
        c.rgb*=mix(vec3(ao),pow(vec3(ao),vec3(.86,.96,1.04)),.6);
        gl_FragColor=c;
      }`});
    this.kare=new FullScreenQuad();
  }
  setSize(w,h){
    const x=Math.max(1,w>>1),y=Math.max(1,h>>1);
    this.a.setSize(x,y);this.b.setSize(x,y);
    this.ortak.uPiksel.value.set(1/x,1/y);
  }
  ciz(renderer,m,hedef){this.kare.material=m;renderer.setRenderTarget(hedef);this.kare.render(renderer);}
  render(renderer,yaz,oku){
    const c=this.camera;
    this.ortak.tDerin.value=oku.depthTexture;
    this.ortak.uTersIzdusum.value.copy(c.projectionMatrixInverse);
    this.ortak.uYakinUzak.value.set(c.near,c.far);
    this.ham.uniforms.uOlcek.value=c.projectionMatrix.elements[0]*.5;
    this.ciz(renderer,this.ham,this.a);
    this.bula.uniforms.tAo.value=this.a.texture;this.bula.uniforms.uYon.value.set(1,0);this.ciz(renderer,this.bula,this.b);
    this.bula.uniforms.tAo.value=this.b.texture;this.bula.uniforms.uYon.value.set(0,1);this.ciz(renderer,this.bula,this.a);
    this.birlesim.uniforms.tRenk.value=oku.texture;this.birlesim.uniforms.tAo.value=this.a.texture;
    this.ciz(renderer,this.birlesim,this.renderToScreen?null:yaz);
  }
  dispose(){this.a.dispose();this.b.dispose();this.ham.dispose();this.bula.dispose();this.birlesim.dispose();this.kare.dispose();}
}
