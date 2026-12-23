import * as T from 'three';

// Alaturka kiremit. Taranmış dokuda 2,5 m'de 21 oluk var; kabartma geometrisi olukları birebir izler.
const KARO=2.5,ADIM=KARO/21;
/** Saçaktan mahyaya bir çatı yüzü. en: saçak boyu, ust: tepe boyu, egim: rad, boy: eğim boyunca uzunluk, sira: kiremit sırası aralığı. */
export function kiremitYuzey(en,ust,boy,egim,kayma=0,sira=.62){
  const nx=Math.round(en/ADIM)*4,ny=Math.max(3,Math.round(boy/sira)),pos=[],uv=[],idx=[];
  const s=Math.sin(egim),c=Math.cos(egim);
  for(let j=0;j<=ny;j++){
    const v=j/ny*boy,sinir=(en+(ust-en)*j/ny)/2;
    for(let i=0;i<=nx;i++){
      const ham=-en/2+i/nx*en,x=Math.max(-sinir,Math.min(sinir,ham));
      const oluk=.023*(.5-.5*Math.cos((x+kayma)/ADIM*Math.PI*2))+.012*Math.sin(x*1.7+v*2.1);
      pos.push(x,v*s+oluk*c,-v*c+oluk*s);uv.push((x+kayma)/KARO,v/KARO);
      if(i&&j){const k=j*(nx+1)+i;idx.push(k-nx-2,k-nx-1,k-1,k-1,k-nx-1,k);}
    }
  }
  // Saçak ucu: kiremit kalınlığı aşağıdan görünür
  const alt=pos.length/3;
  for(let i=0;i<=nx;i++){
    pos.push(pos[3*i],pos[3*i+1]-.034,pos[3*i+2]-.004);uv.push(uv[2*i],uv[2*i+1]-.018);
    if(i)idx.push(alt+i-1,alt+i,i-1,i-1,alt+i,i);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  return g;
}
export function catiAtolyesi({mats}){
  const pi=Math.PI;
  function mahya(kit,a,b){ // sırt kiremitleri: birbirine binen yarım silindirler
    const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B),yon=B.clone().sub(A).normalize(),n=Math.max(1,Math.round(L/.33));
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),yon);
    for(let i=0;i<n;i++){
      const g=new T.CylinderGeometry(.088,.112,L/n*1.13,8,1);
      g.applyQuaternion(q);
      const u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,(u.getX(k)*.4+i*.37)/2.5,(u.getY(k)*.33+i*.61)/2.5);
      const p=A.clone().addScaledVector(yon,L*(i+.5)/n);
      kit.batch(g,mats.kiremit,p.x,p.y,p.z);
    }
  }
  /** Kırma çatı (dört yüzlü). w: x boyu, d: z boyu. */
  function kirma(kit,x,y,z,w,d,{sacak=.72,egim=.46,ahsap=mats.kirisAhsap}={}){
    const W=w+2*sacak,D=d+2*sacak,uzunX=W>=D,kisa=Math.min(W,D),sirt=Math.abs(W-D),t=Math.tan(egim),boy=kisa/2/Math.cos(egim),h=kisa/2*t;
    for(const [ry,en,ust,uz] of [[0,W,uzunX?sirt:0,D/2],[pi,W,uzunX?sirt:0,D/2],[pi/2,D,uzunX?0:sirt,W/2],[-pi/2,D,uzunX?0:sirt,W/2]]){
      const g=kiremitYuzey(en,ust,boy,egim,ry);
      g.translate(0,0,uz);g.rotateY(ry);
      kit.batch(g,mats.kiremit,x,y,z);
    }
    const rx=uzunX?sirt/2:0,rz=uzunX?0:sirt/2;
    if(sirt>.2)mahya(kit,[x-rx,y+h+.035,z-rz],[x+rx,y+h+.035,z+rz]);
    for(const sx of [-1,1])for(const sz of [-1,1])mahya(kit,[x+sx*W/2*.985,y+.05,z+sz*D/2*.985],[x+sx*rx,y+h+.03,z+sz*rz]);
    // Ahşap saçak tavanı ve alın tahtası
    for(const s of [-1,1]){
      kit.box(ahsap,x,y-.045,z+s*(D/2-sacak/2-.03),W-.08,.035,sacak+.06,0,0,0,{yatay:true});
      kit.box(ahsap,x+s*(W/2-sacak/2-.03),y-.045,z,sacak+.06,.035,D-.08);
      kit.box(ahsap,x,y-.03,z+s*(D/2-.05),W-.04,.13,.035,0,0,0,{yatay:true});
      kit.box(ahsap,x+s*(W/2-.05),y-.03,z,.035,.13,D-.04,0,0,0,{yatay:true});
    }
    return h;
  }
  /** Beşik çatı: mahya z boyunca. */
  function besik(kit,x,y,z,w,d,{sacak=.5,egim=.5,on=.48}={}){
    const yari=w/2+sacak,boy=yari/Math.cos(egim),h=yari*Math.tan(egim),L=d+2*on,dus=sacak*Math.tan(egim);
    for(const s of [-1,1]){
      const g=kiremitYuzey(L,L,boy,egim,s*3);
      g.translate(0,0,yari);g.rotateY(s*pi/2);
      kit.batch(g,mats.kiremit,x,y-dus+.05,z);
    }
    mahya(kit,[x,y+h-dus+.09,z-L/2],[x,y+h-dus+.09,z+L/2]);
    return h-dus;
  }
  return {kirma,besik,mahya,yuzey:kiremitYuzey};
}
