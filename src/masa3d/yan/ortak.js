import * as T from 'three';

// Yan masanın elle kurulan aletleri için ortak küçük parçalar: yuvarlatılmış gövde, düğme, yazılı yüz.
export const pi=Math.PI,YAZI='"Courier Prime","Courier New",monospace';

/** Köşeleri yuvarlak gövde: ön yüzü xy düzleminde, tabanı y=0, arkası -z'ye uzanır. */
export function govde(w,h,d,r,{alt=.012,pah=.006,tile=1.3}={}){
  const s=new T.Shape(),x=w/2-pah,y0=pah,y1=h-pah;
  s.moveTo(-x+alt,y0);s.lineTo(x-alt,y0);s.quadraticCurveTo(x,y0,x,y0+alt);s.lineTo(x,y1-r);s.quadraticCurveTo(x,y1,x-r,y1);s.lineTo(-x+r,y1);s.quadraticCurveTo(-x,y1,-x,y1-r);s.lineTo(-x,y0+alt);s.quadraticCurveTo(-x,y0,-x+alt,y0);
  const g=new T.ExtrudeGeometry(s,{depth:d-2*pah,bevelEnabled:true,bevelSize:pah,bevelThickness:pah,bevelSegments:4,curveSegments:14});g.translate(0,0,-d+pah);
  const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*tile,u.getY(i)*tile);
  return g;
}

/** Tuvale çizilen yüz: {t,c,q,ciz}. ciz() yeniden boyar. */
export function tuvalYuz(registerTex,w,h,boya){
  const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d',{willReadFrequently:true}),t=registerTex(new T.CanvasTexture(c),true);
  t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.anisotropy=16;const o={c,q,t,ciz(...a){boya(q,w,h,...a);t.needsUpdate=true;}};return o;
}
export const sigan=(q,yazi,w,boy,en=9,kalin=700)=>{do q.font=`${kalin} ${boy}px ${YAZI}`;while(q.measureText(yazi).width>w&&--boy>en);return boy;};

/** Çevrilen düğme: ekseni +z. deger 0..1 → -140°..140° */
export function cevirme(m,isaretM,r,{pul=null}={}){
  const g=new T.Group(),n=new T.LatheGeometry([[0,0],[r*1.12,0],[r*1.12,r*.16],[r*.98,r*.24],[r*.90,r*.82],[r*.78,r*.98],[r*.55,r*1.03],[0,r*1.0]].map(a=>new T.Vector2(...a)),40);
  n.rotateX(pi/2);const o=new T.Mesh(n,m);o.castShadow=o.receiveShadow=true;g.add(o);
  for(let i=0;i<20;i++){const a=i/20*2*pi,t=new T.Mesh(new T.CylinderGeometry(r*.045,r*.045,r*.56,5),m);t.rotation.x=pi/2;t.position.set(Math.cos(a)*r*.94,Math.sin(a)*r*.94,r*.50);g.add(t);}
  if(pul){const p=new T.Mesh(new T.CylinderGeometry(r*.50,r*.50,r*.05,28),pul);p.rotation.x=pi/2;p.position.z=r*1.03;g.add(p);}
  const i=new T.Mesh(new T.BoxGeometry(r*.11,r*.50,r*.06),isaretM);i.position.set(0,r*.56,r*1.02);g.add(i);
  return {g,don(v){g.rotation.z=-(v-.5)*2*2.44;}};
}

/** İnce belli bardakta çay: tabak, cam, kaşık. grup: cam ve çayın asıldığı öğe (kit k ile aynı yerel düzende) */
export function cayKur({k,lib,grup,x,z,y=0}){
  const {mats:m,registerMat}=lib,porselen=registerMat(new T.MeshStandardMaterial({color:0xb9b2a0,roughness:.3})),
    cam=registerMat(new T.MeshPhysicalMaterial({color:0x9fb8ae,transparent:true,opacity:.13,roughness:.05,clearcoat:1,envMapIntensity:1.5,depthWrite:false})),cay=registerMat(new T.MeshPhysicalMaterial({color:0x5a1503,roughness:.08,clearcoat:1,emissive:0x5a1602,emissiveIntensity:.35}));
  k.torna(porselen,x,y,z,[[0,.004],[.030,.004],[.046,.010],[.052,.014],[.051,.016],[.030,.007],[0,.007]],36);
  const t=(mt,kes,o)=>{const g=new T.Mesh(new T.LatheGeometry(kes.map(a=>new T.Vector2(...a)),32),mt);g.position.set(x,y+.007,z);g.renderOrder=o;grup.add(g);};
  t(cay,[[0,.004],[.019,.004],[.0215,.016],[.0165,.038],[.0195,.060],[0,.060]],3);t(cam,[[0,0],[.021,0],[.0235,.014],[.0185,.038],[.0225,.066],[.0245,.078],[.0235,.078]],4);
  k.alt(x+.036,y+.014,z+.012,.7).cyl(m.bronz,0,0,0,.0016,.0016,.085,8,0,0,pi/2);
}
