import {elde,yerde,gecis,dusus,yanimda,yum} from './sahne.js';
import {V,pi,D,nokta,kaldigi,fener,tasi,kivilcim,nefes,damlat} from './arac.js';
import {SON_HALKALAR} from './senaryoSon.js';
import {yonu} from './rol.js';

// 22 Ocak 1936 gecesi, uç uca dokuz halka. Kural: eşya, onu bırakanın peşinden gider; o kişi yeni bir iz bırakınca film kesilir.
// Bir halkanın son karesi, sonraki halkanın ilk karesidir. Saatler ve yerler köydeki on iki delille tutarlıdır.
export const HALKALAR=[
  {
    id:'duduk',ad:'Pirinç düdük',tur:'duduk',nerede:'Müfettişlik · kapı eşiği',yer:[.37,.075,14.63],don:.7,saat:'01.20',baslik:'Fener',kimden:'Bekir',kime:'Babam',ne:'Anahtar',
    kur(h){
      const baba=h.rol('baba',{x:.12,z:16.15,yon:pi}),ben=h.rol('ben',{x:-1.55,z:16.5,yon:pi*.72,klip:'dur2'}),bekir=h.rol('bekir',{x:-20.16,z:6.40,yon:pi,klip:'is'});
      fener(h,baba);tasi(baba,-1,1e9);
      // Kapı: babanın sağ eli kolda, kanat dışarı döner
      baba.dur(2.15);baba.el('R',[.43,1.08,15.16],.75,2.0,{gir:.6,cik:.6,kutup:[-.6,-.7,0]}).kavra('R',.9,2.2);
      h.kapi('ofis',t=>D*yum(1.35,2.7,t)*(1-yum(11.6,13.4,t)));h.ses(1.3,'kapi-ac',{yer:[0,1.2,15]});
      baba.git([[.16,14.3],[0,11.6],[-.6,8],[-1.5,3.4],[-4.6,-.5],[-10,-1.1],[-15.2,-.9],[-19.4,.6],[-21.35,2.5],[-21.15,4.2],[-20.5,5.30]],'hizli',{hiz:1.1,yon:.28});
      const ta=baba.an;
      ben.kadar(5.2,'dur2').git([[-.1,15.9],[.16,14.6],[.1,12.4],[-.4,8],[-1.5,3.2],[-4,-.2],[-9,-.3],[-13.4,.5],[-16.05,2.05]],'hizli',{hiz:1.12,yon:yonu([-16.05,2.05],[-20.4,5.6])});
      ben.bak(baba,1,5).bak([-20.4,1.3,5.7],ben.an-2,ta+7.3).kadar(ta+7.2,'tedirgin').oyna('yas',{bas:3.4,son:9});
      // Bekir: çekiç inip kalkar, kıvılcım sıçrar; babamı görünce durur
      const bitis=ta-1.6,vurus=[];for(let t=.55;t<bitis-.4;t+=1.18)vurus.push(t);
      const yuk=t=>{let g=0;for(const v of vurus){const u=t-v;if(u>-.92&&u<.26)g=Math.max(g,u<0?(u<-.17?yum(-.92,-.3,u):1-((u+.17)/.17)**2):.10*Math.sin(Math.min(1,u/.26)*pi));}return g;};
      bekir.dur(bitis,'dur').oyna('dusun',{bas:0,son:1.2,hiz:.6}).kadar(ta+9,'dur2').oyna('yas',{bas:2,son:8});
      bekir.el('R',t=>nokta([-19.98,1.075,6.16],[-19.88,1.62,6.22],yuk(t)),-1,bitis+.5,{kutup:[-.9,-.3,-.2],cik:.8}).kavra('R',-1,bitis+1.2,{guc:1});
      bekir.el('L',[-20.40,1.02,6.1],-1,bitis+.2,{kutup:[.8,-.5,0]}).kavra('L',-1,bitis+.4,{guc:.9}).bak([-20.15,.95,5.85],-1,bitis-.3).bak(baba,bitis-.2,ta+4.2,{gir:.5}).bak([-20.4,1.1,5.7],ta+4.3,ta+7.4);
      for(const t of vurus){h.ses(t,'ors',{yer:[-20.15,1,5.85],guc:.8});kivilcim(h,t,[-20.15,.98,5.85]);}
      h.surekli((t,s)=>s.harlat?.(t<bitis?.55:.2));
      const ors=yerde([-20.1,.955,5.9],[0,.9,pi/2]);
      h.esya('cekic',[[-1,elde(bekir,'R',{kay:[0,0,0],don:[0,0,0]})],[bitis+.55,gecis(elde(bekir,'R'),ors,bitis+.55,bitis+.95)]]);h.ses(bitis+.93,'vur',{yer:[-20.1,1,5.9],guc:.4});
      h.esya('demir',[[-1,elde(bekir,'L',{kay:[0,0,.02],don:[0,.25,0]})],[bitis+.2,yerde([-20.42,.965,5.98],[0,1.0,0])]]);
      // El değiştirme: anahtar örsün üstünde geçer
      const K=[-20.44,1.17,5.80],gec=ta+6.0;
      baba.dur(ta+8.6-baba.an,'dur2');baba.el('R',K,ta+1.7,ta+6.5,{gir:.9,cik:.9,kutup:[-.7,-.6,-.2],yon:[pi*.5,-D*.98,-D]}).kavra('R',ta+1.6,ta+5.9,{guc:.9,ac:true}).kavra('R',ta+6.0,ta+9.5,{guc:1}).bak(bekir,ta-2,ta+4.6).bak(K,ta+4.6,ta+6.6).bak(bekir,ta+6.7,ta+8.2);
      const cep=yanimda(bekir,{ileri:.13,yan:-.17,yuk:.98});
      bekir.el('R',cep,ta+2.8,ta+4.4,{gir:.6,cik:.35,kutup:[-1,-.2,-.6]}).kavra('R',ta+3.4,ta+6.0,{guc:.92}).el('R',[K[0]+.02,K[1]+.085,K[2]+.10],ta+4.5,ta+6.4,{gir:.9,cik:.8,kutup:[-.8,-.5,0]});
      h.esya('anahtar',[[ta+3.9,elde(bekir,'R',{kay:[.012,.018,.01],don:[0,0,.4]})],[gec,gecis(elde(bekir,'R',{kay:[.012,.018,.01],don:[0,0,.4]}),elde(baba,'R',{kay:[.01,.014,0],don:[0,.4,0]}),gec,gec+.32)]],{son:ta+7.6});
      h.devir(gec,'BEKİR','BABAM','Bir gün geç verilen anahtar');h.ses(gec+.12,'anahtarlik',{yer:K});
      // Çıkışta sağ kol direğin çivisine takılır, manşet düğmesi kopar
      baba.git([[-21.02,4.15],[-20.98,2.9],[-19.7,.7],[-17,-.6],[-13,-1]],'yuru',{hiz:1});
      let tk=ta+9;for(let t=baba.adim.at(-1).t0;t<baba.an;t+=.03){const y=baba.oku(t);if(y.z<4.02){tk=t;break;}}
      baba.el('R',[-20.66,1.02,3.83],tk-.12,tk+.42,{gir:.16,cik:.22,kutup:[-.4,-.4,-1]});
      h.ses(tk+.36,'kumas',{yer:[-20.6,1,3.8]}).ses(tk+.42+.5,'dugme-dustu',{yer:[-20.5,0,3.3]});
      h.esya('dugme',[[tk+.38,dusus(yerde([-20.63,1.03,3.82],[.4,0,1]),[-20.5,.034,3.3],tk+.40,{sekme:.12})]],{boy:2.6});
      nefes(h,baba,3,tk+3,2.5);nefes(h,ben,7,tk+3,2.3);nefes(h,bekir,ta-6,tk+3,3);
      h.soz(.4,'Bu eşikten ilk babam çıktı. Saat biri yirmi geçiyordu.');
      h.soz(5.6,'Karakol kumandanıydı. “Yat,” demişti bana. Yatmadım.',4.4);
      h.soz(11.6,'Yirmi yaşındaydım. Fenerinin ışığına basa basa peşinden gittim.',4.8);
      h.soz(18.6,'Köyde tek ses örsten geliyordu. Bekir o saatte demir dövmezdi.',4.8);
      h.soz(ta-.2,'Kilidi dün yollamıştı. Anahtarı bir gün cebinde tutmuştu.',4.6);
      h.soz(ta+5.6,'Sonra verdi. “Kimin kapısına?” diye sormadı.',4.2);
      h.soz(tk+.5,'Babamın kolu direğe takıldı. Bir şey koptu.',4);
      h.etiket(baba,4.2,8.2,'Babam','Karakol kumandanı').etiket(ben,ben.adim.at(-3).t0-7,ben.adim.at(-3).t0-2.6,'Ben','Yirmi yaşında').etiket(bekir,ta-3.2,ta+1.2,'Bekir','Demirci');
      h.kam(0,{tur:'sabit',a:[2.3,.95,10.3],b:[1.7,1.2,11.1],bak:[.1,1.35,15],fov:[38,44]});
      h.kam(3.7,{tur:'takip',kim:baba,aci:168,uzak:2.9,yuk:1.42,bakYuk:1.42,fov:42,don:-1.2});
      h.kam(9.0,{tur:'takip',kim:baba,aci:28,uzak:4.6,yuk:1.95,bakYuk:1.2,fov:52,don:1.6,yaklas:-.12});
      h.kam(15.0,{tur:'sabit',a:[-10.6,.5,1.7],b:[-11.6,.62,1.5],bak:baba,bakYuk:1.15,fov:46});
      h.kam(18.8,{tur:'takip',kim:ben,aci:158,uzak:2.5,yuk:1.5,bakYuk:1.46,fov:40});
      h.kam(22.4,{tur:'takip',kim:baba,aci:-22,uzak:3.5,yuk:1.75,bakYuk:1.3,fov:48});
      h.kam(ta-.6,{tur:'sabit',a:[-22.75,1.42,4.55],b:[-22.35,1.4,4.7],bak:[-20.35,1.32,5.75],fov:40});
      h.kam(ta+2.9,{tur:'sabit',a:[-21.15,1.62,4.55],b:[-21.05,1.58,4.7],bak:bekir,bakYuk:1.5,fov:32});
      h.kam(ta+4.7,{tur:'sabit',a:[-19.42,1.52,5.02],b:[-19.55,1.48,5.12],bak:[K[0]-.02,K[1]+.03,K[2]],fov:27});
      h.kam(ta+7.5,{tur:'sabit',a:[-14.9,1.6,3.5],b:[-15.1,1.58,3.3],bak:ben,bakYuk:1.5,fov:32});
      h.kam(tk-.9,{tur:'sabit',a:[-20.72,.34,2.0],b:[-20.6,.17,2.62],bak:[-20.8,1.05,3.9],bak2:[-20.5,.05,3.3],bakT:1.2,bakS:.7,fov:[46,34]});
      h.bitir(tk+3.1);
    }
  },
  {
    id:'dugme',ad:'Üniforma düğmesi',tur:'dugme',boy:2.6,nerede:'Demirci ocağı · orta direğin dibi',yer:[-20.5,.034,3.3],don:1.4,saat:'01.38',baslik:'Dördüncü teneke',kimden:'Arif',kime:'Babam',ne:'Gazyağı',
    kur(h,once){
      const baba=h.rol('baba',kaldigi(once,'baba')),ben=h.rol('ben',{...kaldigi(once,'ben'),klip:'dur2'}),arif=h.rol('arif',{x:11.3,z:7.45,yon:-D});
      fener(h,baba);tasi(baba,-1,1e9);
      baba.git([[-14,-1.0],[-9,-1.0],[-4,-.7],[0,.9],[4.6,2.3],[7.2,6.2],[9.22,7.6]],'hizli',{hiz:1.12,yon:D,bas:false});
      const tb=baba.an;
      ben.dur(2.2,'dur2').git([[-13.6,-.4],[-8,-.6],[-4.6,.1],[-2.85,1.3],[-2.9,3.0]],'hizli',{hiz:1.1,yon:yonu([-2.9,3],[8,7])}).kadar(tb+20,'tedirgin');ben.bak(baba,2,tb+20);
      // Kapı iki kez hafifçe vurulur, Arif aralar
      const kapi=[9.70,1.42,7.5];for(const [i,t] of [tb+.75,tb+1.12].entries()){void i;h.ses(t,'vur',{yer:kapi,guc:.45});}
      baba.el('R',t=>new V(kapi[0]-.10+.09*Math.max(Math.exp(-(((t-tb-.75)/.07)**2)),Math.exp(-(((t-tb-1.12)/.07)**2))),kapi[1],kapi[2]),tb+.2,tb+1.45,{gir:.45,cik:.6,kutup:[-.7,-.6,0]}).kavra('R',tb+.2,tb+1.8,{guc:1});
      const ac=tb+2.3;h.kapi('bakkal',t=>1.32*yum(ac,ac+1.5,t)*(1-yum(tb+12.3,tb+13.6,t)));h.ses(ac,'kapi-ac',{yer:[9.8,1.2,7.6]}).ses(tb+13.5,'kapi-kapa',{yer:[9.8,1.2,7.6]});
      arif.gorun([ac-.6,1e9]).kadar(ac-.2).git([[10.36,7.52]],'agir',{yon:-D});
      const te=tb+5.1;arif.kadar(te,'dur2').oyna('uzat',{bas:.9,son:3.4,hiz:1.5}).oyna('topla',{bas:.5,son:2.7,hiz:1.4});arif.bak(baba,ac,te+.2).bak([10.1,.6,7.2],te+.3,te+2.3).bak(baba,te+3.4,tb+12);
      const yerT=yerde([10.1,.54,7.12],[0,.2,0]),alis=te+1.75,gec=tb+9.3,G=[9.80,.90,7.42];
      arif.el('R',[10.1,.565,7.12],te+.8,alis+.15,{gir:.8,cik:.5}).kavra('R',alis-.1,gec+.2,{guc:1}).el('R',[G[0]+.10,G[1],G[2]],alis+1.4,gec+.15,{gir:1.0,cik:.7,kutup:[-.6,-.6,-.4]});
      baba.kadar(tb+10.6,'dur2');baba.bak(arif,tb+2,gec-1.2).bak([G[0],G[1]-.2,G[2]],gec-1.1,gec+.5).bak(arif,gec+.6,tb+10.4).el('R',G,gec-1.1,gec+.5,{gir:.8,cik:.8,kutup:[-.7,-.5,-.2]}).kavra('R',gec-.05,1e9,{guc:1});
      h.esya('teneke',[[0,yerT],[alis,elde(arif,'R',{dik:true})],[gec,gecis(elde(arif,'R',{dik:true}),elde(baba,'R',{dik:true}),gec,gec+.3)],[gec+.3,elde(baba,'R',{dik:true,sal:.03})]]);
      h.ses(alis,'teneke',{yer:[10.3,.5,7.2],guc:.8}).ses(gec+.2,'teneke',{yer:G}).devir(gec,'ARİF','BABAM','Deftere adı yazılmayan dördüncü teneke');
      for(let i=0;i<3;i++)h.esya('teneke#'+i,[[-1,yerde([-12.62+.02*i,.47,-11.55+i*.29],[0,.2*i-.1,0])]]);
      // Arif lambayı kısar
      arif.kadar(tb+11.2,'dur2').oyna('kolla',{bas:.6,son:2.6});h.surekli((t,s)=>s.bakkal?.(1-.72*yum(tb+11.6,tb+12.5,t)));
      baba.git([[8.3,6.9],[6.6,4.3],[3.6,1.6],[0,.6]],'yuru',{hiz:1});
      let tk=tb+12;for(let t=baba.adim.at(-1).t0;t<baba.an;t+=.03){const y=baba.oku(t);if(y.x<8.55){tk=t;break;}}
      h.esya('kapak',[[tk,dusus((t,p,q,s)=>{const n=s.esya('teneke');p.set(.07,-.08,.07).applyQuaternion(n.quaternion).add(n.position);q.copy(n.quaternion);return true;},[8.15,.036,6.35],tk,{sekme:.10})]],{boy:1.6});
      h.ses(tk+.38,'dugme-dustu',{yer:[8.2,0,6.4]});
      nefes(h,baba,0,tk+3,2.4);nefes(h,arif,ac+1,tb+12,2.8);
      h.soz(.3,'Düğmenin üstünde karakolun damgası vardı. Eksildiğini fark etmedi.',4.6);
      h.soz(7.2,'Meydanda bir tek Arif’in lambası yanıyordu. Ama perdelerin arkasında herkes uyanıktı.',5.2);
      h.soz(tb+3.2,'Gazyağını iki gün önce ısmarlamıştı. Üç teneke çoktan taşınmıştı.',4.6);
      h.soz(gec-.4,'Dördüncüyü Arif kendi eliyle verdi. Deftere isim yazmadı.',4.6);
      h.soz(tk-.3,'“Ben satarım,” dedi. “Gerisini bilmem.” Sonra lambayı kıstı.',4.6);
      h.etiket(arif,ac+1.6,ac+5,'Arif','Bakkal');
      h.kam(0,{tur:'sabit',a:[-20.3,.22,2.3],b:[-19.6,1.1,2.0],bak:[-20.5,.1,3.3],bak2:baba,bakYuk2:1.2,bakT:.9,bakS:1.4,fov:[30,46]});
      h.kam(3.6,{tur:'takip',kim:baba,aci:-150,uzak:3.1,yuk:1.35,bakYuk:1.35,fov:44});
      h.kam(9.2,{tur:'sabit',a:[-1.0,.75,5.9],b:[-.2,.95,6.1],bak:baba,bakYuk:1.2,fov:[44,40]});
      h.kam(14.6,{tur:'takip',kim:baba,aci:16,uzak:4.4,yuk:1.9,bakYuk:1.25,fov:50,yaklas:-.16});
      h.kam(tb-.5,{tur:'sabit',a:[7.6,1.5,9.7],b:[7.9,1.48,9.4],bak:[9.5,1.35,7.55],fov:42});
      h.kam(tb+4.2,{tur:'sabit',a:[8.35,1.62,8.25],b:[8.5,1.6,8.2],bak:arif,bakYuk:1.42,fov:36});
      h.kam(gec-1.3,{tur:'sabit',a:[8.55,1.05,6.3],b:[8.7,1.0,6.45],bak:[G[0],G[1]-.06,G[2]],fov:30});
      h.kam(gec+1.5,{tur:'sabit',a:[6.6,1.2,8.8],b:[6.3,1.0,8.4],bak:[9.2,1.25,7.5],fov:40});
      h.kam(tk-.7,{tur:'sabit',a:[7.55,.26,5.55],b:[7.65,.2,5.75],bak:[8.7,.75,6.9],bak2:[8.15,.06,6.35],bakT:.9,bakS:.6,fov:[42,30]});
      h.bitir(tk+3);
    }
  },
  {
    id:'kapak',ad:'Teneke kapağı',tur:'kapak',boy:1.9,nerede:'Bakkal · sundurmanın önü',yer:[8.15,.036,6.35],don:.4,saat:'01.52',baslik:'Dışarıdan',kimden:'Babam',kime:'Salih’in kapısı',ne:'Kilit ve ateş',
    kur(h,once){
      const baba=h.rol('baba',kaldigi(once,'baba')),ben=h.rol('ben',{...kaldigi(once,'ben'),klip:'tedirgin'});
      baba.git([[-3.9,-1.3],[-7.4,-5.9],[-9.55,-7.25],[-11.0,-8.75],[-11.72,-9.12]],'yuru',{yon:-D,bas:false,hiz:1.05});
      const tc=baba.an;tasi(baba,-1,tc+.9);baba.kavra('R',-1,tc+1.6,{guc:1});damlat(h,baba,0,tc);
      ben.kadar(8.6,'tedirgin').git([[-1.2,1.9],[1.35,1.05]],'agir',{yon:-2.2}).oyna('cok',{hiz:1.4}).kadar(tc+60,'cokuk');ben.bak(baba,0,tc+60);
      // Feneri ve tenekeyi basamağın iki yanına bırakır
      baba.oyna('uzat',{bas:.9,son:3.5,hiz:1.5}).oyna('topla',{bas:.5,son:2.9,hiz:1.5});
      const T0=[-12.12,.47,-9.86],F0=[-12.1,.356,-8.32],br=tc+1.55;
      baba.el('R',[T0[0],T0[1]+.03,T0[2]],tc+.7,br+.05,{gir:.7,cik:.5}).el('L',[F0[0],F0[1]+.03,F0[2]],tc+.7,br+.05,{gir:.7,cik:.5});
      h.ses(br,'teneke',{yer:T0,guc:.7});
      baba.git([[-12.44,-9.2]],'agir',{yon:-D});const S=baba.an;
      // Kulağını kapıya dayar
      baba.oyna('dinle',{bas:.5,son:7.3,hiz:1.05});const dn=baba.an;
      baba.el('R',[-12.875,1.52,-9.52],S+1.0,dn-1.7,{gir:.6,cik:.6,kutup:[-.6,-.7,.3]}).el('L',[-12.875,1.46,-8.9],S+1.1,dn-1.6,{gir:.6,cik:.6,kutup:[.6,-.7,.3]}).kavra('R',S+.9,dn-1.8,{guc:.8,ac:true}).kavra('L',S+1,dn-1.7,{guc:.8,ac:true});
      // Asma kilit halkaya girer, anahtar döner
      baba.oyna('is',{bas:1.1,son:5.6});const ki=dn+2.3,HL=[-12.86,1.2,-9.2];
      baba.el('R',[HL[0]+.055,HL[1]-.075,HL[2]-.055],dn+.7,ki+.5,{gir:.7,cik:.5,kutup:[-.7,-.6,0]}).el('L',[HL[0]+.06,HL[1]-.10,HL[2]+.06],dn+1.0,ki+1.7,{gir:.7,cik:.5,kutup:[.7,-.6,0]}).kavra('R',dn+.2,ki+.7,{guc:.9}).kavra('L',dn+.8,1e9,{guc:1}).bak([HL[0],HL[1],HL[2]],dn+.2,ki+1.8);
      const asili=yerde([HL[0]+.012,HL[1]+.012,HL[2]],[0,D,0]),eldeK=elde(baba,'R',{kay:[.01,.02,0],don:[0,0,D]});
      h.esya('kilit',[[dn+.35,eldeK],[ki-.35,gecis(eldeK,asili,ki-.35,ki)]]);h.ses(ki,'kilit',{yer:HL}).ses(ki+.85,'anahtarlik',{yer:HL,guc:.7});
      const anahtar=h.esya('anahtar',[[ki+.45,elde(baba,'L',{kay:[.012,.014,0],don:[0,.4,0]})]]);
      h.devir(ki,'BABAM','SALİH’İN KAPISI','Dışarıdan vurulan kilit');
      // Tenekeyi alıp eşiğe döker
      const d0=baba.an;baba.oyna('uzat',{bas:.9,son:3.3,hiz:1.5}).oyna('topla',{bas:.5,son:2.4,hiz:1.2});const al=d0+1.45,dk=al+1.0,ds=dk+3.0;
      baba.kadar(ds,'dur2').el('R',t=>t<al+.05?new V(T0[0],T0[1]+.03,T0[2]):nokta([-12.2,.86,-9.72],[-12.34,.92,-9.5],yum(dk,ds,t)),d0+.6,ds+.6,{gir:.7,cik:.7,kutup:[-.8,-.3,0]}).kavra('R',al,ds+.4,{guc:1}).bak([-12.8,.2,-9.6],d0+.2,ds);
      const egik=(t,p,q,s)=>{elde(baba,'R',{dik:true})(t,p,q,s);const a=yum(dk-.2,dk+.5,t)*(1-yum(ds-.1,ds+.3,t));if(a>0){const k=new V(0,0,1).applyQuaternion(q);q.premultiply(q.clone().setFromAxisAngle(k,1.25*a));p.y+=.10*a;}return true;};
      const bos=yerde([-11.95,.47,-10.25],[0,.6,0]);
      h.esya('teneke',[[-1,elde(baba,'R',{dik:true,sal:.03})],[br,gecis(elde(baba,'R',{dik:true}),yerde(T0,[0,.1,0]),br,br+.14)],[al,egik],[ds+.35,gecis(egik,bos,ds+.35,ds+.75)]]);h.ses(ds+.75,'teneke',{yer:[-11.95,.2,-10.2],guc:.8});
      h.esya('fener',[[-1,elde(baba,'L',{dik:true,kay:[0,.004,0],sal:.045})],[br,gecis(elde(baba,'L',{dik:true}),yerde(F0),br,br+.14)]]);
      for(let t=dk+.35;t<ds;t+=.022){const k=Math.sin(t*91);h.bulut.push({t,omur:.42,p:[-12.52+.01*k,.80,-9.34+.02*Math.cos(t*77)],v:[-.42+.1*k,-.4,-.10+.12*Math.cos(t*63)],g:-7.5,b0:.026,b1:.040,tur:0,a:.55,renk:[1.0,.86,.6]});}
      h.ses(dk+.3,'dokme',{yer:[-12.7,.3,-9.4]});
      h.lekeler.push({t:dk+.6,x:-12.5,z:-9.45,boy:.95,uz:1.3,sure:2.4,yon:.3},{t:dk+1.1,x:-12.22,z:-9.9,boy:.6,sure:2,yon:1.2},{t:dk+1.4,x:-12.25,z:-8.95,boy:.5,sure:2,yon:2});
      for(let i=0;i<3;i++)h.esya('teneke#'+i,[[-1,yerde([-12.62+.02*i,.47,-11.55+i*.29],[0,.2*i-.1,0])]]);
      // İlk kibrit söner, ikincisi tutar
      baba.git([[-11.75,-9.05]],'agir',{geri:true});const m0=baba.an;baba.oyna('is',{bas:5.2,son:8.4,hiz:.95}).oyna('is',{bas:5.2,son:8.8,hiz:.95});
      const m1=m0+1.15,s1=m1+.75,m2=m1+3.05,at=m2+1.45,sol=yanimda(baba,{ileri:.33,yan:.07,yuk:1.17}),sagK=yanimda(baba,{ileri:.35,yan:-.055,yuk:1.21}),sagB=yanimda(baba,{ileri:.36,yan:.03,yuk:1.20});
      const cak=(t,s)=>{let u=0;for(const m of [m1,m2])u=Math.max(u,1-Math.min(1,Math.abs(t-m)/.11));const a=sagK(t,s);return u>0?a.lerp(sagB(t,s),u):a;};
      baba.el('L',sol,m0+.3,at+.1,{gir:.6,kutup:[.7,-.6,-.2]}).el('R',cak,m0+.3,at-.15,{gir:.6,cik:.2,kutup:[-.7,-.6,-.2]}).kavra('R',m0,at,{guc:.9}).bak((t,s)=>sagK(t,s),m0+.4,at-.1).el('R',yanimda(baba,{ileri:.62,yan:-.16,yuk:1.05}),at-.12,at+.35,{gir:.14,cik:.5,kutup:[-.6,-.6,0]}).bak([-12.6,.2,-9.4],at,at+2.4);
      const kib=elde(baba,'R',{kay:[.034,.018,.024],don:[0,-.5,.5]});
      h.esya('kibrit',[[m0+.7,kib],[s1+.55,dusus(kib,[-11.32,.022,-8.55],s1+.55,{don:[0,.8,0],sekme:.02})]],{boy:t=>t<s1+.55?1:lerp1(1,2.4,(t-s1-.55)/.4)});
      h.esya('kibrit#2',[[m1+2.1,kib],[at,gecis(kib,yerde([-12.45,.17,-9.5]),at,at+.42,{yay:.12,takla:9})]],{son:at+.5});
      h.esya('alevcik',[[m1,(t,p,q,s)=>{const n=s.esya(t<m1+2?'kibrit':'kibrit#2');p.set(.024,.0,0).applyQuaternion(n.quaternion).add(n.position);q.identity();return t<s1||t>m2;}]],{son:at+.5,boy:t=>{const u=t<m2?t-m1:t-m2,o=t<m2?1-yum(s1-.12,s1,t):1;return Math.max(.02,o*(.35+.75*yum(0,.12,u)-.35*yum(.12,.4,u)));}});
      h.ses(m1,'kibrit',{yer:[-12,1.2,-9.1]}).ses(m2,'kibrit',{yer:[-12,1.2,-9.1]}).ses(s1,'ufle',{yer:[-12,1.2,-9.1],guc:.5}).ses(at+.42,'tutusma',{yer:[-12.6,.3,-9.4]});
      const g=t=>.17*yum(at+.35,at+3.2,t)+.18*yum(at+6.4,at+9.5,t);h.ates=t=>[g(t),0];
      // İçeriden bir çocuk öksürür
      const ok=at+3.3;h.ses(ok,'oksuruk',{yer:[-13.8,1,-9.2]}).ses(ok+.72,'oksuruk',{yer:[-13.8,1,-9.2],guc:.8}).ses(ok+4.2,'oksuruk',{yer:[-13.8,1,-9.2],guc:.7});
      anahtar.yol.push([ok+1.75,elde(baba,'L',{kay:[.004,.026,0],don:[0,.5,0]})]);h.vurgu(ok+1.9,ok+3.3,(t,s)=>s.esya('anahtar').position,.12);
      baba.kadar(ok+.1,'dur2').bak([-13.2,1.25,-9.2],ok+.1,ok+1.9,{gir:.18});
      baba.el('L',yanimda(baba,{ileri:.31,yan:.10,yuk:1.20}),ok+1.5,ok+3.6,{gir:.7,cik:.5,kutup:[.7,-.7,0],yon:[.12,-D,.10]}).kavra('L',ok+1.9,ok+3.6,{guc:.9,ac:true}).bak((t,s)=>yanimda(baba,{ileri:.36,yan:.10,yuk:1.2})(t,s),ok+1.7,ok+3.5,{gir:.4});
      baba.dur(3.3,'tedirgin',{bas:2}).git([[-12.35,-9.12]],'agir',{yon:-D});const uz=baba.an;
      baba.el('R',[HL[0]+.16,HL[1],HL[2]],uz-.7,uz+.25,{gir:.5,cik:.16,kutup:[-.7,-.5,0]});h.ses(uz+.25,'tutusma',{yer:[-12.7,1,-9.2],guc:1});kivilcim(h,uz+.25,[-12.6,.9,-9.2],24,1.2);
      baba.dur(.3,'dur').git([[-11.15,-9.0]],'yuru',{geri:true,hiz:1.4}).dur(5,'tedirgin');
      baba.el('R',yanimda(baba,{ileri:.36,yan:-.02,yuk:1.60}),uz+.28,uz+2.6,{gir:.2,cik:.9,kutup:[-.9,-.1,0]}).el('L',yanimda(baba,{ileri:.30,yan:.12,yuk:1.42}),uz+.36,uz+2.3,{gir:.25,cik:.9,kutup:[.9,-.2,0]});
      const son=uz+4.6;
      h.isik=(t,s)=>{
        if(t>at+.9)return {p:new V(-12.25,1.5+.08*Math.sin(t*9),-9.35),guc:lerp1(.34,.78,(t-at-.9)/3)*(.75+1.1*g(t)),renk:0xff8a3c,erim:34};
        if((t>m1-.02&&t<s1)||t>m2-.02){const n=s.esya('alevcik');return {p:n.position.clone().add(new V(.05,.05,0)),guc:.20};}
        const f=s.esya('fener');return {p:f.position.clone().add(new V(.12,-.17,.1)),guc:1};
      };
      nefes(h,baba,0,at+3,2.5);nefes(h,baba,ok,son,1.5,1.2);nefes(h,ben,9,son,2.2);
      h.soz(.4,'Babam yolunu değiştirmedi. Teneke damladıkça kar karardı.',4.6);
      h.soz(7.6,'Muhacir Salih’in evi köyün kıyısındaydı. “Bu akşam gidecekler,” denmişti. Herkes öyle biliyordu.',5.6);
      h.soz(S+1.6,'Kulağını kapıya dayadı. Çıt yoktu. Boş sandı.',4.2);
      h.soz(ki-1.1,'İçeride beş kişi, ayak sesinden korkup nefesini tutmuştu.',4.8);
      h.soz(m1+.4,'İlk kibrit söndü. Vazgeçebilirdi.',2.9);
      h.soz(ok+.4,'Sonra içeriden bir çocuk öksürdü.',3.6);
      h.soz(uz-1.6,'Anahtar avucundaydı. Bir adım atsa yetişirdi.',3.6);
      h.etiket(ben,10.5,13.8,'Ben','Kuyunun arkasında');
      h.kam(0,{tur:'sabit',a:[8.0,.22,5.5],b:[7.0,.8,4.4],bak:[8.15,.05,6.35],bak2:baba,bakYuk2:1.1,bakT:.7,bakS:1.5,fov:[34,46]});
      h.kam(3.8,{tur:'takip',kim:baba,aci:-128,uzak:3.0,yuk:.95,bakYuk:.95,fov:46});
      h.kam(9.4,{tur:'sabit',a:[2.05,1.42,4.0],b:[1.85,1.3,3.5],bak:[.1,1.0,.6],bak2:[-2.6,1.05,-2.2],bakT:.6,bakS:2.6,fov:40});
      h.kam(13.4,{tur:'sabit',a:[-9.1,1.55,-12.4],b:[-9.75,1.3,-11.6],bak:baba,bakYuk:1.12,fov:43});
      h.kam(S+.6,{tur:'sabit',a:[-12.2,1.62,-7.3],b:[-12.15,1.6,-7.6],bak:[-12.6,1.58,-9.15],fov:34});
      h.kam(dn+.3,{tur:'sabit',a:[-12.73,1.47,-8.44],b:[-12.72,1.42,-8.56],bak:[HL[0]+.05,HL[1]-.05,HL[2]],fov:42});
      h.kam(d0+.1,{tur:'sabit',a:[-10.5,.42,-11.3],b:[-10.7,.45,-11.0],bak:[-12.4,.62,-9.5],fov:40});
      h.kam(m0-.1,{tur:'sabit',a:[-12.68,1.38,-8.72],b:[-12.66,1.42,-8.82],bak:[-11.92,1.38,-9.06],fov:40});
      h.kam(at-.2,{tur:'sabit',a:[-9.7,.62,-10.9],b:[-9.5,.7,-10.8],bak:[-12.3,.9,-9.3],fov:44});
      h.kam(ok-.25,{tur:'sabit',a:[-12.72,1.5,-8.3],b:[-12.6,1.5,-8.45],bak:baba,bakYuk:1.56,fov:30});
      h.kam(ok+1.75,{tur:'sabit',a:[-12.32,1.62,-8.68],b:[-12.26,1.57,-8.74],bak:[-12.05,1.22,-8.96],fov:38});
      h.kam(uz-1.2,{tur:'sabit',a:[-9.2,1.15,-7.4],b:[-8.9,1.2,-7.2],bak:[-12.0,1.2,-9.2],fov:42});
      h.kam(son-1.9,{tur:'sabit',a:[-10.35,.30,-7.95],b:[-10.6,.18,-8.12],bak:[-11.8,.7,-8.9],bak2:[-11.32,.03,-8.55],bakT:.5,bakS:1,fov:[42,30]});
      h.bitir(son+1.2);
    }
  },
  {
    id:'kibrit',ad:'Yanmış kibrit',tur:'kibrit',boy:2.4,nerede:'Yanık ev · kapının önü',yer:[-11.32,.022,-8.55],don:.8,saat:'02.15',baslik:'Hiçbir şey görmedin',kimden:'Babam',kime:'Ben',ne:'Susmak',
    kur(h,once){
      const baba=h.rol('baba',kaldigi(once,'baba')),ben=h.rol('ben',{...kaldigi(once,'ben'),klip:'cokuk'}),A=[-12.86,1.2,-9.2];
      h.esya('kilit',[[-1,yerde([A[0]+.012,A[1]+.012,A[2]],[0,D,0])]]);h.esya('teneke',[[-1,yerde([-11.95,.47,-10.25],[0,.6,0])]]);h.esya('fener',[[-1,yerde([-12.1,.356,-8.32])]]);
      for(let i=0;i<3;i++)h.esya('teneke#'+i,[[-1,yerde([-12.62+.02*i,.47,-11.55+i*.29],[0,.2*i-.1,0])]]);
      baba.dur(1.9,'tedirgin',{bas:6}).bak([-12.9,1.2,-9.2],0,1.3);
      baba.el('L',yanimda(baba,{ileri:.30,yan:.08,yuk:1.2}),.1,2.2,{gir:.4,cik:.4,kutup:[.7,-.7,0]}).kavra('L',.2,1.35,{guc:.9,ac:true}).el('R',yanimda(baba,{ileri:.31,yan:.05,yuk:1.24}),.9,1.75,{gir:.5,cik:.4,kutup:[-.7,-.7,0]}).kavra('R',1.3,6.9,{guc:1});
      const sa=1.45,EL=elde(baba,'L',{kay:[.012,.014,0],don:[0,.4,0]}),ER=elde(baba,'R',{kay:[.012,.014,0],don:[0,.4,0]});
      baba.git([[-9.7,-7.45],[-7.9,-6.35],[-4.1,-4.3],[-1.5,-3.1],[-.42,-2.35]],'kos',{yon:1.05,hiz:.98});const tk=baba.an;
      // Anahtar kuyuya: bileziğe çarpar, ucu kopar
      baba.dur(1.1,'dur').oyna('zorla',{bas:1.2,son:2.2}).dur(1.9,'dur2');const at=tk+1.05,vu=at+.5,rim=[1.42,1.10,-.62];
      baba.el('R',t=>nokta([-.62,1.72,-2.62],[.18,1.62,-1.95],yum(at-.18,at+.04,t)),tk+.25,at+.12,{gir:.5,cik:.5,kutup:[-.7,-.2,-.6]}).bak([1.2,1,-1.2],tk,at+1.5);
      h.esya('anahtar',[[-1,EL],[sa,gecis(EL,ER,sa,sa+.2)],[at,gecis(ER,yerde(rim,[.6,1,2]),at,vu,{yay:.42,takla:14,duz:true})],[vu,gecis(yerde(rim,[.6,1,2]),yerde([1.3,-.6,-1.2],[2,1,4]),vu,vu+.55,{yay:.35,takla:9,duz:true})]],{son:vu+.55});
      h.esya('kirikAnahtar',[[vu,dusus(yerde(rim,[.6,1,2]),[1.28,.030,.31],vu,{don:[0,.6,0],sekme:.11})]],{boy:2.6});
      h.ses(vu,'anahtar',{yer:rim}).ses(vu+.62,'su',{yer:[1.2,.4,-1.4],guc:.7}).ses(vu+.55,'dugme-dustu',{yer:[1.3,0,.3],guc:.7});kivilcim(h,vu,rim,8,.6);
      // Kuyunun öbür yanında ben
      ben.kadar(vu+.9,'cokuk').oyna('kalk',{hiz:1.5});ben.bak(baba,-1,vu).bak([1.28,.1,.31],vu+.1,vu+1.6,{gir:.2}).bak(baba,vu+1.7,1e9);h.ses(vu+1.0,'tahta',{yer:[1.4,.1,.8],guc:.5});
      const go=vu+1.35;baba.kadar(go+1.3,'dur2').bak([1.5,.9,.8],go,go+2.2,{gir:.25}).git([[-.55,-.9],[-.25,.55],[.79,1.24]],'yuru',{yon:yonu([.79,1.24],[1.45,1.0]),hiz:.95});const ya=baba.an;
      ben.kadar(ya-.9,'tedirgin').don([.79,1.24]).kadar(ya+4.2,'dur2').bak(baba,ya-1,1e9);
      baba.kadar(ya+4.0,'dur2').bak(ben,go+2.2,1e9).el('R',(t,s)=>{const o=s.yer(ben),a=o.yon;return new V(o.x+.17*Math.cos(a),o.y+1.44,o.z-.17*Math.sin(a));},ya+.4,ya+4.2,{gir:.7,cik:.6,kutup:[-.6,-.6,0]}).kavra('R',ya+.6,ya+4.4,{guc:.45});
      h.devir(ya+2.0,'BABAM','BEN','“Hiçbir şey görmedin.”');
      // Eve dönerler; babanın eli sırtta
      ben.git([[1.0,3.6],[.55,7.5],[.35,12]],'yuru',{hiz:.98});baba.git([[.35,3.4],[-.15,7.5],[-.3,12]],'yuru',{hiz:1.0});
      const g=t=>.36+.24*yum(0,ya+8,t),son=ya+10.2;h.ates=t=>[g(t),0];
      h.isik=t=>({p:new V(-10.9,2.1+.15*Math.sin(t*8),-9.2),guc:3.4+4.4*(g(t)-.3),renk:0xff7e34,erim:46});
      nefes(h,baba,1,son,1.6,1.1);nefes(h,ben,0,son,1.8);
      h.soz(.2,'Dönebilirdi. Kilit bir karış ötesindeydi.',3);
      h.soz(4.2,'Kuyuya kadar koştu.',2.8);
      h.soz(vu+.1,'Demir taşa çarptı. Ucu kırıldı, gerisi suya düştü.',3.6);
      h.soz(go+1.3,'Sonra beni gördü.',2.6);
      h.soz(ya+1.2,'“Eve git,” dedi. “Hiçbir şey görmedin.”',4);
      h.soz(ya+5.6,'O gece köyde ilk ben söz verdim. Susmaya.',3.8);
      h.kam(0,{tur:'sabit',a:[-10.25,1.55,-8.15],b:[-10.35,1.52,-8.3],bak:baba,bakYuk:1.42,fov:34});
      h.kam(2.1,{tur:'takip',kim:baba,aci:168,uzak:2.9,yuk:1.05,bakYuk:1.3,fov:48,sars:2.2});
      h.kam(tk-.5,{tur:'sabit',a:[2.7,1.55,-.4],b:[2.55,1.5,-.55],bak:baba,bakYuk:1.4,fov:44});
      h.kam(vu-.12,{tur:'sabit',a:[2.25,.42,1.25],b:[2.05,.32,1.15],bak:[1.4,.9,-.4],bak2:[1.28,.05,.31],bakT:.1,bakS:.6,fov:[40,32]});
      h.kam(vu+1.35,{tur:'sabit',a:[-1.55,1.62,-2.9],b:[-1.45,1.6,-2.8],bak:[1.3,1.15,.7],fov:38});
      h.kam(ya-1.0,{tur:'sabit',a:[2.6,1.52,2.5],b:[2.45,1.52,2.35],bak:[.95,1.42,1.15],fov:36});
      h.kam(ya+4.3,{tur:'sabit',a:[-1.9,1.0,9.6],b:[-2.3,1.5,10.4],bak:[.4,1.25,3.2],bak2:[-2.6,1.6,0],bakT:1.0,bakS:3.2,fov:[42,50]});
      h.kam(son-1.7,{tur:'sabit',a:[1.62,.62,1.25],b:[1.5,.46,.98],bak:[1.28,.04,.31],fov:[36,26]});
      h.bitir(son);
    }
  },
  ...SON_HALKALAR
];
const lerp1=(a,b,u)=>a+(b-a)*Math.min(1,Math.max(0,u));
