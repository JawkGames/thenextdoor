import {yasam} from './donem.js';
import * as T from 'three';

// İki bağımsız türbülans alanı. Bir kez hazırlanır, bütün fitiller aynı dokuyu okur.
export function akisHaritasi(registerTex){
  const n=256,bytes=new Uint8Array(n*n*2);
  let seed=739;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const ease=a=>a*a*(3-2*a);
  for(let c=0;c<2;c++){
    const field=new Float32Array(n*n);
    for(let octave=0;octave<6;octave++){
      const size=4<<octave,weight=.472*.55**octave;
      const grid=Float32Array.from({length:size*size},random);
      for(let y=0;y<n;y++){
        const fy=y*size/n,j=Math.floor(fy),v=ease(fy-j);
        const row=j*size,next=(j+1)%size*size;
        for(let x=0;x<n;x++){
          const fx=x*size/n,i=Math.floor(fx),k=(i+1)%size,u=ease(fx-i);
          const lo=grid[row+i]*(1-u)+grid[row+k]*u,hi=grid[next+i]*(1-u)+grid[next+k]*u;
          field[y*n+x]+=weight*((1-v)*lo+v*hi);
        }
      }
    }
    for(let i=0;i<field.length;i++)bytes[2*i+c]=T.MathUtils.clamp((field[i]-.5)*338+127,0,255);
  }
  const map=registerTex(new T.DataTexture(bytes,n,n,T.RGFormat));
  map.anisotropy=1;map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  return map;
}

const vertexShader=`
  varying vec3 entry;
  varying vec3 ray;
  void main(){
    entry=position;
    vec3 eye=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;
    ray=position-eye;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;

// Kutu yalnızca ışının giriş ve çıkış sınırlarını belirler. Renk ve geçirgenlik
// yoğunluk boyunca toplanır. Zaman doğrudan anı imlecinden de gelebilir.
const fragmentShader=`
  varying vec3 entry;
  varying vec3 ray;
  uniform sampler2D flow;
  uniform float seconds,power,phase;
  vec2 wind(vec2 uv){return texture2D(flow,uv).rg-.5;}
  void main(){
    vec3 dir=normalize(ray+vec3(.000001));
    vec3 farT=(.5-mix(-entry,entry,step(vec3(0.),dir)))/max(abs(dir),vec3(.00001));
    float dist=min(farT.x,min(farT.y,farT.z));
    vec3 stride=dir*dist/float(STEPS);
    vec3 p=entry+.5*stride+vec3(0.,.5,0.);
    vec3 radiance=vec3(0.);
    float trans=1.;
    float t=seconds+phase;
    #ifdef SPILL
      float die=1.-smoothstep(11.8,15.45,t);
    #endif
    for(int i=0;i<STEPS;i++){
      float h=p.y;
      #ifdef SPILL
        vec2 q=vec2(p.x*1.94+p.z*.39,h*.82);
        vec2 eddy=wind(q*.66+vec2(t*.071,-t*.46));
        vec2 hot=wind(q*1.43+eddy*.225-vec2(t*.09,t*.98));
        vec2 shred=wind(q*3.1+hot*.34-vec2(0.,t*1.43));
        float x=p.x+eddy.y*h*.22-.073*h;
        float z=p.z+hot.x*.114+eddy.x*h*.32;
        float fuel=smoothstep(5.+abs(x)*5.4,6.2+abs(x)*5.9,t)*die;
        float body=(.48+.51*eddy.x+.39*hot.y+.18*shred.x-abs(x)*.42)*fuel;
        float heat=body-h-2.18*z*z-1.6*x*x;
        float envelope=(1.-smoothstep(.32,.495,abs(p.x)))*(1.-smoothstep(.31,.495,abs(p.z)));
        float density=clamp(.45+heat*3.,0.,1.)*fuel*envelope;
        float temp=smoothstep(-.09,.41,heat+.04*hot.x);
        float smoke=smoothstep(.15,.65,h)*(.19+.27*eddy.y+.12*hot.x)*envelope*fuel;
        float mist=exp(-abs(heat)*7.)*.19*fuel*envelope;
      #elif defined(ODUN)
        // Tahtayı saran geniş, yırtık alev: mavi dip yok, tepesi kopup sönen diller.
        vec2 q=vec2(p.x*1.7+p.z*.52,h*.74);
        vec2 eddy=wind(q*.58+vec2(t*.083,-t*.39));
        vec2 hot=wind(q*1.31+eddy*.31-vec2(t*.07,t*.83));
        vec2 shred=wind(q*2.9+hot*.42-vec2(t*.05,t*1.27));
        vec2 axis=p.xz+h*(.66*eddy+.34*hot)+(.12+.2*h)*shred;
        float radius=length(axis*vec2(1.,1.12));
        float column=.74+.62*eddy.x+.46*hot.y+.2*shred.x;
        float taper=.30*(1.-.62*smoothstep(.0,1.,h/max(column,.2)));
        float heat=taper-radius+(.26*hot.x+.20*shred.y)*(.35+h)-.34*smoothstep(column-.42,column+.12,h);
        float density=smoothstep(-.05,.13,heat);
        float temp=smoothstep(-.06,.24,heat)*(1.02-.66*h);
        float smoke=smoothstep(.34,.9,h)*(.10+.34*eddy.y+.2*hot.x)*(1.-smoothstep(.2,.48,radius));
        float mist=.10*exp(-radius*6.5)*(1.-smoothstep(.2,1.,h));
        float vapor=0.,shell=0.;
      #else
        // Fitil üzerinde yükselen yakıt buharı. Yangınla aynı üç türbülans ölçeği.
        vec2 q=vec2(p.x*1.94+p.z*.39,h*.82);
        vec2 eddy=wind(q*.66+vec2(t*.071,-t*.46));
        vec2 hot=wind(q*1.43+eddy*.225-vec2(t*.09,t*.98));
        vec2 shred=wind(q*3.1+hot*.34-vec2(0.,t*1.43));
        vec2 axis=p.xz+h*h*(.42*eddy+.19*hot+vec2(.067*sin(t*3.),0.));
        float radius=length(axis*vec2(.91,1.19));
        float column=.83+.24*eddy.x+.18*hot.y+.076*shred.x;
        float taper=(.085+.105*smoothstep(0.,.26,h))*(1.-smoothstep(.17,column,h));
        float heat=taper-radius+h*(.05*hot.x+.042*shred.y);
        float density=smoothstep(-.053,.046,heat)*(1.-smoothstep(column-.22,column,h));
        float vapor=1.-smoothstep(.08,.265,h+radius*.43+.022*hot.y);
        float shell=exp(-abs(heat-.021)*37.);
        density*=mix(1.,.33+.89*shell,vapor);
        float temp=smoothstep(-.025,.108,heat)*(.96-.62*h);
        float smoke=0.;
        float mist=.156*exp(-radius*9.)*(1.-smoothstep(.12,.98,h));
      #endif
      float border=smoothstep(.0,.059,h)*(1.-smoothstep(.75,1.,h));
      #ifndef SPILL
        border*=1.-smoothstep(.31,.49,max(abs(p.x),abs(p.z)));
      #endif
      vec3 light=mix(vec3(1.18,.116,.009),vec3(3.9,1.32,.115),smoothstep(.0,.55,temp));
      light=mix(light,vec3(5.8,4.37,2.1),smoothstep(.48,.94,temp));
      #ifdef SPILL
        light=mix(vec3(.32,.29,.85),light,smoothstep(.018,.128,h));
      #else
        vec3 blue=mix(vec3(.045,.09,.82),vec3(.16,.85,2.95),shell);
        light=mix(light,blue,vapor);
        mist*=1.-vapor;
      #endif
      float dr=dist*border/float(STEPS);
      radiance+=trans*(light*density*5.4+mist*vec3(3.,.89,.12))*dr;
      trans*=exp(-dr*(density*2.93+max(0.,smoke)*3.4));
      p+=stride;
    }
    #ifndef SPILL
      radiance*=smoothstep(.0,.007,max(radiance.r,radiance.b));
    #endif
    gl_FragColor=vec4(radiance*power,(1.-trans)*min(power,1.));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

/** spill: döşemeye dökülen gazın alevi. odun: yanan tahtanın geniş alevi. */
export function alev(parent,registerMat,map,time,x,y,z,w,h,d,spill=false,odun=false){
  const power={value:1};
  const material=registerMat(new T.ShaderMaterial({
    vertexShader,fragmentShader,defines:spill?{SPILL:1,STEPS:14}:odun?{ODUN:1,STEPS:16}:{STEPS:13},
    uniforms:{flow:{value:map},seconds:time,power,phase:{value:spill?0:Math.sin(x*47+z*64)*5}},
    transparent:true,depthWrite:false,premultipliedAlpha:true
  }));
  const flame=new T.Mesh(new T.BoxGeometry(),material);
  flame.position.set(x,y+h*.5,z);flame.scale.set(w,h,d);flame.renderOrder=1;
  parent.add(flame);return flame;
}

export function gazYaginiYak(parent,lib){
  const clock={value:0};
  const volume=alev(parent,lib.registerMat,lib.mats.akis,clock,0,.002,-.46,1.97,1.33,.56,true);
  return (chapter,t)=>{volume.visible=chapter===1&&t>5&&t<15.45;clock.value=t;};
}

export function kandil(scene,mats,registerMat,uniforms,x,y,z,h){
  const chimney=new T.Mesh(new T.CylinderGeometry(h*.34,h*.38,h,16,1,true),mats.isliCam);
  chimney.position.set(x,y,z);chimney.renderOrder=3;scene.add(chimney);
  let guc=1;
  const flame=alev(scene,registerMat,mats.akis,uniforms.uTime,x,y-h*.47,z,h*.78,h*.93,h*.78);
  const uygula=()=>{const v=guc*yasam.v;flame.visible=v>.001;flame.material.uniforms.power.value=v;};yasam.ekle(uygula);
  return v=>{guc=v;uygula();};
}

export function korYuzeyi(m,map,clock){
  m.onBeforeCompile=s=>{
    s.uniforms.uCoals={value:map};s.uniforms.uCoalTime=clock;
    s.fragmentShader='uniform sampler2D uCoals; uniform float uCoalTime;\n'+s.fragmentShader.replace(
      '#include <emissivemap_fragment>',`#include <emissivemap_fragment>
       vec2 q=vRoughnessMapUv*1.88;
       vec2 crust=texture2D(uCoals,q).rg;
       float flick=texture2D(uCoals,q*.41-vec2(.0,uCoalTime*.34)).g;
       float live=smoothstep(.22,.77,crust.x*.81+crust.y*.35+flick*.22);
       totalEmissiveRadiance*=mix(vec3(.032,.005,.002),vec3(1.65,1.14,.35),live*live);`);
  };
  m.customProgramCacheKey=()=>'ocak-kor-1';
}
