import {sabitParcalar} from './geometri.js';
import {hand} from './el.js';
import * as T from 'three';
import {alev} from './ates.js';

export function lantern({mats,uniforms,lambaEnv,registerMat,registerTex}){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,0.01,3),rig=new T.Group();
  scene.add(rig);
  if(lambaEnv){
    scene.environment=lambaEnv;
    scene.environmentIntensity=0.72;
  }

  const iron=registerMat(mats.koyuDemir.clone());
  iron.color.setHex(0xb5a094);
  iron.envMapIntensity=1.35;
  iron.roughness=.71;
  iron.metalness=.72;
  iron.normalScale.set(.34,.34);
  const darkIron=mats.komur;
  const brass=registerMat(mats.bronz.clone());
  brass.color.setHex(0xffe0ba);
  brass.envMapIntensity=1.32;
  brass.roughness=.86;

  function put(g,m,x=0,y=0,z=0,parent=rig){
    const o=new T.Mesh(g,m);
    o.position.set(x,y,z);
    parent.add(o);
    return o;
  }

  function turn(profile,m,uvScale=3.2){
    const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),48);
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*uvScale,uv.getY(i)*uvScale);
    return put(g,m);
  }

  function wire(coords,r,m,radial=9){
    const g=new T.TubeGeometry(new T.CatmullRomCurve3(coords.map(p=>new T.Vector3(...p))),32,r,radial);
    return put(g,m);
  }

  const grip=new T.Group();
  scene.add(grip);
  hand(grip,{mats,uniforms,registerMat});

  // Elde kavranan pirinç tel taşıma kulpu
  wire([[-0.092,-0.165,0],[-0.108,-0.09,0],[-0.073,-0.014,0],[0,0,0],[0.073,-0.014,0],[0.108,-0.09,0],[0.092,-0.165,0]],0.0038,brass);

  // Alt yakıt haznesi (çok kademeli torna gövde)
  turn([
    [0,-0.354],[0.078,-0.354],[0.084,-0.346],[0.083,-0.335],[0.073,-0.331],
    [0.075,-0.312],[0.068,-0.295],[0.044,-0.285],[0.042,-0.270],[0,-0.270]
  ],iron,2.8);

  // Üst baca başlığı ve havalandırma tacı
  turn([
    [0,-0.153],[0.075,-0.153],[0.078,-0.145],[0.053,-0.128],[0.052,-0.108],
    [0.041,-0.101],[0.047,-0.091],[0.045,-0.084],[0.022,-0.079],[0,-0.078]
  ],iron,2.4);

  // Üst kulp askı halkası ve baca delik yakası
  put(new T.TorusGeometry(0.014,0.0028,8,20),brass,0,-0.071,0);
  put(new T.CylinderGeometry(0.024,0.028,0.016,24),darkIron,0,-0.084,0);

  // Preslenmiş havalandırma yarıkları tek çizim çağrısında.
  const vents=new T.InstancedMesh(new T.SphereGeometry(1,8,6),darkIron,18);
  for(let j=0;j<18;j++){
    const a=j*Math.PI/9;
    const matrix=new T.Matrix4().makeRotationY(a).scale(new T.Vector3(.003,.006,.0017));
    matrix.setPosition(.052*Math.sin(a),-.117,.052*Math.cos(a));
    vents.setMatrixAt(j,matrix);
  }
  rig.add(vents);
  // Pirinç bilezik halkaları
  for(const [y,r] of [[-0.342,0.083],[-0.311,0.075],[-0.286,0.055],[-0.272,0.041],[-0.150,0.076],[-0.128,0.054],[-0.091,0.046]]){
    put(new T.TorusGeometry(r,0.0026,8,48),brass,0,y).rotation.x=Math.PI/2;
  }

  // Pirinç gazyağı dolum kapağı (ön-sağ omuz) ve fitil ayar düğmesi (yan)
  const cap=put(new T.CylinderGeometry(0.010,0.011,0.012,18),brass,0.044,-0.287,0.036);
  cap.rotation.set(0.35,0,-0.28);
  const capKnurl=put(new T.CylinderGeometry(0.0115,0.0115,0.004,16),brass,0.045,-0.281,0.038);
  capKnurl.rotation.copy(cap.rotation);
  const teeth=new T.InstancedMesh(new T.BoxGeometry(.0014,.004,.0013),brass,22);
  for(let i=0;i<22;i++){
    const a=i*Math.PI/11;
    const m=new T.Matrix4().makeRotationY(a);
    m.setPosition(.0113*Math.sin(a),0,.0113*Math.cos(a));
    teeth.setMatrixAt(i,m);
  }
  capKnurl.add(teeth);
  put(new T.BoxGeometry(.013,.0009,.0021),darkIron,0,.002,0,capKnurl);

  const wickStem=put(new T.CylinderGeometry(0.0022,0.0022,0.032,8),brass,-0.054,-0.279,0.012);
  wickStem.rotation.z=Math.PI/2;
  const wickKnob=put(new T.CylinderGeometry(0.0085,0.0085,0.0045,16),brass,-0.071,-0.279,0.012);
  wickKnob.rotation.z=Math.PI/2;

  // İki yan hava borusu, perçinler ve sıkıştırma kelepçeleri
  for(const s of [-1,1]){
    wire([[s*0.053,-0.311,0],[s*0.094,-0.270,0],[s*0.094,-0.153,0],[s*0.080,-0.115,0],[s*0.043,-0.112,0]],0.012,iron,12);
    put(new T.SphereGeometry(0.0085,12,10),brass,s*0.094,-0.165,0.008);
    put(new T.CylinderGeometry(0.0145,0.0145,0.012,14),brass,s*0.094,-0.260,0);
    // Tel, cam yüzeyini kesmeden brülörden baca bileziğine sarılır.
    wire([
      [s*.051,-.287,.018],[s*.047,-.259,.051],
      [s*.025,-.236,.066],[-s*.024,-.192,.057],
      [-s*.045,-.164,.036],[-s*.051,-.149,.016]
    ],.00165,brass,8);
    put(new T.SphereGeometry(.0037,10,8),iron,s*.051,-.149,.016);
  }
  put(new T.TorusGeometry(.058,.0018,8,40),brass,0,-.265,0).rotation.x=Math.PI/2;

  // İçi boş brülör başlığı ve kömürleşmiş fitil
  turn([[0.012,-0.270],[0.028,-0.268],[0.032,-0.258],[0.014,-0.254],[0.008,-0.252]],brass,2);
  put(new T.BoxGeometry(0.012,0.010,0.004),darkIron,0,-0.251,0);

  // İsli ve kehribar tonlu şişkin fener camı
  const glassGeo=new T.LatheGeometry([
    [0.038,-0.284],[0.058,-0.266],[0.066,-0.244],[0.064,-0.214],[0.055,-0.176],[0.046,-0.150]
  ].map(p=>new T.Vector2(...p)),48);
  const gPos=glassGeo.attributes.position;
  const gCols=new Float32Array(gPos.count*3);
  for(let i=0;i<gPos.count;i++){
    const yNorm=T.MathUtils.clamp((gPos.getY(i)+0.284)/0.134,0,1);
    const soot=Math.pow(yNorm,1.9); // üst kısım hafif isli kehribar
    gCols[i*3]=T.MathUtils.lerp(1.0,0.42,soot);
    gCols[i*3+1]=T.MathUtils.lerp(0.84,0.28,soot);
    gCols[i*3+2]=T.MathUtils.lerp(0.62,0.16,soot);
  }
  glassGeo.setAttribute('color',new T.BufferAttribute(gCols,3));
  const glassMat=registerMat(new T.MeshPhysicalMaterial({
    color:0xffebd2,
    vertexColors:true,
    transparent:true,
    opacity:0.19,
    roughnessMap:mats.kir,
    roughness:0.12,
    metalness:0.04,
    clearcoat:1.0,
    clearcoatRoughness:0.08,
    envMapIntensity:1.4,
    side:T.DoubleSide,
    depthWrite:false
  }));
  const glassMesh=put(glassGeo,glassMat);
  glassMesh.renderOrder=3;

  const flameGroup=alev(rig,registerMat,mats.akis,uniforms.uTime,0,-.249,0,.084,.095,.078);
  const alevY=flameGroup.position.y,alevB=flameGroup.scale.clone();
  // Yumuşak iç sıcak hale (dikkat çekici ama alevi boğmayan)
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d',{willReadFrequently:true}),gradient=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [p,a] of [[0,0.92],[0.16,0.68],[0.42,0.22],[0.75,0.04],[1,0]]){
    gradient.addColorStop(p,`rgba(255,148,48,${a})`);
  }
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
  const glowTex=registerTex(new T.CanvasTexture(c),true);
  const glowMat=registerMat(new T.SpriteMaterial({map:glowTex,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.44}));
  const glow=new T.Sprite(glowMat);
  rig.add(glow);
  glow.position.set(0,-0.207,0.055);
  glow.scale.set(0.18,0.22,1);
  glow.renderOrder=2;

  sabitParcalar(rig);

  // Elde tutulan fenerin iç el-fener aydınlatması
  const fire=new T.PointLight(0xffb45f,0.23,0.88,2.0);
  fire.position.set(0,-0.224,0.036);
  rig.add(fire);

  const sleeveBounce=new T.PointLight(0xff9750,0.12,1.2,1.6);
  sleeveBounce.position.set(0.06,-0.28,-0.02);
  rig.add(sleeveBounce);

  const rim=new T.DirectionalLight(0xb4ccea,1.1);
  rim.position.set(-1.1,1.8,-.35);
  const hemi=new T.HemisphereLight(0x52769c,0x2a180d,0.32);
  scene.add(rim,hemi);

  // Dünya sahnesini aydınlatan dinamik gölgeli fener ışığı
  const light=new T.PointLight(0xffa862,26,19,1.66);
  light.castShadow=true;
  light.shadow.mapSize.set(512,512);
  light.shadow.camera.near=0.12;
  light.shadow.camera.far=8.5;
  light.shadow.autoUpdate=false;
  light.shadow.bias=-0.0045;
  light.shadow.normalBias=0.075;
  light.shadow.radius=3.0;

  // Sarkaç salınım fiziği durumu
  let swingZ=0,swingVelZ=0,swingX=0,swingVelX=0;

  function update(t,dt,bob,step,yawDelta,on,aspect,indoorFactor=0.5,kaldir=1,isikPayi=kaldir,buyuk=0){
    if(camera.aspect!==aspect){
      camera.aspect=aspect;
      camera.updateProjectionMatrix();
    }
    const flicker=1+0.038*Math.sin(t*17.2)+0.026*Math.cos(t*29.4)+0.042*Math.sin(t*5.1);
    uniforms.uFlicker.value=flicker;
    uniforms.uLampOn.value=on?1:0;

    // Yay-sönümlü sarkaç tepkisi (adım + fare dönüş ataleti)
    const targetZ=-0.065*step+0.014*Math.sin(t*1.85)+T.MathUtils.clamp(yawDelta*1.9,-0.22,0.22);
    const targetX=0.032*bob+0.01*Math.cos(t*1.3);
    const kSpring=44,damp=9.5;
    swingVelZ+=(kSpring*(targetZ-swingZ)-damp*swingVelZ)*dt;
    swingZ+=swingVelZ*dt;
    swingVelX+=(kSpring*(targetX-swingX)-damp*swingVelX)*dt;
    swingX+=swingVelX*dt;

    grip.position.set(Math.min(0.319,aspect*0.19)+step*0.014,-0.012+bob*0.018+Math.sin(t*1.9)*0.004,-0.665);
    grip.position.y-=(1-kaldir)*.76;
    rig.position.copy(grip.position);
    rig.rotation.z=T.MathUtils.clamp(swingZ,-0.28,0.28);
    rig.rotation.x=T.MathUtils.clamp(swingX,-0.16,0.16);
    rig.rotation.y=-0.32;

    // Fitil kısıkken alev küçüktür, açılınca camı doldurur; hiçbir zaman sönmez
    flameGroup.visible=glow.visible=on;
    flameGroup.scale.copy(alevB).multiplyScalar(.62+.66*buyuk);flameGroup.position.y=alevY-.016*(1-buyuk);
    glowMat.opacity=(.085+.26*buyuk)*flicker;glow.scale.set(.15+.13*buyuk,.18+.16*buyuk,1);

    // Fener kapalıyken ay ışığı elde hala seçilir; içeride sıcak, dışarıda soğuk ay kenar ışığı baskın
    rim.intensity=T.MathUtils.lerp(1.61,1.04,indoorFactor);
    hemi.intensity=T.MathUtils.lerp(0.54,0.4,indoorFactor);
    fire.intensity=on?(.075+.16*buyuk)*flicker:0;
    sleeveBounce.intensity=on?(.04+.09*buyuk)*flicker:0;
    light.intensity=on?26*flicker*isikPayi:0;
  }

  return {scene,camera,update,light,govde:rig};
}
