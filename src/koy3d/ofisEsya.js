import {yasam} from './donem.js';
import * as T from 'three';
import {kilimMateryali} from './dokuma.js';
import {zar} from './geometri.js';
import {devrikSoba} from './harabe.js';

// Müfettişin odası: gündüz makam, gece yatakhane. Karyola, kitaplık, demir kasa, soba, bavul ve duvar telefonu.
const pi=Math.PI;
export function ofisEsya({kit:k,mats:m,pbr,tabelaUret,oda}){
  const r=zar(1923),kilim=kilimMateryali(pbr);
  const eskide=()=>k.donem('ESKI'),bugun=()=>k.donem('SIMDI'),hep=()=>k.donem();
  // --- Kilim: kapıdan masaya. Bugün yalnız bir ucu kalmış ---
  bugun();k.alt(.75,.072,18.5,.35).box(kilim,0,0,0,1.1,.014,.9,.0,0,.015,{pah:.004,tile:1.5});
  eskide();
  k.box(kilim,.5,.068,17.7,1.5,.012,2.5,0,.05,0,{pah:.004,tile:1.5});
  for(const s of [-1,1])for(let i=0;i<34;i++)k.buk(m.keten,[[.5-.73+i*.0443+s*.0625,.066,17.7+s*1.25],[.5-.73+i*.0443+s*.065+(r()-.5)*.02,.064,17.7+s*1.31],[.5-.73+i*.0443+s*.067+(r()-.5)*.03,.063,17.7+s*1.36]],.0028,3);

  // --- Masa koltuğu ve masa üstü ---
  k.model('GreenChair_01',-1.45,.06,20.02,pi+.42,1);bugun();k.model('GreenChair_01',-1.3,.36,20.0,pi+.9,1,{rz:1.5,renk:0x8a8068});hep();k.block(-1.45,20.05,.6,.6);eskide();
  k.model('round_spectacles',-2.36,1.196,18.0,.7,1,{golge:false});k.model('magnifying_glass_01',-.62,.927,18.52,.5,.8,{rx:-pi/2,golge:false});
  k.model('vintage_pocket_watch',-.62,.916,18.16,.4,1,{rx:-pi/2,golge:false});

  // --- Kitaplık: dosya, cilt ve klasör. Bugün yarısı yerde ---
  hep();
  {
    const e=k.alt(-1.55,0,21.62,pi);k.block(-1.55,21.62,2.35,.42);
    const L=2.3,D=.36,raf=[.1,.52,.93,1.34,1.75,2.14];
    for(const s of [-1,1])e.box(m.masaMese,s*L/2,1.12,0,.05,2.12,D);e.box(m.masaMese,0,1.12,0,.035,2.1,D-.02);
    for(const y of raf)e.box(m.masaMese,0,y,0,L,.035,D,0,0,0,{yatay:true});
    e.box(m.lambri,0,1.12,-D/2+.01,L,2.1,.02);e.box(m.masaMese,0,2.2,.02,L+.12,.06,D+.08,0,0,0,{yatay:true});e.box(m.masaMese,0,.05,0,L+.04,.1,D+.02,0,0,0,{yatay:true});
    const cilt=[m.kitapBordo,m.kitapKahve,m.kitapYesil,m.kitapLacivert,m.deri];
    for(let q=0;q<5;q++)for(const s of [-1,1]){
      let x=s<0?-L/2+.05:.04;const son=s<0?-.04:L/2-.05,y=raf[q]+.018;
      if(q===2&&s>0){e.model('book_encyclopedia_set_01',.6,y,.02,0,1.35);continue;}
      if(q===4&&s<0){e.model('brass_candleholders',-.55,y,0,.2,.42);continue;}
      while(x<son-.06){
        k.donem(r()<.42?null:'ESKI');
        if(r()<.09){x+=.05+r()*.12;continue;}
        if(r()<.12){ // yatık yığın
          const n=2+Math.floor(r()*3),u=.24;if(x+u>son)break;
          for(let j=0;j<n;j++)e.box(cilt[Math.floor(r()*5)],x+u/2,y+.022+j*.043,.01+(r()-.5)*.03,u-.01,.04,.18,0,(r()-.5)*.16,0,{pah:.004});
          x+=u+.01;continue;
        }
        const w=.022+r()*.04,h=.2+r()*.13,eg=r()<.1?.1:0;
        if(x+w>son)break;
        e.box(cilt[Math.floor(r()*r()*5)],x+w/2,y+h/2,.0+(r()-.5)*.03,w-.002,h,.2,0,0,-eg,{pah:.004});
        if(w>.036&&r()<.6){e.box(m.altin,x+w/2,y+h*.78,.102,w*.7,.012,.003,0,0,-eg,{pah:0});e.box(m.kagit,x+w/2,y+h*.45,.102,w*.62,.036,.003,0,0,-eg,{pah:0});}
        x+=w+eg*.16;
      }
    }
    bugun();for(let i=0;i<34;i++){const a=r()*6.28,u=.3+r()*.9;e.box(cilt[Math.floor(r()*5)],-.2+Math.cos(a)*u*1.2,.085+(i%5===0?.045:0),.55+Math.abs(Math.sin(a))*u*.8,.16+r()*.05,.035,.23,(r()-.5)*.2,r()*6,(r()-.5)*.2,{pah:.004});}
    hep();
    e.model('vintage_suitcase',.62,2.23,.0,.05,.9,{parca:0});e.model('vintage_suitcase',.62,2.33,.0,.05,.9,{parca:3});
    for(let i=0;i<4;i++)e.box(m.kagit,-.6+(r()-.5)*.1,2.245+i*.02,.02,.32,.018,.24,0,(r()-.5)*.3);
  }

  // --- Demir kasa ---
  {
    const e=k.alt(-2.55,0,20.72,pi/2);k.block(-2.55,20.72,.6,.66);
    e.box(m.koyuDemir,0,.5,0,.62,.86,.56,0,0,0,{pah:.03});for(const x of [-.24,.24])for(const z of [-.2,.2])e.cyl(m.koyuDemir,x,.05,z,.05,.06,.1,14);
    e.box(m.pasliDemir,0,.5,.283,.52,.76,.03,0,0,0,{pah:.012});for(const y of [.24,.76])e.cyl(m.koyuDemir,.29,y,.3,.022,.022,.13,14);
    e.torna(m.pirinc,-.02,.6,.3,[[0,0],[.075,0],[.078,.012],[.06,.02],[.05,.04],[.02,.046],[0,.046]],26,pi/2);
    e.cyl(m.pirinc,-.02,.42,.32,.018,.018,.05,14,pi/2);for(let i=0;i<3;i++)e.cyl(m.pirinc,-.02+Math.cos(i*2.09)*.045,.42+Math.sin(i*2.09)*.045,.342,.008,.008,.09,8,0,0,i*2.09-pi/2);
    e.batch(new T.PlaneGeometry(.2,.05),tabelaUret('T.C. DAHİLİYE',{stil:'pirinc'}),0,.82,.3);
    e.model('ceramic_pot',.12,.93,-.05,.3,.6);for(let i=0;i<5;i++)e.box(m.kagit,-.14,.94+i*.012,.02,.21,.011,.29,0,(r()-.5)*.25);
  }

  // --- Karyola: yün battaniye, yastık, asılı palto ---
  {
    const x=2.3,z=20.75;k.block(x,z,.95,2.05);
    hep();k.model('old_bed_frame',x,.06,z,0,1);
    bugun();k.box(m.keten,x-.12,.5,z+.2,.8,.07,1.3,.05,.12,-.12,{pah:.03,tile:.8});eskide();
    k.box(m.keten,x,.52,z,.82,.13,1.86,0,0,0,{pah:.05,tile:.8});
    // Üstüne atılmış battaniye: kıvrımlı ağ
    const g=new T.PlaneGeometry(1.06,1.3,34,34);g.rotateX(-pi/2);const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getZ(i),yan=Math.max(0,Math.abs(u)-.40);
      p.setY(i,.634-yan*1.9+.012*Math.sin(u*13+v*7)+.018*Math.sin(v*9-u*4)*(1-Math.min(1,yan*6))+.02*Math.exp(-((v+.62)**2)*60));
      p.setX(i,u-Math.sign(u)*yan*.72+yan*.05*Math.sin(v*24));
    }
    g.computeVertexNormals();const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.2,uv.getY(i)*1.5);
    k.batch(g,m.kumas,x,0,z-.3);
    const ys=new T.SphereGeometry(1,26,16),yp=ys.attributes.position;
    for(let i=0;i<yp.count;i++){const a=yp.getX(i),b=yp.getY(i),c=yp.getZ(i),n=1/Math.max(.001,(Math.abs(a)**3.2+Math.abs(c)**3.2)**(1/3.2)+Math.abs(b)*.35);yp.setXYZ(i,a*n*.31,b*.085*(1+.12*Math.sin(a*9+c*7)),c*n*.19);}
    ys.computeVertexNormals();k.batch(ys,m.keten,x,.64,z+.7,0,.08);
    hep();k.model('wooden_stool_01',1.52,.06,21.4,.4,1);k.block(1.52,21.4,.42,.42);eskide();k.model('vintage_oil_lamp',1.52,.5,21.4,.6,.8);hep();
    // Askı ve palto yerine kasket, çanta
    k.box(m.masaMese,2.86,1.78,20.4,.03,.1,1.1,0,0,0,{yatay:true});
    for(let i=0;i<4;i++){const q=20.0+i*.27;k.buk(m.pirinc,[[2.84,1.78,q],[2.77,1.75,q],[2.75,1.81,q]],.007,6);}
    k.torna(m.kumas,2.71,1.76,20.0,[[0,.09],[.09,.085],[.125,.05],[.115,.02],[.1,0],[0,.004]],26,0,0,-.5);k.box(m.deri,2.68,1.725,20.0,.09,.012,.16,0,0,-.75,{pah:.005});
    k.box(m.deri,2.74,1.36,20.55,.11,.26,.34,0,0,.03,{pah:.03});k.buk(m.deri,[[2.75,1.48,20.41],[2.76,1.76,20.53],[2.75,1.48,20.69]],.008,12);
  }

  // --- Döküm soba ---
  {
    const x=.35,z=21.35;k.block(x,z,.62,.62);bugun();devrikSoba(k,m,x-.1,z-.35,2.8,{tavan:3.2});eskide();k.box(m.kosetas,x,.075,z,.95,.05,.85,0,0,0,{pah:.012});
    k.torna(m.koyuDemir,x,.09,z,[[0,.1],[.2,.1],[.25,.14],[.235,.2],[.225,.62],[.26,.66],[.26,.7],[.17,.74],[.08,.78],[0,.78]],26);
    for(let i=0;i<3;i++)k.box(m.koyuDemir,x+Math.cos(i*2.1+.5)*.19,.13,z+Math.sin(i*2.1+.5)*.19,.045,.14,.045);
    k.box(m.komur,x,.42,z-.232,.17,.13,.03);yasam.gorunur(k.mesh(new T.BoxGeometry(.172,.132,.034),m.kozMat,x,.42,z-.232));for(let i=0;i<5;i++)k.cyl(m.koyuDemir,x-.07+i*.035,.42,z-.252,.006,.006,.15,6);
    k.cyl(m.koyuDemir,x,1.62,z,.062,.062,1.62,18);k.cyl(m.koyuDemir,x,2.43,z+.22,.062,.062,.52,18,pi/2);for(const y of [1.2,2.0])k.halka(m.koyuDemir,x,y,z,.066,.008);k.batch(new T.SphereGeometry(.07,16,12),m.koyuDemir,x,2.43,z);k.batch(new T.TorusGeometry(.075,.014,8,24),m.koyuDemir,x,2.43,21.87);
    k.model('brass_pot_01',x,.875,z,.6,.55);k.model('wicker_basket_01',x+.62,.06,z+.05,.3,1.0);for(let i=0;i<6;i++)k.cyl(m.kabuk,x+.53+(i%3)*.09,.15+Math.floor(i/3)*.09,z+.05,.04,.045,.3,8,pi/2,.2);
  }
  hep();
  const l=new T.PointLight(0xff7a32,4.6,4.4,1.7);l.position.set(.35,.5,20.95);k.isik(l,oda);

  // --- Duvarlar: vilayet haritası, telefon, takvim ---
  k.box(m.masaMese,-2.86,2.0,19.75,.03,1.16,.86);const h=k.mesh(new T.PlaneGeometry(.78,1.08),m.harita,-2.84,2.0,19.75);h.rotation.y=pi/2;
  k.model('vintage_telephone_wall_clock',2.8,1.42,19.42,-pi/2,1,{renk:0x4a3d38});
  k.box(m.kagit,-.0,1.86,21.868,.26,.34,.008);k.batch(new T.PlaneGeometry(.22,.3),tabelaUret('İKİNCİ KÂNUN\n23\n1936',{stil:'mezar',genislik:256,yukseklik:350}),0,1.86,21.862,0,pi);

  return {
    update(t){l.intensity=4.6*(1+.12*Math.sin(t*7.3)+.08*Math.sin(t*15.1));},
    interactables:[
      {id:'ofis-telefon',pos:new T.Vector3(2.78,1.66,19.42),maxDist:2.1,minDot:.76,getLabel:()=>'E &ensp; Telefonu kaldır',
        onUse:({ses,ui})=>{ses('dugme');ui.gozlemGoster('Hat ölü. Teller iki kış önce koptu, kimse yenisini çekmedi.');}},
      {id:'ofis-kasa',pos:new T.Vector3(-2.26,.62,20.72),maxDist:2.0,minDot:.74,getLabel:()=>'E &ensp; Demir kasayı yokla',
        onUse:({ses,ui})=>{ses('tahta');ui.gozlemGoster('Kapağı açık bırakılmış, içi boş. Dipte babamın mühür mumundan bir damla kalmış.');}},
      {id:'ofis-yatak',pos:new T.Vector3(2.2,.7,20.7),maxDist:2.0,minDot:.74,getLabel:()=>'E &ensp; Karyolaya bak',
        onUse:({ui})=>ui.gozlemGoster('Babam geceleri burada yatardı. Eve gelince uyuyamadığını söylerdi.')}
    ]
  };
}
