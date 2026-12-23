import * as T from 'three';

// Köy evleri tek üreteçten çıkar: taş zemin kat, ahşap karkas üst kat, cumba, kepenk, kırma çatı.
// Yeni ev = köy listesine yeni satır.
const pi=Math.PI;

/** Yüzü +z'ye bakan pencere. (0,0) camın ortasıdır. */
export function pencere(k,m,{w=.84,h=1.36,isik=false,kepenk=0,parmak=false,ahsap=m.pencereAhsap,litMat,saksi=false}){
  k.box(ahsap,0,h/2+.075,.035,w+.34,.15,.17,0,0,0,{tile:1.5,yatay:true});
  k.box(ahsap,0,-h/2-.05,.075,w+.30,.085,.27,.05,0,0,{tile:1.5,yatay:true});
  for(const s of [-1,1])k.box(ahsap,s*(w/2+.045),0,.045,.10,h+.02,.135,0,0,0,{tile:1.5});
  const cam=new T.PlaneGeometry(w,h);
  k.batch(cam,isik?litMat:m.sogukCam,0,0,.018);
  k.box(ahsap,0,0,.04,.042,h,.05,0,0,0,{tile:1.5});
  for(const s of [-1,1]){
    k.box(ahsap,s*(w/2-.022),0,.036,.045,h,.045,0,0,0,{tile:1.5});
    k.box(ahsap,0,s*(h/2-.022),.036,w,.045,.045,0,0,0,{tile:1.5,yatay:true});
  }
  for(let i=1;i<4;i++)k.box(ahsap,0,-h/2+i*h/4,.038,w,.026,.036,0,0,0,{tile:1.5,yatay:true,pah:.004});
  if(parmak){
    for(let i=0;i<5;i++)k.cyl(m.koyuDemir,-w/2+.08+i*(w-.16)/4,0,.10,.0085,.0085,h+.06,7);
    for(const y of [-.3,.05,.4])k.box(m.koyuDemir,0,y*h,.10,w+.04,.026,.012);
  }
  if(kepenk)for(const s of [-1,1]){
    // Menteşe sövede: 0 duvara yaslı (açık), büyüdükçe kapanır.
    const g=w/2+.015,e=k.alt(s*(w/2+.09),0,.10,s>0?-(pi-kepenk)*.2:pi+(pi-kepenk)*.2);
    for(let i=0;i<4;i++)e.box(m.citAhsap,g/8+i*g/4,0,0,g/4-.006,h+.03,.028,0,0,0,{tile:1.5,uOff:i*.31});
    for(const y of [-.36,.36]){
      e.box(m.citAhsap,g/2,y*h,.026,g-.03,.085,.026,0,0,0,{tile:1.5,yatay:true});
      e.box(m.koyuDemir,g*.34,y*h,-.018,g*.66,.032,.008);
    }
    e.cyl(m.koyuDemir,0,-.36*h,0,.013,.013,.1,8);e.cyl(m.koyuDemir,0,.36*h,0,.013,.013,.1,8);
  }
  if(saksi)for(const x of [-.24,.06,.3]){
    k.model('can_rusted',x*w/.84,-h/2-.004,.12,x*9,.82);
  }
}

/** Çift kanatlı, taş söveli köy kapısı. Yüzü +z, eşik ortası (0,0). */
export function kapi(k,m,{w=1.22,h=2.16,ahsap=m.disKapi,tas,sacak=true,cati}){
  for(const s of [-1,1])k.box(tas,s*(w/2+.13),h/2+.1,.03,.26,h+.22,.2,0,0,0,{pah:.022});
  k.box(tas,0,h+.33,.04,w+.66,.26,.24,0,0,0,{pah:.024});
  k.box(m.kirisAhsap,0,h+.155,.05,w+.06,.09,.16,0,0,0,{yatay:true});
  k.box(tas,0,.05,.32,w+.7,.2,.72,0,0,0,{pah:.03});
  k.box(tas,0,-.03,.78,w+1.1,.16,.5,0,0,0,{pah:.03});
  for(const s of [-1,1]){
    const x=s*w/4,g=w/2-.008,y=h/2+.13;
    k.box(ahsap,x,y,.035,g,h-.04,.06,0,0,0,{tile:1.45});
    for(const [py,ph] of [[.24,.36],[.70,.44]])k.box(ahsap,x,.13+h*(py+ph/2-.18+.0),.072,g-.18,h*ph-.1,.028,0,0,0,{tile:1.45,pah:.012});
    for(const sy of [.2,.55,.9])k.box(ahsap,x,.13+h*sy,.076,g-.02,.095,.03,0,0,0,{yatay:true});
    for(const sy of [.2,.9])for(const dx of [-.36,0,.36])k.torna(m.koyuDemir,x+dx*g,.13+h*sy,.095,[[0,-.004],[.017,-.003],[.012,.007],[0,.012]],8);
    k.halka(m.bronz,s*.075,1.12,.125,.048,.0065,0);
    k.torna(m.bronz,s*.075,1.165,.1,[[0,-.01],[.022,-.008],[.016,.012],[0,.018]],12);
  }
  k.box(m.kirisAhsap,.012,h/2+.13,.082,.05,h-.05,.026);
  k.box(m.koyuDemir,.05,1.0,.108,.05,.13,.012);k.box(m.kirisAhsap,.12,1.27,.12,.42,.05,.035,0,0,0,{yatay:true});
  if(sacak){
    for(const s of [-1,1]){
      k.box(m.kirisAhsap,s*(w/2+.2),h+.62,.45,.09,.1,.9);
      k.box(m.kirisAhsap,s*(w/2+.2),h+.32,.34,.08,.78,.08,.82);
    }
    k.box(m.kirisAhsap,0,h+.68,.86,w+.72,.09,.09,0,0,0,{yatay:true});
    k.batch(cati.yuzey(w+.95,w+.95,1.06,.42),m.kiremit,0,h+.74,1.02);
  }
}

/** nefes verilirse kareler arasına bölünür. */
export async function evKur(k,m,{nefes=()=>{},w=6.4,d=5.6,kat=2,tas,siva,cumba=true,aydin=.4,kepenk=true,r,litMat,cati,ahsap=m.kirisAhsap,sarmasik=0,odun=false,sedir=false}){
  const on=d/2,h1=2.75,h2=2.7,tasma=.3,ust=kat===2;
  k.block(0,0,w+.3,d+.4);
  k.box(tas,0,.16,0,w+.22,.36,d+.22,0,0,0,{pah:.03});
  k.box(tas,0,h1/2+.05,0,w,h1,d);
  // Köşe taşları bir uzun bir kısa örülür
  for(const sx of [-1,1])for(const sz of [-1,1])for(let i=0;i<8;i++){
    const uzun=i%2,a=uzun?.5:.27,b=uzun?.27:.5;
    k.box(m.kosetas,sx*(w/2-a/2+.032),.5+i*.295,sz*(d/2-b/2+.032),a,.282,b,0,(r()-.5)*.02,0,{pah:.02,uOff:r()*3,vOff:r()*3});
  }
  for(const y of [1.48,h1+.02])for(const s of [-1,1]){
    k.box(ahsap,0,y,s*(d/2+.012),w+.04,.13,.09,0,0,0,{yatay:true});
    k.box(ahsap,s*(w/2+.012),y,0,.09,.13,d+.04);
  }
  const P=(ox,oy,oz,ry,o)=>pencere(k.alt(ox,oy,oz,ry),m,{litMat,isik:r()<aydin,...o});
  kapi(k.alt(-w*.02,.02,on),m,{tas:m.kosetas,cati,sacak:!ust});
  for(const s of [-1,1])P(s*w*.335,1.62,on,0,{w:.74,h:1.12,parmak:true,kepenk:0,saksi:r()<.4});
  for(const s of [-1,1])for(const z of [-.24,.24])if(r()<.8)P(s*w/2,1.66,z*d,s*pi/2,{w:.68,h:1.0,parmak:true});
  if(r()<.7)P(w*.2,1.66,-on,pi,{w:.68,h:1.0,parmak:true});
  await nefes();let tepe=h1+.1,W=w,D=d;
  if(ust){
    W=w+tasma*2;D=d+tasma*2;tepe=h1+h2+.16;
    const y=h1+.12+h2/2;
    for(let x=-w/2+.2;x<w/2;x+=.52)k.box(ahsap,x,h1+.03,0,.12,.15,D+.1);
    k.box(siva,0,y,0,W,h2,D);
    const dikme=(x,z,b=.17)=>k.box(ahsap,x,y,z,b,h2,b);
    for(const sx of [-1,1])for(const sz of [-1,1])dikme(sx*(W/2-.03),sz*(D/2-.03));
    for(const oy of [h1+.17,h1+h2+.07])for(const s of [-1,1]){
      k.box(ahsap,0,oy,s*(D/2+.01),W+.08,.17,.12,0,0,0,{yatay:true});
      k.box(ahsap,s*(W/2+.01),oy,0,.12,.17,D+.08);
    }
    // Yan ve arka karkas: dikme, ara kuşak, çapraz payanda
    for(const s of [-1,1]){
      for(const z of [-.18,.18])k.box(ahsap,s*(W/2+.012),y,z*D,.07,h2,.13);
      for(const z of [-1,1])k.box(ahsap,s*(W/2+.012),y-.1,z*D*.34,.06,1.9,.11,z*.52);
      for(const z of [-.34,0,.34])if(r()<.72)P(s*W/2,y+.14,z*D,s*pi/2,{w:.66,h:1.24,kepenk:kepenk&&r()<.5?1.1+r()*1.6:0});
    }
    for(const x of [-.36,-.12,.12,.36])k.box(ahsap,x*W,y,-D/2-.012,.13,h2,.07);
    for(const x of [-.24,.24])P(x*W,y+.14,-D/2,pi,{w:.7,h:1.24});
    await nefes();const cw=W*.44,cz=cumba?.82:0;
    if(cumba){
      k.box(siva,0,y,D/2+cz/2,cw,h2,cz);
      for(const s of [-1,1]){
        k.box(ahsap,s*(cw/2-.03),y,D/2+cz-.03,.15,h2,.15);
        k.box(ahsap,s*(cw/2+.01),h1+.17,D/2+cz/2,.1,.17,cz+.1);
        k.box(ahsap,s*(cw/2+.01),h1+h2+.07,D/2+cz/2,.1,.17,cz+.1);
        k.box(ahsap,s*cw*.4,h1-.27,D/2+cz*.42,.12,1.18,.12,.86);
        P(s*cw/2,y+.12,D/2+cz*.5,s*pi/2,{w:.42,h:1.3});
      }
      for(const oy of [h1+.17,h1+h2+.07])k.box(ahsap,0,oy,D/2+cz+.012,cw+.06,.17,.1,0,0,0,{yatay:true});
      k.box(ahsap,0,h1+.06,D/2+cz/2,cw,.07,cz);
      k.box(ahsap,0,y-.62,D/2+cz+.014,cw-.2,.07,.05,0,0,0,{yatay:true});
      for(const x of [-.27,.27])P(x*cw,y+.14,D/2+cz,0,{w:.78,h:1.36,isik:aydin>0&&r()<aydin+.35});
    }
    for(const s of [-1,1])P(s*W*.36,y+.14,D/2,0,{w:.76,h:1.36,kepenk:kepenk?1.2+r()*1.7:0});
    if(!cumba)P(0,y+.14,D/2,0,{w:.76,h:1.36,kepenk:kepenk?1.4:0});
    if(cumba){
      k.batch(cati.yuzey(cw+.9,cw+.9,1.05,.34),m.kiremit,0,tepe+.02,D/2+cz+.62);
      k.box(ahsap,0,tepe-.02,D/2+cz*.6,cw+.7,.05,cz+.9,0,0,0,{yatay:true});
    }
  }
  await nefes();const cy=cati.kirma(k,0,tepe+.06,0,W,D,{sacak:.74,egim:.44,ahsap});
  // Baca: taş gövde, sıva bilezik, kapak taşı
  const bx=w*.27,bz=-d*.16;
  k.box(m.kosetas,bx,tepe+cy*.62+.42,bz,.56,1.9,.5,0,0,0,{pah:.02});
  k.box(m.kosetas,bx,tepe+cy*.62+1.34,bz,.7,.1,.64,0,0,0,{pah:.02});
  for(const s of [-1,1])k.box(m.kosetas,bx+s*.2,tepe+cy*.62+1.48,bz,.12,.2,.46);
  k.box(m.kosetas,bx,tepe+cy*.62+1.62,bz,.74,.09,.66,0,0,0,{pah:.02});
  k.baca?.(k.dunya(bx,tepe+cy*.62+1.62,bz));
  if(sedir){
    k.box(m.citAhsap,w*.33,.46,on+.34,1.5,.055,.42,0,0,0,{yatay:true});
    for(const s of [-1,1])k.box(m.citAhsap,w*.33+s*.6,.22,on+.34,.08,.44,.36);
  }
  if(odun)for(let j=0;j<5;j++)for(let i=0;i<9-j%2;i++){
    const y=.12+j*.155,x=-w/2+.55+i*.172+(j%2)*.086,a=.074+r()*.014;
    k.cyl(m.kabuk,x,y,-on-.36,a,a,.52,9,pi/2,0,0);
    k.cyl(m.ahsap,x,y,-on-.63,a*.93,a*.93,.012,9,pi/2,0,0);
  }
  if(sarmasik)k.sarmasik?.(sarmasik,{w:W,on:ust?D/2:on,yuk:tepe,r});
}
