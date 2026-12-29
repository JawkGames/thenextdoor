import * as T from 'three';

// Gerçek pozdaki, giyinik iskelet geometrisini örtünün kendi koordinatlarına al.
// Bir defa hesaplanır; açma animasyonunda tekrar skinning/ray taraması yapılmaz.
export function bedenYuzeyi(yat,aglar){
  // SkinnedMesh.updateMatrixWorld updates bindMatrixInverse as well. Updating only
  // updateWorldMatrix leaves a stale bind transform when the corpse is reparented.
  yat.updateWorldMatrix(true,false);yat.updateMatrixWorld(true);
  const ters=yat.matrixWorld.clone().invert(),p=new T.Vector3(),donus=new T.Matrix4(),kutu=new T.Box3(),yuzler=[];
  for(const ag of aglar){
    const {geometry:g}=ag,konum=g.getAttribute('position');if(!konum)continue;
    ag.updateWorldMatrix(true,false);if(ag.isSkinnedMesh)ag.skeleton.update();
    donus.multiplyMatrices(ters,ag.matrixWorld);const a=new Float32Array(konum.count*3);
    for(let i=0;i<konum.count;i++){ag.getVertexPosition(i,p).applyMatrix4(donus);p.toArray(a,3*i);kutu.expandByPoint(p);}
    yuzler.push({a,index:g.index?.array??null,ag});
  }
  return {kutu,yuzler};
}

// Muhafazakâr üst zarf: bir üçgenin dokunduğu her hücrenin köşesi üçgenin en yüksek
// noktasından yukarıda olur. Böylece ince ayakkabı uçları ve ceket kenarı da kapsanır.
export function ortuYuzeyi({kutu,yuzler},nx=64,nz=96){
  if(kutu.isEmpty())throw new Error('Örtü için beden geometrisi yok');
  const pad=.19,x0=kutu.min.x-pad,x1=kutu.max.x+pad,z0=kutu.min.z-pad,z1=kutu.max.z+pad,dx=(x1-x0)/nx,dz=(z1-z0)/nz,w=nx+1,h=nz+1;
  const taban=new Float32Array(w*h),son=new Float32Array(w*h);
  for(const {a,index} of yuzler){
    const n=index?.length??a.length/3;
    for(let i=0;i+2<n;i+=3){
      const A=3*(index?index[i]:i),B=3*(index?index[i+1]:i+1),C=3*(index?index[i+2]:i+2);
      const u=Math.max(0,Math.floor((Math.min(a[A],a[B],a[C])-x0)/dx)),v=Math.min(nx,Math.ceil((Math.max(a[A],a[B],a[C])-x0)/dx));
      const s=Math.max(0,Math.floor((Math.min(a[A+2],a[B+2],a[C+2])-z0)/dz)),t=Math.min(nz,Math.ceil((Math.max(a[A+2],a[B+2],a[C+2])-z0)/dz));
      const y=Math.max(0,a[A+1],a[B+1],a[C+1])+.018;
      for(let j=s;j<=t;j++)for(let k=u;k<=v;k++)taban[j*w+k]=Math.max(taban[j*w+k],y);
    }
  }
  // Kumaş gövde çevresinden zemine doğru gevşekçe sarkar. Yalnızca dışa doğru
  // yumuşatma: çarpışma zarfından hiçbir noktayı aşağı indirme.
  const rx=Math.ceil(.16/dx),rz=Math.ceil(.16/dz);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    let y=taban[j*w+i];
    for(let b=Math.max(0,j-rz);b<=Math.min(nz,j+rz);b++)for(let c=Math.max(0,i-rx);c<=Math.min(nx,i+rx);c++){
      const d=Math.hypot((c-i)*dx,(b-j)*dz)/.16;if(d>=1)continue;
      y=Math.max(y,taban[b*w+c]*(1-d*d*(3-2*d)));
    }
    const x=x0+i*dx,z=z0+j*dz,k=y/(y+.05);
    son[j*w+i]=Math.max(.009,y)+.005*(1+Math.sin(x*32+z*17))+.005*k*(1+Math.sin(x*17-z*23));
  }
  const yuk=(x,z)=>{const u=T.MathUtils.clamp((x-x0)/dx,0,nx),v=T.MathUtils.clamp((z-z0)/dz,0,nz),i=Math.min(nx-1,Math.floor(u)),j=Math.min(nz-1,Math.floor(v));return T.MathUtils.lerp(T.MathUtils.lerp(son[j*w+i],son[j*w+i+1],u-i),T.MathUtils.lerp(son[(j+1)*w+i],son[(j+1)*w+i+1],u-i),v-j);};
  return {nx,nz,x0,x1,z0,z1,dx,dz,taban,son,yuk};
}

// Cesedin pozu değişmez. Örtünün açılabileceği sınırdaki üçgenleri bir
// kere, kendi dünya pozlarıyla dondur. Çizilecek baş ağları başlangıçta da
// görünürdür (klip düzlemi onları tamamen saklar), böylece ilk tıklama yeni
// bir iskelet, vertex tamponu veya gölge malzemesi yüklemek zorunda kalmaz.
function basAglariniDondur(yat,yuzler,sinir,duzlem){
  const sonuc=[],ters=yat.matrixWorld.clone().invert();
  const a0=new T.Vector3(),a1=new T.Vector3(),n0=new T.Vector3(),M=new T.Matrix4(),N=new T.Matrix3();
  for(const {a,index,ag} of yuzler){
    const g=ag.geometry,m=ag.material,gorunur=ag.visible;
    m.clippingPlanes=[duzlem];m.clipShadows=true;m.needsUpdate=true;
    ag.visible=false;if(!gorunur)continue;
    const pos=g.getAttribute('position'),norm=g.getAttribute('normal'),kimlik=new Map(),iYeni=[],Eski=[];
    const ekle=i=>{if(!kimlik.has(i)){kimlik.set(i,Eski.length);Eski.push(i);}return kimlik.get(i);};
    const adet=index?.length??a.length/3;
    for(let k=0;k+2<adet;k+=3){
      const A=index?index[k]:k,B=index?index[k+1]:k+1,C=index?index[k+2]:k+2;
      if(Math.min(a[A*3+2],a[B*3+2],a[C*3+2])>sinir)continue;
      iYeni.push(ekle(A),ekle(B),ekle(C));
    }
    if(!Eski.length)continue;
    const geo=new T.BufferGeometry(),pYeni=new Float32Array(Eski.length*3),nYeni=new Float32Array(Eski.length*3);
    N.getNormalMatrix(M.multiplyMatrices(ters,ag.matrixWorld));
    for(let k=0;k<Eski.length;k++){
      const i=Eski[k];pYeni.set(a.subarray(i*3,i*3+3),k*3);
      if(!norm)continue;
      n0.fromBufferAttribute(norm,i);
      if(ag.isSkinnedMesh){
        // GPU'daki deri matrisinin doğrultu kısmını aynı ağırlıklarla uygula.
        a0.fromBufferAttribute(pos,i);a1.copy(a0).add(n0);
        ag.applyBoneTransform(i,a0);ag.applyBoneTransform(i,a1);n0.copy(a1).sub(a0);
      }
      n0.applyNormalMatrix(N).toArray(nYeni,k*3);
    }
    geo.setAttribute('position',new T.BufferAttribute(pYeni,3));
    if(norm)geo.setAttribute('normal',new T.BufferAttribute(nYeni,3));
    for(const [ad,oz] of Object.entries(g.attributes)){
      if(!/^uv[0-9]*$|^color$/.test(ad))continue;
      const d=new Float32Array(Eski.length*oz.itemSize);
      for(let k=0;k<Eski.length;k++)for(let j=0;j<oz.itemSize;j++)d[k*oz.itemSize+j]=oz.getComponent(Eski[k],j);
      geo.setAttribute(ad,new T.BufferAttribute(d,oz.itemSize));
    }
    geo.setIndex(iYeni);if(!norm)geo.computeVertexNormals();geo.computeBoundingSphere();
    const bas=new T.Mesh(geo,m);bas.castShadow=ag.castShadow;bas.receiveShadow=ag.receiveShadow;
    bas.name='ortu-bas';yat.add(bas);sonuc.push(bas);
  }
  return sonuc;
}

export function ortuKur(yat,beden,mat){
  const veri=bedenYuzeyi(yat,beden.aglar),v=ortuYuzeyi(veri),{nx,nz,x0,x1,z0,z1,dx,dz,yuk}=v;
  const L=z1-z0,W=x1-x0,g=new T.PlaneGeometry(W,L,nx,nz);g.rotateX(-Math.PI/2);
  const p=g.attributes.position,n=p.count,A=new Float32Array(n*3),B=new Float32Array(n*3),uv=g.attributes.uv;
  const boyun=yat.worldToLocal(beden.boyun.getWorldPosition(new T.Vector3())).z;
  const kat=T.MathUtils.clamp(boyun+.045,veri.kutu.min.z+.22,veri.kutu.min.z+.55);
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const k=j*(nx+1)+i,x=x0+i*dx,z=z0+j*dz;
    A.set([x,yuk(x,z),z],3*k);
    const geri=z<kat?kat+(kat-z)*.19:z,katY=z<kat?.018+.045*Math.sin(Math.PI*(kat-z)/(kat-z0)):0;
    B.set([x,yuk(x,geri)+katY,geri],3*k);uv.setXY(k,uv.getX(k)*W*1.4,uv.getY(k)*L*1.4);
  }
  // İki uç pozun normalleri ve sınırları bir defa hazırlanır. Aradaki
  // şekli WebGL morph target'ı taşır; animasyon döngüsü artık tampon yazmaz,
  // yüz normallerini ya da bounding sphere'i yeniden hesaplamaz.
  p.array.set(A);g.computeVertexNormals();
  const nA=g.getAttribute('normal').array.slice();
  p.array.set(B);g.computeVertexNormals();
  const nB=g.getAttribute('normal').array.slice();
  p.array.set(A);g.getAttribute('normal').array.set(nA);
  g.morphAttributes.position=[new T.BufferAttribute(B,3)];
  g.morphAttributes.normal=[new T.BufferAttribute(nB,3)];
  g.computeBoundingBox();g.computeBoundingSphere();
  const ag=new T.Mesh(g,mat);ag.castShadow=ag.receiveShadow=true;ag.frustumCulled=false;
  const duzlem=new T.Plane(),yerel=new T.Plane(new T.Vector3(0,0,-1),z0);
  // Z her satırda aynı. Maksimum katlanmada bile açılmayacak gövdeyi çizme.
  const satirA=[],satirB=[];
  for(let j=0;j<=nz;j++){const k=3*j*(nx+1)+2;satirA.push(A[k]);satirB.push(B[k]);}
  const basAglar=basAglariniDondur(yat,veri.yuzler,Math.min(...satirB)+.012,duzlem);
  function ac(t){
    t=T.MathUtils.clamp(t,0,1);ag.morphTargetInfluences[0]=t;let kenar=Infinity;
    for(let j=0;j<satirA.length;j++)kenar=Math.min(kenar,T.MathUtils.lerp(satirA[j],satirB[j],t));
    yerel.constant=kenar+.006;duzlem.copy(yerel).applyMatrix4(yat.matrixWorld);
  }
  ac(0);return {ag,ac,basAglar};
}
