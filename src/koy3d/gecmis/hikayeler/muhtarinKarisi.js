import {elde,yerde,gecis,dusus,yanimda,yum} from '../sahne.js';
import {yonu} from '../rol.js';
import {V,D,pi,nokta,lerp,kaldigi,fener,tasi,kivilcim,nefes,yumruk,sarsinti,yangin,lamba,rast} from '../arac.js';
import {HAPIS} from '../hapishane.js';
import {mahkumYap} from '../mahkum.js';

// "Muhtarın Karısı": bir küpenin lafından yedi kişinin oyuna, bir emirden bir kilide, açılmayan kapıdan 1943'e.
// Hapisteki, masada yakalanan kişidir (M, ../mahkum.js): 1943 filmi ve iki son ona göre kurulur.
// Anlatan, mektubu yazandır. Kim olduğunu altıncı filmin sonunda söyler.
const CESME=[-6.86,.55,-8.40],CY=.5+pi,yanC=(s,g=1)=>[-6.86+.48*g+.88*s,-8.40+.88*g-.48*s]; // çeşmenin önü: s sağ/sol, g uzaklık
const KILIT=[-12.86,1.2,-9.2],BAKRAC=[-6.32,.112,-6.86],TESPIH=[6.0,.034,-8.45],EMIR=[-3.95,.03,-1.02],YEDEK=[-10.3,.03,-1.75],ELDIVEN=[.52,.034,14.02],KUPE=[-5.42,.03,-6.18];
/** Yüzün yanındaki bir nokta (kulak): gövde yönünde sağ/sol */
const kulak=(r,s)=>(t,p,q,sahne)=>{const b=sahne.beden(r);b.basYeri(p);const a=sahne.yer(r).yon;p.x+=Math.cos(a)*s*.078+Math.sin(a)*.012;p.z+=-Math.sin(a)*s*.078+Math.cos(a)*.012;p.y+=.035;q.identity();return true;};
const eller=(r,{ileri=.30,yuk=1.02,ac=.10})=>[yanimda(r,{ileri,yan:ac,yuk}),yanimda(r,{ileri,yan:-ac,yuk})];
/** İki eli açık, avuçlar boş */
const bosEl=(r,t0,t1)=>{const [l,g]=eller(r,{ileri:.34,yuk:1.08,ac:.17});r.el('L',l,t0,t1,{gir:.5,cik:.6,kutup:[.7,-.7,0],yon:[0,D,-.4]}).el('R',g,t0,t1,{gir:.5,cik:.6,kutup:[-.7,-.7,0],yon:[0,-D,.4]}).kavra('L',t0,t1,{guc:.9,ac:true}).kavra('R',t0,t1,{guc:.9,ac:true});};
const gecisAn=(r,f,t0=0)=>{for(let t=t0;t<r.an;t+=.03)if(f(r.oku(t)))return t;return r.an-.6;};
const kahveOtur=(h,ton)=>{
  const o=(ad,kim,x,z,yon,klip,t)=>{const r=h.rol(kim,{ad,x,z,yon,klip,ton:t});r.kayY=()=>-.035;return r;};void ton;
  return [o('a1','aga1',14.02,-11.64,2.24,'otur'),o('a2','aga2',15.08,-11.50,-2.47,'oturBak'),o('a3','aga3',12.60,-11.40,-1.97,'otur'),o('a4','aga4',11.80,-12.46,.12,'otur'),o('a5','aga2',12.76,-8.72,-1.48,'otur',0xb9c0c8),o('a6','aga1',11.66,-7.96,2.75,'otur',0xc8b8a4),o('bekir','bekir',15.18,-12.565,-.90,'otur')];
};
const patla=(h,t,[x,y,z],n=20)=>{
  for(let i=0;i<n;i++){const a=i*2.4,u=.5+.5*Math.sin(i*5.3);h.bulut.push({t:t+i*.012,omur:1.5+1.2*u,p:[x,y+(u-.5)*1.2,z+.5*Math.sin(a)],v:[3.4+2.6*u,.7+.9*u,1.5*Math.sin(a)],g:.22,b0:.35,b1:1.7+u,a:.5,renk:[.62,.52,.46]});}
  kivilcim(h,t,[x+.1,y,z],46,1.6);
};
/** Elinde fener, bir kapının önünde: iki kısa, bir uzun */
const ucVurus=(h,r,y,P,yon,t)=>{yumruk(h,r,y,P,yon,[t,t+.42,t+1.2],{t0:t-.6,t1:t+1.7});h.ses(t+1.2,'vur-uzun',{yer:P});};

const halkalar=[
  {
    id:'laf',ad:'Bakır bakraç',tur:'bakrac',boy:1,nerede:'Köy çeşmesinin önü',yer:BAKRAC,yat:0,don:.6,saat:'17.40',baslik:'Laf',kimden:'Naciye',kime:'Dursun',ne:'Bir küpenin lafı',
    kur(h){
      const nac=h.rol('naciye',{x:yanC(.42)[0],z:yanC(.42)[1],yon:CY,klip:'dur2'}),hac=h.rol('hacer',{x:-11.4,z:-6.6,yon:D}),dur=h.rol('dursun',{x:-1.35,z:1.0,yon:-2.3,klip:'dur2'});
      // Naciye elini yüzünü yıkar; küpe kulağından kurnaya düşer
      nac.dur(.5,'dur2').oyna('uzat',{bas:1.0,son:3.0,hiz:1.0}).oyna('topla',{bas:.4,son:3.2,hiz:1.0});const dus=2.35;
      for(const [y,s] of [['L',.24],['R',.60]])nac.el(y,[CESME[0]+.88*s,CESME[1]+.02,CESME[2]-.48*s+.05],.8,2.2,{gir:.6,cik:.4,kutup:[0,-.4,-.5]}).el(y,yanimda(nac,{ileri:.20,yan:y==='L'?.07:-.07,yuk:1.22}),2.3,3.3,{gir:.45,cik:.5,kutup:[0,-.8,.2]});
      h.ses(1.3,'su',{yer:CESME,guc:.6});const D0=[CESME[0]+.37,.505,CESME[2]-.14];
      h.esya('kupe',[[-1,kulak(nac,1)],[dus,dusus(kulak(nac,1),D0,dus,{don:[1.2,.4,0],sekme:.0,sure:.42})]],{boy:t=>t<dus?1.4:3.2-.9*yum(dus+.6,dus+1.3,t),son:dus+1.32});h.esya('kupe#2',[[-1,kulak(nac,-1)]],{boy:1.4});h.ses(dus+.42,'su',{yer:D0,guc:.35});
      // Hacer bakracıyla gelir
      hac.git([[-9.6,-6.5],[-8.0,-6.6],yanC(-.62)],'yuru',{yon:CY,hiz:1.0});const hg=hac.an;hac.el('R',yanimda(hac,{ileri:.06,yan:-.27,yuk:.80,sal:.06}),-1,hg+.4,{gir:.1,guc:.8,kutup:[-.4,-.2,-.8]}).kavra('R',-1,hg+9,{guc:1});
      nac.kadar(hg-1.2,'dur2').git([[-5.0,-6.4],[-3.9,-5.1]],'yuru',{hiz:.95});const gt=nac.an;
      hac.bak(nac,hg-3,hg-.4).oyna('uzat',{bas:.9,son:3.3,hiz:1.2});const dol=[CESME[0]-.50,CESME[1]+.44,CESME[2]+.24];hac.el('R',dol,hg+.5,hg+2.3,{gir:.6,cik:.5,kutup:[-.5,-.2,-.4]});h.ses(hg+1.1,'su',{yer:CESME});
      hac.oyna('topla',{bas:.5,son:2.4,hiz:1.2}).kadar(gt+4,'dur2');
      // Elini kulağına götürür: boş. Döner, bileğini yakalar
      nac.el('L',(t,s)=>{const p=new V();kulak(nac,1)(t,p,{identity(){}},s);return p;},gt-.7,gt+1.6,{gir:.5,cik:.5,kutup:[.7,-.4,0]}).kavra('L',gt-.6,gt+1.5,{guc:.4});h.ses(gt+.1,'kumas',{yer:[-3.9,1.5,-5.1],guc:.5});
      nac.dur(1.5,'tedirgin').git([[-4.9,-5.9],[-6.0,-6.62]],'hizli',{yon:yonu([-6.0,-6.62],yanC(-.62)),hiz:1.12});const yk=nac.an;
      nac.bak(hac,gt+1.6,yk+9);hac.kadar(yk-.4,'dur2').don([-6.0,-6.62],{hiz:1.4}).bak(nac,yk-.9,yk+7);
      const bilek=(t,s)=>s.beden(hac).kol.R.el.getWorldPosition(new V()).add(new V(.02,.03,.03));nac.el('R',bilek,yk-.1,yk+2.2,{gir:.35,cik:.4,kutup:[-.6,-.3,0]}).kavra('R',yk,yk+2.2,{guc:.85});
      const bd=yk+.55,be=elde(hac,'R',{dik:true,sal:.05});h.esya('bakrac',[[-1,be],[bd,dusus(be,BAKRAC,bd,{don:[0,.6,pi/2],sekme:.10})]]);h.ses(bd+.40,'teneke',{yer:BAKRAC}).ses(bd+.45,'su',{yer:BAKRAC});h.lekeler.push({t:bd+.45,x:BAKRAC[0]-.3,z:BAKRAC[2]+.1,boy:.62,sure:1.2,yon:.4});
      nac.kadar(yk+2.6,'dur2').oyna('anlat',{bas:1,son:4.6});nac.el('R',(t,s)=>{const o=s.yer(hac),n=s.yer(nac);return new V(lerp(n.x,o.x,.62),1.36+.05*Math.sin(t*7),lerp(n.z,o.z,.62));},yk+2.7,yk+5.4,{gir:.35,cik:.5,kutup:[-.6,-.6,0]});
      bosEl(hac,yk+2.6,yk+5.6);hac.kadar(yk+5.9,'yas').git([[-8.4,-6.5],[-10.2,-7.4],[-11.8,-8.8]],'hizli',{hiz:1.15});h.devir(yk+3.4,'NACİYE','HACER','“Küpemi çaldın.”');
      // Laf meydana taşınır
      nac.kadar(yk+6.3,'dur2').git([[-4.6,-4.6],[-3.4,-1.6],[-2.25,.25]],'hizli',{yon:yonu([-2.25,.25],[-1.35,1]),hiz:1.1});const ta=nac.an;
      const tk=elde(dur,'R',{kay:[.02,.03,0],don:[0,0,0],dik:true});dur.el('R',yanimda(dur,{ileri:.22,yan:-.10,yuk:1.04}),-1,ta+7.2,{gir:.1,kutup:[-.6,-.7,0]}).kavra('R',-1,1e9,{guc:.8});
      dur.kadar(ta-1.2,'dur2').don([-2.25,.25]).kadar(ta+3.4,'dur2').oyna('dusun',{bas:.5,son:5.2,hiz:1.1});dur.bak(nac,ta-2.4,ta+8);
      nac.bak(dur,ta-1.5,1e9).oyna('anlat',{bas:3.0,son:10.6,hiz:1.0});nac.el('R',t=>new V(-3.0,1.42+.03*Math.sin(t*6),-.62),ta+.8,ta+2.6,{gir:.5,cik:.6,kutup:[-.6,-.6,0]});h.devir(ta+3.2,'NACİYE','DURSUN','“Bu muhacirler gitmeden huzur yok.”');
      dur.kadar(ta+8.4,'dur2').git([[-.6,-.9],[-.9,-3.9],[2.2,-5.6],[5.2,-7.6],[7.6,-9.5],[9.15,-10.15]],'yuru',{hiz:1.08,yon:D});nac.kadar(ta+30,'dur2');
      const td=gecisAn(dur,y=>y.x>5.8,ta+8.4),cep=yanimda(dur,{ileri:.10,yan:-.21,yuk:.90});dur.el('R',cep,td-1.3,td+.7,{gir:.6,cik:.6,kutup:[-1,-.2,-.6]});
      h.esya('tespih',[[-1,tk]],{son:td,boy:1.15});h.esya('tespihYerde',[[td+.02,dusus((t,p,q,s)=>tk(t,p,q,s),TESPIH,td,{don:[0,1.1,0],sekme:.02})]],{boy:1.3});h.ses(td+.42,'dugme-dustu',{yer:TESPIH,guc:.6});
      nefes(h,nac,0,td,2.5,.8);nefes(h,hac,2,yk+6,2.4,.8);nefes(h,dur,ta-4,td+3,2.8,.8);
      h.soz(.5,'Her şey bir küpeyle başladı, müfettiş.',2.6);
      h.soz(3.0,'Muhtarın karısı Naciye. Küpesinin teki suya düştü, haberi olmadı.',3.8);
      h.soz(7.0,'Muhacir Salih’in karısı Hacer su almaya gelmişti.',3.2);
      h.soz(yk+.2,'“Küpemi çaldın,” dedi Naciye.',2.6);
      h.soz(yk+3.2,'Hacer ellerini açtı. Boştu. Boş ele kimse bakmadı.',3.6);
      h.soz(ta-1.6,'Laf, meydana Hacer’den önce vardı.',3);
      h.soz(ta+2.6,'“Bu muhacirler gitmeden köye huzur yok.” Kocasına böyle söyledi.',4.4);
      h.soz(ta+7.8,'Muhtar Dursun bir şey demedi. Kahveye yürüdü.',3.6);
      h.etiket(nac,3.4,7,'Naciye','Muhtarın karısı').etiket(hac,hg-2.8,hg+.6,'Hacer','Salih’in karısı').etiket(dur,ta-.6,ta+3,'Dursun','Muhtar');
      for(let i=0;i<14;i++){const a=i*2.4;h.bulut.push({t:dus+.42,omur:.34,p:D0,v:[Math.cos(a)*.35,1.0+.3*Math.sin(i),Math.sin(a)*.35],g:-8,b0:.010,b1:.006,tur:1,renk:[.6,.72,.9],a:.9});}
      h.isik=t=>t>dus-.2&&t<dus+1.35?lamba([D0[0]+.35,1.35,D0[2]+.55],.30,0xffc98a,7):t>ta-3?t>td-4?lamba([8.6,2.5,-8.6],.6,0xffb066,14):lamba([-.55,2.05,1.9],.55,0xffb066,13):lamba([-4.9,2.35,-6.2],.62,0xffb066,13);
      h.kam(0,{tur:'sabit',a:[CESME[0]-.75,1.18,CESME[2]+1.35],b:[CESME[0]-.60,1.10,CESME[2]+1.22],bak:nac,bakYuk:1.22,fov:38});
      h.kam(dus-.12,{tur:'sabit',a:[D0[0]-.36,.90,D0[2]+.42],b:[D0[0]-.32,.84,D0[2]+.36],bak:[D0[0],.58,D0[2]],fov:34});
      h.kam(dus+1.35,{tur:'sabit',a:[-9.5,1.35,-4.6],b:[-9.0,1.4,-4.9],bak:[-6.6,1.05,-7.4],fov:44});
      h.kam(hg-.6,{tur:'sabit',a:[-8.35,1.42,-6.1],b:[-8.2,1.4,-6.2],bak:hac,bakYuk:1.15,fov:42});
      h.kam(gt-1.5,{tur:'sabit',a:[-2.75,1.52,-3.75],b:[-2.85,1.52,-3.9],bak:nac,bakYuk:1.48,fov:34});
      h.kam(yk-1.3,{tur:'sabit',a:[-8.3,1.36,-5.2],b:[-8.15,1.36,-5.3],bak:[-6.35,1.1,-6.9],fov:42});
      h.kam(bd+.12,{tur:'sabit',a:[-7.25,.40,-5.75],b:[-7.15,.36,-5.85],bak:[BAKRAC[0],.14,BAKRAC[2]],fov:42});
      h.kam(yk+1.7,{tur:'sabit',a:[-6.05,1.55,-5.7],b:[-6.12,1.54,-5.8],bak:hac,bakYuk:1.30,fov:42});
      h.kam(yk+5.7,{tur:'takip',kim:nac,aci:-20,uzak:3.4,yuk:1.6,bakYuk:1.35,fov:48});
      h.kam(ta-.7,{tur:'sabit',a:[-3.6,1.55,2.3],b:[-3.4,1.52,2.15],bak:[-1.8,1.35,.6],fov:40});
      h.kam(ta+3.1,{tur:'sabit',a:[-1.55,1.62,-.75],b:[-1.5,1.6,-.6],bak:dur,bakYuk:1.52,fov:32});
      h.kam(ta+8.2,{tur:'takip',kim:dur,aci:160,uzak:3.4,yuk:1.5,bakYuk:1.3,fov:46});
      h.kam(td-.9,{tur:'sabit',a:[7.0,.52,-7.45],b:[6.9,.40,-7.6],bak:[TESPIH[0],.12,TESPIH[2]],bak2:[TESPIH[0],.04,TESPIH[2]],bakT:.6,bakS:.8,fov:[46,34]});
      h.bitir(td+2.6);
    }
  },
  {
    id:'karar',ad:'Muhtarın tespihi',tur:'tespihYerde',boy:1.3,nerede:'Kahvenin yolu · eşikten on adım önce',yer:TESPIH,don:1.1,saat:'20.10',baslik:'Yedi el',kimden:'Yedi kişi',kime:'Rıza',ne:'Mühürlü emir',
    kur(h,once){
      const dur=h.rol('dursun',kaldigi(once,'dursun')),riz=h.rol('riza',{x:10.78,z:-9.42,yon:2.0,klip:'dur2'}),yedi=kahveOtur(h);
      dur.kadar(.9,'dur2');dur.el('R',[9.93,1.36,-10.42],.1,1.1,{gir:.35,cik:.5,kutup:[-.7,-.5,0]}).kavra('R',.1,1.2,{guc:.9,ac:true});h.kapi('kahve',t=>1.45*yum(.55,1.4,t)*(1-yum(5.4,6.6,t)));h.ses(.5,'kapi-ac',{yer:[10,1.2,-10.2]});
      dur.git([[10.4,-10.25],[11.55,-10.45]],'yuru',{yon:1.95,hiz:1.0});const sa=dur.an;
      for(const [i,r] of yedi.entries()){r.bak(dur,1.2+i*.16,sa+11.5,{gir:.6});}
      riz.bak(dur,1.4,1e9);
      dur.oyna('anlat',{bas:.6,son:11.8,hiz:1.05});const sb=dur.an;dur.bak([14.4,1.2,-11.8],sa,sa+4).bak([12.7,1.2,-8.7],sa+4.2,sa+6.4).bak([14.8,1.2,-12],sa+6.6,sb+3);
      dur.el('R',yanimda(dur,{ileri:.42,yan:-.16,yuk:1.36,sal:.05}),sa+2.2,sa+4.0,{gir:.5,cik:.6,kutup:[-.6,-.6,0]});
      // Eller tek tek kalkar; en son demircininki
      const kalk=yedi.map((r,i)=>sb+.2+[0,.5,.95,1.35,1.7,2.1,4.0][i]);
      yedi.forEach((r,i)=>r.el('R',yanimda(r,{ileri:.20,yan:-.22,yuk:1.58}),kalk[i],kalk[6]+2.8,{gir:.6,cik:.8,kutup:[-.7,-.3,0]}).kavra('R',kalk[i],kalk[6]+3,{guc:.8,ac:true}));
      const bek=yedi[6];bek.bak([14.6,.8,-12.1],sb+.2,kalk[6]-.3,{gir:.6}).bak(dur,kalk[6],kalk[6]+2.4);for(const r of yedi.slice(0,6))r.bak(bek,kalk[5]+.3,kalk[6]+.8,{gir:.5});for(const r of yedi)r.bak([14.2,.75,-11.6],kalk[6]+3,1e9,{gir:.8});
      h.devir(kalk[6]+.7,'YEDİ KİŞİ','DURSUN','Kalkan yedi el');
      // Köşedeki masada yazar, mühürler
      const M=[12.02,.835,-11.42],ya=kalk[6]+3.0;dur.kadar(kalk[6]+1.6,'dur2').git([[11.45,-11.05]],'agir',{yon:yonu([11.45,-11.05],M)});const y0=Math.max(ya,dur.an);dur.kadar(y0,'dur2').oyna('uzat',{bas:.9,son:2.5,hiz:1.2}).dur(3.2,'dur',{gir:.5});
      dur.bak([M[0],M[1],M[2]],y0-.4,y0+5.4,{gir:.5}).el('R',t=>{const u=t-y0-.9;return u<2.3?new V(M[0]-.05+.09*((u*1.1)%1),M[1]+.045,M[2]-.05+.05*Math.floor(u*1.1)):new V(M[0]+.05,M[1]+.06+.22*Math.max(0,Math.sin(Math.min(1,(u-2.3)/.9)*pi)),M[2]+.06);},y0+.3,y0+4.8,{gir:.5,cik:.5,kutup:[-.6,-.1,-.3]}).el('L',[M[0]-.12,M[1]+.03,M[2]+.14],y0+.3,y0+4.8,{gir:.5,cik:.5,kutup:[.6,-.1,-.3]}).kavra('R',y0,1e9,{guc:.8}).kavra('L',y0+.3,y0+4.6,{guc:.8,ac:true});
      const mv=y0+4.1;h.esya('muhur',[[y0+2.9,elde(dur,'R',{dik:true,kay:[0,.02,0]})]],{son:mv+.9,boy:1.5});h.ses(mv,'vur',{yer:M,guc:.7});
      const yaz=yerde(M,[-D,0,-.5]),al=mv+.9,ed=elde(dur,'L',{kay:[.02,.05,.02],don:[-.4,.2,1.2]}),er=elde(riz,'R',{kay:[.03,.03,.02],don:[-.4,.2,1.2]});
      dur.el('L',[M[0]-.05,M[1]+.02,M[2]+.05],al-.5,al+.05,{gir:.4,cik:.2,kutup:[.6,-.1,-.3]}).kavra('L',al-.1,1e9,{guc:.8});
      riz.kadar(al-.6,'dur2').git([[10.72,-10.1]],'agir',{yon:yonu([10.72,-10.1],[11.45,-11.05])});dur.kadar(al+.4,'dur2').don([10.72,-10.1],{hiz:1.4});const ve=Math.max(dur.an,riz.an)+.9,G=[11.02,1.16,-10.5];
      dur.kadar(ve+2.6,'dur2').el('L',G,ve-.7,ve+.1,{gir:.6,cik:.6,kutup:[.7,-.6,0]}).bak(riz,al+.8,ve+4);riz.el('R',G,ve-.5,ve+.3,{gir:.6,cik:.5,kutup:[-.7,-.6,0]}).kavra('R',ve-.05,1e9,{guc:.8});
      h.esya('emir',[[y0-.2,yaz],[al,ed],[ve,gecis(ed,er,ve,ve+.25)]],{son:1e9});h.devir(ve+.1,'DURSUN','RIZA','Mühürlü emir');h.ses(ve,'kumas',{yer:G,guc:.4});
      // Okur, selam durur, çıkar
      const oku=yanimda(riz,{ileri:.30,yan:-.05,yuk:1.24});riz.el('R',oku,ve+.6,ve+3.4,{gir:.5,cik:.5,kutup:[-.7,-.7,0]}).bak((t,s)=>oku(t,s),ve+.7,ve+2.8,{gir:.4}).bak(dur,ve+3,ve+5);
      riz.kadar(ve+3.4,'dur2').el('L',(t,s)=>{const y=s.yer(riz),p=s.beden(riz).basYeri(new V());p.x+=Math.sin(y.yon)*.13+Math.cos(y.yon)*.11;p.z+=Math.cos(y.yon)*.13-Math.sin(y.yon)*.11;p.y+=.07;return p;},ve+3.5,ve+4.5,{gir:.3,cik:.4,kutup:[.9,.1,0]}).kavra('L',ve+3.4,ve+4.6,{guc:.9,ac:true}).kadar(ve+4.9,'dur2');
      const kp=ve+5.0;h.kapilar.kahve=t=>1.45*(yum(.55,1.4,t)*(1-yum(5.4,6.6,t))+yum(kp+.4,kp+1.2,t));h.ses(kp+.3,'kapi-ac',{yer:[10,1.2,-10.2]});
      riz.git([[9.4,-10.25],[7.4,-9.4],[4.6,-6.4],[1.2,-4.6],[-1.9,-3.1],[-3.3,-1.5],[-6.2,-.95],[-10.5,-1.0]],'hizli',{hiz:1.12});
      const o2=gecisAn(riz,y=>y.x<-1.2,kp+1),dt=gecisAn(riz,y=>y.x<-3.75,kp+1);riz.el('R',yanimda(riz,{ileri:.30,yan:-.05,yuk:1.24}),o2-1.6,o2+.2,{gir:.5,cik:.3,kutup:[-.7,-.7,0]}).bak((t,s)=>oku(t,s),o2-1.5,o2+.1,{gir:.4}).el('R',yanimda(riz,{ileri:.12,yan:-.10,yuk:1.20}),dt-.8,dt+.5,{gir:.35,cik:.5,kutup:[-.9,-.4,-.3]});
      h.esyalar.find(o=>o.tur==='emir').yol.push([dt,dusus(er,EMIR,dt,{don:[-D+.06,0,.9],sekme:0,sure:.85})]);h.ses(dt+.8,'sayfa',{yer:EMIR,guc:.4});
      nefes(h,riz,kp+1.5,dt+3,2.3);
      h.soz(.4,'O akşam kahvede yedi kişi vardı.',2.6);
      h.soz(sa+.6,'“Hırsız bunlar,” dedi muhtar. “Bu gece gidiyorlar. Araba gelecek, ev boş kalacak.”',4.8);
      h.soz(sa+5.9,'“Yakalım ki dönmesinler.”',2.8);
      h.soz(sb-.6,'Kimse “emin misin” demedi. Eller kalktı.',3.6);
      h.soz(kalk[6]-.6,'En son demirci Bekir’inki. Kilidi o verecekti.',3.6);
      h.soz(y0+.9,'Muhtar yazdı. Mührü bastı.',2.8);
      h.soz(ve+.6,'Onbaşı Rıza okudu. Emirdi. Emir sorulmazdı.',3.8);
      h.soz(o2-1.4,'Yolda bir daha okudu. “İçinde kimse yoktur.”',3.2);
      h.soz(dt+.2,'Cebine koyduğunu sandı.',2.4);
      h.etiket(riz,ve+.9,ve+4,'Rıza','Onbaşı').etiket(bek,kalk[6]-1.4,kalk[6]+1.8,'Bekir','Demirci');
      h.isik=t=>t<kp+1.6?t<.8?lamba([8.6,2.4,-9.4],.4,0xffb066,12):lamba([12.7,2.25,-10.6],1.0,0xffb469,13):lamba([-.2,2.0,-2.5],.62,0xffb066,14);
      h.kam(0,{tur:'sabit',a:[5.0,.45,-7.9],b:[6.0,1.2,-8.9],bak:[TESPIH[0],.06,TESPIH[2]],bak2:dur,bakYuk2:1.4,bakT:.25,bakS:.7,fov:[34,42]});
      h.kam(1.35,{tur:'sabit',a:[15.6,1.55,-13.1],b:[15.45,1.52,-12.95],bak:dur,bakYuk:1.35,fov:46});
      h.kam(sa+2.6,{tur:'sabit',a:[13.0,1.42,-9.9],b:[12.9,1.42,-10.0],bak:dur,bakYuk:1.5,fov:32});
      h.kam(sa+6.4,{tur:'sabit',a:[10.55,1.72,-11.2],b:[10.7,1.70,-11.1],bak:[13.9,1.02,-11.2],fov:50});
      h.kam(sb-.2,{tur:'sabit',a:[10.3,1.85,-10.9],b:[10.45,1.8,-10.75],bak:[13.6,1.2,-10.9],fov:56});
      h.kam(kalk[6]-.7,{tur:'sabit',a:[13.62,1.28,-12.62],b:[13.72,1.26,-12.6],bak:bek,bakYuk:1.22,fov:34});
      h.kam(y0-.3,{tur:'sabit',a:[12.22,1.42,-10.72],b:[12.18,1.34,-10.8],bak:[M[0]-.06,.86,M[2]],fov:36});
      h.kam(al+.2,{tur:'sabit',a:[12.35,1.58,-9.55],b:[12.2,1.56,-9.65],bak:[11.0,1.34,-10.45],fov:42});
      h.kam(ve+.9,{tur:'sabit',a:[11.62,1.60,-10.32],b:[11.54,1.6,-10.30],bak:riz,bakYuk:1.52,fov:30});
      h.kam(kp+.7,{tur:'takip',kim:riz,aci:-24,uzak:4.0,yuk:1.7,bakYuk:1.3,fov:50});
      h.kam(o2-1.9,{tur:'sabit',a:[-3.2,1.40,-3.9],b:[-3.5,1.36,-3.4],bak:riz,bakYuk:1.4,fov:36});
      h.kam(dt-.15,{tur:'sabit',a:[-3.1,.62,-.05],b:[-3.15,.42,-.2],bak:[EMIR[0],.35,EMIR[2]],bak2:[EMIR[0],.05,EMIR[2]],bakT:.2,bakS:.7,fov:[44,36]});
      h.bitir(dt+2.8);
    }
  },
  {
    id:'cirak',ad:'Mühürlü emir',tur:'emir',boy:1.1,nerede:'Meydanın batı ucu · demircinin yolu',yer:EMIR,yat:-D+.06,don:.9,saat:'21.30',baslik:'Çırak',kimden:'Bekir',kime:'Selim',ne:'Kilit',
    kur(h,once){
      const riz=h.rol('riza',kaldigi(once,'riza')),bek=h.rol('bekir',{x:-22.35,z:6.0,yon:1.9,klip:'dur2'}),sel=h.rol('selim',{x:-20.16,z:6.40,yon:pi,klip:'is'}),ben=h.rol('ben',{x:-18.55,z:5.35,yon:-1.25,klip:'dur2'});
      fener(h,riz);const fIs=h.isik;tasi(riz,-1,1e9);
      riz.git([[-14.5,-.9],[-18.6,.2],[-20.6,2.2],[-20.95,3.35]],'hizli',{hiz:1.1,yon:.1});const ta=riz.an;
      // Çırak dövüyor, arkadaşı ocağın yanında
      const bitis=ta-1.3,vurus=[];for(let t=.55;t<bitis-.4;t+=1.18)vurus.push(t);
      const yuk=t=>{let g=0;for(const v of vurus){const u=t-v;if(u>-.92&&u<.26)g=Math.max(g,u<0?(u<-.17?yum(-.92,-.3,u):1-((u+.17)/.17)**2):.10*Math.sin(Math.min(1,u/.26)*pi));}return g;};
      sel.dur(bitis,'dur').el('R',t=>nokta([-19.98,1.075,6.16],[-19.88,1.62,6.22],yuk(t)),-1,bitis+.5,{kutup:[-.9,-.3,-.2],cik:.8}).kavra('R',-1,bitis+1.2,{guc:1}).el('L',[-20.40,1.02,6.1],-1,bitis+.2,{kutup:[.8,-.5,0]}).kavra('L',-1,bitis+.4,{guc:.9}).bak([-20.15,.95,5.85],-1,2.6).bak(ben,2.8,4.6).bak([-20.15,.95,5.85],4.8,bitis-.3).bak(riz,bitis-.2,ta+1.4,{gir:.5});
      for(const t of vurus){h.ses(t,'ors',{yer:[-20.15,1,5.85],guc:.8});kivilcim(h,t,[-20.15,.98,5.85]);}h.surekli((t,s)=>s.harlat?.(t<bitis?.55:.2));
      h.esya('cekic',[[-1,elde(sel,'R')],[bitis+.55,gecis(elde(sel,'R'),yerde([-20.1,.955,5.9],[0,.9,D]),bitis+.55,bitis+.95)]]);h.ses(bitis+.93,'vur',{yer:[-20.1,1,5.9],guc:.4});h.esya('demir',[[-1,elde(sel,'L',{kay:[0,0,.02],don:[0,.25,0]})],[bitis+.2,yerde([-20.42,.965,5.98],[0,1,0])]]);
      ben.oyna('anlat',{bas:4,son:9.5}).kadar(ta+12,'dur2').bak(sel,-1,ta-1).bak(riz,ta-.8,ta+3).bak(sel,ta+3.2,ta+22);
      // Bekir kilidi çırağa uzatır, yüzüne bakmaz
      const v1=ta+3.1,G1=[-21.28,1.08,6.05],kb=elde(bek,'R',{kay:[.01,.02,0],don:[0,0,D]}),ks=elde(sel,'R',{kay:[.01,.02,0],don:[0,0,D]});
      bek.kadar(ta+.5,'dur2').git([[-21.72,6.05]],'agir',{yon:D}).kadar(ta+30,'dur2');bek.bak(riz,ta-1,ta+1).bak(sel,ta+1.2,v1-.6).bak([-21.6,.5,5.2],v1-.4,1e9,{gir:.8});
      sel.kadar(ta+.8,'dur2').don([-21.72,6.05]).kadar(v1+.9,'dur2').bak(bek,ta+1.6,v1+1.3);
      bek.el('R',G1,v1-1.0,v1+.2,{gir:.7,cik:.6,kutup:[-.7,-.6,0]}).kavra('R',ta,v1+.05,{guc:.9});sel.el('R',[G1[0]+.04,G1[1],G1[2]],v1-.6,v1+.3,{gir:.6,cik:.6,kutup:[-.7,-.6,0]}).kavra('R',v1,v1+6,{guc:.9});
      h.devir(v1+.2,'BEKİR','SELİM','Bir kilit, bir anahtar');h.ses(v1+.1,'anahtarlik',{yer:G1});
      // Selim dışarı, onbaşıya
      sel.git([[-20.95,5.0],[-20.95,4.28]],'yuru',{yon:pi});const v2=sel.an+1.5,G2=[-20.93,1.14,3.82],kr=elde(riz,'R',{kay:[.01,.02,0],don:[0,0,D]});
      sel.kadar(v2+3.4,'dur2').bak(riz,v2-2.2,v2+3).el('R',G2,v2-.9,v2+.2,{gir:.6,cik:.6,kutup:[-.7,-.6,0]});riz.kadar(v2+2.2,'dur2').bak(sel,ta,v2+2).el('R',[G2[0],G2[1],G2[2]-.03],v2-.6,v2+.3,{gir:.6,cik:.6,kutup:[-.7,-.6,0]}).kavra('R',v2-.05,1e9,{guc:.9});
      h.esya('kilit',[[ta+.2,kb],[v1,gecis(kb,ks,v1,v1+.28)],[v2,gecis(ks,kr,v2,v2+.28)]],{boy:1.15});h.devir(v2+.2,'SELİM','RIZA','“Kimin kapısına?”');
      riz.git([[-20.4,1.6],[-18.2,-.4],[-14,-1.0],[-10.2,-2.2],[-9.3,-5.6],[-9.9,-7.3]],'yuru',{hiz:1.12});
      // Önlüğünde ikinci anahtar
      const yb=v2+3.6,av=yanimda(sel,{ileri:.30,yan:-.03,yuk:1.20}),on=yanimda(sel,{ileri:.15,yan:-.08,yuk:.98});sel.kadar(yb+3.8,'dur2').el('R',on,yb,yb+.9,{gir:.5,cik:.3,kutup:[-.9,-.4,-.3]}).el('R',av,yb+1.1,yb+3.6,{gir:.45,cik:.4,kutup:[-.7,-.7,0]}).kavra('R',yb+1.2,yb+3.6,{guc:.35}).bak((t,s)=>av(t,s),yb+1.0,yb+2.7,{gir:.35}).bak([-18,1.2,-.4],yb+2.9,yb+4.4).kavra('R',yb+3.7,1e9,{guc:.95});
      const ye=elde(sel,'R',{kay:[.012,.014,0],don:[0,.4,0]});
      ben.kadar(yb+1.6,'dur2').git([[-19.2,4.6],[-20.0,3.6]],'yuru',{yon:yonu([-20,3.6],[-20.95,4.28])});ben.bak(sel,yb,1e9).kadar(yb+5.6,'dur2').git([[-18.6,1.4],[-14,-.4],[-7.6,-.3],[-3.2,2.2]],'yuru',{hiz:1});
      sel.git([[-20.6,2.4],[-19.0,.2],[-15.2,-.95],[-11.4,-1.35],[-9.1,-2.7],[-8.0,-3.75],[-7.55,-4.6]],'kos',{hiz:.95,yon:yonu([-7.55,-4.6],[-12,-9])});const td=gecisAn(sel,y=>y.x>-10.75,yb+4);sel.kadar(sel.an+3,'tedirgin').bak([-12.4,1.1,-9.2],td+.6,1e9);
      h.esya('anahtar',[[yb+.9,ye],[td,dusus(ye,YEDEK,td,{don:[0,.7,0],sekme:.03})]],{boy:1.3});h.ses(yb+1.2,'anahtarlik',{yer:[-20.9,1.2,4]}).ses(td+.42,'dugme-dustu',{yer:YEDEK,guc:.4});
      nefes(h,riz,0,td,2.5);nefes(h,sel,yb,td+3,1.5,1.1);nefes(h,ben,yb+2,td,2.6);
      h.soz(.4,'Kilidi demirci döver. Kapıya götüren hep çıraktır.',3.6);
      h.soz(4.4,'Selim. On dokuz yaşında, kimsesiz. Ocağın öbür yanında tek arkadaşı otururdu.',4.6);
      h.soz(9.1,'Sen, müfettiş.',2.2);
      h.soz(ta+1.0,'“Bunu onbaşıya ver,” dedi Bekir. Çırağının yüzüne bakmadı.',4.0);
      h.soz(v2-.8,'“Kimin kapısına?” diye sordu Selim. Cevap veren olmadı.',4.0);
      h.soz(yb+.7,'Her kilidin iki anahtarı olur. İkincisi önlüğünde kalmış.',3.8);
      h.soz(yb+5.0,'“Yetiştirip geleyim,” dedi. Sen eve yürüdün.',3.6);
      h.soz(td-.4,'Koşarken elinden kaydı. Duymadı.',3.0);
      h.etiket(sel,4.6,8.4,'Selim','Demirci çırağı').etiket(ben,9.2,12,'Sen','Müfettişin oğlu');
      h.isik=(t,s)=>t>2.6&&t<11?lamba([-21.5,2.0,4.6],.42,0xffa860,10):t>Math.max(13.4,ta+.9)&&t<v1+1.2?lamba([-20.3,2.0,4.5],.40,0xffa860,10):t>yb+.85&&t<yb+3.2?lamba([-20.2,1.9,3.4],.34,0xffa860,8):t>yb+4.4?lamba([-9.4,2.3,-4.9],.5,0xffb066,13):fIs(t,s);
      h.kam(0,{tur:'sabit',a:[-4.6,.40,-.35],b:[-5.0,.9,-.1],bak:[EMIR[0],.05,EMIR[2]],bak2:riz,bakYuk2:1.3,bakT:.7,bakS:1.2,fov:[34,44]});
      h.kam(2.7,{tur:'sabit',a:[-21.7,1.45,4.4],b:[-21.5,1.42,4.55],bak:[-19.6,1.25,6.0],fov:44});
      h.kam(8.6,{tur:'sabit',a:[-20.9,1.55,6.5],b:[-20.75,1.55,6.35],bak:ben,bakYuk:1.5,fov:32});
      h.kam(11.0,{tur:'takip',kim:riz,aci:22,uzak:3.6,yuk:1.7,bakYuk:1.3,fov:46});
      h.kam(Math.max(13.4,ta+.9),{tur:'sabit',a:[-20.45,1.55,4.75],b:[-20.6,1.52,4.85],bak:[-21.35,1.25,6.05],fov:42});
      h.kam(v1+1.2,{tur:'sabit',a:[-19.35,1.55,3.1],b:[-19.5,1.52,3.2],bak:[-20.95,1.25,3.85],fov:42});
      h.kam(v2+1.1,{tur:'sabit',a:[-20.35,1.62,3.35],b:[-20.42,1.6,3.42],bak:sel,bakYuk:1.5,fov:32});
      h.kam(yb+.9,{tur:'sabit',a:[-20.75,1.62,3.35],b:[-20.78,1.58,3.42],bak:(t,c)=>c.set(-20.93,1.22,4.02),fov:34});
      h.kam(yb+3.2,{tur:'sabit',a:[-19.2,1.4,1.6],b:[-18.9,1.4,1.2],bak:sel,bakYuk:1.3,fov:46});
      h.kam(yb+6.0,{tur:'takip',kim:sel,aci:158,uzak:3.3,yuk:1.35,bakYuk:1.25,fov:48});
      h.kam(td-.25,{tur:'sabit',a:[-9.3,.52,-.95],b:[-9.4,.42,-1.05],bak:[YEDEK[0],.25,YEDEK[2]],bak2:[YEDEK[0],.05,YEDEK[2]],bakT:.1,bakS:.6,fov:[46,34]});
      h.kam(td+1.7,{tur:'sabit',a:[-8.75,1.5,-5.6],b:[-8.65,1.5,-5.5],bak:sel,bakYuk:1.48,fov:36});
      h.bitir(td+3.6);
    }
  },
  {
    id:'emir',ad:'Yedek anahtar',tur:'anahtar',boy:1.3,nerede:'Çeşmenin yolu · karın içi',yer:YEDEK,don:.7,saat:'23.50',baslik:'Emir',kimden:'Rıza',kime:'Salih’in kapısı',ne:'Kilit ve ateş',
    kur(h,once){
      const riz=h.rol('riza',{...kaldigi(once,'riza')}),sel=h.rol('selim',{...kaldigi(once,'selim'),klip:'tedirgin'}),HL=KILIT;
      fener(h,riz);const eldeF=elde(riz,'L',{dik:true,kay:[0,.004,0],sal:.045}),T0=[-12.12,.47,-9.86],F0=[-12.1,.356,-8.32];
      riz.git([[-10.8,-8.5],[-11.75,-9.0]],'yuru',{yon:-D,bas:false});const tc=riz.an;tasi(riz,-1,tc+.9);riz.oyna('uzat',{bas:.9,son:3.3,hiz:1.5}).oyna('topla',{bas:.5,son:2.7,hiz:1.5});const br=tc+1.45;
      riz.el('L',[F0[0],F0[1]+.03,F0[2]],tc+.7,br+.05,{gir:.6,cik:.5});h.esyalar.find(o=>o.tur==='fener').yol.push([br,gecis(eldeF,yerde(F0),br,br+.14)]);
      for(let i=0;i<2;i++)h.esya('teneke#'+i,[[-1,yerde([-12.62+.02*i,.47,-11.55+i*.29],[0,.2*i-.1,0])]]);
      riz.git([[-12.44,-9.2]],'agir',{yon:-D});const S0=riz.an;
      // Kilit halkaya
      riz.oyna('is',{bas:1.1,son:4.9});const ki=S0+2.3,eK=elde(riz,'R',{kay:[.01,.02,0],don:[0,0,D]}),as=yerde([HL[0]+.012,HL[1]+.012,HL[2]],[0,D,0]);
      riz.el('R',[HL[0]+.055,HL[1]-.075,HL[2]-.055],S0+.6,ki+.5,{gir:.7,cik:.5,kutup:[-.7,-.6,0]}).el('L',[HL[0]+.06,HL[1]-.10,HL[2]+.06],S0+.9,ki+1.3,{gir:.7,cik:.5,kutup:[.7,-.6,0]}).kavra('R',-1,ki+.6,{guc:.9}).kavra('L',S0+.8,ki+1.4,{guc:.8}).bak(HL,S0+.2,ki+1.4);
      h.esya('kilit',[[-1,eK],[ki-.35,gecis(eK,as,ki-.35,ki)]],{boy:1.15});h.ses(ki,'kilit',{yer:HL});h.devir(ki,'RIZA','SALİH’İN KAPISI','Dışarıdan vurulan kilit');
      // Gazı döker
      const d0=riz.an;riz.oyna('uzat',{bas:.9,son:3.3,hiz:1.5}).oyna('topla',{bas:.5,son:2.4,hiz:1.2});const al=d0+1.45,dk=al+1.0,ds=dk+2.6;
      riz.kadar(ds,'dur2').el('R',t=>t<al+.05?new V(T0[0],T0[1]+.03,T0[2]):nokta([-12.2,.86,-9.72],[-12.34,.92,-9.5],yum(dk,ds,t)),d0+.6,ds+.6,{gir:.7,cik:.7,kutup:[-.8,-.3,0]}).kavra('R',al,ds+.4,{guc:1}).bak([-12.8,.2,-9.6],d0+.2,ds);
      const egik=(t,p,q,s)=>{elde(riz,'R',{dik:true})(t,p,q,s);const a=yum(dk-.2,dk+.5,t)*(1-yum(ds-.1,ds+.3,t));if(a>0){const k=new V(0,0,1).applyQuaternion(q);q.premultiply(q.clone().setFromAxisAngle(k,1.25*a));p.y+=.10*a;}return true;};
      h.esya('teneke',[[-1,yerde(T0,[0,.1,0])],[al,egik],[ds+.35,gecis(egik,yerde([-11.95,.47,-10.25],[0,.6,0]),ds+.35,ds+.75)]]);h.ses(al,'teneke',{yer:T0,guc:.6}).ses(ds+.75,'teneke',{yer:[-11.95,.2,-10.2],guc:.8}).ses(dk+.3,'dokme',{yer:[-12.7,.3,-9.4]});
      for(let t=dk+.35;t<ds;t+=.022){const k=Math.sin(t*91);h.bulut.push({t,omur:.42,p:[-12.52+.01*k,.80,-9.34+.02*Math.cos(t*77)],v:[-.42+.1*k,-.4,-.10+.12*Math.cos(t*63)],g:-7.5,b0:.026,b1:.040,tur:0,a:.55,renk:[1.0,.86,.6]});}
      h.lekeler.push({t:dk+.6,x:-12.5,z:-9.45,boy:.95,uz:1.3,sure:2.4,yon:.3},{t:dk+1.1,x:-12.22,z:-9.9,boy:.6,sure:2,yon:1.2});
      // Kibrit
      riz.git([[-11.75,-9.05]],'agir',{geri:true});const m0=riz.an,m1=m0+1.15;riz.oyna('is',{bas:5.2,son:8.6,hiz:.95});const at=m1+1.5,sol=yanimda(riz,{ileri:.33,yan:.07,yuk:1.17}),sagK=yanimda(riz,{ileri:.35,yan:-.055,yuk:1.21}),sagB=yanimda(riz,{ileri:.36,yan:.03,yuk:1.20});
      riz.el('L',sol,m0+.3,at+.1,{gir:.6,kutup:[.7,-.6,-.2]}).el('R',(t,s)=>{const u=1-Math.min(1,Math.abs(t-m1)/.11),a=sagK(t,s);return u>0?a.lerp(sagB(t,s),u):a;},m0+.3,at-.15,{gir:.6,cik:.2,kutup:[-.7,-.6,-.2]}).kavra('R',m0,at,{guc:.9}).bak((t,s)=>sagK(t,s),m0+.4,at-.1).el('R',yanimda(riz,{ileri:.62,yan:-.16,yuk:1.05}),at-.12,at+.35,{gir:.14,cik:.5,kutup:[-.6,-.6,0]}).bak([-12.6,.2,-9.4],at,at+2.0);
      const kib=elde(riz,'R',{kay:[.034,.018,.024],don:[0,-.5,.5]});h.esya('kibrit',[[m0+.7,kib],[at,gecis(kib,yerde([-12.45,.17,-9.5]),at,at+.42,{yay:.12,takla:9})]],{son:at+.5});
      h.esya('alevcik',[[m1,(t,p,q,s)=>{const n=s.esya('kibrit');p.set(.024,0,0).applyQuaternion(n.quaternion).add(n.position);q.identity();return true;}]],{son:at+.5,boy:t=>Math.max(.02,.35+.75*yum(0,.12,t-m1)-.35*yum(.12,.4,t-m1))});h.ses(m1,'kibrit',{yer:[-12,1.2,-9.1]}).ses(at+.42,'tutusma',{yer:[-12.6,.3,-9.4]});
      // Çocuk öksürür; cebinde emri arar
      const ok=at+2.4;h.ses(ok,'oksuruk',{yer:[-13.8,1,-9.2]}).ses(ok+.72,'oksuruk',{yer:[-13.8,1,-9.2],guc:.8}).ses(ok+4.0,'oksuruk',{yer:[-13.8,1,-9.2],guc:.7});
      const c1=yanimda(riz,{ileri:.13,yan:-.09,yuk:1.22}),c2=yanimda(riz,{ileri:.13,yan:.09,yuk:1.18}),c3=yanimda(riz,{ileri:.10,yan:-.17,yuk:.98});
      riz.kadar(ok+.1,'dur2').bak([-13.2,1.25,-9.2],ok+.1,ok+2.0,{gir:.18}).el('R',c1,ok+1.4,ok+2.1,{gir:.35,cik:.25,kutup:[-.9,-.4,0]}).el('L',c2,ok+1.9,ok+2.7,{gir:.35,cik:.3,kutup:[.9,-.4,0]}).el('R',c3,ok+2.4,ok+3.3,{gir:.35,cik:.4,kutup:[-.9,-.4,-.3]}).bak((t,s)=>c1(t,s),ok+2.1,ok+3.3,{gir:.3});h.ses(ok+1.6,'kumas',{yer:[-11.8,1.2,-9.1]});
      riz.dur(4.4,'tedirgin',{bas:2}).git([[-11.1,-9.0]],'yuru',{geri:true,hiz:1.2}).dur(1.6,'tedirgin').git([[-10.2,-7.8],[-8.8,-6.6],[-5.6,-4.6],[-1.6,-4.4],[4,-6.6]],'hizli',{hiz:1.15});
      const g=t=>.17*yum(at+.35,at+3.2,t)+.30*yum(at+5.4,at+12,t);h.ates=t=>[g(t),0];
      // Selim önlüğünü yoklar: anahtar yok. Karı elleriyle kazar
      const kz=ok+4.6,o1=yanimda(sel,{ileri:.15,yan:-.08,yuk:.98}),o2=yanimda(sel,{ileri:.15,yan:.09,yuk:.96});
      sel.kadar(ok+1.0,'tedirgin').bak([-12.4,1.1,-9.2],-1,ok+1.6).el('R',o1,ok+1.4,ok+3.6,{gir:.3,cik:.3,kutup:[-.9,-.4,0]}).el('L',o2,ok+1.6,ok+3.7,{gir:.3,cik:.3,kutup:[.9,-.4,0]}).kadar(ok+3.6,'tedirgin');
      sel.git([[-7.0,-3.4],[-6.3,-2.6]],'kos',{yon:-.7,hiz:1}).oyna('cok',{bas:.5,son:3.5,hiz:2.2});const c0=sel.an;sel.kadar(c0+4.4,'cokuk');
      const [kx,kz0,ky]=[sel.x,sel.z,sel.yon],kaz=k=>t=>{const y=ky,u=t*5.2+(k>0?0:pi),i=.46+.13*Math.cos(u),ya=k*(.15+.05*Math.sin(t*1.7)),n=Math.sin(y),c=Math.cos(y);return new V(kx+n*i+c*ya,.06+.10*Math.max(0,Math.sin(u)),kz0+c*i-n*ya);};
      sel.el('R',kaz(-1),c0-.4,c0+3.9,{gir:.4,cik:.4,kutup:[-.7,-.1,-.3]}).el('L',kaz(1),c0-.4,c0+3.9,{gir:.4,cik:.4,kutup:[.7,-.1,-.3]}).kavra('R',c0-.4,c0+4,{guc:.45}).kavra('L',c0-.4,c0+4,{guc:.45}).bak((t,s)=>kaz(.2)(t,s),c0-.3,c0+3.6);
      for(let t=c0;t<c0+3.7;t+=.09)for(let k=0;k<3;k++){const r=rast(t*31+k);h.bulut.push({t,omur:.5+.3*r,p:[sel.x+Math.sin(sel.yon)*.42+(r-.5)*.3,.06,sel.z+Math.cos(sel.yon)*.42],v:[(r-.5)*1.6,1.1+.8*r,-.9+.6*rast(t+k)],g:-4.5,b0:.04,b1:.16,a:.5,renk:[1.6,1.8,2.2]});}for(let t=c0+.1;t<c0+3.6;t+=.6)h.ses(t,'kumas',{yer:[-6.3,.1,-2.6],guc:.5});
      sel.oyna('kalk',{bas:1.0,son:3.6,hiz:2.4}).bak([-12.4,2,-9.2],c0+4.0,c0+5.4,{gir:.3}).git([[-5.0,-.4],[-3.2,3.6],[-1.2,8.6],[-.1,12.4],[.08,14.26]],'yarali',{yon:0,hiz:1.06});const tb=sel.an;
      // Bizim kapı
      const P=[-.12,1.45,14.93],yv=[tb+.35,tb+.70,tb+1.05,tb+2.7,tb+3.05,tb+3.8];yumruk(h,sel,'R',P,[0,-1],yv,{t0:tb-.1,t1:tb+4.4});sel.el('L',[.36,1.34,14.90],tb+.2,tb+4.6,{gir:.4,cik:.5,kutup:[.7,-.6,0]}).kavra('L',tb+.3,tb+4.6,{guc:.9,ac:true}).bak([0,1.5,15.4],tb-.4,tb+6);
      const ben=h.rol('ben',{x:.26,z:16.35,yon:pi,klip:'tedirgin'}),bab=h.rol('aga3',{ad:'babam',x:-.46,z:16.78,yon:2.55,klip:'dur2'}),ti=tb+1.75;
      ben.kadar(ti+2.0,'tedirgin').git([[.24,15.78]],'yuru',{yon:pi,hiz:1.1});const uz=ben.an;ben.el('R',[.44,1.09,15.17],uz-.4,uz+1.6,{gir:.5,cik:.5,kutup:[-.6,-.7,0]}).kavra('R',uz-.1,uz+1.4,{guc:.6}).dur(40,'dur2').bak([0,1.5,15],ti-1,uz+1.4).bak([.1,.3,15.3],uz+2.4,1e9,{gir:.9});
      bab.bak(ben,ti-1,1e9).kadar(uz-.9,'dur2').git([[-.28,16.20]],'yuru',{yon:2.5,hiz:1.2}).dur(40,'dur2');bab.el('R',(t,s)=>s.beden(ben).kol.R.el.getWorldPosition(new V()).add(new V(-.02,.05,.06)),uz+.4,uz+3.0,{gir:.4,cik:.6,kutup:[-.7,-.3,0]}).kavra('R',uz+.6,uz+3,{guc:.8}).el('L',(t,s)=>{const o=s.yer(ben),a=o.yon;return new V(o.x-.17*Math.cos(a),o.y+1.44,o.z+.17*Math.sin(a));},uz+.2,1e9,{gir:.6,kutup:[.5,-.6,0]}).kavra('L',uz+.2,1e9,{guc:.45});
      h.devir(uz+1.2,'BABAN','SEN','“Açma.”');
      // Eldiven elinden sıyrılmış, eşikte kalır; bekler, gider
      const gd=Math.max(tb+4.9,uz+2.2),el_=elde(sel,'L',{kay:[.03,.02,0],don:[0,.4,.8]});h.esya('eldiven',[[tb+.1,el_],[gd,dusus(el_,ELDIVEN,gd,{don:[0,2.2,0],sekme:.02})]],{boy:1.1});h.ses(gd+.4,'kumas',{yer:ELDIVEN,guc:.7});
      sel.kadar(gd+1.7,'tedirgin').bak([0,1.45,15.2],gd-.6,gd+1.6).git([[-.4,12.2],[-1.9,6.4],[-3.8,.2],[-5.4,-4.6]],'yarali',{hiz:1.05});const son=gd+4.2;
      const f0=h.isik;h.isik=(t,s)=>{
        if(t>gd-.4)return lamba([1.05,2.0,13.5],.44,0xffb066,12);
        if(t>ti-.05&&t<gd-.35)return lamba([-.35,2.15,15.35],.40,0xffae66,9);
        if(t>tb-1.8)return lamba([1.05,2.35,13.9],.42,0xffb066,12);
        if(t>at+.9)return {p:new V(-12.25,1.5+.08*Math.sin(t*9),-9.35),guc:lerp(.34,.95,Math.min(1,(t-at-.9)/4))*(.75+1.6*g(t)),renk:0xff8a3c,erim:36};
        if(t>m1-.02){const n=s.esya('alevcik');return {p:n.position.clone().add(new V(.05,.05,0)),guc:.20};}
        return f0(t,s);
      };
      nefes(h,riz,0,at+3,2.5);nefes(h,sel,ok,son,1.3,1.2);
      h.soz(.4,'Rıza kapıyı kilitledi. “İçinde kimse yoktur.” Kâğıtta öyle yazıyordu.',4.4);
      h.soz(ki+.6,'Araba o gece hiç gelmedi. İçeride beş kişi nefesini tutmuştu.',3.8);
      h.soz(dk+.4,'Emir kuluydu. Döktü.',2.4);
      h.soz(ok+.3,'İçeriden bir çocuk öksürdü.',2.8);
      h.soz(ok+3.2,'Emri aradı, sanki kâğıt ona ne yapacağını söyleyecekti. Bulamadı. Geri çekildi.',4.8);
      h.soz(c0-.3,'Selim’in önlüğü boştu. Anahtarı karda, elleriyle aradı.',4.0);
      h.soz(tb-2.4,'Açılacağını bildiği tek bir kapı vardı. Seninki.',3.4);
      h.soz(ti+.5,'Kapının arkasındaydın. Nefesini duydu.',3.0);
      h.soz(uz+.7,'“Açma,” dedi baban.',2.4);
      h.soz(gd+.3,'Açmadın.',2.6);
      h.etiket(bab,uz-.4,uz+2.6,'Baban','Köyün müfettişi');
      h.kam(0,{tur:'sabit',a:[-9.6,.36,-1.15],b:[-9.1,1.3,-3.0],bak:[YEDEK[0],.06,YEDEK[2]],bak2:sel,bakYuk2:1.35,bakT:.4,bakS:.9,fov:[32,42]});
      h.kam(2.1,{tur:'sabit',a:[-9.1,1.45,-11.6],b:[-9.6,1.35,-11.0],bak:riz,bakYuk:1.15,fov:43});
      h.kam(S0+.4,{tur:'sabit',a:[-12.73,1.47,-8.44],b:[-12.72,1.42,-8.56],bak:[HL[0]+.05,HL[1]-.05,HL[2]],fov:42});
      h.kam(ki+1.5,{tur:'sabit',a:[-8.75,1.5,-5.6],b:[-8.65,1.5,-5.5],bak:sel,bakYuk:1.48,fov:34});
      h.kam(d0+1.2,{tur:'sabit',a:[-10.5,.42,-11.3],b:[-10.7,.45,-11.0],bak:[-12.4,.62,-9.5],fov:40});
      h.kam(m0+.2,{tur:'sabit',a:[-12.68,1.38,-8.72],b:[-12.66,1.42,-8.82],bak:[-11.92,1.38,-9.06],fov:40});
      h.kam(at-.15,{tur:'sabit',a:[-9.7,.62,-10.9],b:[-9.5,.7,-10.8],bak:[-12.3,.9,-9.3],fov:44});
      h.kam(ok-.2,{tur:'sabit',a:[-12.72,1.5,-8.3],b:[-12.6,1.5,-8.45],bak:riz,bakYuk:1.5,fov:34});
      h.kam(kz-.2,{tur:'sabit',a:[-5.9,.75,-4.6],b:[-5.7,.7,-4.3],bak:sel,bakYuk:.95,fov:46});
      h.kam(c0+.6,{tur:'sabit',a:[-7.35,.46,-1.55],b:[-7.2,.44,-1.65],bak:[-6.45,.36,-2.45],fov:44});
      h.kam(c0+4.2,{tur:'takip',kim:sel,aci:170,uzak:3.2,yuk:1.3,bakYuk:1.3,fov:50});
      h.kam(tb-1.6,{tur:'sabit',a:[-1.35,1.62,11.9],b:[-1.25,1.58,12.3],bak:[.06,1.36,14.6],fov:44});
      h.kam(ti,{tur:'sabit',a:[-1.5,1.44,15.42],b:[-1.38,1.43,15.48],bak:[.04,1.36,16.42],fov:42});
      h.kam(uz-.3,{tur:'sabit',a:[-1.45,1.5,15.35],b:[-1.35,1.48,15.4],bak:[.12,1.32,15.75],fov:42});
      h.kam(gd-.35,{tur:'sabit',a:[1.45,.62,13.35],b:[1.4,.52,13.4],bak:[.42,.5,14.15],bak2:[ELDIVEN[0],.05,ELDIVEN[2]],bakT:.2,bakS:.7,fov:[46,38]});
      h.kam(gd+1.6,{tur:'sabit',a:[.95,.24,14.62],b:[1.0,.30,14.66],bak:[.0,.75,11.5],fov:46});
      h.bitir(son);
    }
  },
  {
    id:'kupe',ad:'Çırağın eldiveni',tur:'eldiven',boy:1.1,nerede:'Babanın ofisi · kapının eşiği',yer:ELDIVEN,don:2.2,saat:'00.20',baslik:'Buzun içindeki',kimden:'Selim',kime:'Naciye',ne:'Çalınmamış küpe',
    kur(h,once){
      const sel=h.rol('selim',{...kaldigi(once,'selim'),klip:'dur2'});const [cx,cz]=yanC(.02,.98);sel.isinla(-4.9,-4.9,yonu([-4.9,-4.9],[cx,cz]));
      sel.git([[-5.7,-6.4],[cx,cz]],'yarali',{yon:CY,bas:false});const ce=sel.an,B=CESME,v1=ce+.55,v2=ce+1.05,bul=ce+2.0;
      const vr=t=>{let k=0;for(const v of [v1,v2]){const u=t-v;if(u>-.36&&u<=0)k=Math.max(k,u<-.12?yum(-.36,-.14,u):1-((u+.12)/.12)**2);}return new V(B[0]+.06*k,B[1]+.42*k,B[2]+.12*k);};
      sel.oyna('uzat',{bas:1.0,son:2.9,hiz:1.2}).dur(2.4,'dur',{gir:.6}).el('R',vr,ce+.05,v2+.3,{gir:.35,cik:.3,kutup:[-.6,.1,-.4]}).kavra('R',ce,v2+.3,{guc:1}).bak(B,ce-.3,bul+.6);
      for(const v of [v1,v2]){h.ses(v,'buz',{yer:B});for(let i=0;i<16;i++){const a=i*2.4,u=.5+.5*Math.sin(i*5.1);h.bulut.push({t:v,omur:.45+.3*u,p:B,v:[Math.cos(a)*(.5+u),1.1+1.5*u,Math.sin(a)*(.5+u)],g:-9,b0:.030,b1:.018,tur:1,renk:[.42,.55,.72],a:.8});}}
      const K0=[B[0]+.14,B[1]+.01,B[2]-.03],av=yanimda(sel,{ileri:.30,yan:-.04,yuk:1.22}),ke=elde(sel,'R',{kay:[.03,.030,.02],don:[1.2,0,.4]});
      sel.el('R',[K0[0],K0[1]+.04,K0[2]],bul-.4,bul+.2,{gir:.35,cik:.3,kutup:[-.6,.1,-.4]}).el('R',av,bul+.5,bul+3.0,{gir:.5,cik:.4,kutup:[-.7,-.7,0],yon:[0,CY,0]}).kavra('R',bul+.3,bul+3.1,{guc:.5,ac:true}).bak((t,s)=>av(t,s),bul+.6,bul+2.9,{gir:.4}).kavra('R',bul+3.1,1e9,{guc:.9});
      let kd=1e9;const kup=h.esya('kupe',[[-1,yerde(K0,[1.2,.4,0])],[bul+.15,ke]],{boy:t=>t<bul+.3?1.7:t<kd?1.2:1.9});h.ses(bul,'su',{yer:B,guc:.7});
      // Kendini ıslatmadan koşar: kapı
      sel.kadar(bul+3.2,'dur2').git([[-7.7,-6.3],[-9.7,-7.4],[-11.4,-8.9],[-12.36,-9.18]],'yarali',{yon:-D,hiz:1.05});const kp=sel.an,vs=[kp+.45,kp+.95,kp+1.5],kir=kp+1.95,sar=sarsinti(vs,.055),KP=[-12.90,1.30,-9.35];
      yumruk(h,sel,'L',KP,[1,0],vs,{t0:kp-.1,t1:kp+1.7,tur:'kapi-omuz',kutup:[.7,-.5,.3]});sel.kadar(kir,'dur').bak([-13.4,1.3,-9.2],kp-.5,kir+2);h.ses(kir,'kapi-kir',{yer:[-12.9,1.2,-9.2]});
      h.evKapi=t=>{const u=t-kir;if(u<0){const s=Math.max(0,sar(t));return [s,s*.7];}const k=1-Math.exp(-u*6.5)*Math.cos(u*8.5);return [1.92*k,1.70*k];};
      const as=yerde([KILIT[0]+.012,KILIT[1]+.012,KILIT[2]],[0,D,0]);h.esya('kilit',[[-1,as],[kir,dusus(as,[-10.4,.05,-10.3],kir,{don:[1.4,.4,0],sekme:.2})]],{boy:1.15});patla(h,kir,[-12.7,1.2,-9.2]);
      // Eşikte ışığın içinde dört kişi; kiriş iner
      const aile=[['hacer','hacer',-14.45,-9.75],['zehra','zehra',-14.05,-9.40],['ali','ali',-14.0,-8.98],['nine','nine',-14.5,-8.55]].map(([kim,ad,x,z],i)=>{const r=h.rol(kim,{ad,x,z,yon:D,klip:'kDur'});r.gorun([kir+.2+i*.1,kir+2.3]);r.izBirakir=false;r.dur(60,i<2?'kDur':'dur').bak(sel,0,1e9);r.son=(t,b)=>{b.u.uNur.value=.55;};return r;});
      aile[2].el('R',yanimda(aile[2],{ileri:.42,yan:-.05,yuk:1.02}),kir+.4,1e9,{gir:.7,kutup:[-.5,-.6,0]}).kavra('R',kir+.4,1e9,{guc:.7,ac:true});
      const kr=kir+2.2,le=yerde([-13.35,2.42,-9.2],[.06,0,0]),im=yerde([-13.1,.82,-9.2],[.62,.10,0]);h.esya('kiris',[[kr-.7,le],[kr,gecis(le,im,kr,kr+.42,{duz:true})]]);h.ses(kr+.36,'kiris',{yer:[-13,1,-9.2]});patla(h,kr+.36,[-12.6,.7,-9.2],16);
      sel.el('R',yanimda(sel,{ileri:.52,yan:-.10,yuk:1.30}),kir+.5,kr+.1,{gir:.5,cik:.25,kutup:[-.6,-.5,0]}).kadar(kr+.1,'tedirgin').el('L',yanimda(sel,{ileri:.30,yan:.06,yuk:1.50}),kr+.1,kr+1.5,{gir:.2,cik:.5,kutup:[.9,-.1,0]}).git([[-10.5,-8.5]],'yuru',{geri:true,hiz:1.6}).oyna('cok',{bas:.5,son:3.5,hiz:1.7});const co=sel.an;sel.kadar(co+4.6,'cokuk').bak([-13,1.5,-9.2],kr+1.6,co+2.4);
      const g=t=>.62+.33*yum(0,kr+6,t),uzak=yangin(h,g,{ic:t=>2.4*yum(kir-.2,kir+.4,t),kapi:t=>1-.94*yum(kir-.1,kir+.35,t)*(1-yum(kr,kr+.8,t))});
      // Köy geride, yan yana. Kimse kıpırdamaz
      const sira=[['aga1','k1',-4.9,-2.3],['bekir','bekir',-4.2,-3.2],['abdullah','imam',-3.9,-4.2],['dursun','dursun',-4.4,-5.4],['naciye','naciye',-4.75,-6.25],['arif','arif',-4.0,-7.2],['aga4','k2',-3.6,-8.1],['riza','riza',-3.4,-2.2],['aga2','k3',-2.9,-5.9]].map(([kim,ad,x,z],i)=>{const r=h.rol(kim,{ad,x,z,yon:yonu([x,z],[-12,-8.8]),klip:i%2?'dur2':'dur'});r.gorun([kr,1e9]);r.izBirakir=false;r.bak([-12.6,1.9,-9.2],0,co+6+i*.2);return r;});
      const nac=sira[4],R=s=>sira.find(r=>r.ad===s),bn=h.rol('ben',{x:-1.6,z:-3.4,yon:yonu([-1.6,-3.4],[-10,-8]),klip:'dur2'});bn.gorun([kr,1e9]);bn.izBirakir=false;
      sel.oyna('kalk',{bas:.9,son:3.9,hiz:1.5}).don([nac.x,nac.z]).git([[-8.2,-7.0],[-5.72,-6.42]],'agir',{yon:yonu([-5.72,-6.42],[nac.x,nac.z]),hiz:1.15});const vn=sel.an,GG=yanimda(sel,{ileri:.38,yan:-.05,yuk:1.16});
      for(const r of [...sira,bn])r.bak(sel,co+6.6,vn+7.4,{gir:.8});
      sel.bak(nac,vn-3,vn+6).el('R',GG,vn+.2,vn+4.3,{gir:.7,cik:.6,kutup:[-.7,-.7,0]}).kavra('R',vn+.3,vn+3.6,{guc:.5,ac:true}).kadar(vn+7,'dur2');
      nac.bak((t,s)=>GG(t,s),vn+.8,vn+3.0,{gir:.4}).el('L',(t,s)=>{const p=new V();kulak(nac,1)(t,p,{identity(){}},s);return p;},vn+1.6,vn+4.2,{gir:.6,cik:.7,kutup:[.7,-.4,0]}).kavra('L',vn+1.6,vn+4.2,{guc:.4});
      kd=vn+3.7;kup.yol.push([kd,dusus(ke,KUPE,kd,{don:[1.4,.6,0],sekme:.02})]);h.ses(kd+.42,'dugme-dustu',{yer:KUPE,guc:.35});h.devir(vn+1.5,'SELİM','NACİYE','“Buzun içindeydi.”');h.esya('kupe#2',[[kr,kulak(nac,-1)]],{boy:1.4});
      // Birer birer dönerler
      const go=[['k1',.2,[[-3.6,1.6],[-1.4,6]]],['riza',.6,[[-.6,-3.9],[4,-6.5]]],['arif',1.0,[[-1.4,-5.4],[3.4,-3.4]]],['k3',1.3,[[1,-5.6],[5,-7]]],['imam',1.7,[[-1.6,-7.6],[-.4,-13]]],['bekir',2.1,[[-5.4,-1.3],[-11,-1]]],['k2',2.4,[[-1.2,-9.4],[.2,-14]]],['dursun',2.9,[[-3.2,-1.4],[-5,4]]],['naciye',3.4,[[-3.0,-2.8],[-4.2,3.4]]]];
      for(const [ad,d,y] of go){const r=R(ad);r.kadar(kd+.9+d,'dur2').git(y,'agir',{hiz:1.05,dur:false});}
      bn.kadar(kd+5.6,'dur2').git([[-.6,1.4],[-.3,8]],'agir',{hiz:1.05,dur:false});const son=kd+9.2;
      nefes(h,sel,0,son,1.5,1.2);
      h.isik=(t,s)=>{
        if(t<bul+3.2)return lamba([-8.3,2.5,-6.4],1.0,0xff8438,22);
        if(t>kir-.2&&t<kr+1.2)return lamba([-12.9,2.35,-9.2],2.1+.2*Math.sin(t*9),0xff8438,40);
        return uzak(t,s);
      };
      h.soz(.3,'Üstünü ıslatmak için buzu kırdı.',2.6);
      h.soz(bul+.4,'Küpe oradaydı. Kimse çalmamıştı.',3.2);
      h.soz(kp-1.4,'Kilit dayandı. Kapı dayanmadı.',2.8);
      h.soz(kir+.6,'Bir adım kalmıştı.',2.0);
      h.soz(co-.4,'Döndüğünde bütün köy arkasındaydı. Ellerinde tek bir kova yoktu.',4.6);
      h.soz(vn+.5,'“Buzun içindeydi,” dedi Naciye’ye.',3.0);
      h.soz(kd+.2,'Almadı. Alsa kabul etmiş olacaktı.',3.2);
      h.soz(kd+4.0,'Herkes evine gitti. En son sen.',4.0);
      h.kam(0,{tur:'sabit',a:[-4.7,1.35,-8.2],b:[-5.0,1.32,-8.1],bak:sel,bakYuk:1.2,fov:44});
      h.kam(bul-.25,{tur:'sabit',a:[K0[0]+.36,.96,K0[2]+.40],b:[K0[0]+.32,.90,K0[2]+.36],bak:[K0[0],.57,K0[2]],fov:34});
      h.kam(bul+.75,{tur:'sabit',a:[-7.35,1.66,-8.45],b:[-7.3,1.62,-8.38],bak:(t,c)=>c.set(cx-.08,1.40,cz-.12),fov:42});
      h.kam(bul+3.1,{tur:'takip',kim:sel,aci:-26,uzak:3.6,yuk:1.4,bakYuk:1.25,fov:50});
      h.kam(kp-.4,{tur:'sabit',a:[-10.4,1.3,-7.4],b:[-10.6,1.3,-7.55],bak:[-12.7,1.3,-9.2],fov:42});
      h.kam(kir+.25,{tur:'sabit',a:[-11.0,1.5,-10.25],b:[-11.35,1.45,-10.1],bak:[-14.2,1.12,-9.05],fov:[46,40]});
      h.kam(kr+.5,{tur:'sabit',a:[-8.7,.55,-7.2],b:[-8.9,.6,-7.3],bak:sel,bakYuk:.95,fov:44});
      h.kam(co+.6,{tur:'sabit',a:[-12.0,1.15,-8.75],b:[-11.7,1.35,-8.65],bak:[-4.4,1.25,-5.4],fov:[40,46]});
      h.kam(co+4.9,{tur:'takip',kim:sel,aci:-16,uzak:3.4,yuk:1.45,bakYuk:1.35,fov:46});
      h.kam(vn-.2,{tur:'sabit',a:[-5.35,1.56,-5.3],b:[-5.38,1.54,-5.42],bak:[-5.2,1.32,-6.36],fov:42});
      h.kam(vn+1.5,{tur:'sabit',a:[-6.02,1.60,-6.82],b:[-5.98,1.59,-6.80],bak:nac,bakYuk:1.46,fov:32});
      h.kam(kd-.05,{tur:'sabit',a:[-6.0,.42,-5.7],b:[-5.95,.36,-5.76],bak:[KUPE[0],.12,KUPE[2]],bak2:[KUPE[0],.03,KUPE[2]],bakT:.1,bakS:.5,fov:[40,28]});
      h.kam(kd+1.6,{tur:'sabit',a:[-9.5,1.7,-6.9],b:[-9.2,2.0,-6.9],bak:[-4.2,1.1,-4.6],fov:50});
      h.kam(kd+5.0,{tur:'sabit',a:[-6.35,1.62,-6.5],b:[-6.3,1.62,-6.45],bak:bn,bakYuk:1.3,fov:30});
      h.bitir(son);
    }
  },
  {
    id:'kapi',ad:'Altın küpe',tur:'kupe',boy:1.9,nerede:'Yanık evin karşısı · çeşmenin yanı',yer:KUPE,yat:1.4,don:.6,tarih:'Ocak 1943',gercek:false,saat:'02.21',baslik:'Yedi kapı',kimden:'Selim',kime:'Naciye',ne:'Yanlış iz',mahkuma:M=>({kime:M.ad}),
    kur(h,once,vaka,M=mahkumYap()){
      h.kar=0;
      const k=h.rol('karalti',{ad:'katil',x:-7.4,z:-3.4,yon:2.4,klip:'dur2'});k.islak=true;
      const fe=elde(k,'L',{dik:true,kay:[0,.004,0],sal:.045});h.esya('fener',[[-1,fe]]);tasi(k,-1,1e9);
      const isikF=(t,s)=>{const f=s.esya('fener');return f.visible?{p:f.position.clone().add(new V(.05,-.16,.05)),guc:.85}:null;};
      // Küpeyi yerden alır
      k.git([[-6.4,-5.0],[-5.75,-5.7]],'yuru',{yon:yonu([-5.75,-5.7],[KUPE[0],KUPE[2]])}).oyna('uzat',{bas:.9,son:3.3,hiz:1.3});const a0=k.an,al=a0-.75;k.oyna('topla',{bas:.5,son:2.6,hiz:1.2});const ke=elde(k,'R',{kay:[.03,.026,.02],don:[1.2,0,.4]});
      k.el('R',[KUPE[0],.05,KUPE[2]],al-.7,al+.1,{gir:.5,cik:.5,kutup:[-.7,-.2,-.3]}).el('R',yanimda(k,{ileri:.30,yan:-.04,yuk:1.24}),al+.9,al+3.0,{gir:.6,cik:.5,kutup:[-.7,-.7,0]}).kavra('R',al,1e9,{guc:.6}).bak((t,s)=>yanimda(k,{ileri:.36,yan:-.04,yuk:1.2})(t,s),al+1,al+2.8);
      const kup=h.esya('kupe',[[-1,yerde(KUPE,[1.4,.6,0])],[al,ke]],{boy:1.9});k.kadar(al+3.3,'dur2');
      // Üç kapı, üç kesme
      const K1=k.an;k.isinla(8.6,7.0,D).git([[9.25,7.5]],'yuru',{yon:D,bas:false});const p1=k.an;ucVurus(h,k,'R',[9.72,1.44,7.42],[-1,0],p1+.5);k.kadar(p1+2.4,'dur2');
      const K2=k.an;k.isinla(-.2,-29.8,pi).git([[.02,-30.9]],'yuru',{yon:pi,bas:false});const p2=k.an;ucVurus(h,k,'R',[-.24,1.90,-31.42],[0,1],p2+.4);k.kadar(p2+2.3,'dur2');
      const K3=k.an;k.isinla(8.0,-10.1,D).git([[9.2,-10.2]],'yuru',{yon:D,bas:false});const p3=k.an;ucVurus(h,k,'R',[9.93,1.40,-10.35],[-1,0],p3+.4);k.kadar(p3+2.3,'dur2');
      // Muhtarın evi: küpeyle anahtarı eşiğin altına koyar
      const K4=k.an,EV=[-9.55,9.35];k.isinla(-7.9,7.6,-D).git([[-8.7,8.8],EV],'yuru',{yon:-D-.1,bas:false}).oyna('cok',{bas:.5,son:3.5,hiz:1.6});const e0=k.an;k.kadar(e0+3.4,'cokuk');const ES=[-9.98,.185,9.32];
      k.el('R',[ES[0],ES[1]+.05,ES[2]],e0+.4,e0+2.0,{gir:.7,cik:.6,kutup:[-.7,-.2,-.3]}).bak(ES,e0-.4,e0+2.6);const br=e0+1.3;kup.yol.push([br,gecis(ke,yerde(ES,[1.4,.2,0]),br,br+.2)]);h.esya('anahtar',[[e0-.3,elde(k,'R',{kay:[.012,.014,0],don:[0,.4,0]})],[br,yerde([ES[0]-.05,ES[1]-.012,ES[2]+.09],[0,1.1,0])]],{boy:1.5});h.ses(br+.1,'anahtarlik',{yer:ES,guc:.6}).devir(br+.2,'SELİM',M.ad.toLocaleUpperCase('tr'),'Kapıya bırakılan iz');
      k.oyna('kalk',{bas:.9,son:3.4,hiz:1.8});const G0=k.an;k.gorun([-1,G0]);
      // Sabah: askerler götürür. Köy bakar, dosya kapanır
      const nac=M.rol(h,{x:-7.6,z:6.4,yon:2.2}),s1=M.onbasi(h,{ad:'asker1',x:-8.1,z:5.9,yon:2.2}),s2=h.rol('baba',{ad:'asker2',x:-7.1,z:6.9,yon:2.2}),ben=h.rol('ben',{x:.1,z:4.6,yon:-1.1,klip:'dur2'}),Y=G0+.05,B0=[[-5.2,4.4],[-2.6,3.0],[.2,1.9],[3.4,1.1],[7.5,.3]];
      for(const [r,o] of [[nac,0],[s1,-.62],[s2,.62]]){r.islak=true;r.gorun([Y-.3,1e9]);r.kadar(Y,'dur2');const kay=B0.map(([x,z])=>[x+o*.35,z+o]);r.git(kay,r===nac?'agir':'yuru',{hiz:r===nac?1.02:.86,dur:false});}
      const [bl,bg]=eller(nac,{ileri:.27,yuk:.98,ac:.045});nac.el('L',bl,Y-.5,1e9,{gir:.1,kutup:[.8,-.5,0]}).el('R',bg,Y-.5,1e9,{gir:.1,kutup:[-.8,-.5,0]}).kavra('L',Y-.5,1e9,{guc:.8}).kavra('R',Y-.5,1e9,{guc:.8});h.ses(Y+.4,'anahtarlik',{yer:[-6.6,1,5.6]});
      s1.el('R',(t,s)=>s.beden(nac).kol.R.dirsek.getWorldPosition(new V()),Y-.3,1e9,{gir:.1,kutup:[-.5,-.6,0]}).kavra('R',Y-.3,1e9,{guc:.8});s2.el('L',(t,s)=>s.beden(nac).kol.L.dirsek.getWorldPosition(new V()),Y-.3,1e9,{gir:.1,kutup:[.5,-.6,0]}).kavra('L',Y-.3,1e9,{guc:.8});
      ben.gorun([Y-.3,1e9]);ben.islak=true;ben.dur(60,'dur2').bak(nac,Y,Y+10);nac.bak(ben,Y+2.4,Y+6.4);const dg=yanimda(ben,{ileri:.28,yan:.06,yuk:1.14});ben.el('L',dg,Y-.5,1e9,{gir:.1,kutup:[.7,-.7,0]}).kavra('L',Y-.5,1e9,{guc:.8});h.esya('kagit',[[Y-.3,elde(ben,'L',{kay:[.03,.03,.02],don:[-.4,.2,1.2]})]],{boy:1.1});
      const halk=[['dursun','dursun',-3.4,.4],['arif','arif',-2.2,-.2],['bekir','bekir',-4.4,1.2],['abdullah','imam',4.2,3.4],['aga4','k4',5.2,3.0],['aga1','k5',-5.2,.6],['aga3','k6',3.2,4.6]].filter(([kim])=>M.varMi(kim)&&!(kim==='aga4'&&!M.varMi('kadir'))).slice(0,5).map(([kim,ad,x,z])=>{const r=h.rol(kim,{ad,x,z,yon:yonu([x,z],[-1,2.6]),klip:'dur2'});r.gorun([Y-.3,1e9]);r.islak=true;r.dur(80,'dur2').bak(nac,Y,1e9);return r;});void halk;
      const sel=h.rol('selim45',{ad:'selim',x:2.95,z:4.55,yon:-2.0,klip:'dur2'});sel.islak=true;sel.gorun([Y-.3,1e9]);sel.dur(80,'dur2');const Z=Y+8.6;sel.bak(nac,Y,Z+.4).bak((t,s)=>s.beden(ben).basYeri(new V()),Z+.8,1e9,{gir:1.2});
      const son=Z+7.4;
      h.isik=(t,s)=>t<G0?isikF(t,s):t<Z-.2?lamba([-1.2,3.4,4.6],1.5,0xc8d4e6,20):lamba([1.9,2.1,3.7],.55,0xffc48a,9);
      h.soz(.4,'Yedi yıl bekledim. Biri konuşur diye.',3.4);
      h.soz(al+1.2,'Küpe hâlâ düştüğü yerdeydi. Kimse eğilip almamıştı.',3.0);
      h.soz(K1+.6,'22 Ocak 1943. O gece çalınan kapıları bir daha çaldım.',3.8);
      h.soz(p2-.4,'İki kısa, bir uzun. Bu sefer açtılar.',3.4);
      h.soz(K4+.8,M.naciye?'Sonra izi muhtarın karısına bıraktım. İlk lafı o söylemişti.':`Sonra izi ${M.in} kapısına bıraktım. Yangın gecesi o da susmuştu.`,4.2);
      h.soz(Y+.6,'Sen buldun. Zeki adamsındır. Küpeyi buldun, anahtarı buldun.',4.2);
      h.soz(Y+5.2,'Dosyayı kapattın. Köy bir suçlu istiyordu, bir suçlu aldı.',4.0);
      h.soz(Z+1.4,'On adım ötendeydim. Tanımadın.',3.0);
      h.soz(Z+4.6,'Selim ben. Hani kapını çalan.',2.8);
      h.etiket(nac,Y+1.2,Y+4.4,M.ad,'43/7 no’lu dosyanın mahkûmu').etiket(ben,Y+4.8,Y+7.8,'Sen','Müfettiş').etiket(sel,Z+4.4,son,'Selim','Demirci çırağı');
      h.kam(0,{tur:'sabit',a:[-4.9,.34,-7.0],b:[-4.8,.9,-7.2],bak:[KUPE[0],.05,KUPE[2]],bak2:k,bakYuk2:1.15,bakT:.5,bakS:1.2,fov:[30,42]});
      h.kam(al+.7,{tur:'sabit',a:[-4.75,1.5,-7.0],b:[-4.8,1.48,-6.95],bak:(t,c)=>c.set(-5.62,1.32,-5.85),fov:44});
      h.kam(K1,{tur:'sabit',a:[7.5,1.5,9.4],b:[7.7,1.48,9.2],bak:[9.4,1.35,7.5],fov:42});
      h.kam(K2,{tur:'sabit',a:[1.35,2.0,-29.8],b:[1.2,2.0,-29.95],bak:[-.05,1.86,-31.1],fov:42});
      h.kam(K3,{tur:'sabit',a:[7.4,1.4,-12.0],b:[7.6,1.4,-11.85],bak:[9.5,1.35,-10.3],fov:42});
      h.kam(K4,{tur:'sabit',a:[-7.6,1.5,10.9],b:[-7.9,1.3,10.6],bak:k,bakYuk:1.1,fov:42});
      h.kam(e0+.1,{tur:'sabit',a:[-9.95,.78,10.2],b:[-9.95,.62,10.0],bak:[ES[0],.18,ES[2]],fov:36});
      h.kam(G0,{tur:'sabit',a:[-1.4,1.62,6.3],b:[-1.1,1.6,6.0],bak:nac,bakYuk:1.3,fov:42});
      h.kam(Y+4.6,{tur:'sabit',a:[-1.7,1.62,2.35],b:[-1.55,1.62,2.5],bak:ben,bakYuk:1.5,fov:34});
      h.kam(Z-.3,{tur:'sabit',a:[1.55,1.62,3.4],b:[1.85,1.6,3.75],bak:sel,bakYuk:1.56,fov:[36,24]});
      h.bitir(son);
    }
  },
  {
    id:'yuz',ad:'Işığa yürü, konuş',tur:'kisi',nerede:'1936’nın yanık evi · bir fener yanıyor',yer:[-11.35,0,-8.6],tarih:'Ocak 1945',saat:'Bu gece',baslik:'Selim',kimden:'Selim',kime:'Sen',ne:'Karar',
    kur(h,once,vaka,M=mahkumYap()){
      h.kar=0;h.simdi=true;
      const SX=-11.35,SZ=-8.6,sel=h.rol('selim45',{ad:'selim',x:SX,z:SZ,yon:-D-.25,t:-30,klip:'dur2'});sel.islak=true;sel.dur(31,'dur2');
      const fe=elde(sel,'L',{dik:true,kay:[0,.004,0],sal:.02});h.esya('fener',[[-99,fe]]);sel.el('L',yanimda(sel,{ileri:.20,yan:.32,yuk:.98}),-99,1e9,{gir:.1,guc:.86,kutup:[.5,-.3,-.8]}).kavra('L',-99,1e9,{guc:.95}).bak([-15,1.2,-9.3],-99,1.2);
      const ben=h.rol('ben',{x:-8.9,z:-6.9,yon:yonu([-8.9,-6.9],[SX,SZ]),klip:'dur2'});ben.gorun([-1,1e9]);ben.islak=true;ben.git([[-9.9,-7.65]],'agir',{yon:yonu([-9.9,-7.65],[SX,SZ])});const b0=ben.an;ben.kadar(80,'dur2').bak(sel,-1,1e9);
      sel.don([-9.9,-7.65],{hiz:.9});const d0=Math.max(sel.an,b0);sel.kadar(d0+5.4,'dur2').bak(ben,1.4,1e9,{gir:1});
      const s1=sel.an;sel.oyna('anlat',{bas:4,son:11,hiz:.9}).kadar(s1+13.2,'dur2').bak([-15.2,1.0,-9.2],s1+2.2,s1+5.2,{gir:.9});
      const s2=s1+13.4,G=(k)=>yanimda(sel,{ileri:.36,yan:k*.045,yuk:1.10}); // bileklerini uzatır
      const fy=[-11.02,.356,-9.05];sel.kadar(s2,'dur2').oyna('uzat',{bas:.9,son:3.3,hiz:1.3}).oyna('topla',{bas:.5,son:2.7,hiz:1.3});const bi=s2+1.6;sel.el('L',[fy[0],fy[1]+.03,fy[2]],bi-.7,bi+.1,{gir:.5,cik:.6,kutup:[.6,-.2,-.3]});h.esyalar[0].yol.push([bi,gecis(fe,yerde(fy),bi,bi+.15)]);h.ses(bi,'teneke',{yer:fy,guc:.4});
      const u=sel.an+.3;sel.kadar(u+9,'dur2').el('L',G(1),u,1e9,{gir:.9,kutup:[.8,-.6,0]}).el('R',G(-1),u,1e9,{gir:.9,kutup:[-.8,-.6,0]}).kavra('L',u,1e9,{guc:.6}).kavra('R',u,1e9,{guc:.6});
      const son=u+7.4;h.isik=(t,s)=>{const f=s.esya('fener').position.clone().add(new V(.10,-.12,.12));f.lerp(new V(-10.42,1.52,-7.62),.80*yum(1.0,3.2,t));return {p:f,guc:.95-.45*yum(1.0,3.2,t)};};
      h.soz(.8,'“Geldin.”',2);
      h.soz(d0+.2,'“O gece kapıyı açmadın. Bu gece kendi ayağınla geldin.”',4.4);
      h.soz(s1+.2,'“Salih bana ekmek verirdi. Köyde adımı bir tek o sorardı.”',4.4);
      h.soz(s1+5.0,'“Yedi kapıyı çaldım. Yedisi de hak etmişti. Uyuyabiliyorum.”',4.2);
      h.soz(s1+9.6,`“Ama ${M.ad} iki yıldır duvara çizik atıyor. Onu ben oraya koydum. Onunla uyuyamıyorum.”`,5.4);
      h.soz(s2+2.4,'“Bu köyde suçsuz yok. Ben de dahilim, sen de.”',3.0);
      h.soz(u+1.4,'“Adalet neredeyse, oraya götür beni. Ya da git, hiç gelmemiş ol.”',5.4);
      h.etiket(sel,d0+.4,d0+3.8,'Selim','Çocukluk arkadaşın');
      h.kam(0,{tur:'sabit',a:[-8.6,1.62,-6.55],b:[-9.0,1.62,-6.9],bak:[SX,1.35,SZ],fov:[50,40]});
      h.kam(d0-.2,{tur:'sabit',a:[-10.05,1.62,-8.35],b:[-10.15,1.6,-8.3],bak:sel,bakYuk:1.55,fov:34});
      h.kam(s1+.1,{tur:'sabit',a:[-12.4,1.5,-7.1],b:[-12.2,1.5,-6.9],bak:[-10.7,1.35,-8.2],fov:44});
      h.kam(s1+4.8,{tur:'sabit',a:[-10.25,1.6,-7.35],b:[-10.4,1.6,-7.5],bak:sel,bakYuk:1.56,fov:28});
      h.kam(s1+9.4,{tur:'sabit',a:[-10.78,1.6,-8.10],b:[-10.84,1.6,-8.12],bak:ben,bakYuk:1.54,fov:32});
      h.kam(s2+.2,{tur:'sabit',a:[-9.4,1.1,-9.7],b:[-9.5,1.15,-9.5],bak:[-10.8,1.05,-8.2],fov:46});
      h.kam(u+.6,{tur:'sabit',a:[-10.42,1.60,-7.98],b:[-10.52,1.55,-8.05],bak:sel,bakYuk:1.46,fov:44});
      h.bitir(son);
    }
  }
];

// --- Son: karar bizden, sonuç hapishaneden ---
const HX=HAPIS.x,HZ=HAPIS.z,hp=(x,z)=>[HX+x,HZ+z],h3=(x,y,z)=>[HX+x,y,HZ+z];
const zindan=(h,isik=1)=>{h.kar=0;h.simdi=true;h.hapis=true;h.surekli((t,s)=>s.hapis?.isik(t,isik));h.isik=()=>lamba(h3(.4,2.2,.1),.35,0xffcb86,9);};
const kelepce=(r,t0,t1=1e9)=>{const [l,g]=eller(r,{ileri:.27,yuk:.98,ac:.045});r.el('L',l,t0,t1,{gir:.1,cik:.5,kutup:[.8,-.5,0]}).el('R',g,t0,t1,{gir:.1,cik:.5,kutup:[-.8,-.5,0]}).kavra('L',t0,t1,{guc:.8}).kavra('R',t0,t1,{guc:.8});};
const sonlar=[
  {
    id:'teslim',ad:'Selim’i teslim et',ne:'Arkadaşım girer, Naciye çıkar.',saat:'Vilayet hapishanesi',baslik:'Teslim',tarih:'Şubat 1945',mahkuma:M=>({ne:`Arkadaşım girer, ${M.ad} çıkar.`}),
    kur(h,once,vaka,M=mahkumYap()){
      zindan(h);
      const sel=h.rol('selim45',{ad:'selim',x:HX-5.9,z:HZ+.05,yon:D}),a1=M.onbasi(h,{ad:'a1',x:HX-6.5,z:HZ-.42,yon:D}),a2=h.rol('baba',{ad:'a2',x:HX-6.6,z:HZ+.52,yon:D}),nac=M.rol(h,{x:HX+.75,z:HZ-2.2,yon:0,klip:'dur2'});
      for(const r of [sel,a1,a2,nac])r.islak=true;kelepce(sel,-1,14.5);
      // Önce kapı mahkûma açılır
      const k1=1.3;h.surekli((t,s)=>s.hapis?.kapi(1.75*(yum(k1,k1+1.3,t)-yum(17.6,18.7,t))));h.ses(k1,'demir-kapi-ac',{yer:h3(.8,1.2,-1.25)});
      nac.kadar(3.0,'dur2').git([hp(.78,-1.1),hp(.55,-.35)],'agir',{yon:-D});const n1=nac.an;
      sel.git([hp(-3.5,.05),hp(-.85,0)],'yuru',{yon:D,hiz:.92});const s1=sel.an;a1.git([hp(-4,-.42),hp(-1.75,-.42)],'yuru',{yon:D,hiz:.9});a2.git([hp(-4,.5),hp(-1.8,.5)],'yuru',{yon:D,hiz:.88});a1.kadar(s1+5.4,'dur2');a2.kadar(40,'dur2');
      nac.bak(sel,2,s1+6).kadar(s1+5.2,'dur2');sel.bak(nac,1,s1+4.6);const bu=Math.max(s1,n1)+.5,G=h3(-.12,1.12,-.16),ke=elde(sel,'R',{kay:[.03,.03,.02],don:[1.2,0,.4]}),kn=elde(nac,'R',{kay:[.03,.03,.02],don:[1.2,0,.4]});
      // Naciye'yse küpe ikinci kez uzatılır, bu defa alır; başkasıysa kapısına bırakılan anahtar geri verilir
      sel.el('R',[G[0]-.05,G[1],G[2]],bu,bu+2.2,{gir:.7,cik:.6,kutup:[-.7,-.7,0]}).kavra('R',bu,bu+1.8,{guc:.5,ac:true});nac.el('R',[G[0]+.05,G[1]+.03,G[2]],bu+.9,bu+2.2,{gir:.7,cik:.6,kutup:[-.7,-.7,0]}).kavra('R',bu+1.5,1e9,{guc:.8});h.esya(M.naciye?'kupe':'anahtar',[[bu-.2,ke],[bu+1.6,gecis(ke,kn,bu+1.6,bu+1.85)]],{boy:1.8,son:bu+3.4});h.devir(bu+1.7,'SELİM',M.ad.toLocaleUpperCase('tr'),M.naciye?'Dokuz yıl sonra':'İki yıl sonra');
      nac.git([hp(-.6,-.62),hp(-3.6,-.1),hp(-6.2,.05)],'yuru',{hiz:.95,dur:false});
      const g0=Math.max(sel.an,bu+3.2);sel.kadar(g0,'dur2').git([hp(.3,-.15),hp(.78,-1.0),hp(.6,-2.3)],'agir',{yon:pi,hiz:1.05});const s2=sel.an;a1.git([hp(.1,-.30)],'yuru',{yon:-.4+pi});
      const kap=17.6;h.ses(18.6,'demir-kapi-kapa',{yer:h3(.8,1.2,-1.25)}).ses(19.3,'kilit',{yer:h3(.4,1,-1.2)});void kap;a1.el('R',h3(.55,1.05,-1.05),17.2,18.8,{gir:.5,cik:.5,kutup:[-.6,-.6,0]});a1.kadar(20.2,'dur2').git([hp(-2.4,-.2),hp(-5.6,0)],'yuru',{dur:false});
      sel.kadar(Math.max(s2,19.6),'dur2').don(hp(.4,-1)).kadar(22.6,'dur2').bak(h3(.3,1.4,-.2),19.8,22.4);
      // Oturur; duvara iki kısa bir uzun vurur
      const ot=22.8;sel.git([hp(-.55,-2.9)],'agir',{yon:D}).kadar(24.6,'dur2');sel.isinla(HX-1.12,HZ-3.0,D);const o0=sel.an;sel.dur(30,'oturDusun',{bas:2,gir:.05});sel.kayY=t=>t>o0?.03:0;void ot;
      const DV=h3(-1.70,1.12,-2.62),yv=[o0+3.6,o0+3.98,o0+4.8];yumruk(h,sel,'L',DV,[1,0],yv,{t0:yv[0]-.8,t1:yv[2]+.5,guc:.8,kutup:[.4,-.6,.3]});h.ses(yv[2],'vur-uzun',{yer:DV});
      const kp=yv[2]+2.0;
      h.soz(2.6,`${M.in} kapısı, girdiği günden yedi yüz otuz bir gün sonra açıldı.`,4.6);
      h.soz(bu+.4,M.naciye?'Küpeyi bir daha uzattı. Bu sefer aldı.':'Kapısına bıraktığı anahtarı geri uzattı. Konuşmadan aldı.',3.4);
      h.soz(g0+1.0,'Kapıyı kendi elinle açtın müfettiş. Bu defa arkasından kapattın.',4.4);
      h.soz(o0+.6,'Arkadaşım o gece rahat uyumuş. Gardiyan öyle söyledi.',3.8);
      h.kapanis={guc:t=>yum(kp,kp+1.3,t),satir:[[kp+1.0,'ŞUBAT 1945','yil'],[kp+1.6,'Selim yedi cinayetten hüküm giydi. Savunma yapmadı.'],[kp+3.0,M.naciye?'Naciye köye dönmedi. Küpenin öbür tekini Hacer’in mezarına bıraktı.':`${M.ad} köye dönmedi. Anahtarı Hacer’in mezarına bıraktı.`],[kp+4.6,'1936 için kimse yargılanmadı.','hukum']]};
      h.kam(0,{tur:'sabit',a:h3(2.4,1.5,.9),b:h3(2.1,1.5,.8),bak:h3(.6,1.25,-1.4),fov:44});
      h.kam(5.2,{tur:'sabit',a:h3(1.3,1.6,.6),b:h3(1.15,1.6,.55),bak:h3(-2.2,1.3,0),fov:44});
      h.kam(bu-.4,{tur:'sabit',a:h3(-.1,1.46,.95),b:h3(-.12,1.42,.85),bak:h3(-.12,1.33,-.12),fov:54});
      h.kam(g0-.3,{tur:'sabit',a:h3(-1.5,1.7,.95),b:h3(-1.3,1.68,.9),bak:h3(.5,1.2,-1.2),fov:48});
      h.kam(17.0,{tur:'sabit',a:h3(.95,1.55,-3.9),b:h3(.9,1.55,-3.75),bak:h3(.5,1.25,-.9),fov:46});
      h.kam(19.7,{tur:'sabit',a:h3(.35,1.55,.75),b:h3(.4,1.54,.45),bak:h3(.55,1.42,-2.3),fov:[36,30]});
      h.kam(o0,{tur:'sabit',a:h3(1.35,1.35,-1.75),b:h3(1.1,1.3,-1.95),bak:h3(-1.15,.95,-2.95),fov:[46,38]});
      h.bitir(kp+9.5);
    }
  },
  {
    id:'sus',ad:'Suç Naciye’de kalsın',mahkuma:M=>({ad:`Suç ${M.de} kalsın`}),ne:'Selim gider. Köyün hesabını biri öder.',saat:'Vilayet hapishanesi',baslik:'Kapalı dosya',tarih:'Şubat 1945',
    kur(h,once,vaka,M=mahkumYap()){
      zindan(h);
      const nac=M.rol(h,{x:HX-1.12,z:HZ-3.0,yon:D,klip:'oturDusun'}),ben=h.rol('ben',{x:HX-5.6,z:HZ+.1,yon:D}),a1=M.onbasi(h,{ad:'a1',x:HX-6.2,z:HZ-.35,yon:D});for(const r of [nac,ben,a1])r.islak=true;
      nac.kayY=t=>t<9.4?.03:0;nac.dur(9.2,'oturDusun',{bas:1});
      a1.git([hp(-4,-.35),hp(-2.1,-.35)],'yuru',{yon:D,hiz:.95});a1.kadar(60,'dur2');ben.git([hp(-3.5,.1),hp(-.6,.1),hp(-.15,-.35)],'yuru',{yon:pi-.35,hiz:.92});const b0=ben.an;ben.kadar(b0+13.5,'dur2').bak(h3(-1.1,1.0,-3),b0-1.4,9).bak(nac,9,b0+12);
      nac.bak(h3(-.2,1.5,-.4),b0-.6,9.2,{gir:.9});nac.isinla(HX-.95,HZ-2.75,.6).git([hp(-.35,-1.75)],'agir',{yon:0});const n0=nac.an;nac.kadar(60,'dur2').bak(ben,9.4,n0+9).el('R',h3(-.52,1.24,-1.22),n0-.4,1e9,{gir:.6,kutup:[-.7,-.6,0]}).el('L',h3(-.17,1.20,-1.22),n0-.2,1e9,{gir:.6,kutup:[.7,-.6,0]}).kavra('R',n0-.2,1e9,{guc:1}).kavra('L',n0,1e9,{guc:1});
      const g0=b0+13.6;ben.git([hp(-1.6,.1),hp(-4.4,.1),hp(-6.4,.05)],'yuru',{hiz:.95,dur:false});nac.bak(h3(-5,1.4,.1),g0+.8,g0+4,{gir:.8}).bak(h3(-.3,.5,-1.0),g0+4.4,1e9,{gir:1.2});h.ses(g0+5.6,'demir-kapi-kapa',{yer:h3(-6.8,1.2,0)});
      const kp=g0+7.2;
      h.soz(1.2,'Dosyayı açmadın.',2.4);
      h.soz(b0-.6,'Ama gidip yüzüne baktın.',2.8);
      h.soz(n0+.4,`“Ben yapmadım,” dedi ${M.ad}. “Kimseye inandıramadım.”`,4.2);
      h.soz(n0+5.4,'Hacer de böyle demişti. Çeşmenin başında, elleri açık.',4.2);
      h.soz(g0+1.4,'Cevap vermedin. Kapıyı da çalmadın.',3.4);
      h.kapanis={guc:t=>yum(kp,kp+1.3,t),satir:[[kp+1.0,'ŞUBAT 1945','yil'],[kp+1.6,`${M.tamAd} kalan cezasını çekti. Yedi cinayetin hiçbirini işlememişti.`],[kp+3.0,'Selim’i bir daha gören olmadı. Her 22 Ocak’ta Sarıkuyu’da bir fener yandı.'],[kp+4.6,'Köy suçluydu. Biri ödedi.','hukum']]};
      h.kam(0,{tur:'sabit',a:h3(1.4,1.3,-1.8),b:h3(1.2,1.3,-1.95),bak:h3(-1.1,.95,-2.95),fov:[44,38]});
      h.kam(3.9,{tur:'sabit',a:h3(-.4,1.55,.85),b:h3(-.35,1.55,.95),bak:ben,bakYuk:1.42,fov:42});
      h.kam(b0-.5,{tur:'sabit',a:h3(-.05,1.6,.55),b:h3(-.12,1.58,.4),bak:h3(-1.0,1.05,-2.9),fov:42});
      h.kam(n0-.6,{tur:'sabit',a:h3(.42,1.56,-.62),b:h3(.38,1.55,-.66),bak:nac,bakYuk:1.46,fov:38});
      h.kam(n0+5.2,{tur:'sabit',a:h3(-.75,1.55,-2.3),b:h3(-.7,1.55,-2.2),bak:ben,bakYuk:1.52,fov:38});
      h.kam(g0+.3,{tur:'sabit',a:h3(.9,1.55,.3),b:h3(1.2,1.55,.5),bak:h3(-3.5,1.25,0),bak2:h3(-.4,1.35,-1.5),bakT:2.4,bakS:1.6,fov:44});
      h.bitir(kp+9.5);
    }
  }
];
export default {halkalar,sonlar,karar:{soru:'Sarıkuyu’nun hesabı kimin üstünde kalsın?'}};
