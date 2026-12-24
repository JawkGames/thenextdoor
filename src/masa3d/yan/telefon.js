import * as T from 'three';
import {tuvalYuz,pi,YAZI} from './ortak.js';

// Siyah bakalit masa telefonu: yeni davanın habercisi. Çalınca ahizesi titrer.
export function telefonKur({lib}){
  const {registerMat,registerTex}=lib,g=new T.Group(),ahize=new T.Group();g.add(ahize);
  const ekle=(geo,mal,x=0,y=0,z=0,rx=0,ry=0,rz=0,ana=g)=>{const o=new T.Mesh(geo,mal);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=!mal.transparent;o.receiveShadow=true;ana.add(o);return o;};
  const b=registerMat(new T.MeshPhysicalMaterial({color:0x0e0c0b,roughness:.26,clearcoat:.75,clearcoatRoughness:.18,envMapIntensity:1.35})),nikel=registerMat(new T.MeshStandardMaterial({color:0xb9b2a4,metalness:.92,roughness:.30,envMapIntensity:1.3}));
  // Gövde: yandan görünüşü çekilir
  const s=new T.Shape();s.moveTo(-.082,.004);s.lineTo(.092,.004);s.quadraticCurveTo(.100,.004,.099,.016);s.quadraticCurveTo(.090,.050,.050,.092);s.quadraticCurveTo(.040,.104,.022,.105);s.lineTo(-.030,.105);s.quadraticCurveTo(-.052,.104,-.062,.080);s.quadraticCurveTo(-.078,.045,-.090,.016);s.quadraticCurveTo(-.092,.004,-.082,.004);
  const geo=new T.ExtrudeGeometry(s,{depth:.118,bevelEnabled:true,bevelSize:.012,bevelThickness:.022,bevelSegments:7,curveSegments:16});geo.translate(0,.012,-.059);geo.rotateY(-pi/2);ekle(geo,b);
  ekle(new T.BoxGeometry(.150,.008,.172),b,0,.004,.004);
  // Kadran
  const kd=new T.Group();kd.position.set(0,.066,.0905);kd.rotation.x=-.80;g.add(kd);
  const yuz=tuvalYuz(registerTex,384,384,(q,w)=>{q.fillStyle='#e9e0c8';q.beginPath();q.arc(w/2,w/2,w/2,0,7);q.fill();q.fillStyle='#19130e';q.textAlign='center';q.textBaseline='middle';q.font=`700 40px ${YAZI}`;for(let i=0;i<10;i++){const a=-1.05-i*.52;q.fillText(String((i+1)%10),w/2+Math.cos(a)*w*.375,w/2+Math.sin(a)*w*.375);}q.fillStyle='#efe6cd';q.beginPath();q.arc(w/2,w/2,w*.2,0,7);q.fill();q.fillStyle='#5a1a12';q.font=`700 25px ${YAZI}`;q.fillText('SARIKUYU',w/2,w/2-10);q.fillText('43',w/2,w/2+20);});yuz.ciz();
  ekle(new T.CylinderGeometry(.047,.050,.008,48),nikel,0,0,.003,pi/2,0,0,kd);ekle(new T.CircleGeometry(.044,48),registerMat(new T.MeshStandardMaterial({map:yuz.t,roughness:.35})),0,0,.0075,0,0,0,kd);
  const cs=new T.Shape();cs.absarc(0,0,.0435,0,2*pi);for(let i=0;i<10;i++){const a=1.05+i*.52,d=new T.Path();d.absarc(Math.cos(a)*.0325,Math.sin(a)*.0325,.0074,0,2*pi,true);cs.holes.push(d);}const ort=new T.Path();ort.absarc(0,0,.0175,0,2*pi,true);cs.holes.push(ort);
  const cark=ekle(new T.ExtrudeGeometry(cs,{depth:.0022,bevelEnabled:true,bevelSize:.0008,bevelThickness:.0008,bevelSegments:2,curveSegments:20}),b,0,0,.0105,0,0,0,kd);
  ekle(new T.TorusGeometry(.0178,.0016,8,32),nikel,0,0,.0135,0,0,0,kd);ekle(new T.CapsuleGeometry(.0018,.012,4,8),nikel,.036,-.026,.016,0,0,.9,kd);
  // Çatal
  for(const x of [-1,1]){for(const z of [-1,1])ekle(new T.CapsuleGeometry(.0052,.026,4,10),b,x*.050,.126,-.004+z*.021,z*.18);ekle(new T.BoxGeometry(.022,.010,.056),b,x*.050,.115,-.004);}
  // Ahize
  {
    const e=new T.CatmullRomCurve3([[-.086,.150],[-.058,.160],[0,.166],[.058,.160],[.086,.150]].map(([x,y])=>new T.Vector3(x,y,-.004))),t=new T.TubeGeometry(e,40,.0125,16);ekle(t,b,0,0,0,0,0,0,ahize);
    for(const s2 of [-1,1]){const l=ekle(new T.LatheGeometry([[0,.024],[.014,.023],[.021,.014],[.030,.002],[.0325,-.010],[.0325,-.016],[.029,-.021],[0,-.022]].map(a=>new T.Vector2(...a)),36),b,s2*.098,.142,-.004,0,0,s2*.20,ahize);l.castShadow=true;}
  }
  // Kıvrımlı kordon: ahizeden arkaya
  {
    const yol=new T.CatmullRomCurve3([[-.112,.128,-.006],[-.135,.075,-.02],[-.150,.022,-.02],[-.142,.010,-.060],[-.100,.010,-.098],[-.030,.014,-.092]].map(a=>new T.Vector3(...a))),n=420,p=[],fr=yol.computeFrenetFrames(n);
    for(let i=0;i<=n;i++){const u=i/n,c=yol.getPointAt(u),a=u*2*pi*38,r=.0052;c.addScaledVector(fr.normals[i],Math.cos(a)*r).addScaledVector(fr.binormals[i],Math.sin(a)*r);p.push(c);}
    ekle(new T.TubeGeometry(new T.CatmullRomCurve3(p),n*2,.0017,5),b);
  }
  let cal=0,don=0;
  return {
    g,olcu:[.23,.18,.20],
    /** sn boyunca çalar gibi titrer */
    caldir(sn=1.4){cal=sn;},cevir(){don=1;},
    update(t,dt){cal=Math.max(0,cal-dt);const v=cal>0?1:0;ahize.position.set(v*.0012*Math.sin(t*160),v*.0016*Math.abs(Math.sin(t*120)),0);ahize.rotation.z=v*.012*Math.sin(t*140);don=Math.max(0,don-dt*1.1);cark.rotation.z=-2.4*Math.sin(Math.min(1,don)*pi)**2;}
  };
}
