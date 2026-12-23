import {elde,yerde,gecis,dusus,yanimda,yum} from './sahne.js';
import {yonu} from './rol.js';
import {V,D,pi,nokta,lerp,kaldigi,kivilcim,nefes,yumruk,sarsinti,yangin,lamba,rast} from './arac.js';


// Yangından sonrası. Salih'in bir saati: bakkal, kahve, cami, bizim kapı ve yeniden kendi evi.
/** Elinde fenerle dolaşan kişi */
function tasiFener(h,r,t0){h.esya('fener',[[t0,elde(r,'L',{dik:true,kay:[0,.004,0],sal:.045})]]);r.el('L',yanimda(r,{ileri:.20,yan:.32,yuk:.98,sal:.05}),t0,1e9,{gir:.1,guc:.86,kutup:[.5,-.3,-.8]}).kavra('L',t0,1e9,{guc:.95});}
const KILIT=[-12.848,1.212,-9.2];
/** Kapıdan taşan duman ve kıvılcım */
function patlama(h,t,[x,y,z],n=20){
  for(let i=0;i<n;i++){const a=i*2.4,u=.5+.5*Math.sin(i*5.3);h.bulut.push({t:t+i*.012,omur:1.5+1.2*u,p:[x,y+(u-.5)*1.2,z+.5*Math.sin(a)],v:[3.4+2.6*u,.7+.9*u,1.5*Math.sin(a)],g:.22,b0:.35,b1:1.7+u,a:.5,renk:[.62,.52,.46]});}
  kivilcim(h,t,[x+.1,y,z],46,1.6);
}

export const SON_HALKALAR=[
  {
    id:'kirik',ad:'Kırık anahtar ucu',tur:'kirikAnahtar',boy:2.6,nerede:'Kuyu · bileziğin dibi',yer:[1.28,.030,.31],don:.6,saat:'02.19',baslik:'Karanlık',kimden:'Arif',kime:'Salih',ne:'Kısılan lamba',
    kur(h){
      const salih=h.rol('salih',{x:-14.6,z:-9.15,yon:D}),arif=h.rol('arif',{x:14.02,z:6.62,yon:-D,klip:'dur2'});
      const g=t=>.60+.30*yum(0,15,t),uzakIsik=yangin(h,g),vr=[1.35,2.05,2.7],ac=3.55,sar=sarsinti(vr,.055);
      for(const v of vr)h.ses(v,'kapi-omuz',{yer:[-12.9,1.2,-9.2]});h.ses(ac,'kapi-kir',{yer:[-12.9,1.2,-9.2]});
      h.evKapi=t=>{const u=t-ac;if(u<0){const s=Math.max(0,sar(t));return [s,s*.7];}const k=1-Math.exp(-u*6.5)*Math.cos(u*8.5);return [1.92*k,1.70*k];};
      h.esya('kilit',[[-1,yerde(KILIT,[0,D,0])],[ac,dusus(yerde(KILIT,[0,D,0]),[-10.4,.05,-10.3],ac,{don:[1.4,.4,0],sekme:.2})]]);h.ses(ac+.62,'kilit',{yer:[-10.4,0,-10.3],guc:.7});
      patlama(h,ac,[-12.7,1.2,-9.2]);
      // Salih çıkar, dizlerinin üstüne düşer, geri dönmek ister; kiriş iner
      salih.gorun([ac-.5,1e9]).kadar(ac+.05,'dur').git([[-12.7,-9.15],[-11.5,-8.95],[-10.35,-8.3]],'yarali',{hiz:.84,bas:false,yon:.9});
      const c0=salih.an;salih.oyna('cok',{bas:.5,son:3.5,hiz:1.9}).kadar(c0+2.9,'cokuk');
      salih.el('R',yanimda(salih,{ileri:.30,yan:-.03,yuk:.98}),c0+.8,c0+2.7,{gir:.4,cik:.4,kutup:[-.7,-.6,0]}).bak([-9.9,.1,-7.9],c0+.5,c0+1.9).bak([-13,1.3,-9.2],c0+2.0,c0+9);
      h.ses(c0+1.0,'oksuruk',{yer:[-10.2,1,-8.2]}).ses(c0+1.55,'oksuruk',{yer:[-10.2,1,-8.2],guc:.8});
      salih.oyna('kalk',{bas:.9,son:3.9,hiz:2.0}).don([-13,-9.2],{hiz:1.7}).git([[-11.35,-8.85]],'yuru',{hiz:1.7,yon:-D});const kr=salih.an-.25;
      const lento=yerde([-13.35,2.42,-9.2],[.06,0,0]),inmis=yerde([-13.1,.82,-9.2],[.62,.10,0]);
      h.esya('kiris',[[kr-.5,lento],[kr,gecis(lento,inmis,kr,kr+.42,{duz:true})]]);h.ses(kr+.36,'kiris',{yer:[-13,1,-9.2]});patlama(h,kr+.36,[-12.6,.7,-9.2],16);
      salih.el('R',yanimda(salih,{ileri:.34,yan:-.04,yuk:1.58}),kr+.1,kr+1.7,{gir:.22,cik:.5,kutup:[-.9,-.1,0]}).el('L',yanimda(salih,{ileri:.30,yan:.10,yuk:1.44}),kr+.14,kr+1.6,{gir:.24,cik:.5,kutup:[.9,-.1,0]});
      salih.dur(.35,'tedirgin').git([[-10.35,-8.45]],'yuru',{geri:true,hiz:1.7});
      // En yakın ışık: Arif'in bakkalı
      salih.git([[-9.6,-7.25],[-7.7,-5.9],[-3.7,-1.6],[0,.9],[4.6,2.4],[7.35,6.1],[9.22,7.55]],'yarali',{yon:D,hiz:1.02});const tb=salih.an,P=[9.76,1.46,7.42],yv=[tb+.35,tb+.72,tb+1.06,tb+1.9,tb+2.2,tb+2.5,tb+4.6,tb+5.25];
      yumruk(h,salih,'R',P,[-1,0],yv,{t0:tb-.1,t1:tb+5.5});salih.el('L',[9.71,1.30,7.86],tb+1.2,tb+6.1,{gir:.4,cik:.4,kutup:[.7,-.6,0]}).kavra('L',tb+1.3,tb+6.1,{guc:.9,ac:true});
      const kis=tb+3.05;salih.kadar(tb+6.1,'tedirgin').bak([12.9,1.4,6.5],tb,tb+5.6);
      // Arif fitili kısar
      arif.kadar(tb+1.4,'dur2').oyna('is',{bas:.4,son:3.4,hiz:.9}).kadar(tb+20,'dur2');arif.bak([9.9,1.5,7.5],tb+.1,tb+2.0).bak([13.05,1.2,6.15],tb+2.1,tb+4.3).bak([14.6,.6,7.4],tb+4.5,tb+20);
      arif.el('R',[13.12,1.20,6.20],tb+2.0,kis+.7,{gir:.7,cik:.7,kutup:[-.6,-.7,0]}).kavra('R',tb+2.4,kis+.9,{guc:.75});
      const sev=t=>lerp(.42,.0,yum(kis-.35,kis+.55,t));h.surekli((t,s)=>s.bakkal?.(sev(t)));h.ses(kis,'kapak-kis',{yer:[13,1.2,6.1]});
      h.devir(kis+.1,'ARİF','SALİH','Kısılan lamba');
      // Kahvenin kapısına koşar
      salih.git([[7.5,5.6],[6.0,2.4],[5.6,-4.2],[6.0,-7.7],[7.5,-9.6],[9.25,-10.2]],'yarali',{yon:D,hiz:1.05});const tk=salih.an;
      salih.el('R',[9.93,1.38,-10.42],tk-.35,tk+1.2,{gir:.3,cik:.5,kutup:[-.7,-.5,0]}).el('L',[9.93,1.34,-9.96],tk-.3,tk+1.1,{gir:.3,cik:.5,kutup:[.7,-.5,0]}).kavra('R',tk-.4,tk+1.4,{guc:.9,ac:true}).kavra('L',tk-.05,tk+1.4,{guc:.9,ac:true});
      h.kapi('kahve',t=>1.45*yum(tk+.1,tk+.85,t));h.ses(tk+.05,'kapi-ac',{yer:[10,1.2,-10.2]});salih.kadar(tk+4,'tedirgin').bak([14,1.2,-11],tk,1e9);
      const bb=elde(salih,'L',{kay:[.02,.035,.02],don:[.3,0,-.5]}),dus=tk-.16;
      h.esya('bebek',[[ac-.5,bb],[dus,dusus(bb,[8.95,.118,-10.86],dus,{don:[-D+.12,2.38,0],sekme:.05})]],{boy:1.35});h.ses(dus+.5,'kumas',{yer:[8.9,.1,-10.8],guc:.6});
      nefes(h,salih,c0+3,tk+3,1.25,1.3);
      h.soz(.3,'Demirin ucu karda kaldı. Kapıyı bu yüzden kimse dışarıdan açamadı.',3.4);
      h.soz(ac+.5,'Muhacir Salih içeriden kırdı. Elinde kızının bebeği vardı.',4.2);
      h.soz(c0+2.7,'Karısı, iki çocuğu, anası içerideydi. Döndü.',3.4);
      h.soz(kr+.9,'Tek başına kaldıramazdı. En yakın ışığa koştu.',4.2);
      h.soz(tb+.2,'“Arif! Bir kova! Arif!”',2.4);
      h.soz(kis-.2,'Arif sayım yapıyordu. Fitili kıstı.',3.6);
      h.soz(tb+6.6,'Kahvede yedi kişi vardı. Yedi adam bir kirişi kaldırırdı.',4.4);
      h.etiket(salih,ac+1.6,ac+4.9,'Muhacir Salih','Rumeli’den, 1923');
      h.isik=t=>{
        if(t>tb+4.3&&t<tb+6.15)return lamba([8.45,1.05,6.45],.085,0x9db8e6,5); // fitil kısıldı: yüzünde yalnız karın ışığı kalır
        if(t>tb-.3&&t<tb+4.35){const k=sev(t)/.42;return t<tb+1.55?lamba([9.50,2.02,6.86],.012+.22*k,0xffb066,9):lamba([13.0,1.42,6.14],.05+.55*k,0xffa858,9);}
        if(t>tk+.75)return lamba([8.3,1.25,-11.55],.26,0xffbe7c,9);
        if(t>tk-.4)return lamba([10.7,1.75,-10.0],.15+.85*yum(tk+.1,tk+.8,t),0xffb469,12);
        return t>ac-.2&&t<kr+1.5?lamba([-12.9,2.35,-9.2],2.1+.2*Math.sin(t*9),0xff8438,40):uzakIsik(t);
      };
      h.kam(0,{tur:'sabit',a:[1.0,.52,1.12],b:[-7.4,1.25,-6.75],bak:[1.28,.03,.31],bak2:[-12.9,1.35,-9.2],bakT:.2,bakS:1.5,fov:[34,46]});
      h.kam(ac+.75,{tur:'sabit',a:[-8.7,.42,-7.3],b:[-9.0,.5,-7.15],bak:salih,bakYuk:1.0,fov:[42,38]});
      h.kam(c0+2.5,{tur:'sabit',a:[-9.0,1.42,-7.0],b:[-9.3,1.38,-7.25],bak:[-12.6,1.3,-9.1],fov:46});
      h.kam(kr+1.5,{tur:'takip',kim:salih,aci:176,uzak:3.3,yuk:1.15,bakYuk:1.25,fov:50});
      h.kam(tb-3.4,{tur:'sabit',a:[4.0,.34,5.6],b:[4.5,.4,5.9],bak:salih,bakYuk:1.05,fov:50});
      h.kam(tb-.15,{tur:'sabit',a:[8.72,1.46,6.2],b:[8.62,1.48,6.32],bak:[9.42,1.46,7.5],fov:42});
      h.kam(tb+1.55,{tur:'sabit',a:[15.05,1.62,5.75],b:[14.95,1.6,5.85],bak:[11.2,1.32,7.1],fov:46});
      h.kam(tb+4.35,{tur:'sabit',a:[8.80,1.56,6.74],b:[8.88,1.56,6.82],bak:[9.36,1.54,7.5],fov:36});
      h.kam(tb+6.15,{tur:'takip',kim:salih,aci:-24,uzak:4.4,yuk:1.7,bakYuk:1.15,fov:52});
      h.kam(tk-1.5,{tur:'sabit',a:[7.7,.42,-12.0],b:[8.22,.62,-11.55],bak:salih,bakYuk:1.0,bak2:[8.95,.13,-10.86],bakT:1.7,bakS:.8,fov:[46,28]});
      h.bitir(tk+2.6);
    }
  },
  {
    id:'bebek',ad:'Bez bebek',tur:'bebek',boy:1.35,nerede:'Çınaraltı Kahvesi · kapı önü',yer:[8.95,.118,-10.86],don:2.38,yat:-D+.12,saat:'02.24',baslik:'Altı-bir',kimden:'Yedi kişi',kime:'Salih',ne:'Sessizlik',
    kur(h,once){
      const salih=h.rol('salih',{...kaldigi(once,'salih'),klip:'tedirgin'}),g=t=>.90+.08*yum(0,12,t),uzakIsik=yangin(h,g);
      h.evKapi=()=>[1.92,1.70];h.esya('kiris',[[-1,yerde([-13.1,.82,-9.2],[.62,.10,0])]]);
      // Yedi adam: ikisi tavlanın başında, ötekiler masalarda ve sedirde
      const otur=(ad,kim,x,z,yon,klip,ton)=>{const r=h.rol(kim,{ad,x,z,yon,klip,ton});r.kayY=()=>-.035;return r;};
      const bekir=otur('bekir','bekir',15.18,-12.565,-.90,'otur'),a1=otur('a1','aga1',14.02,-11.64,2.24,'otur'),a2=otur('a2','aga2',15.08,-11.50,-2.47,'oturBak');
      const a3=otur('a3','aga3',12.60,-11.40,-1.97,'otur'),a4=otur('a4','aga4',11.80,-12.46,.12,'oturTedirgin'),a5=otur('a5','aga2',12.76,-8.72,-1.48,'otur',0xb9c0c8),a6=otur('a6','aga1',11.66,-7.96,2.75,'otur',0xc8b8a4);
      const yedi=[bekir,a1,a2,a3,a4,a5,a6],gel=1.9;
      // Zarlar: Bekir atar, kapı açıldığında altı-bir durur
      const z1=[14.7106,.8629,-12.1767],z2=[14.7345,.8629,-12.228],at=2.75,el=(dx)=>(t,p,q)=>{p.set(14.93+dx,1.02,-12.36);q.setFromAxisAngle(new V(.6,.4,.7).normalize(),t*9+dx*60);return true;};
      bekir.el('R',t=>nokta([15.0,.97,-12.42],[14.90,.95,-12.33],yum(at-.3,at,t)),.4,at+1.0,{gir:.6,cik:.9,kutup:[-.7,-.5,0]}).kavra('R',.6,at-.06,{guc:.85});
      h.esya('zar',[[at-.02,dusus(el(0),z1,at-.02,{don:[0,.65,0],sekme:.055,sure:.24})]]);h.esya('zarBir',[[at,dusus(el(.02),z2,at,{don:[0,1.35,0],sekme:.045,sure:.25})]]);
      for(const u of [.24,.42,.55])h.ses(at+u,'zar',{yer:[14.7,.86,-12.2],guc:1-u});
      // Salih eşikte; herkes önce ona, sonra önüne bakar
      salih.kadar(2.3,'tedirgin').git([[10.62,-10.25]],'yuru',{yon:pi*.62,hiz:1.2});const sa=salih.an;salih.oyna('yalvar',{bas:.6,son:8.2,hiz:1.0});const sb=salih.an;
      salih.bak([14.6,1.2,-12],sa-.4,sa+3).bak([12.6,1.2,-11.4],sa+3.2,sa+5).bak([12.8,1.2,-8.7],sa+5.2,sb);
      for(const [i,r] of yedi.entries()){
        const t0=sa+.1+i*.13,t1=sa+3.6+i*.42;r.bak(salih,t0,t1,{gir:.45});
        const onu={bekir:[14.6,.8,-12.15],a1:[14.6,.8,-12.1],a2:[14.6,.8,-12.1],a3:[11.9,.8,-11.7],a4:[11.9,.8,-11.7],a5:[12,.8,-8.65],a6:[12,.8,-8.65]}[r.ad];r.bak(onu,t1+.15,1e9,{gir:.7});r.bak(onu,-1,t0-.2);
      }
      // Biri doğrulacak olur; Bekir kolunu tutar
      a2.el('R',[14.86,.84,-11.98],sa+3.4,sa+7.2,{gir:.5,cik:.7,kutup:[-.6,.3,-.5]}).el('L',[15.02,.84,-11.86],sa+3.5,sa+6.8,{gir:.5,cik:.7,kutup:[.6,.3,-.5]});a2.kayY=t=>-.035+.10*yum(sa+3.7,sa+4.6,t)*(1-yum(sa+5.5,sa+6.6,t));
      bekir.el('L',(t,s)=>{const o=s.beden(a2).kol.R.dirsek.getWorldPosition(new V());o.y+=.05;return o;},sa+4.5,sa+7.4,{gir:.5,cik:.7,kutup:[.7,-.4,0]}).kavra('L',sa+4.8,sa+7.4,{guc:.6});
      h.devir(sa+5.6,'YEDİ KİŞİ','SALİH','Yedi kişilik sessizlik');
      h.kapi('kahve',t=>1.45*(1-0*t));
      // Camiye koşar
      salih.git([[9.5,-10.2],[7.6,-10.5],[4.6,-13.6],[.5,-17.6],[0,-20.6],[0,-25],[0,-30.95]],'yarali',{yon:pi,hiz:1.05});const tm=salih.an;
      const imam=h.rol('imam',{x:.12,z:-33.0,yon:0,klip:'dur2'}),K1=[-.24,1.90,-31.42],yv=[tm+.3,tm+.62,tm+.94,tm+1.9,tm+2.2,tm+2.5,tm+3.6,tm+4.2];
      yumruk(h,salih,'R',K1,[0,1],yv,{t0:tm-.1,t1:tm+4.6,tur:'kapi-omuz',guc:.8});salih.el('L',[.30,1.78,-31.36],tm+1.1,tm+6.2,{gir:.4,cik:.5,kutup:[.7,-.6,0]}).kavra('L',tm+1.2,tm+6.2,{guc:.9,ac:true});
      h.kapi('cami',(sr=>(t,i)=>(i?1:-1)*sr(t))(sarsinti(yv,.012)));
      // İçeride imam: elinde mum, sürgünün başında
      const sgr=[0,1.78,-32.02];h.esya('surgu',[[-1,yerde(sgr)]]);h.esya('mum',[[-1,elde(imam,'L',{dik:true,kay:[.01,.05,0]})]]);
      h.esya('mumAlevi',[[-1,(t,p,q,s)=>{const n=s.esya('mum');p.set(0,.122,0).applyQuaternion(n.quaternion).add(n.position);q.identity();return true;}]],{boy:t=>t>tm+7.6?.02:1});
      imam.el('L',yanimda(imam,{ileri:.30,yan:.17,yuk:1.20}),-1,1e9,{kutup:[.6,-.7,0]}).kavra('L',-1,1e9,{guc:.9}).bak([0,2.08,-31.8],-1,tm+4.8).bak([.9,1.3,-33.0],tm+5.2,1e9,{gir:1.0});
      imam.kadar(tm+2.1,'dur2').git([[.06,-32.52]],'agir',{yon:0});imam.el('R',[-.16,1.86,-32.06],tm+2.6,tm+5.2,{gir:.8,cik:.9,kutup:[-.7,-.5,0]}).kavra('R',tm+2.9,tm+5.4,{guc:.75}).kadar(tm+30,'dur2');
      h.devir(tm+5.0,'İMAM','SALİH','Çekilmeyen sürgü');
      // Mendil: öksürür, kan görür, basamaklarda düşürür
      salih.kadar(tm+6.4,'yas').don(0,{hiz:1.6});const dn=salih.an;
      const agiz=yanimda(salih,{ileri:.20,yan:-.03,yuk:1.50});salih.el('R',agiz,dn-.5,dn+1.9,{gir:.4,cik:.45,kutup:[-.8,-.5,0]}).kavra('R',dn-.7,dn+3.6,{guc:.7}).el('R',yanimda(salih,{ileri:.32,yan:-.05,yuk:1.24}),dn+1.7,dn+3.3,{gir:.4,cik:.4,kutup:[-.8,-.5,0]});
      h.ses(dn+.1,'oksuruk',{yer:[0,2,-30.8]}).ses(dn+.7,'oksuruk',{yer:[0,1.5,-30.8]});salih.dur(3.1,'tedirgin',{bas:3}).bak((t,s)=>yanimda(salih,{ileri:.36,yan:-.05,yuk:1.24})(t,s),dn+1.7,dn+3.1);
      salih.git([[.1,-26],[.35,-21.5],[.45,-19],[.2,-16.6]],'yarali',{yon:0,hiz:.98});let td=salih.an-1;for(let t=dn+3;t<salih.an;t+=.03)if(salih.oku(t).z>-19.5){td=t;break;}
      const me=elde(salih,'R',{kay:[.03,.03,0],don:[.4,.6,1.2]});h.esya('mendil',[[dn-.45,me],[td,dusus(me,[.66,.040,-18.98],td,{don:[0,.9,0],sekme:.0,sure:.75})]],{boy:t=>t<td?.62:lerp(.62,1.5,yum(td,td+.7,t))});
      nefes(h,salih,0,td+2,1.3,1.3);nefes(h,imam,tm+1,tm+8,2.6,.5);
      h.soz(.2,'Bebek eşikte kaldı.',2.2);
      h.soz(at+.5,'Zar atılmıştı. Altı-bir. O oyun hâlâ öyle duruyor.',3.6);
      h.soz(sa+2.4,'“Kiriş düştü,” dedi. “Yedi kişisiniz. Kaldırırız.”',3.4);
      h.soz(sa+6.0,'Biri kalkacak oldu. Bekir kolunu tuttu.',3.4);
      h.soz(sb+1.4,'Caminin ışığı yanıyordu.',2.6);
      h.soz(tm+2.0,'Yatsıdan beri sürgülüydü. İmam elini sürgüye koydu.',3.6);
      h.soz(tm+5.8,'Çekmedi. Mumu üfledi.',3);
      h.soz(dn+1.5,'Yumruğu kanıyordu. Üç kapı olmuştu.',3.4);
      h.etiket(bekir,sa+1.0,sa+4.2,'Bekir','Kilidi döven').etiket(imam,tm+1.7,tm+4.6,'İmam Abdullah','Sürgünün içinde');
      h.isik=t=>{
        if(t<sb+.9)return t<gel?lamba([10.8,1.75,-10.6],1,0xffb469,12):lamba([13.2,2.22,-11.5],.95,0xffb469,12);
        if(t>tm+1.45&&t<tm+8.2)return lamba([.34,2.02,-32.55],.17*(1-.97*yum(tm+7.45,tm+7.65,t)),0xffa850,8);
        if(t>tm-.6&&t<dn+3.4)return lamba([1.6,3.2,-29.4],.42,0xffb26a,14);
        return uzakIsik(t);
      };
      h.kam(0,{tur:'sabit',a:[8.22,.62,-11.55],b:[8.5,.8,-11.35],bak:[8.95,.13,-10.86],bak2:salih,bakYuk2:1.2,bakT:.5,bakS:1.2,fov:[28,46]});
      h.kam(gel,{tur:'sabit',a:[14.30,1.16,-12.62],b:[14.42,1.12,-12.52],bak:[14.72,.87,-12.2],fov:[34,24]});
      h.kam(at+1.7,{tur:'sabit',a:[16.1,1.42,-12.9],b:[15.95,1.42,-12.75],bak:[11.4,1.18,-10.5],fov:46});
      h.kam(sa+2.3,{tur:'sabit',a:[10.25,1.66,-9.72],b:[10.35,1.66,-9.86],bak:[13.6,1.05,-11.9],fov:50});
      h.kam(sa+4.3,{tur:'sabit',a:[13.55,1.28,-12.95],b:[13.65,1.26,-12.9],bak:[15.05,1.16,-11.95],fov:38});
      h.kam(sa+6.7,{tur:'sabit',a:[12.7,1.5,-9.9],b:[12.4,1.5,-9.95],bak:[10.6,1.45,-10.3],fov:36});
      h.kam(sb+.95,{tur:'takip',kim:salih,aci:-30,uzak:4.2,yuk:1.5,bakYuk:1.2,fov:52});
      h.kam(tm-3.0,{tur:'sabit',a:[-1.7,.92,-24.6],b:[-1.5,.96,-25.4],bak:salih,bakYuk:1.3,fov:50});
      h.kam(tm-.1,{tur:'sabit',a:[1.25,1.98,-30.1],b:[1.12,1.98,-30.25],bak:[-.02,1.90,-31.15],fov:44});
      h.kam(tm+1.5,{tur:'sabit',a:[1.35,2.16,-33.7],b:[1.18,2.14,-33.5],bak:[.02,1.98,-32.35],fov:44});
      h.kam(tm+4.55,{tur:'sabit',a:[1.0,2.02,-32.12],b:[.92,2.06,-32.14],bak:[.0,2.02,-32.5],fov:44});
      h.kam(tm+7.9,{tur:'sabit',a:[-1.5,1.98,-29.3],b:[-1.3,2.0,-29.5],bak:[0,1.94,-30.8],fov:38});
      h.kam(dn+1.6,{tur:'sabit',a:[.62,2.06,-29.7],b:[.55,2.04,-29.8],bak:[-.02,1.76,-30.5],fov:36});
      h.kam(dn+3.2,{tur:'sabit',a:[-.9,.62,-16.2],b:[-.35,.62,-17.6],bak:salih,bakYuk:1.0,bak2:[.66,.05,-18.98],bakT:td-dn-3.0,bakS:.8,fov:[48,34]});
      h.bitir(td+2.7);
    }
  },
  {
    id:'mendil',ad:'Kanlı mendil',tur:'mendil',boy:1.5,nerede:'Cami yolu · basamakların dibi',yer:[.66,.040,-18.98],don:.9,saat:'02.31',baslik:'Yedinci kapı',kimden:'Ben',kime:'Salih',ne:'Açılmayan kapı',
    kur(h,once){
      const salih=h.rol('salih',kaldigi(once,'salih')),g=t=>.98,uzakIsik=yangin(h,g);
      h.evKapi=()=>[1.92,1.70];h.esya('kiris',[[-1,yerde([-13.1,.82,-9.2],[.62,.10,0])]]);
      // Cadde boyunca: o yaklaştıkça pencereler söner
      salih.git([[-.6,-13],[-1.15,-8],[-1.4,-3.2],[-.8,3],[-.1,9],[.10,14.28]],'yarali',{yon:0,hiz:1.03});const tb=salih.an;
      h.pencere=t=>[salih.nerede(Math.min(t,tb)).z-2.6+7.5*yum(4.4,9.2,t),yum(.1,1,t)];
      // Bizim kapı. İki kısa, bir uzun
      const P=[-.12,1.45,14.93],yv=[tb+.45,tb+.86,tb+1.62,tb+3.55,tb+3.92,tb+4.62];
      yumruk(h,salih,'R',P,[0,-1],yv,{t0:tb-.1,t1:tb+5.2,tur:'vur'});for(const v of [yv[2],yv[5]])h.ses(v,'vur-uzun',{yer:P});
      salih.el('L',[.36,1.34,14.90],tb+.2,tb+5.6,{gir:.4,cik:.5,kutup:[.7,-.6,0]}).kavra('L',tb+.3,tb+5.6,{guc:.9,ac:true}).bak([0,1.5,15.4],tb-.4,tb+30);
      const ben=h.rol('ben',{x:.26,z:16.35,yon:pi,klip:'tedirgin'}),baba=h.rol('baba',{x:-.46,z:16.78,yon:2.55,klip:'dur2'}),ti=tb+2.35,tf=tb+5.5,TF=7.4,te=tf+TF;
      // Düdük boynunda; iki kısa bir uzunu duyunca avucuna alır
      const gogus=yanimda(ben,{ileri:.19,yan:-.02,yuk:1.30}),dud=elde(ben,'R',{kay:[.02,.03,0],don:[0,.5,.4]});
      ben.kadar(te+.9,'tedirgin').el('R',gogus,ti+.5,te+1.0,{gir:.6,cik:.4,kutup:[-.6,-.7,0]}).kavra('R',ti+.7,te+1.1,{guc:.9}).bak([0,1.5,15],ti-1,te+3);
      baba.bak([0,1.45,15],ti-1,ti+1.2).bak(ben,ti+1.4,1e9);
      baba.el('L',(t,s)=>{const o=s.yer(ben),a=o.yon;return new V(o.x-.17*Math.cos(a),o.y+1.44,o.z+.17*Math.sin(a));},ti-1,te+3.4,{gir:.4,cik:.6,kutup:[.5,-.6,0]}).kavra('L',ti-1,te+3.4,{guc:.45});
      // 1923: tipi, kaybolan çocuk, düdüğü veren adam
      const s23=h.rol('salih',{ad:'salih23',x:3.92,z:-8.42,yon:-1.02,klip:'cokuk'}),cocuk=h.rol('ali',{x:3.27,z:-8.02,yon:2.12,klip:'dur2',ton:0xa9b4c8}),E=[3.56,.83,-8.20];
      s23.gorun([tf-.7,te+.1]);cocuk.gorun([tf-.7,te+.1]);s23.izBirakir=cocuk.izBirakir=false;s23.dur(60,'cokuk');cocuk.dur(60,'tedirgin');
      s23.bak(cocuk,0,1e9);cocuk.bak(s23,0,tf+2.6).bak([E[0],E[1],E[2]],tf+2.7,tf+4.9).bak(s23,tf+5,1e9);
      s23.el('R',yanimda(s23,{ileri:.36,yan:-.05,yuk:.72}),0,tf+2.2,{kutup:[-.7,-.5,0]}).el('R',E,tf+2.3,tf+4.9,{gir:.8,cik:.7,kutup:[-.7,-.5,0]}).kavra('R',0,tf+4.2,{guc:.7}).el('L',(t,s)=>{const o=s.beden(cocuk).kol.R.omuz.getWorldPosition(new V());o.y+=.05;return o;},tf+.6,1e9,{gir:.8,kutup:[.7,-.4,0]}).kavra('L',tf+.6,1e9,{guc:.4});
      cocuk.el('R',[E[0]-.04,E[1]-.03,E[2]+.02],tf+2.9,1e9,{gir:.8,kutup:[-.6,-.6,0]}).kavra('R',tf+3.9,1e9,{guc:.9});
      const d1=elde(s23,'R',{kay:[.02,.03,0],don:[0,.4,.3]}),d2=elde(cocuk,'R',{kay:[.015,.025,0],don:[0,.4,.3]}),gec=tf+4.0;
      h.esya('duduk#2',[[tf-.3,d1],[gec,gecis(d1,d2,gec,gec+.3)]],{boy:1.35,son:te});h.esya('fener',[[tf-.4,yerde([3.02,.342,-8.74],[0,.5,0])]],{son:te});
      h.devir(gec,'SALİH','BEN','1923 · İki kısa, bir uzun');
      h.tipi=t=>t>tf&&t<te?1:0;const ak=(t,m)=>Math.max(0,1-Math.abs(t-m)/(t<m?.28:.62));h.perde=t=>Math.max(ak(t,tf),ak(t,te))**.8;h.ses(tf-.15,'dalga').ses(te-.1,'dalga-geri');
      // Kapıya uzanır; babam çeker, ip kopar
      ben.git([[.24,15.78]],'yuru',{yon:pi,hiz:1.2});const uz=ben.an;ben.el('R',[.44,1.09,15.17],uz-.5,uz+1.15,{gir:.5,cik:.25,kutup:[-.6,-.7,0]}).kavra('R',uz-.1,uz+1.3,{guc:.8}).dur(1.1,'dur2');
      baba.kadar(uz-1.4,'dur2').git([[-.30,16.12]],'hizli',{yon:2.45,hiz:1.3});const kp=uz+1.05;
      baba.el('R',(t,s)=>s.beden(ben).kol.R.el.getWorldPosition(new V()).add(new V(-.02,.05,.06)),uz+.15,kp+1.2,{gir:.35,cik:.5,kutup:[-.7,-.3,0]}).kavra('R',uz+.4,kp+1.2,{guc:.85});
      ben.git([[.22,16.42]],'yuru',{geri:true,hiz:1.5}).dur(30,'yas',{bas:2});baba.kadar(kp,'dur2').git([[-.38,16.62]],'yuru',{geri:true,hiz:1.3}).dur(30,'dur2');
      ben.bak([.36,.1,14.9],kp+.3,kp+4);baba.bak(ben,kp,1e9);
      const boyun=(t,p,q,s)=>{s.beden(ben).gogus.getWorldPosition(p);p.z-=.16;p.y+=.02;q.identity();return true;};
      const Y0=[.33,.088,15.42],Y1=[.37,.075,14.63],yu=kp+.62;h.esya('duduk',[[ti+.4,(t,p,q,s)=>t<ti+1.0||t>te+.9?boyun(t,p,q,s):dud(t,p,q,s)],[kp,dusus(boyun,Y0,kp,{don:[0,.3,0],sekme:.08})],[yu,gecis(yerde(Y0,[0,.3,0]),yerde(Y1,[0,.7,0]),yu,yu+.75,{takla:7,duz:true})]],{boy:1.5});
      h.esya('ip',[[kp,dusus(boyun,[.35,.078,15.62],kp,{don:[0,.9,0],sekme:0,sure:.6})]],{boy:1.6});
      h.ses(kp,'ip-kop',{yer:[.2,1.3,15.8]}).ses(kp+.42,'dugme-dustu',{yer:Y0}).ses(yu+.1,'yuvar',{yer:[.35,.1,15]});
      const dy=(t,s)=>s.esya('duduk').position.clone().add(new V(0,.03,0));h.vurgu(ti+1.1,ti+3.2,dy,.12).vurgu(kp,yu+1.7,dy,.17);
      // Dışarıda: düdük ayağının dibine yuvarlanır
      const td=yu+1.35;salih.kadar(td,'tedirgin').bak([Y1[0],Y1[1],Y1[2]],yu+.5,td+2.6,{gir:.4}).oyna('cok',{bas:.5,son:3.6,hiz:1.9});const c0=salih.an;salih.kadar(c0+4.3,'cokuk');
      const al=c0+.35,ko=c0+3.6,sd=elde(salih,'R',{kay:[.02,.03,0],don:[0,.5,.3]});
      salih.el('R',[Y1[0]-.03,Y1[1]+.05,Y1[2]-.02],c0-.5,al+.1,{gir:.5,cik:.5,kutup:[-.7,-.4,0]}).el('R',yanimda(salih,{ileri:.36,yan:.05,yuk:.86}),al+.2,ko-.7,{gir:.6,cik:.5,kutup:[-.7,-.5,0]}).el('R',[Y1[0]-.03,Y1[1]+.05,Y1[2]-.02],ko-.5,ko+.3,{gir:.5,cik:.5,kutup:[-.7,-.4,0]}).kavra('R',al-.05,ko,{guc:.75}).bak((t,s)=>yanimda(salih,{ileri:.40,yan:.05,yuk:.86})(t,s),al+.4,ko-.9);
      h.esyalar.find(o=>o.tur==='duduk').yol.push([al,sd],[ko,yerde(Y1,[0,.7,0])]);
      salih.bak([0,1.4,15.2],ko-.7,ko+2.4).oyna('kalk',{bas:.9,son:3.9,hiz:1.8}).git([[-.1,12.2],[-.5,8.6]],'yuru',{hiz:.95,yon:pi});
      h.vurgu(al+.3,ko+1.6,dy,.15);h.devir(ko-.1,'BEN','SALİH','Açılmayan kapı');
      const son=ko+5.4;nefes(h,salih,0,son,1.3,1.3);nefes(h,cocuk,tf,te,1.6,.8);
      h.soz(.4,'Dördüncü kapı. Beşinci. Altıncı.',2.8);
      h.soz(4.0,'Ayak sesini duyan ışığını söndürdü. Yangından korktukları kadar ondan korktular.',4.6);
      h.soz(tb+.2,'Yedinci kapı bizimkiydi.',2.4);
      h.soz(ti+.6,'İki kısa, bir uzun. Bu vuruşu köyde bir tek ben bilirdim.',3.0);
      h.soz(tf+.7,'1923. Rumeli’den yeni gelmişlerdi. Tipide kaybolmuştum. Beni o buldu.',3.6);
      h.soz(tf+4.5,'“İki kısa, bir uzun,” dedi. “Duyarsam gelirim.”',2.8);
      h.soz(uz-.5,'Elim koldaydı. “Açma,” dedi babam.',3.0);
      h.soz(al+.4,'Düdüğü tanıdı. Kapının arkasında kimin durduğunu da.',3.4);
      h.soz(ko+.4,'Eşiğe geri bıraktı. Bir daha vurmadı.',3.6);
      h.etiket(cocuk,tf+1.2,tf+4.2,'Ben','Yedi yaşında, 1923');
      h.isik=(t,s)=>{
        if(t>tf&&t<te){const f=s.esya('fener');return {p:f.position.clone().add(new V(-.10,.10,-.16)),guc:.30,renk:0xffb060,erim:9};}
        if(t>=kp+.05&&t<yu+.42)return lamba([.98,.82,16.2],.12,0xffae66,7);
        if(t>ti-.05&&t<=tf)return lamba([-.9,1.92,15.62],.30,0xffae66,9);
        if(t>=te&&t<yu+.42)return lamba([-1.35,2.02,16.1],.40,0xffae66,9);
        if(t>son-1.75)return lamba([-.9,1.35,16.2],.22,0xffae66,8);
        if(t>tb-1.6)return t>=c0-.6&&t<ko-.7?lamba([-.95,1.3,13.75],.20,0xffa85c,8):t>yu+.4&&t<ko+1.4?lamba([.96,.98,13.72],.17,0xffa85c,8):lamba([1.05,2.35,13.9],.42,0xffb066,12);
        return uzakIsik(t);
      };
      h.kam(0,{tur:'sabit',a:[-.35,.62,-17.6],b:[-.2,.7,-17.0],bak:[.66,.05,-18.98],bak2:salih,bakYuk2:1.15,bakT:.35,bakS:.9,fov:[34,46]});
      h.kam(1.6,{tur:'takip',kim:salih,aci:170,uzak:3.2,yuk:1.2,bakYuk:1.28,fov:46});
      h.kam(4.5,{tur:'sabit',a:[-.7,7.2,-10.5],b:[-.4,5.4,-5.6],bak:[0,1.5,11.5],bak2:[.1,1.3,14],fov:[60,50],duz:true});
      h.kam(tb-1.3,{tur:'sabit',a:[-1.35,1.62,11.6],b:[-1.25,1.58,12.1],bak:[.06,1.36,14.6],fov:44});
      h.kam(ti,{tur:'sabit',a:[-1.5,1.44,15.42],b:[-1.38,1.43,15.48],bak:[.04,1.36,16.42],fov:42});
      h.kam(tb+4.35,{tur:'sabit',a:[-.30,1.46,15.50],b:[-.22,1.44,15.60],bak:[.25,1.40,16.3],fov:36});
      h.kam(tf,{tur:'sabit',a:[2.30,1.0,-10.2],b:[2.62,.94,-9.72],bak:[3.58,.84,-8.22],fov:[46,37],duz:true});
      h.kam(te,{tur:'sabit',a:[-1.75,1.5,15.45],b:[-1.6,1.46,15.5],bak:[.22,1.22,15.75],fov:42});
      h.kam(kp+.05,{tur:'sabit',a:[.98,.34,16.12],b:[.92,.28,16.02],bak:[.33,.10,15.42],fov:36});
      h.kam(yu+.42,{tur:'sabit',a:[.98,.30,14.12],b:[.92,.32,14.06],bak:[.33,.11,14.63],fov:36});
      h.kam(c0-.6,{tur:'sabit',a:[-.86,.92,14.72],b:[-.76,.90,14.70],bak:[.22,.78,14.42],fov:42});
      h.kam(ko-.7,{tur:'sabit',a:[.92,.34,14.08],b:[.98,.40,13.98],bak:[.34,.12,14.62],fov:36});
      h.kam(ko+1.3,{tur:'sabit',a:[1.55,1.0,14.1],b:[1.6,1.15,14.2],bak:salih,bakYuk:1.2,fov:46});
      h.kam(son-1.75,{tur:'sabit',a:[.98,.62,16.25],b:[.86,.5,16.12],bak:[.35,.08,15.62],fov:[40,30]});
      h.bitir(son);
    }
  },
  {
    id:'ip',ad:'Kopuk düdük ipi',tur:'ip',boy:1.6,nerede:'Müfettişlik · kapının iç yanı',yer:[.35,.078,15.62],don:.9,saat:'02.38',baslik:'Yedi yıl',kimden:'Salih',kime:'Biri',ne:'Yedi isim',
    kur(h,once,vaka){
      const salih=h.rol('salih',{...kaldigi(once,'salih'),klip:'dur2'}),T1=1.5,T2=6.4;
      // Meydanın ortasında döner: tek ışık yok
      salih.kadar(T1+.3,'dur2').oyna('bakSag',{hiz:1.15}).kadar(T2,'dur2');h.pencere=()=>[99,1];
      // Çeşme: buzu kırar, üstünü ıslatır
      salih.isinla(-4.7,-4.7,yonu([-4.7,-4.7],[-6.2,-7])).git([[-5.6,-6.1],[-6.42,-7.60]],'yarali',{yon:.5+pi,bas:false});const ce=salih.an,B=[-6.86,.55,-8.40],v1=ce+.62,v2=ce+1.12,su=ce+2.15;
      salih.oyna('uzat',{bas:1.0,son:3.0,hiz:1.35}).oyna('topla',{bas:.4,son:2.2,hiz:1.25}).dur(1.6,'tedirgin');const cs=salih.an;
      const vr=t=>{let k=0;for(const v of [v1,v2]){const u=t-v;if(u>-.36&&u<=0)k=Math.max(k,u<-.12?yum(-.36,-.14,u):1-((u+.12)/.12)**2);}return new V(B[0]+.06*k,B[1]+.42*k,B[2]+.12*k);};
      const tepe=y=>yanimda(salih,{ileri:.13,yan:y*.13,yuk:1.80}),kase=y=>[B[0]+y*.13*Math.cos(.5+pi),B[1]-.03,B[2]-y*.13*Math.sin(.5+pi)];
      salih.el('R',vr,ce+.05,v2+.3,{gir:.35,cik:.3,kutup:[-.6,.1,-.4]}).kavra('R',ce,v2+.3,{guc:1}).bak([B[0],B[1],B[2]],ce-.3,su+.3);
      for(const [y,k] of [['L',1],['R',-1]])salih.el(y,kase(k),su-.45,su+.1,{gir:.4,cik:.45,kutup:[k*.6,-.2,-.3]}).el(y,tepe(k),su+.35,su+1.5,{gir:.55,cik:.5,kutup:[k*.9,-.2,.1]}).kavra(y,su-.4,su+1.1,{guc:.45});
      for(const v of [v1,v2]){h.ses(v,'buz',{yer:B});for(let i=0;i<16;i++){const a=i*2.4,u=.5+.5*Math.sin(i*5.1);h.bulut.push({t:v,omur:.45+.3*u,p:B,v:[Math.cos(a)*(.5+u),1.1+1.5*u,Math.sin(a)*(.5+u)],g:-9,b0:.030,b1:.018,tur:1,renk:[.42,.55,.72],a:.8});}}
      h.ses(su,'su',{yer:B}).ses(su+.8,'su',{yer:[-6.4,1.4,-7.6],guc:1});
      for(let i=0;i<260;i++){const a=6.283*rast(i),u=rast(i+.3),q=rast(i+.6),t=su+.78+.85*u,r=.06+.17*rast(i+.8);h.bulut.push({t,omur:.45+.2*q,p:[-6.46+r*Math.cos(a),1.83-.2*q,-7.66+r*Math.sin(a)],v:[(.15+.9*q)*Math.cos(a),.2-.7*q,(.15+.9*q)*Math.sin(a)],g:-8.5,b0:.012+.016*q,b1:.008,tur:1,renk:[.5,.64,.84],a:.55+.35*u});}
      // Eve döner. Kapının ışığında dördü bekler
      salih.git([[-6.7,-7.0],[-7.9,-6.3],[-9.7,-7.4],[-11.2,-8.9],[-12.15,-9.2]],'yuru',{yon:-D,hiz:1.04});const es=salih.an,gr=es+2.1;
      salih.kadar(gr,'dur2').git([[-13.1,-9.2],[-14.0,-9.2]],'agir',{yon:-D,dur:false});const by=salih.an-.35;salih.gorun([-1,by+.6]);salih.bak([-14.3,1.35,-9.2],es-1,1e9);
      const aile=[['hacer','hacer',-14.45,-9.92,D],['zehra','zehra',-14.1,-9.42,D],['ali','ali',-14.05,-8.96,D],['nine','nine',-14.5,-8.42,D]].map(([kim,ad,x,z,yon],i)=>{const r=h.rol(kim,{ad,x,z,yon,klip:'kDur'});r.gorun([es-.3+i*.22,by+.8]);r.izBirakir=false;r.dur(60,i<2?'kDur':'dur');r.bak(salih,es,1e9);r.son=(t,b)=>{b.u.uNur.value=.86;};return r;});
      aile[2].el('R',yanimda(aile[2],{ileri:.42,yan:-.05,yuk:1.02}),gr-.6,1e9,{gir:.8,kutup:[-.5,-.6,0]}).kavra('R',gr-.6,1e9,{guc:.7,ac:true});
      const g=t=>t<by+.9?.98:0,uzakIsik=yangin(h,g,{ic:t=>3.2*yum(es-.4,es+1.2,t),kapi:t=>1-yum(es-1.3,es+.5,t)}),fo=by+.7,F1=fo+5.4,D0=F1+1.0,D1=D0+3.3,K0=D1+.7;
      h.evKapi=()=>[1.92,1.70];h.esya('kiris',[[-1,yerde([-13.15,.40,-9.0],[.13,.22,0])]],{son:by+.9});
      h.perde=t=>t<by-1?0:t<fo+.5?yum(by-1.0,by+.25,t):1-yum(fo+.5,fo+1.5,t);h.foto=t=>t<by+.35?0:1-yum(F1-.7,F1,t);h.yikik=t=>t>by+.5;h.duman=t=>t<by?1:.5*(1-yum(D0,D1-.6,t));
      h.yaricap=t=>[-14.4,-9.2,t<D0?120:t<D1?.01+58*(1-yum(D0,D1,t))**1.6:0,t<D1-.7?1:2];
      // 1943: elinde fener ve liste olan biri
      const kim=vaka.kadin?'nine':vaka.id==='riza'?'baba':'karalti',iz=vaka.iz,k=h.rol(kim,{ad:'katil',x:-11.95,z:-8.95,yon:-D,klip:'dur2',ton:vaka.kadin?0x5a5560:kim==='baba'?0x6c6c66:undefined});k.islak=true;k.gorun([D1-.5,1e9]);
      k.kadar(K0+2.6,'dur2').don([-9.4,-6.9],{hiz:1.3}).git([[-10.5,-7.9],[-9.2,-6.8],[-7.7,-5.7]],'yuru',{dur:false});const K1=k.an;
      tasiFener(h,k,D1-.6);const kg=elde(k,'R',{kay:[.03,.03,.02],don:[-.4,.2,1.2]});h.esya('kagit',[[D1-.6,kg]],{son:K0+3.4,boy:.9});
      k.el('R',yanimda(k,{ileri:.30,yan:-.06,yuk:1.26}),D1-.6,K0+2.3,{gir:.1,cik:.6,kutup:[-.7,-.6,0]}).kavra('R',D1-.6,K0+3.4,{guc:.8}).bak((t,s)=>yanimda(k,{ileri:.36,yan:-.06,yuk:1.20})(t,s),D1-.6,K0+1.9);
      k.isinla(...iz.gel[0],yonu(iz.gel[0],iz.gel[1])).git(iz.gel.slice(1),'yuru',{bas:false,dur:false});const dq=k.an-.15;k.git(iz.cik,'yuru',{dur:false});
      h.sonEsya={t:dq,yer:vaka.pos};h.ses(dq+.42,'dugme-dustu',{yer:vaka.pos,guc:.8});
      const son=dq+2.7;h.devir(K0+1.5,'SALİH','BİRİ','Yedi isim');nefes(h,salih,T1,by-1,1.5,1.2);nefes(h,k,D1,son,2.4,.7);
      h.soz(T1+.3,'Köyün bütün ışıkları sönmüştü. Yalnız evi yanıyordu.',4.0);
      h.soz(ce-.2,'Çeşmenin buzunu yumruğuyla kırdı. Üstünü ıslattı.',3.8);
      h.soz(cs+.9,'Kimse gelmeyince kendisi gitti.',3.2);
      h.soz(es+.2,'Hacer, Zehra, Ali, anası. Eşikten sesleri geliyordu.',3.6);
      h.soz(fo+1.0,'Sabah küllerin içinden bir teneke kutu çıktı.',3.4);
      h.soz(F1+.2,'Yedi yıl kimse adını söylemedi.',3.6);
      h.soz(K0+.2,'22 Ocak 1943. Biri o gecenin hesabını tutmuş.',3.2);
      h.soz(K1+.4,'Listede yedi kapı vardı. Yedincisi yine bizimkiydi.',4.0);
      h.isik=(t,s)=>{
        if(t<T1)return lamba([-.7,1.15,16.3],.36,0xffae66,8);
        if(t>dq+.55)return lamba([vaka.pos[0]+.5,.95,vaka.pos[2]+.55],.30+.1*Math.exp(-(t-dq-.55)*3),0xffb066,9);
        if(t>D1-.6){const f=s.esya('fener');return f.visible?{p:f.position.clone().add(new V(.05,-.16,.05)),guc:.8}:null;}
        if(t>fo)return null;
        if(t>es-2.4)return {p:new V(-13.6,1.75,-9.2),guc:1.6+4.5*yum(gr,by,t),renk:0xffb468,erim:26};
        return t>T2-.05&&t<cs+.6?lamba([-9.8,2.6,-6.3],1.5,0xff8438,24):uzakIsik(t);
      };
      h.kam(0,{tur:'sabit',a:[.86,.5,16.12],b:[.95,.74,16.24],bak:[.35,.08,15.62],fov:[30,36]});
      h.kam(T1,{tur:'sabit',a:[1.3,2.5,13.3],b:[.9,5.6,12.6],bak:salih,bakYuk:1.2,bak2:[-1.6,1.4,-4],bakT:.8,bakS:3.4,fov:[44,58]});
      h.kam(T2,{tur:'sabit',a:[-4.5,1.15,-8.75],b:[-4.75,1.2,-8.6],bak:[-6.55,1.05,-7.9],fov:44});
      h.kam(su+.15,{tur:'sabit',a:[-7.75,1.05,-6.55],b:[-7.65,1.12,-6.6],bak:[-6.42,1.45,-7.62],fov:40});
      h.kam(cs+.35,{tur:'takip',kim:salih,aci:-12,uzak:3.2,yuk:1.35,bakYuk:1.25,fov:46});
      h.kam(es-1.5,{tur:'sabit',a:[-8.7,1.12,-8.5],b:[-10.2,1.3,-8.95],bak:[-13.2,1.28,-9.2],fov:[42,34]});
      h.kam(by+.55,{tur:'sabit',a:[-10.4,2.0,-3.7],b:[-11.3,1.6,-4.7],bak:[-14.6,1.25,-9.2],fov:52});
      h.kam(D1+.35,{tur:'sabit',a:[-9.75,1.3,-7.1],b:[-10.1,1.42,-7.35],bak:[-12.0,1.28,-8.95],fov:38});
      h.kam(K1,{tur:'sabit',a:iz.kam[0],b:iz.kam[1],bak:k,bakYuk:.8,bak2:[vaka.pos[0],vaka.pos[1]+.03,vaka.pos[2]],bakT:dq-K1-.1,bakS:.9,fov:[46,28]});
      h.bitir(son);
    }
  },
  {
    id:'vaka',tur:'vaka',boy:1.25,don:.5,tarih:'22 Ocak 1943',saat:'02.21',baslik:'Kapı açılır',kimden:'Yedi yıl',kime:'Müfettiş',ne:'Açılan kapı',
    vakaya:v=>({ad:v.name,nerede:v.where,yer:v.pos}), // yer ve eşya vakadan gelir
    varis:{yer:[.04,16.35],bak:[0,1.35,14.4]},
    kur(h,once,vaka){
      h.kar=0;
      const kim=once.roller.find(r=>r.ad==='katil'),k=h.rol(kim.model,{ad:'katil',...kaldigi(once,'katil'),ton:kim.ton}),iz=vaka.iz;k.islak=true;tasiFener(h,k,-1);
      let yol=iz.yol;if(iz.ilk){k.git(iz.ilk,'yuru',{dur:false});k.isinla(...yol[0],yonu(...yol));yol=yol.slice(1);}
      const T1=k.an;k.git([...yol,[.1,11.8],[.10,14.28]],'yuru',{yon:0,bas:!iz.ilk});const tb=k.an,P=[-.12,1.45,14.93],yv=[tb+.7,tb+1.12,tb+1.95];
      yumruk(h,k,'R',P,[0,-1],yv,{t0:tb+.1,t1:tb+2.5});h.ses(yv[2],'vur-uzun',{yer:P});
      const ac=tb+3.9,co=ac+1.0;k.kadar(tb+2.9,'dur2').git([[.06,13.25]],'agir',{geri:true,hiz:1.4}).dur(60,'dur2');k.bak([0,1.5,16],tb-.5,1e9);
      h.kapi('ofis',t=>1.62*yum(ac,ac+1.7,t));h.ses(ac,'kapi-ac',{yer:[0,1.2,15]});
      // Önce 1923'ün çocuğu, sonra arkasındaki
      const c=h.rol('ali',{ad:'cocuk',x:.02,z:14.28,yon:0,klip:'dur2',ton:0xb9c6dc});c.gorun([ac-.5,co+2.5]);c.izBirakir=false;c.dur(60,'dur2');c.bak([.05,1.62,17],0,1e9);c.son=(t,b)=>{b.u.uNur.value=.24;};
      const du=yanimda(c,{ileri:.24,yan:-.02,yuk:.86});c.el('R',du,-1,1e9,{kutup:[-.6,-.6,0]}).kavra('R',-1,1e9,{guc:.8});h.esya('duduk',[[ac-.4,elde(c,'R',{kay:[.02,.03,0],don:[0,.4,.3]})]],{boy:1.4,son:co+2.4});
      const kg=elde(k,'R',{kay:[.03,.03,.02],don:[-.3,.2,1.3]});h.esya('kagit',[[co+1.4,kg]],{boy:.9});k.el('R',yanimda(k,{ileri:.34,yan:-.08,yuk:1.24}),co+1.6,1e9,{gir:.9,kutup:[-.7,-.6,0]}).kavra('R',co+1.4,1e9,{guc:.8});
      const kp=co+7.0,son=kp+9.6;nefes(h,k,0,ac-1,2.4,.7);
      h.soz(.3,vaka.lines[0],3.2);h.soz(3.7,vaka.lines[1],4.0);
      h.soz(tb+.5,'İki kısa, bir uzun.',2.4);h.soz(ac-.3,'Bu defa açtım.',2.2);
      h.soz(co+.7,'Önce kendimi gördüm. Yedi yaşında, karın içinde.',2.7);h.soz(co+3.5,'Arkasında, listenin sahibi duruyordu.',3.2);
      h.etiket(k,co+4.3,kp+.4,vaka.ad,'Kapıları çalan');
      const y=vaka.pos;
      h.isik=(t,s)=>{
        if(t>ac-.1){const y=yum(co+2.4,co+4,t);return lamba([lerp(.62,.42,y),lerp(1.72,1.34,y),lerp(15.55,14.75,y)],.22+.30*y,0xffb270,13);} // fener alçalır, ışık siperliğin altına girer
        if(t<1.3)return lamba([y[0]+.5,.95,y[2]+.55],.30,0xffb066,9);
        const f=s.esya('fener');return f.visible?{p:f.position.clone().add(new V(.05,-.16,.05)),guc:.8}:null;
      };
      h.kapanis={guc:t=>yum(kp,kp+1.1,t),satir:[
        [kp+.9,'22 OCAK 1936','yil'],[kp+1.4,'Yangını babam çıkardı. Kilidi Bekir, gazı Arif verdi.'],[kp+2.4,'Yedi kişi yerinden kalkmadı. İmam sürgüyü çekmedi. Ben sustum.'],
        [kp+4.2,'22 OCAK 1943','yil'],[kp+4.8,'Kapıları çalan: '+vaka.ad,'hukum']]};
      h.kam(0,{tur:'sabit',a:iz.kam[1],b:[iz.kam[1][0],iz.kam[1][1]+.5,iz.kam[1][2]],bak:[y[0],y[1]+.03,y[2]],bak2:k,bakYuk2:1.2,bakT:.5,bakS:1.0,fov:[28,46]});
      h.kam(1.7,{tur:'takip',kim:k,aci:18,uzak:3.0,yuk:1.5,bakYuk:1.35,fov:46});
      const yak=Math.max(T1,tb-4.6);if(iz.ilk&&T1<yak-.6)h.kam(T1,{tur:'takip',kim:k,aci:158,uzak:3.3,yuk:1.25,bakYuk:1.3,fov:46});
      h.kam(iz.ilk&&T1>=yak-.6?T1:yak,{tur:'sabit',a:[1.75,1.05,13.2],b:[1.65,1.15,13.3],bak:k,bakYuk:1.3,fov:42});
      h.kam(tb-.4,{tur:'sabit',a:[-1.0,1.52,13.45],b:[-.88,1.52,13.6],bak:[.04,1.42,14.75],fov:42});
      h.kam(ac-.45,{tur:'sabit',a:[.06,1.60,17.0],b:[.05,1.56,16.3],bak:[.02,1.34,14.6],bak2:[.02,1.18,14.3],fov:[52,44]});
      h.kam(co+3.0,{tur:'sabit',a:[.10,1.58,15.75],b:[.09,1.58,15.05],bak:[.05,1.42,13.3],fov:[40,33],duz:true});
      h.bitir(son);
    }
  }
];
