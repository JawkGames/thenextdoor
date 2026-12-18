import {sabitParcalar} from './geometri.js';
// Anılar gerçek zaman yerine filmin imlecine göre pozlanır.
import * as T from 'three';

export function hatiraBedeni(parent,registerMat,child=false){
  const mat=registerMat(new T.ShaderMaterial({
    uniforms:{fade:{value:0},time:{value:0},tint:{value:new T.Color()}},
    vertexShader:`
      varying vec3 vN,vP,vW;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        vN=normalMatrix*normal;vP=p.xyz;
        vW=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform float time,fade;
      uniform vec3 tint;
      varying vec3 vN,vP,vW;
      float grain(vec2 p){return fract(sin(dot(p,vec2(41.3,91.17)))*43758.54);}
      void main(){
        float rim=pow(1.-abs(dot(normalize(vN),normalize(-vP))),2.);
        float soot=grain(floor((vW.xy+vW.zy*.65)*115.-vec2(0.,time*7.)));
        float dust=grain(floor(gl_FragCoord.xy)+floor(time*10.));
        if(dust>.75*fade*(.82+.18*rim)||soot<.045)discard;
        gl_FragColor=vec4(.85*tint*(.18+.25*soot+1.7*rim+step(.981,soot)*1.6),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  const group=p=>{const o=new T.Group();p.add(o);return o;};
  function add(p,g,x,y,z){
    const m=new T.Mesh(g,mat);m.position.set(x,y,z);p.add(m);return m;
  }
  const orb=new T.SphereGeometry(1,16,12);
  function oval(p,x,y,z,a,b,c){
    const o=add(p,orb,x,y,z);o.scale.set(a,b,c);return o;
  }
  function cloth(p,profile,depth=1){
    const o=add(p,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),20),0,0,0);
    o.scale.z=depth;return o;
  }
  const root=group(parent),body=group(root),head=group(body);
  root.scale.setScalar(child?.72:1);
  cloth(body,[[0,-.18],[.185,-.18],[.15,.02],[.125,.18],[.157,.37],[.146,.48],[.08,.54],[.068,.59],[0,.59]],1.37);
  cloth(body,[[.145,.46],[.106,.56],[.096,.57]],1.33);
  head.position.y=.54;
  head.scale.setScalar(child?1.18:1);
  oval(head,.015,.15,0,.108,.143,.098);
  oval(head,.06,.084,0,.069,.074,.076);
  oval(head,.121,.125,0,.028,.032,.021);
  oval(head,-.014,.203,0,.123,.112,.108);
  const hats=[],scarf=group(body);
  let tails,skirt;
  scarf.position.set(-.069,.518,0);
  if(child){
    // Boynunda kışlık atkı ve enseden dışarı taşan iki uç
    cloth(body,[[.091,.48],[.119,.504],[.113,.565],[.09,.59]],1.16);
    for(const s of [-1,1]){
      const tip=add(scarf,new T.BoxGeometry(.048,.305+s*.051,.071),-.072,-.118,s*.064);
      tip.rotation.z=-.39+s*.16;
    }
    for(let i=0;i<8;i++)oval(head,.091*Math.cos(i*.785),.22+.013*Math.sin(i*4),.084*Math.sin(i*.785),.044,.073,.038);
  }else{
    // Müfettişin fötrü, Salih’in kasketi, babanın siperlikli üniforma şapkası
    for(let j=0;j<4;j++)hats.push(group(head));
    oval(hats[0],.018,.237,0,.188,.016,.15);
    cloth(hats[0],[[.119,.235],[.106,.32],[.091,.334],[0,.326]],.96);
    oval(hats[1],.068,.221,0,.116,.014,.092);
    oval(hats[1],.006,.252,0,.145,.066,.119);
    oval(hats[1],-.011,.028,0,.093,.051,.087);
    oval(hats[2],.105,.224,0,.099,.016,.096);
    cloth(hats[2],[[.112,.218],[.119,.251],[.155,.306],[.15,.323],[0,.336]],.93);
    oval(hats[2],.142,.28,0,.011,.023,.019);
    oval(hats[3],-.035,.18,0,.13,.159,.121);
    oval(hats[3],-.115,.081,0,.077,.075,.086);
    cloth(hats[3],[[.15,-.065],[.12,.082],[.092,.129]],1.15);
    skirt=group(body);
    cloth(skirt,[[0,-.59],[.231,-.582],[.191,-.298],[.151,.037]],1.24);
    for(const hat of hats)sabitParcalar(hat);
    tails=group(body);
    cloth(tails,[[0,-.365],[.219,-.36],[.193,-.157],[.142,.081]],1.32);
    cloth(tails,[[.147,.041],[.155,.06],[.147,.098],[.144,.102]],1.31);
    for(const j of [-1,1])oval(tails,0,.474,j*.179,.085,.023,.095);
    sabitParcalar(tails);
  }
  sabitParcalar(scarf);
  // Kaş kemiği, elmacıklar, ceket yakası ve düğmeler.
  for(const side of [-1,1]){
    oval(head,.091,.159,.058*side,.019,.012,.036);
    oval(head,.071,.113,.069*side,.029,.033,.023);
    const lapel=add(body,new T.BoxGeometry(.027,.247,.056),.145,.376,side*.078);
    lapel.rotation.x=side*.38;
  }
  if(!child)for(let j=0;j<5;j++)oval(body,.144,.30-.064*j,.021,.014,.012,.012);
  const limbs=[];
  for(const s of [-1,1]){
    oval(head,0,.14,s*.093,.025,.039,.017);
    const arm=group(body),fore=group(arm),leg=group(root),shin=group(leg);
    arm.position.set(0,.434,.193*s);fore.position.y=-.303;
    leg.position.z=.091*s;shin.position.y=-.42;
    oval(arm,0,-.012,0,.083,.092,.081);
    cloth(arm,[[0,-.36],[.063,-.322],[.066,-.235],[.078,-.06],[.07,.01],[0,.04]]);
    cloth(fore,[[0,-.284],[.052,-.28],[.06,-.243],[.066,-.04],[.06,.02],[0,.04]]);
    oval(fore,.009,-.319,0,.044,.079,.039);
    oval(fore,.046,-.312,0,.022,.041,.02);
    cloth(leg,[[0,-.475],[.078,-.44],[.077,-.34],[.101,-.12],[.1,0],[0,.05]]);
    cloth(shin,[[0,-.43],[.066,-.414],[.073,-.24],[.086,-.11],[.076,0],[0,.04]]);
    oval(shin,.059,-.419,0,.142,.054,.068);
    cloth(fore,[[.053,-.277],[.061,-.27],[.062,-.229],[.054,-.225]]);
    for(let j=0;j<4;j++)oval(fore,.024-j*.013,-.368+.005*Math.abs(j-1),.011*s,.009,.034,.017);
    cloth(shin,[[.073,-.364],[.079,-.299],[.084,-.15],[.078,-.142]]);
    oval(shin,.054,-.459,0,.148,.018,.074);
    limbs.push({s,arm,fore,leg,shin});
  }
  sabitParcalar(body);sabitParcalar(head);
  for(const {arm,fore,shin} of limbs){
    sabitParcalar(arm);sabitParcalar(fore);sabitParcalar(shin);
  }
  const hand=new T.Object3D();
  limbs[1].fore.add(hand);hand.position.set(.02,-.35,0);
  function pose({x,z=0,hat=0,face=1,walk=0,phase=0,bend=0,reach=0,nod=0,fade=1,time,color}){
    root.visible=fade>0;
    if(!root.visible)return;
    if(child)scarf.rotation.z=-.12-.88*walk+.09*Math.sin(phase+time*3);
    else{
      for(let i=0;i<hats.length;i++)hats[i].visible=hat===i;
      tails.visible=hat===2;skirt.visible=hat===3;
    }
    mat.uniforms.time.value=time;mat.uniforms.fade.value=fade;
    mat.uniforms.tint.value.setHex(color);
    root.position.set(x,0,z);root.rotation.y=face<0?Math.PI:0;
    // Kalçayı yere daha yakın ayak belirler. Dizin geriye kırılması adımın havadaki evresinde.
    let h=0;
    for(const {s,leg,shin} of limbs){
      leg.rotation.z=.64*Math.sin(phase)*s*walk+.49*bend;
      shin.rotation.z=-.08-.92*Math.max(0,-s*Math.cos(phase))*walk-1.13*bend;
      h=Math.max(h,.42*Math.cos(leg.rotation.z)+.419*Math.cos(leg.rotation.z+shin.rotation.z)+.052);
    }
    h+=.004*Math.sin(time*3.8);
    body.position.y=h;body.rotation.z=-bend*.9-walk*.17;
    head.rotation.z=nod+bend*.43+.015*Math.sin(time*2.7);
    for(const {s,leg,arm,fore} of limbs){
      const swing=Math.sin(phase)*s*walk;
      leg.position.y=h;
      arm.rotation.z=-.63*swing-.18+(s>0?reach:reach*.38)+bend*.6;
      fore.rotation.z=.34+walk*.68+.25*reach;
    }
  }
  return {pose,hand,root};
}

// Tek çizim çağrısında zeminde yayılan alevler. Geri sararken kıvrımlar da geriye akar.
export function gazYaginiYak(parent,registerMat){
  const time={value:0};
  const material=registerMat(new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    uniforms:{imlec:time},
    vertexShader:`
      uniform float imlec;
      varying float heat,seed;
      varying vec3 normalV,eye;
      void main(){
        seed=instanceMatrix[3].x;
        heat=position.y;
        float t=imlec*10.+seed*37.;
        vec4 p=instanceMatrix*vec4(position,1.);
        float spread=smoothstep(5.+abs(seed)*2.,6.3+abs(seed)*3.,imlec);
        float pulse=.76+.15*sin(t)+.09*cos(t*.61);
        p.y*=spread*pulse;
        p.x+=heat*heat*(.071*sin(t+heat*5.)+.052);
        p.z+=heat*heat*.067*cos(t*.76+heat*5.);
        vec4 mv=modelViewMatrix*p;
        normalV=normalMatrix*normal;eye=-mv.xyz;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      uniform float imlec;
      varying float heat,seed;
      varying vec3 normalV,eye;
      void main(){
        float edge=abs(dot(normalize(eye),normalize(normalV)));
        float grain=fract(sin(dot(floor(gl_FragCoord.xy),vec2(45.11,93.47))+floor(imlec*17.))*813.91);
        float glow=(1.-heat)*smoothstep(0.,.28,edge)*(.55+.45*grain);
        float fade=smoothstep(5.+abs(seed)*2.,6.3+abs(seed)*3.,imlec)*(1.-smoothstep(12.,15.5,imlec));
        vec3 c=mix(vec3(2.2,.36,.037),vec3(2.7,1.7,.56),glow*glow);
        gl_FragColor=vec4(c,glow*fade*.62);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  const geo=new T.LatheGeometry([[0,0],[.62,.03],[1,.16],[.7,.39],[.42,.63],[.22,.84],[0,1]].map(a=>new T.Vector2(...a)),9);
  const flames=new T.InstancedMesh(geo,material,29),dummy=new T.Object3D();
  for(let j=0;j<29;j++){
    const w=.045+.032*Math.sin(j*1.56);
    dummy.position.set((j-14)*.051,.001,-.48+Math.cos(j*7.33)*.121);
    dummy.scale.set(w,.54+.18*Math.sin(j*31)+.22*Math.cos(j*1.28),w);
    dummy.updateMatrix();flames.setMatrixAt(j,dummy.matrix);
  }
  flames.frustumCulled=false;parent.add(flames);
  return (i,t)=>{flames.visible=i===1&&t>5&&t<15.5;time.value=t;};
}
