import * as T from 'three';
import {zar} from '../geometri.js';

// Taşla kırılan pencere camı. Sağlam göz, çatlak kenar ve içeri savrulan parçalar; hepsi zamanın işlevidir, film geri sarılabilir.
const G=9.8;
const geo=(p,n,uv)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(n)g.setAttribute('normal',new T.Float32BufferAttribute(n,3));else g.computeVertexNormals();g.setAttribute('uv',new T.Float32BufferAttribute(uv??p.filter((_,i)=>i%3<2),2));return g;};

/** gozler: [x,y,en,boy,vuruş anı|null,vuruşun yeri (−.5..+.5)×2]. z: camın düzlemi; parçalar +z'ye (odaya) düşer. taban: döşeme yüksekliği */
export function kirilanCam({set,registerMat,gozler,z=-.02,taban=.02}){
  const r=zar(77),cam=registerMat(new T.MeshPhysicalMaterial({color:0x9fb4b8,roughness:.06,metalness:0,transparent:true,opacity:.13,envMapIntensity:1.6,depthWrite:false})),
    parca=registerMat(new T.MeshPhysicalMaterial({color:0x8ba3a6,roughness:.08,metalness:0,transparent:true,opacity:.30,side:T.DoubleSide,envMapIntensity:2.2,depthWrite:false})),
    kenar=registerMat(new T.MeshStandardMaterial({color:0xe8f4f4,roughness:.3,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false}));
  parca.forceSinglePass=kenar.forceSinglePass=true;
  const liste=gozler.map(([x,y,en,boy,an,vx=0,vy=0])=>{
    const saglam=new T.Mesh(new T.PlaneGeometry(en,boy),cam);saglam.position.set(x,y,z);saglam.renderOrder=3;set.add(saglam);
    if(an===null||an===undefined)return {saglam};
    // Vuruştan çıkan ışınlar camı dilimler; dışta kalanlar çerçevede dişli kenar olur
    const n=13,cx=vx*en,cy=vy*boy,dis=[],ic=[];
    for(let i=0;i<n;i++){
      const a=(i+.7*(r()-.5))/n*2*Math.PI,c=Math.cos(a),s=Math.sin(a),u=Math.min(((c>0?en/2:-en/2)-cx)/(c||1e-6),((s>0?boy/2:-boy/2)-cy)/(s||1e-6));
      dis.push([cx+c*u,cy+s*u]);const k=(.42+.5*r())*u;ic.push([cx+c*k,cy+s*k]);
    }
    const p=[],cz=[],ucan=[];
    const ucgen=(a,b,c)=>p.push(...a,0,...b,0,...c,0),cizgi=(a,b,w=.0016)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*w,ny=dx/l*w;cz.push(a[0]+nx,a[1]+ny,.001,a[0]-nx,a[1]-ny,.001,b[0],b[1],.001);};
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      if(r()<.74){ucgen(ic[i],dis[i],dis[j]);if(r()<.6)ucgen(ic[i],dis[j],[(ic[j][0]*.6+dis[j][0]*.4),(ic[j][1]*.6+dis[j][1]*.4)]);cizgi(ic[i],dis[i]);cizgi(ic[i],dis[j]);}
      else ucan.push([ic[i],dis[i],dis[j]]);
      const m=[(ic[i][0]+ic[j][0]+cx)/3,(ic[i][1]+ic[j][1]+cy)/3];
      ucan.push([[cx,cy],ic[i],m],[[cx,cy],m,ic[j]],[m,ic[i],ic[j]]);
    }
    const kirik=new T.Group();kirik.position.set(x,y,z);kirik.add(new T.Mesh(geo(p),parca),new T.Mesh(geo(cz),kenar));kirik.traverse(o=>{o.renderOrder=3;});set.add(kirik);
    // Küçük kıymıklar da savrulur
    for(let i=0;i<46;i++){const a=r()*6.283,k=r()*.8,b=.008+.02*r(),qx=cx+Math.cos(a)*k*en*.4,qy=cy+Math.sin(a)*k*boy*.4,w=r()*6.283;ucan.push([[qx+b*Math.cos(w),qy+b*Math.sin(w)],[qx+b*Math.cos(w+2),qy+b*Math.sin(w+2)],[qx+b*.7*Math.cos(w+4),qy+b*.7*Math.sin(w+4)]]);}
    // İri dilimler havada ufalanır
    const bol=([a,b,c],n)=>{const o=(p,q)=>[(p[0]+q[0])/2+(r()-.5)*.02,(p[1]+q[1])/2+(r()-.5)*.02],d=o(a,b),f=o(b,c),h=o(c,a);return n?[[a,d,h],[d,b,f],[h,f,c],[d,f,h]].flatMap(k=>bol(k,n-1)):[[a,b,c]];};
    const parcalar=ucan.flatMap(k=>{const en2=Math.max(Math.hypot(k[0][0]-k[1][0],k[0][1]-k[1][1]),Math.hypot(k[1][0]-k[2][0],k[1][1]-k[2][1]));return bol(k,en2>.24?2:en2>.1?1:0);}).map(k=>{
      const m=[(k[0][0]+k[1][0]+k[2][0])/3,(k[0][1]+k[1][1]+k[2][1])/3],d=Math.hypot(m[0]-cx,m[1]-cy),h=1.1+3.1*r()/(1+4*d);
      return {k:k.map(q=>new T.Vector3(q[0]-m[0],q[1]-m[1],0)),m:[x+m[0],y+m[1]],v:[(m[0]-cx)*3.2+(r()-.5)*.7,.5+(m[1]-cy)*2+r()*.8,h],e:new T.Vector3(r()-.5,r()-.5,r()-.5).normalize(),w:5+13*r(),yat:r()*6.283};
    });
    const g=geo(new Array(parcalar.length*9).fill(0),new Array(parcalar.length*9).fill(0).map((_,i)=>i%3===2?1:0),new Array(parcalar.length*6).fill(0)),ucusan=new T.Mesh(g,parca);
    ucusan.frustumCulled=false;ucusan.renderOrder=4;set.add(ucusan);
    return {saglam,kirik,ucusan,parcalar,an};
  });
  const q=new T.Quaternion(),yatik=new T.Quaternion(),yere=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2),v=new T.Vector3(),n=new T.Vector3(),Y=new T.Vector3(0,1,0);
  return {
    malzemeler:[cam,parca,kenar],
    guncelle(t){
      for(const l of liste){
        if(!l.kirik)continue;const u=t-l.an,k=u>=0;l.saglam.visible=!k;l.kirik.visible=l.ucusan.visible=k;if(!k)continue;
        const P=l.ucusan.geometry.attributes.position,N=l.ucusan.geometry.attributes.normal;let i=0;
        for(const a of l.parcalar){
          const y0=a.m[1]-taban,td=(a.v[1]+Math.sqrt(a.v[1]**2+2*G*y0))/G,s=Math.min(u,td),kay=u>td?.10*(1-Math.exp(-(u-td)*6)):0; // yere değince biraz kayar
          q.setFromAxisAngle(a.e,a.w*s);if(u>td){yatik.setFromAxisAngle(Y,a.yat).multiply(yere);q.slerp(yatik,Math.min(1,(u-td)*9));}
          n.set(0,0,1).applyQuaternion(q);
          for(const b of a.k){v.copy(b).applyQuaternion(q);P.setXYZ(i,a.m[0]+a.v[0]*s+v.x,Math.max(taban,a.m[1]+a.v[1]*s-G/2*s*s+v.y),-.02+a.v[2]*(s+kay)+v.z);N.setXYZ(i,n.x,n.y,n.z);i++;}
        }
        P.needsUpdate=N.needsUpdate=true;
      }
    }
  };
}
