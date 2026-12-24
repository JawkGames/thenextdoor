import * as T from 'three';
import {govde,tuvalYuz,cevirme,sigan,pi,YAZI} from './ortak.js';

// Lambalı radyo: ses ayarlarının yeri. Dört düğmesi dört sesi, ibresi genel düzeyi gösterir.
const W=.50,H=.325,D=.22;
export const RADYO_DUGMELER=[['duzey','GENEL'],['ortam','ORTAM'],['efekt','EFEKT'],['konusma','KONUŞMA']];
const DX=[-.178,-.060,.060,.178],DY=.052;

export function radyoKur({lib}){
  const {mats:m,registerMat,registerTex}=lib,g=new T.Group();
  const ekle=(geo,mal,x=0,y=0,z=0,rx=0,ry=0,rz=0,ana=g)=>{const o=new T.Mesh(geo,mal);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=!mal.transparent;o.receiveShadow=true;ana.add(o);return o;};
  const ceviz=registerMat(m.masaMese.clone());ceviz.color.set(0xd08a50);ceviz.roughness=.55;ceviz.envMapIntensity=1.1;
  const koyu=registerMat(m.masaMese.clone());koyu.color.set(0x8a5430);koyu.roughness=.5;koyu.envMapIntensity=1.1;
  const bakalit=registerMat(new T.MeshPhysicalMaterial({color:0x1c110b,roughness:.34,clearcoat:.55,clearcoatRoughness:.25,envMapIntensity:1.1})),krem=registerMat(new T.MeshStandardMaterial({color:0xe6d6b0,roughness:.6}));
  ekle(govde(W,H,D,.055),ceviz,0,.012,D/2);
  ekle(govde(W-.030,H-.030,.012,.045,{tile:.8}),koyu,0,.027,D/2+.0085);
  for(const s of [-1,1]){ekle(new T.BoxGeometry(.05,.014,D*.8),koyu,s*(W/2-.05),.007,0);ekle(new T.CylinderGeometry(.0042,.0042,H*.80,10),m.pirinc,s*(W/2-.004),H*.50,D/2-.004);}
  // Hoparlör: kumaş ve üç ince dikme
  const kumas=registerMat(m.kumas.clone());kumas.color.set(0xe8c48a);
  ekle(new T.PlaneGeometry(.170,.178),kumas,-.128,.198,D/2+.0092);
  for(const x of [-.176,-.128,-.080])ekle(new T.CapsuleGeometry(.0055,.168,4,10),ceviz,x,.198,D/2+.013);
  for(const y of [.150,.198,.246])ekle(new T.CapsuleGeometry(.0040,.160,4,10),ceviz,-.128,y,D/2+.0125,0,0,pi/2);
  for(const [x,y,w,h] of [[-.128,.291,.186,.010],[-.128,.105,.186,.010],[-.217,.198,.010,.19],[-.039,.198,.010,.19]])ekle(new T.BoxGeometry(w,h,.012),koyu,x,y,D/2+.012);
  // Işıklı kadran: istasyon adları
  const kw=.232,kh=.150,kadran=tuvalYuz(registerTex,928,600,(q,w,h,acik=1)=>{
    const z=q.createLinearGradient(0,0,0,h);z.addColorStop(0,'#f1c877');z.addColorStop(.55,'#d79a3f');z.addColorStop(1,'#7a4515');q.fillStyle=z;q.fillRect(0,0,w,h);
    if(!acik){q.fillStyle='rgba(20,12,6,.86)';q.fillRect(0,0,w,h);}
    q.fillStyle=q.strokeStyle=acik?'#2a1406':'#6f5636';q.textAlign='center';q.textBaseline='middle';
    q.font=`700 40px ${YAZI}`;q.fillText('SES DÜZEYİ',w/2,54);q.lineWidth=4;
    for(let i=0;i<=50;i++){const x=70+i*(w-140)/50,b=i%5?16:34;q.beginPath();q.moveTo(x,300-b);q.lineTo(x,300);q.stroke();if(i%10===0){q.font=`700 34px ${YAZI}`;q.fillText(String(i*2),x,236);}}
    q.fillRect(66,300,w-132,5);
    const ad=[['ANKARA','İSTANBUL','İZMİR','ERZURUM'],['LONDRA','KAHİRE','SOFYA','BERLİN','ATİNA'],['SAMSUN','TRABZON','HALEP','TİFLİS']];
    ad.forEach((l,j)=>l.forEach((a,i)=>{q.font=`${j===0?700:400} ${j===0?38:32}px ${YAZI}`;q.fillText(a,(i+.5+(j%2?0:.05))*(w-60)/l.length+30,366+j*66);}));
    q.fillStyle='rgba(120,28,14,.85)';q.fillRect(70,560,w-140,4);
  });kadran.ciz(1);
  const camM=registerMat(new T.MeshStandardMaterial({color:0x2a2620,map:kadran.t,emissiveMap:kadran.t,emissive:0xffb35c,emissiveIntensity:.72,roughness:.4,envMapIntensity:.25}));
  ekle(new T.PlaneGeometry(kw,kh),camM,.103,.202,D/2+.0095);
  for(const [x,y,w,h] of [[.103,.202+kh/2+.004,kw+.018,.009],[.103,.202-kh/2-.004,kw+.018,.009],[.103-kw/2-.004,.202,.009,kh+.016],[.103+kw/2+.004,.202,.009,kh+.016]])ekle(new T.BoxGeometry(w,h,.013),m.pirinc,x,y,D/2+.012);
  const ibre=ekle(new T.BoxGeometry(.0024,.058,.0016),registerMat(new T.MeshStandardMaterial({color:0xb3190d,roughness:.5,emissive:0x8a0f06,emissiveIntensity:.6})),.103,.212,D/2+.013);
  ekle(new T.PlaneGeometry(kw,kh),registerMat(new T.MeshPhysicalMaterial({color:0x334038,transparent:true,opacity:.05,roughness:.05,clearcoat:1,envMapIntensity:1.6,depthWrite:false})),.103,.202,D/2+.0165);
  // Düğmeler ve altlarındaki yazı
  const dugme={};RADYO_DUGMELER.forEach(([k],i)=>{const c=cevirme(bakalit,krem,.0235,{pul:m.pirinc});c.g.position.set(DX[i],DY,D/2+.009);g.add(c.g);dugme[k]=c;});
  const serit=tuvalYuz(registerTex,1840,132,(q,w,h,v)=>{q.fillStyle='#2b170b';q.fillRect(0,0,w,h);q.textAlign='center';q.textBaseline='middle';RADYO_DUGMELER.forEach(([k,ad],i)=>{const x=w*(DX[i]+.23)/.46,k0=v&&!v[k];q.fillStyle=k0?'#7b5d3c':'#efdcae';sigan(q,ad,330,58);q.fillText(ad,x,40);q.font=`400 46px ${YAZI}`;q.fillText(v?(k0?'kapalı':'%'+Math.round(v[k]*100)):'',x,98);});});serit.ciz(null);
  const seritM=registerMat(new T.MeshStandardMaterial({map:serit.t,emissiveMap:serit.t,emissive:0xffd9a0,emissiveIntensity:.16,roughness:.7}));
  ekle(new T.PlaneGeometry(.46,.0245),seritM,0,DY-.0405+.0005,D/2+.0095).visible=true;
  // Işığın kendisi: kadrandan masaya vuran sıcaklık (sahibi havuza ekler)
  let hedef=.8,ib=.8,parla=1,ac=true;
  return {
    g,olcu:[W,H,D],
    /** Düğmelerin yeri (gövdeye göre): arayüz bunların üstüne oturur */
    dugmeYeri:i=>[DX[i],DY,D/2+.03,.030],
    /** v: {duzey,ortam,efekt,konusma} 0..1, acik: ses açık mı */
    goster(v,acik){RADYO_DUGMELER.forEach(([k])=>dugme[k].don(v[k]));hedef=v.duzey;if(ac!==acik){ac=acik;kadran.ciz(acik?1:0);}serit.ciz(acik?v:{duzey:0,ortam:0,efekt:0,konusma:0});},
    get isik(){return parla;},
    update(t,dt){ib+=(hedef-ib)*Math.min(1,dt*7);ibre.position.x=.103+(ib-.5)*kw*(928-140)/928+.0004*Math.sin(t*13);parla+=((ac?1:.12)-parla)*Math.min(1,dt*3);camM.emissiveIntensity=parla*(.70+.03*Math.sin(t*11)+.02*Math.sin(t*37));}
  };
}
