import {yasam} from './donem.js';
import * as T from 'three';
import {alev} from './ates.js';
import {worldBoxGeo,zar} from './geometri.js';
import {yagmurluCamMateryali,hacimselIsikMateryali} from './shaderler.js';
import {sivri,duvarYuzu,yanak,kemerTaslari,serit,dikdortgen} from './kemer.js';
import {TERAS} from './yerlesim.js';
import {dokuntu,camKirigi,kagitlar,aglar,otlar,egik} from './harabe.js';

// Sarıkuyu Camisi: tek kubbeli harim, üç gözlü son cemaat yeri, şadırvanlı avlu, minare.
// Harimin yarı eni A, kubbe pandantiflere oturur. Kıble -z yönündedir.
const pi=Math.PI,A=5.5,KAL=.8,S=3.5,EZ=.62,KASNAK=S+EZ*A,Y0=TERAS+.16,KK=1.05,KUBBE=3.9;

export async function camiKur({nefes,kit,mats:m,uniforms,registerMat,registerTex,dis,doga,oda,scene}){
  const k=kit,r=zar(611),tas=dis.kesme;
  const kirmizi=registerMat(m.mermer.clone());kirmizi.color.setHex(0x8f4a3a);
  const ahsap=m.masaMese,koyu=m.dolap;
  const eskide=()=>k.donem('ESKI'),bugun=()=>k.donem('SIMDI'),hep=()=>k.donem();
  // Kubbenin batı yamacı bugün delik: iç ve dış yüz aynı açıdan kırılır, hat kuşağına değmez
  const KIRIK={yon:-pi/2-.28,egim:.36,en:.23,boy:.25};
  const kubbeDelik=(g,merkez)=>{
    const p=g.attributes.position,x=g.index.array,kalan=[];
    for(let i=0;i<x.length;i+=3){
      const a=(p.getX(x[i])+p.getX(x[i+1])+p.getX(x[i+2]))/3,b=(p.getY(x[i])+p.getY(x[i+1])+p.getY(x[i+2]))/3-merkez,c=(p.getZ(x[i])+p.getZ(x[i+1])+p.getZ(x[i+2]))/3;
      let d=Math.atan2(a,c)-KIRIK.yon;d=Math.atan2(Math.sin(d),Math.cos(d))/KIRIK.en;const e=(Math.atan2(b,Math.hypot(a,c))-KIRIK.egim)/KIRIK.boy,w=Math.atan2(e,d);
      if(Math.hypot(d,e)>1+.17*Math.sin(w*3+1)+.11*Math.sin(w*7)+.07*Math.sin(w*15))kalan.push(x[i],x[i+1],x[i+2]);
    }
    g.setIndex(kalan);return g;
  };
  const kemerY=x=>S+EZ*Math.sqrt(Math.max(0,A*A-x*x));

  await nefes();
  // --- Avlu terası ve basamaklar ---
  k.box(tas,0,TERAS/2-.02,5.2,20.5,TERAS-.02,23.4,0,0,0,{pah:.03});
  const doseme=new T.PlaneGeometry(20.3,23.2,1,1);doseme.rotateX(-pi/2);
  {const u=doseme.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*20.3/1.8,u.getY(i)*23.2/1.8);}
  k.batch(doseme,m.avluTas,0,TERAS+.002,5.2);
  for(let i=0;i<3;i++)k.box(m.mermer,0,.075+i*.15,17.75-i*.34,5.4,.15,.42,0,0,0,{pah:.018});

  await nefes();
  // --- Dört duvar: iç yüz çini + sıva, dış yüz kesme taş, gerçek açıklıklar ---
  const alt=x=>({x,y:1.02,w:1.0,h:1.9}),ustP=x=>({x,y:3.72,w:.82,h:1.62,tip:'kemer'}),goz={x:0,y:5.62,w:.86,h:.86,tip:'daire'};
  const mih={x:0,y:0,w:1.3,h:3.0,tip:'kemer',yay:1.0},kap={x:0,y:0,w:1.72,h:2.78,tip:'kemer',yay:.62};
  const duvarlar=[
    {ry:0,delik:[alt(-3.35),alt(3.35),ustP(-2.55),ustP(2.55),goz],ozel:mih,ay:1},
    {ry:pi,delik:[alt(-3.35),alt(3.35),ustP(-2.7),ustP(0),ustP(2.7)],ozel:kap,ay:.16},
    {ry:pi/2,delik:[alt(-3.1),alt(0),alt(3.1),ustP(-2.6),ustP(0),ustP(2.6)],ay:.55},
    {ry:-pi/2,delik:[alt(-3.1),alt(0),alt(3.1),ustP(-2.6),ustP(0),ustP(2.6)],ay:.3}
  ];
  const kemerNok=Array.from({length:33},(_,i)=>{const x=-A*Math.cos(i*pi/32);return [x,kemerY(x)];});
  const camIc=registerMat(yagmurluCamMateryali(uniforms));camIc.side=T.FrontSide;
  const camDis=registerMat(new T.MeshBasicMaterial());yasam.ekle(v=>camDis.color.setRGB(.012+1.488*v,.018+.702*v,.028+.212*v));
  const huzme=registerMat(hacimselIsikMateryali(0x8fb4e6,.05));
  const ayYon=uniforms.uMoonDir.value.clone().multiplyScalar(-1);
  for(const {ry,delik,ozel,ay} of duvarlar){
    await nefes();
    const e=k.alt(0,Y0,0,ry),hepsi=ozel?[...delik,ozel]:delik,altlar=delik.filter(d=>d.y<2);
    e.batch(duvarYuzu([[-A,0],[A,0],...kemerNok.slice().reverse()],hepsi,2.2),m.icSiva,0,0,-A);
    e.batch(duvarYuzu(dikdortgen(0,0,2*A,3.06),ozel?[...altlar,ozel]:altlar,1),m.cini,0,0,-A+.014);
    e.batch(serit([[-A,3.34],[A,3.34]],.28,-A+.018,1.12),m.ciniBordur);
    e.batch(serit([[-A,.0+.24],[A,.24]],.24,-A+.02,1),ozel===kap||ozel===mih?m.mermer:m.mermer);
    e.batch(serit(kemerNok,.36,-A+.013,1.44),m.kalemKusak);
    const disDelik=ozel===kap?[...delik,kap]:delik;
    const dy=duvarYuzu(dikdortgen(0,-Y0,2*(A+KAL),8.05),disDelik,3);dy.rotateY(pi);
    e.batch(dy,tas,0,0,-A-KAL);
    for(const d of disDelik)e.batch(yanak(d,-A,-A-KAL,2.2),d.y<2&&d!==kap?m.mermer:m.icSiva);
    // Alt sıra: demir lokmalı ızgara, mermer söve, ahşap kanat
    for(const d of altlar){
      const cy=d.y+d.h/2;
      const c1=e.mesh(new T.PlaneGeometry(d.w,d.h),camIc,d.x,cy,-A-.5);c1.renderOrder=4;
      const c2=e.mesh(new T.PlaneGeometry(d.w,d.h),camDis,d.x,cy,-A-.52);c2.rotation.y=pi;
      for(const s of [-1,1]){
        e.box(m.mermer,d.x+s*(d.w/2+.08),cy,-A-KAL-.03,.17,d.h+.34,.1,0,0,0,{pah:.014});
        e.box(ahsap,d.x+s*(d.w/2-.03),cy,-A-.47,.06,d.h,.06);
        e.box(ahsap,d.x,cy+s*(d.h/2-.03),-A-.47,d.w,.06,.06,0,0,0,{yatay:true});
        // İçeri açılan kepenkler yanaklara yaslanır
        e.box(m.kunde,d.x+s*(d.w/2-.012),cy,-A-.21,.03,d.h-.06,.46,0,0,0,{tile:.95});
      }
      e.box(m.mermer,d.x,d.y+d.h+.1,-A-KAL-.03,d.w+.34,.2,.12,0,0,0,{pah:.014});
      e.box(m.mermer,d.x,d.y-.06,-A-KAL-.05,d.w+.4,.12,.18,0,0,0,{pah:.014});
      for(let i=0;i<4;i++)e.cyl(m.koyuDemir,d.x-d.w/2+.14+i*(d.w-.28)/3,cy,-A-.64,.011,.011,d.h,7);
      for(let j=0;j<5;j++){
        const y=d.y+.2+j*(d.h-.4)/4;
        e.cyl(m.koyuDemir,d.x,y,-A-.64,.011,.011,d.w,7,0,0,pi/2);
        for(let i=0;i<4;i++)e.box(m.koyuDemir,d.x-d.w/2+.14+i*(d.w-.28)/3,y,-A-.64,.045,.045,.045,0,0,pi/4,{pah:.008});
      }
      if(ay>.9)isikHuzmesi(e,d,-A-.3);
    }
    // Üst sıra: revzen (renkli cam, alçı şebeke)
    const rev=registerMat(m.revzen.clone());
    rev.emissiveMap=m.revzenIsik;rev.emissive=new T.Color(ay*1.25,ay*1.4,ay*1.7);
    for(const d of delik.filter(a=>a.y>=2)){
      const g=duvarYuzu(d.tip==='daire'?Array.from({length:28},(_,i)=>[Math.cos(i*pi/14)*d.w/2,Math.sin(i*pi/14)*d.w/2+d.h/2]):[[-d.w/2,0],[d.w/2,0],...sivri(d.w,d.w*.62,16,0,d.h-d.w*.62).reverse()],[],1);
      const u=g.attributes.uv,p=g.attributes.position;
      for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/d.w+.5,d.tip==='daire'?.28+p.getY(i)/d.h*.44:p.getY(i)/d.h);
      const yy=d.tip==='daire'?d.y-d.h/2:d.y;
      e.mesh(g,rev,d.x,yy,-A-.26);
      const a=e.mesh(g.clone(),camDis,d.x,yy,-A-.5);a.rotation.y=pi;
      if(d.tip!=='daire'){
        e.batch(serit([[-d.w/2-.02,0],...sivri(d.w+.04,d.w*.62+.02,16,0,d.h-d.w*.62),[d.w/2+.02,0]].map(([x,y])=>[d.x+x,yy+y]).reverse(),.17,-A+.016,.68),m.kalemKusak);
        kemerTaslari(e.alt(d.x,yy+d.h-d.w*.62,-A-KAL-.01),m.mermer,kirmizi,{w:d.w,h:d.w*.62,kalin:.24,derin:.12,n:9});
      }
      if(ay>.9)isikHuzmesi(e,d.tip==='daire'?{...d,y:yy}:d,-A-.2);
    }
  }
  await nefes();
  // Ay ışığı pencereden halıya iner
  function isikHuzmesi(e,d,z){
    const L=Math.min(9,(d.y+d.h*.5)/-ayYon.y),v=ayYon.clone().multiplyScalar(L),pos=[],uv=[],ix=[];
    const c=[[-1,0],[1,0],[1,1],[-1,1]].map(([a,b])=>[d.x+a*d.w*.46,d.y+b*d.h*.96]);
    for(let i=0;i<4;i++){
      const a=c[i],b=c[(i+1)%4],o=pos.length/3;
      pos.push(a[0],a[1],z,b[0],b[1],z,a[0]+v.x,a[1]+v.y,z+v.z,b[0]+v.x,b[1]+v.y,z+v.z);uv.push(0,.86,1,.86,0,.02,1,.02);
      ix.push(o,o+1,o+2,o+2,o+1,o+3);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    const h=e.mesh(g,huzme);h.renderOrder=5;
  }

  await nefes();
  // --- Pandantifler, kasnak ve kubbe (iç) ---
  {
    const pos=[],uv=[],ix=[],n=22,q=10;
    for(let c=0;c<4;c++){
      const o=pos.length/3;
      for(let i=0;i<=n;i++)for(let j=0;j<=q;j++){
        const f=i/n*pi/2,dis2=A/Math.max(Math.cos(f),Math.sin(f)),t=j/q,ro=dis2+(A-dis2)*t,w=f+c*pi/2;
        pos.push(Math.cos(w)*ro,S+EZ*Math.sqrt(Math.max(0,2*A*A-ro*ro)),Math.sin(w)*ro);
        uv.push(i/n*3,t*2.2);
        if(i&&j){const a=o+i*(q+1)+j;ix.push(a-q-2,a-1,a-q-1,a-q-1,a-1,a);}
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    k.batch(g,m.icSiva,0,Y0,0);
  }
  const ic=(prof,mat,uk,vk=1,seg=72,v0=0,isle=g=>g)=>{ // içe bakan döner yüzey
    const g=new T.LatheGeometry(prof.map(p=>new T.Vector2(...p)),seg),u=g.attributes.uv;
    for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*uk,v0+u.getY(i)*vk);
    const x=g.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t;}
    g.computeVertexNormals();
    // Dikişte normaller birleşsin
    const N=g.attributes.normal,P=prof.length;for(let i=0;i<P;i++){const a=seg*P+i,nx=N.getX(i)+N.getX(a),ny=N.getY(i)+N.getY(a),nz=N.getZ(i)+N.getZ(a),l=Math.hypot(nx,ny,nz);N.setXYZ(i,nx/l,ny/l,nz/l);N.setXYZ(a,nx/l,ny/l,nz/l);}
    k.batch(isle(g),mat,0,Y0,0);
  };
  ic([[A-.01,KASNAK-.02],[A-.01,KASNAK+KK]],m.icSiva,16,.5);
  ic([[A-.03,KASNAK],[A-.03,KASNAK+.27]],m.kalemKusak,24);
  k.batch(new T.TorusGeometry(A-.02,.055,8,72),m.mermer,0,Y0+KASNAK-.01,0,pi/2);
  k.batch(new T.TorusGeometry(A-.02,.04,8,72),m.altin,0,Y0+KASNAK+KK,0,pi/2);
  const kasnakCam=registerMat(m.revzen.clone());kasnakCam.emissiveMap=m.revzenIsik;kasnakCam.emissive=new T.Color(.5,.62,.85);
  for(let i=0;i<16;i++){
    const a=(i+.5)*pi/8,e=k.alt(Math.sin(a)*(A-.05),Y0+KASNAK+.36,Math.cos(a)*(A-.05),a+pi);
    const g=duvarYuzu([[-.22,0],[.22,0],...sivri(.44,.27,10,0,.36).reverse()],[],1),u=g.attributes.uv,p=g.attributes.position;
    for(let j=0;j<u.count;j++)u.setXY(j,.3+p.getX(j)*.9,.2+p.getY(j)*.9);
    e.mesh(g,kasnakCam);
    e.batch(serit([[-.23,0],...sivri(.46,.28,10,0,.36),[.23,0]].reverse(),.07,.006,.4),m.altin);
  }
  const kub=(a,b,n,ic2=0)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*pi/2;return [(A-ic2)*Math.cos(t),KASNAK+KK+(KUBBE-ic2)*Math.sin(t)];});
  eskide();ic(kub(0,.93,30),m.kubbe,12,.93,96);bugun();ic(kub(0,.93,44),m.kubbe,12,.93,192,0,g=>kubbeDelik(g,KASNAK+KK));hep();
  ic(kub(.442,.592,8,.02),m.yazi,-1,1,96);
  {const g=new T.CircleGeometry(1,64),p=g.attributes.position,R=A*Math.cos(.905*pi/2);
    for(let i=0;i<p.count;i++){const x=p.getX(i)*R,z=p.getY(i)*R,t=Math.acos(Math.min(1,Math.hypot(x,z)/A));p.setXYZ(i,x,KASNAK+KK+(KUBBE-.025)*Math.sin(t),z);}
    g.computeVertexNormals();k.batch(g,m.gobek,0,Y0,0);}

  await nefes();
  // Hat levhaları: Lafzatullah ve İsm-i Nebî kıble duvarında, dört halife pandantiflerde, Hasan ve Hüseyin girişte
  const levha=(e,i,R)=>{
    const g=new T.CircleGeometry(R,48),u=g.attributes.uv;
    for(let j=0;j<u.count;j++)u.setXY(j,(i%4+.5+(u.getX(j)-.5)*.985)/4,(1-Math.floor(i/4)+.5+(u.getY(j)-.5)*.985)/2);
    e.batch(g,m.levha,0,0,.05);
    e.batch(new T.TorusGeometry(R,.045,10,56),m.altin,0,0,.035);e.batch(new T.CylinderGeometry(R,R,.05,48),koyu,0,0,.012,pi/2);
  };
  levha(k.alt(1.62,Y0+4.72,-A+.02,0),0,.52);levha(k.alt(-1.62,Y0+4.72,-A+.02,0),1,.52);
  for(const [i,sx,sz] of [[2,1,-1],[3,-1,-1],[4,1,1],[5,-1,1]]){
    const f=.86,e=k.alt(0,Y0,0,Math.atan2(-sx,-sz)),d=A*1.17,y=S+EZ*Math.sqrt(2*A*A-d*d);
    const g=e.alt(0,y-.06,-d+.18,0);
    const alt2={batch:(geo,mat,x,yy,z,rx=0)=>{if(rx)geo.rotateX(rx);geo.translate(x,yy,z);geo.rotateX(.58);g.batch(geo,mat);}};
    levha(alt2,i,f);
  }
  levha(k.alt(3.95,Y0+4.5,A-.02,pi),6,.42);levha(k.alt(-3.95,Y0+4.5,A-.02,pi),7,.42);

  await nefes();
  // --- Zemin: saf halısı ve pabuçluk ---
  {const g=new T.PlaneGeometry(2*A,9.75);g.rotateX(-pi/2);const u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*2*A/1.375,u.getY(i)*9.75/1.3);
    eskide();k.batch(g,m.hali,0,Y0+.028,-A+9.75/2);
    k.box(m.hali,0,Y0+.012,-A+9.74,2*A,.03,.03);
    // Bugün halı sökülüp götürülmüş: çıplak tahta, köşede kalan yırtık parçalar
    bugun();for(let i=0;i<48;i++)k.box(m.zeminMese,(r()-.5)*.03,Y0+.0+(r()-.5)*.008,-A+.1+i*.203,2*A,.05,.195,0,0,(r()-.5)*.002,{yatay:true,uOff:r()*4,vOff:r()*3});
    for(const [x,z,w,h,a] of [[3.6,1.6,3.0,2.2,.06],[-1.2,2.4,2.2,1.5,-.2],[1.0,-3.9,2.8,1.3,.03],[-3.9,3.2,1.5,1.1,.5]]){
      const y=new T.PlaneGeometry(w,h,26,20),p=y.attributes.position,u=y.attributes.uv,f=r()*9,kes=y.index.array,kalan=[];
      for(let i=0;i<p.count;i++){const px=p.getX(i),py=p.getY(i),b=Math.max(Math.abs(px)/w,Math.abs(py)/h)*2;p.setZ(i,.012+.05*Math.max(0,b-.8)*(1+Math.sin(px*5+f))+.02*Math.max(0,Math.sin(px*2.3+py*3+f)));u.setXY(i,(x+px)/1.375,(z+py)/1.3);}
      for(let i=0;i<kes.length;i+=3){const cx2=(p.getX(kes[i])+p.getX(kes[i+1])+p.getX(kes[i+2]))/3,cy=(p.getY(kes[i])+p.getY(kes[i+1])+p.getY(kes[i+2]))/3,t=Math.atan2(cy/h,cx2/w);if(Math.max(Math.abs(cx2)/w,Math.abs(cy)/h)*2<.86+.12*Math.sin(t*5+f)+.1*Math.sin(t*11+f*2))kalan.push(kes[i],kes[i+1],kes[i+2]);}
      y.setIndex(kalan);y.computeVertexNormals();k.batch(y,m.hali,x,Y0+.028,z,-pi/2,a);
    }
    hep();}
  k.box(m.zeminMese,0,Y0-.02,4.9,2*A,.05,1.4,0,0,0,{yatay:true});
  k.box(m.mermer,0,Y0-.05,A+KAL/2,1.7,.13,KAL+.1,0,0,0,{pah:.015});

  await nefes();
  // --- Mihrap: mermer niş, mukarnas kavsara, çini çerçeve ---
  {
    const e=k.alt(0,Y0,-A);
    const R=.65,yari=(y0,y1,mat,rr=R)=>{const g=new T.CylinderGeometry(rr,rr,y1-y0,26,1,true,pi/2,pi),x=g.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t;}
      const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));
      const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*2.04,(u.getY(i)*(y1-y0)));g.translate(0,(y0+y1)/2,0);e.batch(g,mat);};
    yari(0,.5,m.mermer);yari(.5,1.78,m.cini);yari(1.78,2.02,m.mermer);
    e.batch(new T.CircleGeometry(R,26,pi,pi),m.mermer,0,.02,0,-pi/2,pi);
    // Mukarnas: kademeli kademeli daralan petekler
    for(let t=0;t<5;t++){
      const y=2.0+t*.19,rr=R*(1-t*.17),n=9-t;
      for(let i=0;i<n;i++){
        const a=pi*(i+.5)/n,g=new T.ConeGeometry(.5*pi*rr/n*1.02,.25,6,1,true);
        g.scale(1,1,.9);
        e.batch(g,t%2?m.icSiva:m.mermer,-Math.cos(a)*rr*.93,y+.10,-Math.sin(a)*rr*.93,pi+.0,0,0);
        e.batch(new T.SphereGeometry(.45*pi*rr/n,8,6),t%2?m.altin:m.icSiva,-Math.cos(a)*rr*.86,y+.225,-Math.sin(a)*rr*.86);
      }
      e.batch(new T.CylinderGeometry(rr*.98,rr*1.01,.03,24,1,false,pi/2,pi),m.mermer,0,y+.22,0);
    }
    yari(2.0,3.0,m.icSiva);
    kemerTaslari(e.alt(0,2.0,.03),m.mermer,kirmizi,{w:1.3,h:1.0,kalin:.2,derin:.12,n:11});
    // Çerçeve
    const cer=(w,h,en,z,mat,dol)=>{for(const s of [-1,1])e.box(mat,s*(w/2-en/2),h/2,z,en,h,dol,0,0,0,{pah:.012});e.box(mat,0,h-en/2,z,w-2*en,en,dol,0,0,0,{yatay:true,pah:.012});};
    cer(3.0,3.98,.12,.09,m.mermer,.2);cer(2.18,3.5,.1,.07,m.mermer,.16);
    for(const s of [-1,1])e.batch(serit(s<0?[[-1.38,0],[-1.38,3.86]]:[[1.38,3.86],[1.38,0]],.29,.05,1.16),m.ciniBordur);
    e.batch(serit([[-1.38,3.86],[1.38,3.86]],.29,.052,1.16),m.ciniBordur);
    const b=new T.PlaneGeometry(1.94,.364);e.batch(b,m.besmele,0,3.2,.075);
    const kos=duvarYuzu([[-.99,1.9],[-.85,1.9],...sivri(1.7,1.2,16,0,2.0),[.85,1.9],[.99,1.9],[.99,3.0],[-.99,3.0]],[],1);
    e.batch(kos,m.cini,0,0,.03);
    // Tepelik
    // Palmet sırası: ortaya doğru yükselen dilimli yapraklar
    for(let i=0;i<11;i++){
      const b=.24+.26*Math.sin((i+.5)/11*pi)**2,g=.13,p=new T.Shape();
      p.moveTo(-g*.55,0);p.bezierCurveTo(-g*1.25,b*.18,-g*1.1,b*.52,-g*.5,b*.56);p.bezierCurveTo(-g*.8,b*.74,-g*.3,b*.86,0,b);
      p.bezierCurveTo(g*.3,b*.86,g*.8,b*.74,g*.5,b*.56);p.bezierCurveTo(g*1.1,b*.52,g*1.25,b*.18,g*.55,0);p.closePath();
      e.batch(new T.ExtrudeGeometry(p,{depth:.04,bevelEnabled:true,bevelSize:.012,bevelThickness:.018,bevelSegments:3,curveSegments:8}),m.altin,-1.36+i*.272,4.0,.07);
      e.batch(new T.SphereGeometry(.026,10,8),i%2?kirmizi:m.altin,-1.36+i*.272,4.0+b*.3,.14);
    }
    e.box(m.altin,0,3.995,.09,2.98,.035,.12);
    for(const q of [-1,1]){
      e.torna(m.mermer,q*.76,0,.12,[[0,0],[.095,0],[.095,.07],[.07,.1],[.075,.14],[.056,.18],[.05,1.0],[.056,1.8],[.08,1.86],[.068,1.9],[.1,1.98],[.1,2.04],[0,2.04]],20);
      e.batch(new T.TorusGeometry(.058,.012,8,20),m.altin,q*.76,1.83,.12,pi/2);
    }
  }
  await nefes();
  // Mihrabın iki yanında pirinç şamdanlar
  const fitil={value:0};
  const mum=(x,z,h=1.25)=>{
    k.torna(m.altin,x,Y0+.03,z,[[0,0],[.23,0],[.235,.03],[.2,.06],[.11,.1],[.06,.16],[.075,.21],[.045,.27],[.04,h*.62],[.075,h*.66],[.04,h*.71],[.05,h*.82],[.13,h*.86],[.14,h*.89],[.055,h*.9],[.055,h*.97],[0,h*.97]],32);
    k.cyl(m.icSiva,x,Y0+.03+h*.97+.17,z,.036,.04,.36,16);
    const f=alev(k.scene,registerMat,m.akis,fitil,x,Y0+.03+h*.97+.345,z,.085,.15,.085);f.material.uniforms.phase.value=x*3;
    return f;
  };
  eskide();const alevler=[mum(-1.85,-A+.62),mum(1.85,-A+.62)];hep();

  await nefes();
  // --- Minber: ceviz kündekâri, on basamak ---
  {
    const e=k.alt(3.1,Y0+.02,-1.35),n=9,bas=.255,yuk=.262,w=.92,L=n*bas,H=n*yuk;
    k.block(3.1,-3.35,w+.1,4.1);
    for(let i=0;i<n;i++){
      e.box(koyu,0,(i+1)*yuk-.02,-(i+.5)*bas-.16,w-.06,.045,bas+.04,0,0,0,{yatay:true});
      e.box(ahsap,0,(i+.5)*yuk,-i*bas-.17,w-.06,yuk,.03,0,0,0,{yatay:true});
    }
    for(const s of [-1,1]){
      const sh=new T.Shape([[0,0],[L+1.15,0],[L+1.15,H],[L,H],[0,.12]].map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false});
      const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/.92,u.getY(i)/.92);
      g.translate(0,0,-.025);g.rotateY(pi/2);e.batch(g,m.kunde,s*(w/2-.02),0,-.14);
      // Korkuluk
      const eg=Math.atan2(H-.12,L),kor=Math.hypot(L,H-.12);
      e.box(ahsap,s*(w/2-.02),.12+(H-.12)/2+.86,-.14-L/2,.07,.075,kor,eg,0,0);
      e.box(ahsap,s*(w/2-.02),.12+(H-.12)/2+.05,-.14-L/2,.08,.08,kor,eg,0,0);
      for(let i=0;i<=12;i++){const t=i/12;e.torna(ahsap,s*(w/2-.02),.16+(H-.12)*t+.02,-.14-L*t,[[0,0],[.018,0],[.014,.1],[.026,.2],[.013,.32],[.024,.44],[.013,.58],[.02,.72],[.018,.84],[0,.84]],10);}
      // Kapı dikmesi ve köşk direkleri
      e.box(ahsap,s*(w/2-.02),1.2,-.1,.1,2.4,.1);
      for(const z of [-L-.2,-L-1.22])e.torna(ahsap,s*(w/2-.03),H,z,[[0,0],[.055,0],[.055,.1],[.034,.16],[.034,1.0],[.045,1.05],[.034,1.1],[.034,1.5],[.055,1.56],[.055,1.62],[0,1.62]],14);
      e.box(m.kunde,s*(w/2-.02),H+.42,-L-.72,.04,.62,.94,0,0,0,{tile:.7});
      e.batch(new T.SphereGeometry(.06,16,12),m.altin,s*(w/2-.02),2.5,-.1);
    }
    e.box(koyu,0,H-.02,-L-.72,w,.05,1.14,0,0,0,{yatay:true});
    e.box(ahsap,0,2.3,-.1,w+.08,.2,.12,0,0,0,{yatay:true});
    e.batch(duvarYuzu([[-w/2,1.75],...sivri(w-.14,.42,14,0,1.75),[w/2,1.75],[w/2,2.22],[-w/2,2.22]],[],.6),m.kunde,0,0,-.05);
    for(const s of [-1,1])e.box(m.kunde,s*.215,.88,-.08,.415,1.7,.04,0,0,0,{tile:.8});
    // Köşk ve külah
    e.box(ahsap,0,H+1.7,-L-.71,w+.16,.2,1.26,0,0,0,{yatay:true});
    e.batch(new T.CylinderGeometry(.56,.6,.3,8,1),m.kunde,0,H+1.95,-L-.71,0,pi/8);
    e.batch(new T.ConeGeometry(.6,1.5,8,1),koyu,0,H+2.85,-L-.71,0,pi/8);
    for(let i=0;i<8;i++){const a=i*pi/4;e.buk(m.altin,[[Math.cos(a)*.6,H+2.11,-L-.71+Math.sin(a)*.6],[Math.cos(a)*.3,H+2.86,-L-.71+Math.sin(a)*.3],[0,H+3.6,-L-.71]],.012,4);}
    alem(e,0,H+3.58,-L-.71,.55);
    k.box(m.kirmizi??kirmizi,3.1,Y0+.04,-1.3,.7,.012,.5);
  }
  function alem(e,x,y,z,s=1){
    e.torna(m.altin,x,y,z,[[0,0],[.05*s,0],[.05*s,.08*s],[.17*s,.2*s],[.17*s,.3*s],[.05*s,.42*s],[.04*s,.5*s],[.11*s,.6*s],[.11*s,.67*s],[.035*s,.78*s],[.03*s,.86*s],[.07*s,.94*s],[.03*s,1.02*s],[.018*s,1.14*s],[0,1.14*s]],20);
    e.batch(new T.TorusGeometry(.19*s,.03*s,8,28,pi*1.62),m.altin,x,y+1.32*s,z,0,0,pi/2+pi*.19);
  }

  await nefes();
  // --- Vaaz kürsüsü (sela defteri burada) ---
  {
    const e=k.alt(-4.35,Y0+.03,-3.9,.35);k.block(-4.35,-3.9,1.3,1.4);
    e.box(ahsap,0,.06,0,1.16,.12,1.2);e.box(m.kunde,0,.56,0,1.02,.9,1.06,0,0,0,{tile:.95});
    for(const x of [-1,1])for(const z of [-1,1])e.torna(ahsap,x*.53,.1,z*.55,[[0,0],[.05,0],[.05,1.0],[.03,1.06],[.045,1.16],[.03,1.3],[.05,1.42],[0,1.5]],12);
    e.box(koyu,0,1.04,0,1.14,.06,1.18,0,0,0,{yatay:true});e.box(m.kunde,0,1.32,-.56,1.0,.5,.04,0,0,0,{tile:.6});
    for(const s of [-1,1])e.box(ahsap,s*.54,1.42,0,.05,.06,1.1);
    e.box(kirmizi,0,1.1,-.06,.86,.09,.84,0,0,0,{pah:.03});
    e.box(ahsap,0,1.36,.5,.9,.04,.3,.28,0,0,{yatay:true});
    e.box(m.kitapYesil,0,1.41,.49,.4,.035,.27,.28);e.box(m.kagit,.0,1.432,.483,.37,.012,.25,.28);for(const s of [-1,1])e.batch(new T.PlaneGeometry(.176,.24),m.sela,s*.091,1.4392,.4852,-Math.PI/2+.28);
  }

  await nefes();
  // --- Kadınlar mahfili ---
  {
    const y=Y0+2.98,z=4.36,w=2*A-.04;
    k.box(ahsap,0,y,z,w,.09,2.24,0,0,0,{yatay:true});
    for(let x=-A+.35;x<A;x+=.62)k.box(ahsap,x,y-.12,z,.1,.15,2.2);
    k.box(koyu,0,y-.06,z-1.1,w,.3,.12,0,0,0,{yatay:true});
    k.batch(serit([[-A,.0],[A,0]],.22,0,.88),m.kalemKusak,0,y+.05,z-1.165,0,pi);
    for(const x of [-3.7,-1.55,1.55,3.7]){
      k.torna(ahsap,x,Y0,z-1.05,[[0,0],[.13,0],[.13,.16],[.09,.22],[.082,.3],[.075,2.3],[.1,2.36],[.08,2.42],[.12,2.55],[.15,2.7],[.15,2.8],[0,2.8]],18);
      k.block(x,z-1.05,.2,.2);
      for(const s of [-1,1])k.box(ahsap,x+s*.3,y-.42,z-1.05,.07,.72,.08,0,0,s*.82);
    }
    k.box(ahsap,0,y+.92,z-1.08,w,.08,.09,0,0,0,{yatay:true});
    for(let x=-A+.12;x<A;x+=.155)k.torna(ahsap,x,y+.04,z-1.08,[[0,0],[.022,0],[.016,.14],[.032,.3],[.015,.44],[.03,.58],[.015,.74],[.022,.86],[0,.86]],8);
    // Çıkış merdiveni
    for(let i=0;i<10;i++)k.box(ahsap,-A+.42,Y0+.15+i*.29,3.05+i*.19,.72,.05,.27,0,0,0,{yatay:true});
    for(const s of [0,1])k.box(ahsap,-A+.08+s*.7,Y0+1.5,3.98,.05,.24,3.42,-.99,0,0);
    k.block(-A+.4,4.2,.9,2.4);
  }

  await nefes();
  // --- Top kandil: iki demir halka, cam kandiller, devekuşu yumurtaları ---
  const kandilYer=[];
  {
    const y=Y0+3.0;eskide();
    for(const [R,n] of [[1.95,24],[1.08,12]]){
      k.batch(new T.TorusGeometry(R,.022,8,72),m.koyuDemir,0,y,0,pi/2);k.batch(new T.TorusGeometry(R,.014,8,72),m.koyuDemir,0,y+.13,0,pi/2);
      for(let i=0;i<n*2;i++){const a=i*pi/n;k.cyl(m.koyuDemir,Math.cos(a)*R,y+.065,Math.sin(a)*R,.006,.006,.13,5);}
      for(let i=0;i<n;i++){const a=(i+.5)*2*pi/n;kandilYer.push([Math.cos(a)*R,y-.02,Math.sin(a)*R]);k.halka(m.altin,Math.cos(a)*R,y,Math.sin(a)*R,.046,.006);}
    }
    for(let i=0;i<8;i++){
      const a=i*pi/4,c=Math.cos(a),s=Math.sin(a);
      k.cyl(m.koyuDemir,c*1.5,y,s*1.5,.012,.012,.9,6,pi/2,pi/2-a);
      k.buk(m.koyuDemir,[[c*1.95,y+.13,s*1.95],[c*1.0,y+1.8,s*1.0],[c*.12,y+4.2,s*.12]],.0075,10);
      if(i%2){k.batch(new T.SphereGeometry(.085,18,14).scale(1,1.32,1),m.icSiva,c*1.5,y-.32,s*1.5);k.cyl(m.koyuDemir,c*1.5,y-.12,s*1.5,.004,.004,.24,5);k.torna(m.altin,c*1.5,y-.22,s*1.5,[[0,.02],[.03,.0],[.034,-.02],[0,-.02]],12);}
    }
    k.cyl(m.koyuDemir,0,y+5.6,0,.016,.016,2.9,8);k.torna(m.altin,0,y+4.05,0,[[0,0],[.05,.02],[.16,.12],[.17,.2],[.07,.3],[.03,.36],[0,.36]],20);
    // Bugün: zinciri kopmuş, demir halkaları yerde eğri yatıyor
    bugun();k.cyl(m.pasliDemir,.05,y+6.1,0,.016,.016,1.9,8,0,0,.03);
    const e=k.alt(.5,Y0+.05,1.0,.4);
    for(const [R,q,h] of [[1.95,.11,.2],[1.08,-.2,.26]]){const g=new T.TorusGeometry(R,.022,8,64),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getY(i),p.getX(i));p.setZ(i,p.getZ(i)+.07*Math.sin(a*2+q*9)+.04*Math.sin(a*5));}g.computeVertexNormals();e.batch(g.clone(),m.pasliDemir,0,h,0,pi/2+q,0);e.batch(g,m.pasliDemir,.04,h+.12,.05,pi/2+q*1.3,0);}
    for(let i=0;i<8;i++){const a=i*pi/4,c=Math.cos(a),s=Math.sin(a);e.cyl(m.pasliDemir,c*1.5,.2+.08*Math.sin(a*2),s*1.5,.012,.012,.9,6,pi/2+(r()-.5)*.2,pi/2-a);if(i%3)e.buk(m.pasliDemir,[[c*1.9,.28,s*1.9],[c*1.2,.55-r()*.3,s*1.1+.3],[c*.3+.4,.06,s*.4+r()]],.0075,12);}
    camKirigi(e,m,0,0,2,90,{y:.0,tohum:61});hep();
  }
  await nefes();
  // Yan duvarlarda pirinç fenerler
  eskide();
  for(const s of [-1,1])for(const z of [-3.6,-1.2,1.2]){
    k.model('brass_diya_lantern',s*4.35,Y0+2.32,z,s*.4,1.5,{parca:-1});kandilYer.push([s*4.35,Y0+2.5,z,.5]);
    k.cyl(m.koyuDemir,s*4.35,Y0+4.35,z,.006,.006,2.6,6);
  }
  bugun();for(const [s,z] of [[-1,-3.6],[1,-1.2],[1,1.2]])k.cyl(m.pasliDemir,s*4.35,Y0+4.7,z,.006,.006,1.9,6,0,0,.03);k.model('brass_diya_lantern',3.9,Y0+.12,.9,1,1.5,{parca:-1,rz:1.45,renk:0x6d5f48});eskide();
  await nefes();
  // Kandil camları ve alevleri: iki çizim çağrısı
  const camProfil=[[0,0],[.018,.002],[.026,.02],[.046,.05],[.05,.085],[.044,.12],[.052,.15]].map(p=>new T.Vector2(...p));
  const bardak=new T.InstancedMesh(new T.LatheGeometry(camProfil,18),k.mal(m.sirCam),36),M=new T.Matrix4();
  for(let i=0;i<36;i++)bardak.setMatrixAt(i,M.makeTranslation(kandilYer[i][0],kandilYer[i][1]-.1,kandilYer[i][2]));
  bardak.renderOrder=3;bardak.computeBoundingSphere();k.scene.add(bardak);hep();
  const damla=new T.LatheGeometry([[0,0],[.007,.006],[.0105,.018],[.008,.034],[.003,.05],[0,.058]].map(p=>new T.Vector2(...p)),10);
  const alevMat=registerMat(new T.MeshBasicMaterial({color:new T.Color(4.2,2.3,.72)}));
  const c=document.createElement('canvas');c.width=c.height=64;const cx=c.getContext('2d',{willReadFrequently:true}),gr=cx.createRadialGradient(32,32,0,32,32,32);
  for(const [t,a] of [[0,.85],[.12,.42],[.4,.1],[1,0]])gr.addColorStop(t,`rgba(255,176,86,${a})`);cx.fillStyle=gr;cx.fillRect(0,0,64,64);
  const hale=new T.Points(new T.BufferGeometry(),registerMat(new T.PointsMaterial({map:registerTex(new T.CanvasTexture(c),true),size:.42,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.62,fog:false})));
  hale.renderOrder=6;scene.add(hale);

  await nefes();
  // --- Eşyalar: rahleler, saat, kitaplık, süpürge ---
  const rahle=(x,z,ry,acik)=>{
    const e=k.alt(x,Y0+.03,z,ry);
    for(const s of [-1,1]){
      e.box(ahsap,0,.24,s*.0,.5,.62,.024,s*.62,0,0);
      e.box(m.kunde,0,.36,s*.115,.44,.26,.012,s*.62,0,0,{tile:.5});
    }
    if(acik)for(const s of [-1,1]){
      const g=new T.BoxGeometry(.2,.028,.29,8,1,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.03*Math.cos(p.getX(i)*9*s-.9));
      e.batch(g,m.mektup,s*.102,.455,0,.0,0,s*.36);
      e.box(m.kitapYesil,s*.11,.43,0,.225,.012,.31,0,0,s*.36);
    }
  };
  eskide();rahle(-1.7,-2.9,.15,true);rahle(-3.0,-1.4,-.2,false);rahle(.9,-3.2,-.1,true);bugun();rahle(-1.75,-3.0,.5,false);rahle(1.3,-3.1,-.9,false);hep();
  k.model('vintage_grandfather_clock_01',4.95,Y0+.02,2.4,-pi/2,1.0);k.block(4.95,2.4,.6,.6);
  eskide();k.model('wooden_broom',5.2,Y0+.05,3.75,.4,1,{rz:.16});
  hep();
  {const e=k.alt(-5.2,Y0+.02,1.2,pi/2);k.block(-5.2,1.2,.5,1.7);
    for(const y of [.1,.62,1.12])e.box(ahsap,0,y,0,1.6,.04,.34,0,0,0,{yatay:true});for(const x of [-.8,.8])e.box(ahsap,x,.6,0,.05,1.2,.36);eskide();
    const kap=[m.kitapYesil,m.kitapBordo,m.kitapKahve,m.kitapLacivert];
    for(const y of [.12,.64])for(let i=0,x=-.75;x<.7;i++){const g=.035+r()*.03,h=.27+r()*.12;if(r()<.9)e.box(kap[Math.floor(r()*4)],x+g/2,y+h/2,.02,g-.003,h,.2+r()*.05,0,0,r()<.12?.16:0,{pah:.005});x+=g;}
    for(let i=0;i<3;i++)e.model('wooden_bowl_02',-.5+i*.46,1.14,0,i,.7);hep();}
  await nefes();
  // Pabuçluk rafı
  {const e=k.alt(3.6,Y0,5.22,pi);k.block(3.6,5.2,2.2,.4);for(const y of [.12,.46,.8])e.box(ahsap,0,y,0,2.1,.035,.34,0,0,0,{yatay:true});for(const x of [-1.04,0,1.04])e.box(ahsap,x,.5,0,.04,1.0,.34);eskide();
    for(const [x,y] of [[-.7,.14],[.3,.14],[.75,.48],[-.3,.48]])for(const s of [-1,1]){
      const g=new T.CapsuleGeometry(.047,.15,6,14);g.rotateX(pi/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i);p.setY(i,Math.max(-.02,p.getY(i))*(z>0?.75:1.15));}g.computeVertexNormals();
      e.batch(g,m.kemer,x+s*.058,y+.04,.02,0,s*.07);}hep();}
  bugun();harabeIc();hep();
  // Kubbe deliğinin altı: taş ve sıva yığını, dökülen kireç, üfürülmüş yaprak
  function harabeIc(){
    const x=-4.35,z=-1.25;
    dokuntu(k,m,x,z,1.15,{y:Y0+.03,n:70,tohum:62});for(let i=0;i<34;i++){const a=r()*6.28,u=Math.sqrt(r())*1.2,s=.1+r()*.2;k.tas(i%3?m.icSiva:tas,x+Math.cos(a)*u*.8,Y0+.03+s*.35+(1.2-u)*.22*r(),z+Math.sin(a)*u,s*1.2,s*.7,s,r()*6);}
    k.block(x-.2,z,1.0,1.2);
    for(let i=0;i<70;i++){const s=.03+r()*.07;k.tas(m.icSiva,(r()-.5)*10,Y0+.035,(r()-.5)*10,s*1.4,s*.35,s,r()*6);}
    egik(k,ahsap,[-2.6,Y0+3.0,3.3],[-2.2,Y0+.1,2.0],.09,.1);
    kagitlar(k,m,-4.4,1.4,.6,6,{y:Y0+.05,tohum:63});
    aglar(k,m,[[5.3,Y0+2.9,-5.2,-pi*.75,1.5],[-5.3,Y0+2.9,-5.2,pi*.75,1.5],[2.55,Y0+2.2,-1.5,-pi/2,.9],[-5.2,Y0+2.7,5.0,pi*.25,1.3],[.8,Y0+2.9,-5.3,pi,1.0]]);
    otlar(k,x,z,1.8,2.0,7,{y:Y0+.05,tohum:64,s:.8});otlar(k,0,5.9,1.5,.8,5,{y:Y0,tohum:65,s:.7});
  }
  for(let i=0;i<5;i++){const x=-3.0+i*.3;k.torna(ahsap,x,Y0+1.75,A-.05,[[0,0],[.018,.005],[.018,.03],[0,.035]],8);if(i%2===0)k.batch(new T.TorusGeometry(.085,.0065,6,34),i?m.kirmiziRaptiye:m.masaMese,x,Y0+1.66,A-.06);}

  await nefes();
  // --- Dış kütle: silmeler, kasnak, kurşun kubbe, ağırlık kuleleri ---
  const D=A+KAL,cat=8.05;
  for(const [y,w,h] of [[cat-.02,2*D+.5,.2],[cat-.2,2*D+.28,.18],[cat-.36,2*D+.12,.14]])for(const s of [-1,1]){
    k.box(m.mermer,0,y,s*(w/2-.3),w,h,.6,0,0,0,{yatay:true,pah:.03});k.box(m.mermer,s*(w/2-.3),y,0,.6,h,w-1.2,0,0,0,{pah:.03});
  }
  k.batch(duvarYuzu(dikdortgen(0,-D-.1,2*D+.2,2*D+.2),[{x:0,y:0,w:2*A+.4,tip:'daire'}],1),m.kursun,0,cat+.1,0,-pi/2);
  const sekiz=new T.CylinderGeometry(D+.0,D+.25,1.0,8,1,true,pi/8);
  {const u=sekiz.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*13,u.getY(i)*.33);}
  k.batch(sekiz,tas,0,cat+.6,0);
  const kas=new T.CylinderGeometry(D-.12,D-.12,1.5,48,1,true);{const u=kas.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*12.6,u.getY(i)*.5);}
  k.batch(kas,tas,0,cat+1.75,0);
  for(let i=0;i<16;i++){
    const a=(i+.5)*pi/8,e=k.alt(Math.sin(a)*(D-.1),cat+1.25,Math.cos(a)*(D-.1),a);
    e.mesh(duvarYuzu([[-.24,0],[.24,0],...sivri(.48,.3,10,0,.55).reverse()],[],1),camDis,0,0,.02);
    kemerTaslari(e.alt(0,.55,.03),m.mermer,kirmizi,{w:.5,h:.31,kalin:.14,derin:.1,n:7});
    for(const s of [-1,1])e.box(m.mermer,s*.31,.27,.03,.12,.58,.1);
    const b=(i)*pi/8;k.box(m.mermer,Math.sin(b)*(D-.02),cat+1.75,Math.cos(b)*(D-.02),.34,1.5,.34,0,b,0,{pah:.02});
  }
  k.batch(new T.TorusGeometry(D-.02,.13,8,64),m.mermer,0,cat+2.5,0,pi/2);
  const kurs=Array.from({length:23},(_,i)=>{const t=i/22*pi/2;return new T.Vector2((D-.02)*Math.cos(t),cat+2.55+4.5*Math.sin(t));});
  eskide();k.batch(new T.LatheGeometry(kurs,64),m.kursun);
  bugun();{const g=new T.LatheGeometry(Array.from({length:57},(_,i)=>{const t=i/56*pi/2;return new T.Vector2((D-.02)*Math.cos(t),cat+2.55+4.5*Math.sin(t));}),176);k.batch(kubbeDelik(g,cat+2.55),m.kursun);}
  hep();
  for(let i=0;i<32;i++){const a=i*pi/16;if(Math.abs(Math.atan2(Math.sin(pi/2-a-KIRIK.yon),Math.cos(pi/2-a-KIRIK.yon)))<KIRIK.en*1.1)eskide();else hep();k.buk(m.kursun,kurs.filter((_,j)=>j%3===0||j===22).map(p=>[Math.cos(a)*(p.x+.012),p.y+.01,Math.sin(a)*(p.x+.012)]),.034,18);}
  hep();
  alem(k,0,cat+7.0,0,1.5);
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const x=sx*(D-.75),z=sz*(D-.75);
    k.batch(new T.CylinderGeometry(.66,.7,1.7,8),tas,x,cat+.95,z,0,pi/8);k.batch(new T.CylinderGeometry(.78,.7,.16,8),m.mermer,x,cat+1.85,z,0,pi/8);
    k.batch(new T.SphereGeometry(.72,20,10,0,2*pi,0,pi/2).scale(1,.95,1),m.kursun,x,cat+1.92,z);alem(k,x,cat+2.56,z,.55);
  }
  for(const [x,z,w,d] of [[-D+KAL/2,0,KAL,2*D],[D-KAL/2,0,KAL,2*D],[0,-D+KAL/2,2*D,KAL],[-3.6,D-KAL/2,5.4,KAL],[3.6,D-KAL/2,5.4,KAL]])k.block(x,z,w-.1,d-.1);

  await nefes();
  // --- Son cemaat yeri ---
  {
    const z0=D,z1=D+3.5,ky=TERAS,by=2.75,yk=1.62,sut=[-5.7,-1.9,1.9,5.7];
    const sutun=(x,z)=>{
      k.box(m.mermer,x,ky+.09,z,.62,.18,.62,0,0,0,{pah:.03});
      k.torna(m.mermer,x,ky+.18,z,[[0,0],[.28,0],[.28,.05],[.25,.1],[.26,.14],[.22,.18],[.205,.24],[.2,1.2],[.185,2.2],[.2,2.24],[.185,2.28],[0,2.28]],28);
      for(const [y,s] of [[2.3,.42],[2.42,.5],[2.54,.6]])for(const a of [0,pi/4])k.box(m.mermer,x,ky+y+.06,z,s,.12,s,0,a,0,{pah:.02});
      k.block(x,z,.5,.5);
    };
    sut.forEach(x=>sutun(x,z1));
    const w=3.8-.62;
    const cevre=[[-6.12,0]];for(const c2 of [-3.8,0,3.8])cevre.push(...sivri(w,yk,18,c2,0));cevre.push([6.12,0],[6.12,2.55],[-6.12,2.55]);
    const on=new T.ExtrudeGeometry(new T.Shape(cevre.map(p=>new T.Vector2(...p))),{depth:.5,bevelEnabled:false});
    {const u=on.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/3,u.getY(i)/3);}
    k.batch(on,tas,0,ky+by,z1-.25);
    for(const c2 of [-3.8,0,3.8]){
      kemerTaslari(k.alt(c2,ky+by,z1),m.mermer,kirmizi,{w,h:yk,kalin:.36,derin:.56,n:15});
      k.cyl(m.koyuDemir,c2,ky+by+.06,z1,.016,.016,3.5,8,0,0,pi/2);
      // Göz kubbesi
      k.batch(new T.CylinderGeometry(1.62,1.7,.34,8,1,false,pi/8),tas,c2,ky+by+2.86,(z0+z1)/2);
      k.batch(new T.SphereGeometry(1.6,36,14,0,2*pi,0,pi/2).scale(1,.82,1),m.kursun,c2,ky+by+3.0,(z0+z1)/2);
      alem(k,c2,ky+by+4.28,(z0+z1)/2,.5);
      const icK=new T.SphereGeometry(1.5,32,12,0,2*pi,0,pi/2).scale(1,.8,1),x=icK.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t;}
      const nn=icK.attributes.normal,uu=icK.attributes.uv;for(let i=0;i<nn.count;i++)nn.setXYZ(i,-nn.getX(i),-nn.getY(i),-nn.getZ(i));for(let i=0;i<uu.count;i++)uu.setXY(i,uu.getX(i)*8,uu.getY(i)*.42);
      k.batch(icK,m.kubbe,c2,ky+by+2.5,(z0+z1)/2);
      k.batch(duvarYuzu(dikdortgen(0,-1.9,3.8,3.8),[{x:0,y:0,w:2.98,h:2.98,tip:'daire'}],2),m.icSiva,c2,ky+by+2.5,(z0+z1)/2+.1,pi/2);
    }
    for(const s of [-1,1])for(const x of [5.7,1.9]){
      const L=z1-z0,yan=new T.ExtrudeGeometry(new T.Shape([[-L/2,0],...sivri(L-.6,yk*.96,16,0,0),[L/2,0],[L/2,2.55],[-L/2,2.55]].map(p=>new T.Vector2(...p))),{depth:.46,bevelEnabled:false});
      const u=yan.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/3,u.getY(i)/3);
      yan.translate(0,0,-.23);yan.rotateY(pi/2);k.batch(yan,tas,s*x,ky+by,(z0+z1)/2);
      kemerTaslari(k.alt(s*x,ky+by,(z0+z1)/2,pi/2),m.mermer,kirmizi,{w:L-.6,h:yk*.96,kalin:.32,derin:.52,n:13});
    }
    k.box(m.mermer,0,ky+by+2.6,z1+.02,12.6,.16,.72,0,0,0,{yatay:true,pah:.03});for(const s of [-1,1])k.box(m.mermer,s*6.02,ky+by+2.6,(z0+z1)/2,.62,.16,3.6,0,0,0,{pah:.03});
    k.box(m.kursun,0,ky+by+2.72,(z0+z1)/2,12.3,.08,3.7);
    // Taç kapı: mermer çerçeve, kitabe, kemer
    for(const s of [-1,1]){k.box(m.mermer,s*1.32,ky+1.75,z0+.12,.42,3.5,.34,0,0,0,{pah:.03});k.batch(serit(s<0?[[-1.0,0],[-1.0,2.6]]:[[1.0,2.6],[1.0,0]],.13,0,.52),m.altin,0,ky+.15,z0+.05);
      k.box(m.kapiAhsap,s*2.75,ky+.42,z0+.32,1.5,.06,.46,0,0,0,{yatay:true});for(const q of [-.6,.6])k.box(m.mermer,s*2.75+q,ky+.2,z0+.32,.12,.4,.4,0,0,0,{pah:.02});}
    k.box(m.mermer,0,ky+3.62,z0+.14,3.1,.3,.4,0,0,0,{yatay:true,pah:.03});
    k.batch(new T.PlaneGeometry(1.95,.365),m.besmele,0,ky+3.2,z0+.07);
    kemerTaslari(k.alt(0,ky+.16+2.16,z0+.04),m.mermer,kirmizi,{w:1.72,h:.62,kalin:.24,derin:.14,n:11});
    k.lamba(0xffa552,16,9,0,ky+3.4,z0+2.0);
    eskide();k.model('brass_diya_lantern',0,ky+2.75,z0+1.9,0,1.8);hep();kandilYer.push([0,ky+2.96,z0+1.9]);
    k.cyl(m.koyuDemir,0,ky+4.3,z0+1.9,.007,.007,1.9,6);
  }

  await nefes();
  // --- Kündekâri kapı kanatları ---
  const menteseler=[-1,1].map(s=>{
    const h=new T.Group();h.position.set(s*.86,Y0,D-.36);k.scene.add(h);
    const p=(g,mat,x,y,z)=>{const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;h.add(o);return o;};
    const sekil=new T.Shape();sekil.moveTo(0,0);sekil.lineTo(-s*.855,0);sekil.lineTo(-s*.855,2.76);sekil.quadraticCurveTo(-s*.25,2.66,0,2.16);sekil.closePath();
    const g=new T.ExtrudeGeometry(sekil,{depth:.07,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:1}),u=g.attributes.uv;
    for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/.86,u.getY(i)/.86);
    p(g,m.kunde,0,0,-.035);
    for(const z of [-.05,.05]){
      p(new T.TorusGeometry(.07,.009,8,28),m.altin,-s*.74,1.08,z);
      p(new T.CylinderGeometry(.03,.034,.03,16),m.altin,-s*.74,1.15,z*.9).rotation.x=pi/2;
      for(const y of [.3,1.6])p(worldBoxGeo(.5,.05,.01,{tile:1}),m.koyuDemir,-s*.27,y,z*.86);
    }
    return h;
  });

  await nefes();
  // --- Minare ---
  {
    const x=8.15,z=5.4,e=k.alt(x,TERAS,z);k.block(x,z,2.3,2.3);
    e.box(tas,0,2.6,0,2.2,5.2,2.2,0,0,0,{pah:.05,tile:3});e.box(m.mermer,0,5.24,0,2.4,.16,2.4,0,0,0,{pah:.03});
    const govde=(r0,r1,y0,y1,seg=16,mat=tas)=>{const g=new T.CylinderGeometry(r1,r0,y1-y0,seg,1),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*r0*2.1,u.getY(i)*(y1-y0)/3);e.batch(g,mat,0,(y0+y1)/2,0);};
    // Üst yarısı bugün yoktur: şerefeden sonrası yıkılıp avluya düşmüştür
    govde(1.5,.86,5.3,6.9,8);govde(.94,.94,6.9,7.1,16,m.mermer);govde(.8,.74,7.1,16.6);
    for(let i=0;i<16;i++){const a=(i+.5)*pi/8;e.batch(new T.CylinderGeometry(.05,.055,9.4,6),m.mermer,Math.sin(a)*.77,11.85,Math.cos(a)*.77);}
    govde(.86,.86,11.7,11.9,16,m.mermer);
    for(let t=0;t<5;t++){const R=.8+t*.115,n=18;govde(R,R+.1,16.6+t*.2,16.8+t*.2,24,m.mermer);for(let i=0;i<n;i++){const a=(i+(t%2)*.5)*2*pi/n;e.batch(new T.ConeGeometry(.11,.22,5),m.mermer,Math.sin(a)*(R+.02),16.66+t*.2,Math.cos(a)*(R+.02),pi);}}
    govde(1.42,1.42,17.6,17.76,32,m.mermer);
    for(let i=0;i<24;i++){const a=i*pi/12;if(i>13&&i!==17)eskide();e.torna(m.mermer,Math.sin(a)*1.33,17.76,Math.cos(a)*1.33,[[0,0],[.04,0],[.026,.2],[.05,.42],[.026,.64],[.04,.82],[0,.82]],8);}
    eskide();e.batch(new T.TorusGeometry(1.33,.055,8,48),m.mermer,0,18.6,0,pi/2);
    govde(.62,.58,17.7,22.0);govde(.7,.7,21.9,22.1,16,m.mermer);
    e.batch(new T.ConeGeometry(.78,4.4,20,1),m.kursun,0,24.3,0);alem(e,0,26.4,0,1.1);
    bugun();e.batch(new T.TorusGeometry(1.33,.055,8,28,pi*1.12),m.mermer,0,18.6,0,pi/2,0,0);
    {const g=new T.CylinderGeometry(.6,.62,2.6,40,18,true),p=g.attributes.position,x=g.index.array,kalan=[],u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*1.3,u.getY(i)*.87);
      const ust=a=>.35+.55*Math.sin(a+.6)+.22*Math.sin(a*3)+.12*Math.sin(a*7);
      for(let i=0;i<x.length;i+=3){const a=Math.atan2(p.getZ(x[i])+p.getZ(x[i+1])+p.getZ(x[i+2]),p.getX(x[i])+p.getX(x[i+1])+p.getX(x[i+2]));if((p.getY(x[i])+p.getY(x[i+1])+p.getY(x[i+2]))/3<ust(a))kalan.push(x[i],x[i+1],x[i+2]);}
      g.setIndex(kalan);e.batch(g.clone(),tas,0,18.95,0);for(let i=0;i<kalan.length;i+=3){const t=kalan[i];kalan[i]=kalan[i+1];kalan[i+1]=t;}g.setIndex(kalan);g.scale(.8,1,.8);g.computeVertexNormals();e.batch(g,m.komurTas,0,18.95,0);
      for(let i=0;i<26;i++){const a=i*pi/13;e.tas(tas,Math.cos(a)*.54,18.97+ust(a),Math.sin(a)*.54,.13+r()*.07,.1+r()*.08,.12,r()*6);}}
    // Avluya düşen külah ve gövde taşları
    {const q=k.alt(6.7,TERAS,8.7,.7),g=new T.ConeGeometry(.78,3.4,20,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),y=p.getY(i),c=p.getZ(i),v=1-.22*Math.max(0,Math.sin(Math.atan2(c,a)*2+y));p.setXYZ(i,a*v,y,c*v);}g.computeVertexNormals();q.batch(g,m.kursun,0,.5,0,.1,0,pi/2-.2);
      for(let i=0;i<46;i++){const s=.12+r()*.26,a=r()*6.28,u=Math.sqrt(r())*2.0;q.tas(i%4?tas:m.mermer,Math.cos(a)*u-.4,s*.36,Math.sin(a)*u*.7,s*1.25,s*.75,s,r()*6);}k.block(6.9,8.9,2.6,1.5);}
    hep();
    for(let i=0;i<20;i++){const a=i*pi/10;kandilYer.push([x+Math.sin(a)*1.45,TERAS+18.62,z+Math.cos(a)*1.45]);}
    e.lamba(0xffa04c,14,9,0,19.4,1.9);
    e.box(m.kapiAhsap,0,1.05,1.12,.76,1.9,.06);
  }
  await nefes();
  // --- Avlu duvarı, taç kapı, şadırvan, musalla taşı ---
  const avluDuvar=(x,z,w,d)=>{
    const uz=Math.max(w,d),yat=w>d;
    k.box(tas,x,TERAS+.5,z,w,1.1,d,0,0,0,{pah:.03});k.box(m.mermer,x,TERAS+1.1,z,w+.12*(yat?0:1),.12,d+.12*(yat?1:0),0,0,0,{yatay:yat,pah:.025});k.block(x,z,w,d);
    for(let i=0;i<=Math.round(uz/2.6);i++){const t=-uz/2+i*uz/Math.round(uz/2.6),px=x+(yat?t:0),pz=z+(yat?0:t);
      k.box(tas,px,TERAS+.95,pz,.5,2.0,.5,0,0,0,{pah:.03});k.box(m.mermer,px,TERAS+2.0,pz,.6,.12,.6,0,0,0,{pah:.03});k.batch(new T.ConeGeometry(.36,.3,4),m.mermer,px,TERAS+2.2,pz,0,pi/4);}
    const n=Math.floor(uz/.17);for(let i=0;i<n;i++){const t=-uz/2+(i+.5)*uz/n;k.cyl(m.koyuDemir,x+(yat?t:0),TERAS+1.5,z+(yat?0:t),.0095,.0095,.76,6);}
    for(const y of [1.3,1.84])k.box(m.koyuDemir,x,TERAS+y,z,yat?w:.035,.03,yat?.035:d,0,0,0,{pah:0});
  };
  avluDuvar(-6.4,16.6,7.2,.4);avluDuvar(6.4,16.6,7.2,.4);
  avluDuvar(-10,11.6,.4,9.7);avluDuvar(10,11.6,.4,9.7);
  for(const s of [-1,1])k.block(s*8.3,D+.4,3.5,.4),k.box(tas,s*8.2,TERAS+1.0,D+.2,3.6,2.1,.4,0,0,0,{pah:.03}),k.box(m.mermer,s*8.2,TERAS+2.1,D+.2,3.7,.12,.52,0,0,0,{yatay:true,pah:.025});
  {
    const e=k.alt(0,TERAS,16.6);
    for(const s of [-1,1]){e.box(tas,s*2.2,1.75,0,1.2,3.5,.8,0,0,0,{pah:.04});k.block(s*2.2,16.6,1.2,.8);e.box(m.mermer,s*2.2,2.3,0,1.3,.14,.9,0,0,0,{pah:.03});}
    const g=new T.ExtrudeGeometry(new T.Shape([[-2.8,0],...sivri(3.2,1.5,20,0,0),[2.8,0],[2.8,2.0],[-2.8,2.0]].map(p=>new T.Vector2(...p))),{depth:.7,bevelEnabled:false}),u=g.attributes.uv;
    for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/3,u.getY(i)/3);
    e.batch(g,tas,0,2.37,-.35);kemerTaslari(e.alt(0,2.37,0),m.mermer,kirmizi,{w:3.2,h:1.5,kalin:.36,derin:.84,n:15});
    e.box(m.mermer,0,4.42,0,5.9,.16,1.0,0,0,0,{yatay:true,pah:.03});e.box(m.kursun,0,4.6,0,5.4,.22,.7,0,0,0,{yatay:true,pah:.06});
    alem(e,0,4.7,0,.62);
    eskide();for(const s of [-1,1]){e.model('wooden_lantern_01',s*2.2,2.38,.62,s*.3,1.15);kandilYer.push([s*2.2,TERAS+2.56,17.22]);}
    e.lamba(0xffa04a,15,9.5,0,2.3,1.4);hep();
  }
  const suMat=registerMat(new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uTime:uniforms.uTime},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uTime;varying vec2 vUv;void main(){float a=.5+.5*sin(vUv.x*19.+sin(vUv.y*7.+uTime*9.)*1.6);float b=.5+.5*sin(vUv.y*31.+uTime*27.+vUv.x*11.);
      float k=smoothstep(0.,.25,vUv.x)*smoothstep(1.,.75,vUv.x);gl_FragColor=vec4(mix(vec3(.13,.2,.25),vec3(.62,.74,.84),a*b),k*(.22+.42*a*b));}`}));
  {
    const x=5.3,z=12.4,e=k.alt(x,TERAS,z);k.block(x,z,2.5,2.5);
    e.batch(new T.CylinderGeometry(2.05,2.1,.14,8),m.mermer,0,.06,0,0,pi/8);
    const pr=[[0,.12],[1.12,.12],[1.14,.22],[1.0,.3],[1.0,1.0],[1.1,1.08],[1.12,1.2],[.98,1.2],[.96,1.05],[0,1.05]];
    e.batch(new T.LatheGeometry(pr.map(p=>new T.Vector2(...p)),8,pi/8).toNonIndexed(),m.mermer);
    eskide();e.mesh(new T.CircleGeometry(.97,24).rotateX(-pi/2),m.su,0,1.1,0);bugun();e.batch(new T.CircleGeometry(.98,24),m.yaprakli,0,.93,0,-pi/2);hep();
    e.torna(m.mermer,0,1.05,0,[[0,0],[.16,0],[.12,.2],[.09,.5],[.34,.62],[.36,.68],[.05,.66],[.06,.86],[0,.9]],20);
    for(let i=0;i<8;i++){
      const a=(i+.5)*pi/4,q=e.alt(Math.sin(a)*.98,0,Math.cos(a)*.98,a);
      q.batch(duvarYuzu([[-.3,.36],[.3,.36],[.3,.78],...sivri(.6,.28,10,0,.7).reverse()],[],1),m.cini,0,0,.035);
      q.cyl(m.altin,0,.76,.1,.016,.02,.16,10,pi/2);q.box(m.altin,0,.8,.15,.07,.02,.02);
      q.box(m.mermer,0,.17,.46,.46,.34,.3,0,0,0,{pah:.03});
      if(i%3===0){eskide();const s2=q.mesh(new T.PlaneGeometry(.045,.68,1,6),suMat,0,.4,.18);s2.renderOrder=4;hep();}
      if([2,3,6].includes(i))eskide();const b=i*pi/4;e.box(ahsap,Math.sin(b)*1.92,1.45,Math.cos(b)*1.92,.14,2.7,.14,0,b);
      for(const s of [-1,1])e.box(ahsap,Math.sin(b)*1.9+Math.cos(b)*s*.3,2.5,Math.cos(b)*1.9-Math.sin(b)*s*.3,.07,.7,.08,0,b,0);
      e.box(ahsap,Math.sin(a)*1.78,2.82,Math.cos(a)*1.78,1.52,.16,.12,0,a,0,{yatay:true});hep();
    }
    // Saçak bugün yarı yarıya çökmüş, bir yanı havuzun üstüne inmiş
    bugun();{const g=new T.ConeGeometry(2.66,1.35,8,6,true,0,pi*1.25);e.batch(g.clone(),m.kursun,0,3.62,0,.06,pi/8,.05);const x=g.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t;}g.computeVertexNormals();e.batch(g,ahsap,0,3.58,0,.06,pi/8,.05);}
    for(const [a,b] of [[[1.9,2.9,.4],[1.1,1.2,1.5]],[[.2,3.1,-.6],[2.4,.1,-.9]],[[-.3,3.0,1.9],[1.6,.1,2.3]]])egik(e,ahsap,a,b,.11,.1);
    dokuntu(e,m,1.6,.6,1.0,{y:.05,n:30,tohum:66});otlar(e,0,0,4.6,4.6,16,{tohum:67});eskide();
    e.batch(new T.CylinderGeometry(2.55,2.6,.1,8),ahsap,0,2.93,0,0,pi/8);
    e.batch(new T.ConeGeometry(2.66,1.35,8,1),m.kursun,0,3.66,0,0,pi/8);alem(e,0,4.3,0,.6);
    e.lamba(0xffa552,9,7,0,2.45,0);e.model('brass_diya_lantern',0,2.05,0,0,1.5);hep();kandilYer.push([x,TERAS+2.22,z]);
  }
  {const e=k.alt(-6.4,TERAS,11.4,.03);k.block(-6.4,11.4,2.3,.9);e.box(m.mermer,0,.88,0,2.3,.16,.84,0,0,0,{pah:.03});for(const s of [-1,1])e.box(m.mermer,s*.78,.4,0,.3,.8,.62,0,0,0,{pah:.03});}
  eskide();k.model('wooden_bucket_01',3.55,TERAS+.0,13.3,1,1);k.model('watering_can_metal_01',-8.9,TERAS,8.0,2,1);k.model('painted_wooden_bench',-9.1,TERAS,12.6,pi/2,1,{renk:0x8a7a66});
  bugun();k.model('painted_wooden_bench',-8.9,TERAS+.3,12.6,pi/2+.3,1,{renk:0x6d6152,rx:1.5});k.block(-9.1,12.6,.8,1.6);k.model('watering_can_metal_01',-7.9,TERAS+.12,8.3,2,1,{rz:1.5,renk:0x7a5a44});
  otlar(k,-5,12.2,8,6.6,36,{y:TERAS-.02,tohum:68});otlar(k,1,14.4,4,3.4,14,{y:TERAS-.02,tohum:69});otlar(k,0,8,9,2.4,16,{y:TERAS-.02,tohum:70,s:.8});
  dokuntu(k,m,-3.8,8.0,1.0,{y:TERAS,n:40,tohum:71});hep();
  doga.sarmasik(k,-9.76,TERAS,12.4,pi/2,5,1.7,.8);doga.sarmasik(k,-D-.02,.1,-1,-pi/2,5,5,.55);doga.sarmasik(k,D+.02,.1,-3.4,pi/2,3.6,4.4,.55);

  await nefes();
  // Bütün kandiller tek alev ve tek hale çizimi
  {
    const n=new T.InstancedMesh(damla.scale(1.5,1.55,1.5),alevMat,kandilYer.length);
    kandilYer.forEach(([x,y,z],i)=>n.setMatrixAt(i,M.makeTranslation(x,y-.05,z)));
    n.computeBoundingSphere();scene.add(n);yasam.gorunur(n);yasam.gorunur(hale);
    hale.geometry.setAttribute('position',new T.Float32BufferAttribute(kandilYer.flatMap(([x,y,z])=>[x,y-.01,z]),3));
  }

  await nefes();
  // --- Harim ışıkları ---
  const ev={...oda,erim:9};
  const isik=[k.lamba(0xffb566,34,14,0,Y0+2.7,0,ev),k.lamba(0xffb972,15,11,0,Y0+5.9,0,ev),k.lamba(0xffa650,9,6.5,0,Y0+2.2,-A+1.5,ev),k.lamba(0xffb060,8,7,0,Y0+2.1,4.2,ev)];
  const guc=isik.map(l=>l.intensity);

  let acik=false,bitisSesi=null,yanik=true;
  await nefes();
  return {
    kanatlar:menteseler,
    setDoorOpen(v){acik=Boolean(v);menteseler.forEach((h,i)=>{h.rotation.y=acik?(i?1:-1)*pi*.56:0;});},
    update(t,dt){
      fitil.value=t;
      const hedef=acik?pi*.56:0;let fark=0;
      menteseler.forEach((h,i)=>{const s=i?1:-1;h.rotation.y=T.MathUtils.damp(h.rotation.y,s*hedef,4.2,dt);fark=Math.max(fark,Math.abs(h.rotation.y-s*hedef));});
      if(bitisSesi&&fark<.02){bitisSesi();bitisSesi=null;}
      const n=1+.028*Math.sin(t*5.1)+.02*Math.sin(t*11.3);
      isik.forEach((l,i)=>{l.intensity=T.MathUtils.damp(l.intensity,guc[i]*(yanik||i===2?1:.05)*n,3,dt);});
      for(const a of alevler)a.visible=yasam.v>.5;
    },
    freeDoor:(x,z)=>!(Math.abs(menteseler[1].rotation.y)<1.1&&Math.abs(x)<1.1&&z>D-.78&&z<D-.02),
    interactables:[
      {id:'cami-kapi',pos:new T.Vector3(0,Y0+1.3,D-.36),maxDist:2.9,minDot:.55,getLabel:()=>acik?'E &ensp; Cami kapısını kapat':'E &ensp; Cami kapısını aç',
        onUse:({ses,ui})=>{acik=!acik;if(acik){ses('kapi-ac');ui.gozlemGoster('Ağır ceviz kanatlar usulca açıldı. Ayakkabılarını eşikte bıraktın.');}bitisSesi=()=>ses(acik?'kapi-acildi':'kapi-kapa');}},
      {id:'cami-defter',pos:new T.Vector3(-4.2,Y0+1.4,-3.45),maxDist:2.5,minDot:.66,getLabel:()=>'E &ensp; Kürsüdeki sela defterini incele',onUse:({ui})=>ui.belgeAc('cami-defter')},
      {id:'cami-mihrap',pos:new T.Vector3(0,Y0+1.6,-A),maxDist:2.9,minDot:.74,getLabel:()=>'E &ensp; Mihraba bak',onUse:({ui})=>ui.gozlemGoster('Çinilerden yedisi sonradan değiştirilmiş. Arkalarındaki harç hâlâ is kokuyor.')},
      {id:'cami-minber',pos:new T.Vector3(3.1,Y0+1.5,-1.3),maxDist:2.4,minDot:.72,getLabel:()=>'E &ensp; Minberin kapağını yokla',onUse:({ui,ses})=>{ses('tahta');ui.gozlemGoster('Alt dolapta güve yemiş bir battaniye ve taş kesmiş ekmek var. İmam burada birini saklamış.');}},
      {id:'cami-kandil',enabled:()=>yasam.v>.5,pos:new T.Vector3(0,Y0+1.9,1.6),maxDist:2.2,minDot:.78,getLabel:()=>yanik?'E &ensp; Top kandili söndür':'E &ensp; Top kandili yak',onUse:({ses})=>{yanik=!yanik;alevMat.color.setRGB(...(yanik?[4.2,2.3,.72]:[.06,.04,.03]));hale.visible=yanik;ses('dugme');}},
      {id:'cami-saat',pos:new T.Vector3(4.8,Y0+1.5,2.4),maxDist:2.2,minDot:.72,getLabel:()=>'E &ensp; Ayaklı saate bak',onUse:({ui})=>ui.gozlemGoster('Sarkacı durmuş. Kapağının içine tebeşirle yazılmış: “Yatsıdan sonra kapı sürgülü. 22 I 1936.”')},
      {id:'cami-sadirvan',pos:new T.Vector3(4.3,TERAS+.9,12.4),maxDist:2.6,minDot:.62,getLabel:()=>'E &ensp; Şadırvanın musluğunu çevir',onUse:({ui,ses})=>{ses('dugme');ui.gozlemGoster('Musluk kupkuru döndü. Havuzun dibinde çürümüş yaprak var.');}},
      {id:'cami-musalla',pos:new T.Vector3(-6.4,TERAS+.9,11.4),maxDist:2.5,minDot:.66,getLabel:()=>'E &ensp; Musalla taşına bak',onUse:({ui})=>ui.gozlemGoster('Taşı yosun tutmuş. Kenarında ipe dizili yedi fındık duruyor, hepsi çürük.')}
    ]
  };
}
