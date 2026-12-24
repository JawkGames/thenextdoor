import * as T from 'three';
import {govde,tuvalYuz,cevirme,sigan,pi,YAZI} from './ortak.js';

// Tüplü küçük monitör: görüntü ayarlarının yeri. Bombeli camı yeşil fosforla yanar, satırlarına dokunulur.
const W=.37,H=.30,D=.30,EW=.236,EH=.186,EX=-.045,EY=.168,TW=640,TH=504,UST=112,SATIR=78;

export function tupluKur({lib}){
  const {mats:m,registerMat,registerTex}=lib,g=new T.Group();
  const ekle=(geo,mal,x=0,y=0,z=0,rx=0,ry=0,rz=0,ana=g)=>{const o=new T.Mesh(geo,mal);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=!mal.transparent;o.receiveShadow=true;ana.add(o);return o;};
  const sac=registerMat(m.koyuDemir.clone());sac.color.set(0x9fae95);sac.metalness=.25;sac.roughness=.78;
  const bakalit=registerMat(new T.MeshPhysicalMaterial({color:0x120e0b,roughness:.36,clearcoat:.5,clearcoatRoughness:.3,envMapIntensity:1})),krem=registerMat(new T.MeshStandardMaterial({color:0xe2d4b2,roughness:.6}));
  ekle(govde(W,H,D,.030,{tile:2}),sac,0,.012,D/2);for(const x of [-1,1])for(const z of [-1,1])ekle(new T.CylinderGeometry(.014,.016,.014,14),bakalit,x*(W/2-.04),.007,z*(D/2-.05));
  // Çerçeve: ekranın çevresinde kalın bakalit
  {
    const yuvarlak=(p,w,h,r)=>{p.moveTo(-w+r,-h);p.lineTo(w-r,-h);p.quadraticCurveTo(w,-h,w,-h+r);p.lineTo(w,h-r);p.quadraticCurveTo(w,h,w-r,h);p.lineTo(-w+r,h);p.quadraticCurveTo(-w,h,-w,h-r);p.lineTo(-w,-h+r);p.quadraticCurveTo(-w,-h,-w+r,-h);return p;};
    const s=yuvarlak(new T.Shape(),EW/2+.017,EH/2+.017,.036);s.holes.push(yuvarlak(new T.Path(),EW/2-.006,EH/2-.006,.030));
    const o=new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelSize:.004,bevelThickness:.006,bevelSegments:4,curveSegments:12});ekle(o,bakalit,EX,EY,D/2+.002);
  }
  // Bombeli cam
  const ekran=tuvalYuz(registerTex,TW,TH,(q,w,h,D0)=>boya(q,w,h,D0));
  const eg=new T.PlaneGeometry(EW,EH,28,22),p=eg.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/EW*2,v=p.getY(i)/EH*2;p.setZ(i,.017*(1-u*u*.62)*(1-v*v*.62));}eg.computeVertexNormals();
  const camM=registerMat(new T.MeshPhysicalMaterial({color:0x07110b,roughness:.13,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.2,emissive:0x8dffac,emissiveMap:ekran.t,emissiveIntensity:1.25}));
  ekle(eg,camM,EX,EY,D/2+.0015);
  // Sağdaki sütun: iki düğme, bir şalter, etiket
  const dugmeler=[.225,.160].map(y=>{const c=cevirme(bakalit,krem,.0185,{pul:m.pirinc});c.g.position.set(W/2-.037,y,D/2);g.add(c.g);return c;});
  ekle(new T.CylinderGeometry(.008,.010,.008,18),m.pirinc,W/2-.037,.098,D/2+.004,pi/2);const salter=ekle(new T.CapsuleGeometry(.0028,.018,4,8),m.pirinc,W/2-.037,.101,D/2+.014,.7);
  const lambaM=registerMat(new T.MeshStandardMaterial({color:0x300806,emissive:0xff2a12,emissiveIntensity:1.6,roughness:.3}));ekle(new T.SphereGeometry(.0052,14,10),lambaM,W/2-.037,.058,D/2+.003);
  {const y=tuvalYuz(registerTex,512,72,(q,w,h)=>{q.fillStyle='#17130f';q.fillRect(0,0,w,h);q.strokeStyle='#8d7547';q.lineWidth=4;q.strokeRect(5,5,w-10,h-10);q.fillStyle='#d9c48c';q.textAlign='center';q.textBaseline='middle';sigan(q,'GÖRÜNTÜ · TİP 41',w-50,38);q.fillText('GÖRÜNTÜ · TİP 41',w/2,h/2+2);});y.ciz();ekle(new T.PlaneGeometry(.150,.021),registerMat(new T.MeshStandardMaterial({map:y.t,roughness:.6})),EX,.041,D/2+.0007);}
  // Arkada açıkta duran üç lamba tüp
  const tupler=[];{
    ekle(new T.BoxGeometry(W-.09,.022,.10),sac,0,H+.022,-.065);
    const cam=registerMat(new T.MeshPhysicalMaterial({color:0xd8e4e0,transparent:true,opacity:.20,roughness:.05,clearcoat:1,envMapIntensity:1.6,depthWrite:false}));
    for(const [x,b] of [[-.09,1],[-.005,1.25],[.085,.9]]){
      const y=H+.033;ekle(new T.CylinderGeometry(.0165,.0175,.018,20),bakalit,x,y+.008,-.065);
      const c=ekle(new T.LatheGeometry([[.0155,0],[.0175,.014],[.0175,.046*b],[.013,.058*b],[.0045,.064*b],[0,.066*b]].map(a=>new T.Vector2(...a)),26),cam,x,y+.016,-.065);c.renderOrder=5;
      const tel=registerMat(new T.MeshBasicMaterial({color:new T.Color(3.4,1.35,.35)}));ekle(new T.CylinderGeometry(.0022,.0022,.030*b,8),tel,x,y+.016+.026*b,-.065);ekle(new T.CylinderGeometry(.0085,.0085,.026*b,14,1,true),registerMat(new T.MeshStandardMaterial({color:0x3a3633,metalness:.8,roughness:.45,side:T.DoubleSide,transparent:true,opacity:.72})),x,y+.016+.026*b,-.065);
      ekle(new T.SphereGeometry(.0085,14,8,0,2*pi,0,pi/2),registerMat(new T.MeshStandardMaterial({color:0x8d8a86,metalness:.95,roughness:.2})),x,y+.016+.053*b,-.065).scale.y=.7;tupler.push(tel);
    }
  }
  function boya(q,w,h,d){
    q.fillStyle='#020503';q.fillRect(0,0,w,h);const z=q.createRadialGradient(w/2,h/2,40,w/2,h/2,w*.62);z.addColorStop(0,'rgba(60,150,90,.30)');z.addColorStop(1,'rgba(10,40,22,.05)');q.fillStyle=z;q.fillRect(0,0,w,h);
    q.textBaseline='middle';q.fillStyle='#d8ffe2';q.textAlign='center';q.font=`700 40px ${YAZI}`;q.fillText('GÖRÜNTÜ',w/2,58);q.fillStyle='rgba(170,255,195,.55)';q.fillRect(56,86,w-112,3);
    d?.satirlar.forEach((s,i)=>{const y=UST+i*SATIR+SATIR/2-4,sec=d.secili===i;if(sec){q.fillStyle='rgba(150,255,180,.92)';q.fillRect(36,y-SATIR/2+5,w-72,SATIR-10);}q.fillStyle=sec?'#04140a':'#b8ffca';q.textAlign='left';q.font=`700 33px ${YAZI}`;q.fillText(s[0],56,y+2);q.textAlign='right';q.fillText(s[1],w-56,y+2);});
    q.fillStyle='rgba(0,0,0,.28)';for(let y=0;y<h;y+=4)q.fillRect(0,y,w,1.6);
  }
  ekran.ciz(null);
  let ac=1,sars=0;
  return {
    g,olcu:[W,H,D],
    /** i. satırın ekran camındaki iki köşesi (gövdeye göre) */
    satirYeri:i=>{const y0=EY+EH/2-(UST+i*SATIR)/TH*EH,y1=y0-SATIR/TH*EH;return [[EX-EW*.44,y0,D/2+.012],[EX+EW*.44,y1,D/2+.012]];},
    /** d: {satirlar:[[ad,değer]], secili, kalite 0..1, parlaklik 0..1, acik} */
    goster(d){ekran.ciz(d);dugmeler[0].don(d.kalite);dugmeler[1].don(d.parlaklik);salter.rotation.x=d.titreme?.7:-.7;sars=1;},
    update(t,dt){sars=Math.max(0,sars-dt*4);ac=1+.05*Math.sin(t*47)+.03*Math.sin(t*9.3)+sars*.5;camM.emissiveIntensity=1.2*ac;tupler.forEach((a,i)=>a.color.setRGB(3.4,1.35,.35).multiplyScalar(.85+.12*Math.sin(t*(3+i)+i)));lambaM.emissiveIntensity=1.5+.2*Math.sin(t*5);}
  };
}
