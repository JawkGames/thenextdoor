import * as T from 'three';
import {insan} from './insan.js';

// Önce en yakın kumaşın derinliği yazılır. Böylece paltonun altında kalan
// kol, gövde ve bacaklar yarı saydam yüzeyde ikinci kez parlamaz.
const vertexShader=`
  #include <common>
  #include <skinning_pars_vertex>
  uniform float outfit;
  uniform float spread;
  attribute vec3 detail;
  varying vec3 vNormalEye,vEye,vRest;
  varying float vTone;
  void main(){
    if(detail.x>=0. && abs(detail.x-outfit)>.1){
      gl_Position=vec4(2.,2.,2.,1.);
      return;
    }
    #include <beginnormal_vertex>
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <begin_vertex>
    if(detail.z>0.){
      float mid=1.-smoothstep(.0,.125,abs(position.z));
      transformed.x+=sign(position.x)*spread*detail.z*(.029+mid*abs(position.y)*.64);
    }
    #include <skinning_vertex>
    vec4 p=modelViewMatrix*vec4(transformed,1.);
    vNormalEye=normalMatrix*objectNormal;
    vEye=-p.xyz;
    vRest=position;
    vTone=detail.y;
    gl_Position=projectionMatrix*p;
  }`;

const fragmentShader=`
  uniform float time,fade;
  uniform sampler2D smoke;
  uniform vec3 tint;
  varying vec3 vNormalEye,vEye,vRest;
  varying float vTone;
  void main(){
    vec3 n=normalize(vNormalEye);
    float rim=pow(clamp(1.-abs(dot(n,normalize(vEye))),0.,1.),2.65);
    float key=smoothstep(-.58,.96,dot(n,vec3(-.48,.81,.32)));
    vec2 uv=vec2(vRest.z+.69*vRest.x,vRest.y+.19*vRest.x);
    vec2 ash=texture2D(smoke,uv*.83-vec2(.009,.065)*time).rg;
    float veil=texture2D(smoke,uv*2.3+.12*ash-vec2(0.,time*.108)).r;
    float grain=texture2D(smoke,uv*13.).g;
    float depth=clamp(.56*ash.x+.44*veil,0.,1.);
    float visible=smoothstep(0.,.32,fade-.33*(1.-depth));
    // Külden bir beden: ayaklara doğru dağılır, yenen kenarı kor gibi yanar
    float dag=smoothstep(-.06,.62,vRest.y+.42*depth-.12);
    float yenik=.62*depth+.38*grain,oyuk=smoothstep(.17,.30,yenik);
    float kor=exp(-abs(yenik-.25)*34.)*(1.-.35*key);
    float cloth=(.045+.30*key*key+.16*key*depth+.05*grain)*vTone;
    vec3 atesR=mix(tint,vec3(1.,.46,.13),.72);
    vec3 color=tint*cloth*(.62+.55*depth)+rim*mix(tint,vec3(1.,.66,.30),.5)*1.15+kor*atesR*.62;
    float alpha=visible*fade*dag*clamp(.30+.34*key+.22*depth+.42*rim+.3*kor,.12,.93)*mix(.42,1.,oyuk);
    gl_FragColor=vec4(color,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export function hatiraBedeni(parent,lib,child=false){
  const {geometry,skeleton,root,hip,body,head,limbs,scarf,hand}=insan(child);
  const uniforms={spread:{value:0},fade:{value:0},time:{value:0},outfit:{value:0},tint:{value:new T.Color()},smoke:{value:lib.mats.akis}};
  for(const pre of [true,false]){
    const material=lib.registerMat(new T.ShaderMaterial({
      vertexShader,uniforms,transparent:true,colorWrite:!pre,depthWrite:pre,
      fragmentShader:pre?'void main(){gl_FragColor=vec4(0.);}':fragmentShader
    }));
    const mesh=new T.SkinnedMesh(geometry,material);
    mesh.bind(skeleton,new T.Matrix4());
    mesh.frustumCulled=false;
    mesh.renderOrder=pre?-3:-2;
    root.add(mesh);
  }
  parent.add(root);
  function pose({x,z=0,hat=0,face=1,walk=0,phase=0,bend=0,reach=0,nod=0,fade=1,time,color}){
    root.visible=fade>0;
    if(!root.visible)return;
    uniforms.time.value=time;uniforms.fade.value=fade;
    uniforms.tint.value.setHex(color);uniforms.outfit.value=hat;
    root.position.set(x,0,z);root.rotation.y=face<0?Math.PI:0;
    const breath=Math.sin(time*3.35),stride=Math.sin(phase)*walk;
    uniforms.spread.value=Math.abs(stride)+.22*bend;
    let height=0;
    for(const {s,leg,shin,foot} of limbs){
      const lift=Math.max(0,-s*Math.cos(phase))*walk;
      leg.rotation.z=.61*stride*s+.51*bend+.09*lift;
      shin.rotation.z=-.065-.96*lift-1.14*bend;
      const ankle=leg.rotation.z+shin.rotation.z;
      foot.rotation.z=-ankle-.39*lift;
      height=Math.max(height,.42*Math.cos(leg.rotation.z)+.391*Math.cos(ankle)+.079);
    }
    hip.position.set(-.116*bend,height,.019*stride);
    body.rotation.set(.035*stride,-.136*stride-.146*reach,-bend*.94-walk*.18+.009*breath);
    head.rotation.set(.019*breath,.086*stride+.058*Math.sin(time*1.75),nod+bend*.43+.015*Math.sin(time*2.7));
    if(child)scarf.rotation.z=-.12-.78*walk+.093*Math.sin(phase+time*3);
    for(const {s,arm,fore} of limbs){
      arm.rotation.x=-s*(.087+.11*walk+.066*reach);
      arm.rotation.z=-.57*stride*s-.21+(s>0?reach:reach*.32)+bend*.59+.018*breath;
      fore.rotation.z=.27+walk*.67+.32*reach-.12*s*stride;
      fore.rotation.x=s*(.087+.14*reach);
    }
  }
  return {pose,hand,root};
}
