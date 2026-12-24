import mektupUrl from '../../varliklar/gorsel/kagit/mektup.webp';
import raporUrl from '../../varliklar/gorsel/kagit/rapor.webp';
import sayfaUrl from '../../varliklar/gorsel/kagit/defter-sayfa.webp';
import notUrl from '../../varliklar/gorsel/kagit/defter-notu.webp';
import telgrafUrl from '../../varliklar/gorsel/masa/telgraf.webp';
import seritUrl from '../../varliklar/gorsel/arayuz/daktilo-kagidi.webp';
import aileUrl from '../../varliklar/gorsel/aile/salih-ailesi.webp';
import {YER,YAPI,BOLGE,SINIR,tasMaske,patikaMaske} from './yerlesim.js';
import {zar} from './geometri.js';

// Köyün bütün yazılı evrakı tek yerden çizilir: 3B masadaki kâğıt da, elde okunan sayfa da aynı çizimdir.
const EL='"Marck Script",cursive',KURSUN='Caveat,cursive',MAKINE='"Courier Prime",monospace';
const MUR='#2a2335',MOR='#4a2f6b',KAN='#7c241d',KUR='#3b3a3c';
const resim=url=>new Promise((ok,hata)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=hata;i.src=url;});
let hazir=null;
const yaziTipleri=()=>hazir??=Promise.all([EL,KURSUN,MAKINE,'bold '+MAKINE].map(f=>document.fonts.load((f.startsWith('bold')?'bold 30px '+MAKINE:'30px '+f),'ığşİĞŞçöüAa'))).catch(()=>{});

function kalem(c,tohum){
  const r=zar(tohum);
  const a={
    r,
    /** Dolma kalem ya da kurşun: harf harf değil, kelime kelime oynar; mürekkep yer yer açılır. */
    yaz(t,x,y,p,{tip=EL,renk=MUR,en=9e9,koyu=.9,hiza='left'}={}){
      c.save();c.font=p+'px '+tip;c.textBaseline='alphabetic';c.fillStyle=renk;
      const bosluk=c.measureText(' ').width,k=t.split(' ').map(s=>[s,c.measureText(s).width]),top=k.reduce((q,[,w])=>q+w+bosluk,-bosluk),o=Math.min(1,en/top);
      let u=hiza==='center'?-top*o/2:hiza==='right'?-top*o:0;
      for(const [s,w] of k){
        c.save();c.translate(x+u,y+(r()-.5)*p*.055);c.rotate((r()-.5)*.016);c.scale(o,1);
        c.globalAlpha=koyu*(.8+.2*r());c.fillText(s,0,0);c.globalAlpha*=.35;c.fillText(s,.6,.5);c.restore();
        u+=(w+bosluk)*o;
      }
      c.restore();
    },
    /** Daktilo: her harf kendi vuruşunda, kimi yarım satır düşer. */
    daktilo(t,x,y,p,{renk='#23211f',kalin=false,hiza='left',en=9e9}={}){
      c.save();c.font=(kalin?'bold ':'')+p+'px '+MAKINE;c.fillStyle=renk;
      const a=Math.min(c.measureText('m').width,en/t.length);
      let u=hiza==='center'?-t.length*a/2:hiza==='right'?-t.length*a:0;
      for(const h of t){c.globalAlpha=.66+.32*r();c.fillText(h,x+u+(r()-.5)*.7,y+(r()-.5)*p*.07);u+=a;}
      c.restore();
    },
    ciz(n,k=2,renk=MUR,alfa=.85){
      c.save();c.globalAlpha=alfa;c.strokeStyle=renk;c.lineWidth=k;c.lineCap=c.lineJoin='round';c.beginPath();
      n.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.restore();
    },
    daire(x,y,w,h,renk=KAN,k=4){const n=[];for(let i=0;i<=46;i++){const t=-.6+i/46*6.75;n.push([x+Math.cos(t)*w*(1+.03*Math.sin(t*2)+i*.0012),y+Math.sin(t)*h*(1+.05*Math.cos(t*3))]);}a.ciz(n,k,renk,.72);},
    imza(x,y,s,renk=MUR){const n=[];for(let i=0;i<70;i++)n.push([x+i*s*.05+Math.sin(i*.9)*s*.16,y-Math.abs(Math.sin(i*.31+s))*s*.6*(1-i/90)+Math.cos(i*.8)*s*.2]);a.ciz(n,s*.045,renk);a.ciz([[x-s*.2,y+s*.35],[x+s*1.6,y+s*.2],[x+s*3.6,y+s*.32]],s*.035,renk);},
    muhur(x,y,q,ust,orta,alt,renk=KAN){
      c.save();c.translate(x,y);c.rotate(-.22+r()*.1);c.strokeStyle=c.fillStyle=renk;c.textAlign='center';
      for(const [y1,k] of [[q,5],[q*.9,1.6],[q*.6,2]]){c.globalAlpha=.66;c.lineWidth=k*q/100;c.beginPath();c.arc(0,0,y1,0,7);c.stroke();}
      c.font='bold '+q*.17+'px '+MAKINE;
      for(const [s,b,yon] of [[ust,-Math.PI/2,1],[alt,Math.PI/2,-1]])[...s].forEach((h,i)=>{c.save();c.rotate(b+yon*(i-(s.length-1)/2)*.185);c.translate(q*.745,0);c.rotate(yon*Math.PI/2);c.globalAlpha=.45+.4*r();c.fillText(h,0,q*.06);c.restore();});
      c.font='bold '+q*.36+'px '+MAKINE;c.globalAlpha=.72;c.fillText(orta,0,q*.13);
      // Kurumuş ıstampa: mühür her yerde aynı basmaz
      c.globalCompositeOperation='destination-out';for(let i=0;i<260;i++){c.globalAlpha=.5*r();c.beginPath();c.arc((r()-.5)*2.1*q,(r()-.5)*2.1*q,r()*q*.03,0,7);c.fill();}
      c.restore();
    },
    leke(x,y,q,renk='#3a2413',n=1){for(let j=0;j<n;j++){const g=c.createRadialGradient(x,y,q*.1,x,y,q);g.addColorStop(0,renk+'00');g.addColorStop(.82,renk+'0a');g.addColorStop(.93,renk+'24');g.addColorStop(1,renk+'00');c.fillStyle=g;c.beginPath();c.arc(x,y,q,0,7);c.fill();}},
    cizgi(x,y,u,v,k=1.4,renk='#5b4330',alfa=.55){a.ciz([[x,y],[(x+u)/2+(r()-.5),(y+v)/2+(r()-.5)],[u,v]],k,renk,alfa);}
  };
  return a;
}

const sutunlar=(k,x,y0,y1,basliklar,W)=>{
  k.cizgi(60,y0,W-50,y0,2.6);k.cizgi(60,y0+58,W-50,y0+58,2);
  x.forEach((v,i)=>{if(i)k.cizgi(v-14,y0,v-14,y1,1.6,KAN,.5);k.yaz(basliklar[i],v,y0+40,31,{koyu:.95});});
};

// Her sayfa: [kâğıt, çizim(c,kalem,en,boy)]
const SAYFA={
  mektup:[mektupUrl,(c,k,W)=>{
    k.yaz('Müfettiş Bey’e',88,150,62);k.yaz('22.I.1943',W-92,146,38,{hiza:'right'});
    ['Yıllar önce, bir kış gecesi, bu köyde','bir ev yandı. Alevler sabaha dek sürdü;','bütün köy perdelerin ardından seyretti.','Bir adam yangından çıkıp kapı kapı','dolaştı. Yumruğu kanayana dek vurdu.','Hiçbir kapı açılmadı.','','Şimdi kapıları ben çalıyorum, müfettiş.','Her gece bir kapı. Bu sefer açacaklar.','','Yetişebilirsen yetiş.'].forEach((s,i)=>k.yaz(s,84+(i%3)*5,270+i*72,i===7||i===8?49:45,{en:W-160}));
    k.yaz('o gece dışarıda kalanlardan biri',W-90,1150,41,{hiza:'right'});
    k.ciz([[W-560,1172],[W-330,1166],[W-92,1175]],2.4);
    for(let i=0;i<7;i++)k.ciz([[96+i*24,1262+k.r()*8],[101+i*24,1206-k.r()*10]],i?3:7,i?MUR:KAN);
    k.leke(610,900,64,'#5a1510');k.leke(220,1300,92);
  }],
  mektup45:[mektupUrl,(c,k,W)=>{
    k.yaz('Müfettiş Bey,',88,150,62);k.yaz('18.I.1945',W-92,146,38,{hiza:'right'});
    ['İki yıl önce bir dosya kapattın.','Kapıları çalan bulundu, köy boşaldı,','sen evine döndün.','','Hapisteki benim yerime yatıyor.','Suçsuz değil. O köyde suçsuz yok.','Ama elini kana süren o değildi.','','Kutudaki fener o gecenin feneri.','Işığını büyüt, nerede durduysan','orada 1936’yı göreceksin.','Gel, kendi gözünle bak.','Sonra kararı sen ver.'].forEach((s,i)=>k.yaz(s,96,262+i*64,46,{en:W-180}));
    k.yaz('o gece kapını çalan',W-90,1158,43,{hiza:'right'});k.ciz([[W-520,1180],[W-330,1174],[W-92,1183]],2.4);
    k.leke(250,1290,92);k.leke(650,470,54,'#6b5a3a');
  }],
  telgraf:[telgrafUrl,(c,k,W)=>{
    k.daktilo('T.C. POSTA TELGRAF',W/2,128,31,{hiza:'center',kalin:true});
    k.yaz('Merkezi: Vilayet',120,205,34,{renk:MOR});k.yaz('No 417 · Kelime 38 · 21.I.1943',W-120,205,34,{renk:MOR,hiza:'right'});
    ['SARIKUYU MÜFETTİŞLİĞİNE STOP','KÖYDE BİR KİŞİ EVİNDE ÖLÜ BULUNDU STOP','BAŞUCUNDA ADINIZA ZARF VAR STOP','SAVCI BİR HAFTA SONRA KÖYDE OLACAK STOP','O GÜNE DEK KATİLİN ADINI BEKLİYORUZ STOP'].forEach((s,i)=>{
      const y=262+i*92,u=s.length*24.4+50,x=118+(i%2)*26;
      c.save();c.translate(x,y);c.rotate((k.r()-.5)*.012);c.shadowColor='#2d1a0a88';c.shadowBlur=9;c.shadowOffsetY=4;c.fillStyle='#eadfc0';c.fillRect(0,0,u,60);c.restore();
      c.strokeStyle='#8f7a5244';c.lineWidth=1;c.strokeRect(x,y,u,60);k.daktilo(s,x+24,y+42,40,{renk:'#2b2430'});
    });
    k.muhur(W-215,690,96,'SARIKUYU','PTT','1943',MOR);k.imza(880,800,42);
  }],
  zabit:[raporUrl,(c,k,W)=>{
    k.daktilo('T.C.',W/2,130,36,{hiza:'center',kalin:true});k.daktilo('SARIKUYU JANDARMA KARAKOLU',W/2,176,36,{hiza:'center',kalin:true});k.daktilo('YANGIN ZABTI',W/2,250,44,{hiza:'center',kalin:true});
    k.daktilo('Sayı : 36/11',90,322,31);k.daktilo('22 İkinci Kânun 1936',W-90,322,31,{hiza:'right'});
    k.cizgi(90,346,W-90,346,2.2,'#222',.7);
    ['Saat 02.15 sularında Muhacir Salih’in evinde','çıkan yangın sabaha karşı ahali tarafından','söndürülmüştür. Hacer, Zehra, Ali ve hane','sahibinin yaşlı anası içeride kalmıştır.','','Hane kapısı önünde bir kırık kilit ve cam','kırıntıları bulunmuştur. Kuyu bileziğindeki','izler kayda geçmiştir.','','Yangının KAZA olduğu kanaatine varılmıştır.'].forEach((s,i)=>k.daktilo(s,90,412+i*53,33,{en:W-180}));
    k.daktilo('Muhtar',170,1080,31);k.daktilo('Karakol K.',640,1080,31);k.imza(150,1180,50);k.imza(620,1170,44,MOR);
    k.muhur(520,1200,118,'SARIKUYU KÖYÜ','KAZA','İHTİYAR HEY’ETİ');
    k.daire(330,893,86,34);
    k.yaz('Kaza değil. Komşuların eşiğinde kan izi vardı,',110,960,42,{tip:KURSUN,renk:KUR});k.yaz('tutanağa geçirtmediler.',150,1002,42,{tip:KURSUN,renk:KUR});
  }],
  defter:[sayfaUrl,(c,k,W)=>{
    k.yaz('Arif · Bakkaliye',84,118,60);k.yaz('Varak 17',W-84,112,38,{hiza:'right'});
    const x=[84,232,556,734];sutunlar(k,x,160,1330,['Tarih','Malın cinsi','Miktar','Kuruş'],W);
    [['17.I','Şeker, topak','2 okka','74'],['17.I','Sabun','3 kalıp','36'],['18.I','Tuz','1 torba','12'],['18.I','İspermeçet mumu','4 ad.','28'],['19.I','Kibrit','6 kutu','9'],['19.I','Un','1 çuval','210'],['20.I','Gazyağı','4 teneke','640'],['20.I','Kandil fitili','1 deste','14'],['21.I','Kahve, kavrulmuş','½ okka','95'],['21.I','Çay','1 paket','44'],['22.I','İplik, siyah','2 makara','8'],['22.I','Tütün','3 paket','51'],['23.I','Kefenlik bez','24 arşın','—']]
      .forEach((s,i)=>{const y=278+i*78;k.cizgi(60,y+16,W-50,y+16,1,'#6b5138',.4);s.forEach((t,j)=>k.yaz(t,x[j],y,j===1?42:37,{en:j===1?300:160}));});
    k.daire(470,735,410,46);k.yaz('kime?',W-160,802,44,{tip:KURSUN,renk:KAN});
    k.yaz('Yekûn',556,1300,40);k.yaz('1221',734,1300,42);k.leke(690,300,84);
  }],
  sela:[sayfaUrl,(c,k,W)=>{
    k.yaz('Sela Defteri',W/2,122,64,{hiza:'center'});k.yaz('Sarıkuyu Camisi · İmam Abdullah',W/2,176,36,{hiza:'center',renk:MOR});
    k.cizgi(80,206,W-70,206,2.4);
    const satir=['22 İkinci Kânun 1936, Çarşamba gecesi','Yatsıdan sonra cami kapısı içeriden','sürgülendi. Kandiller söndürüldü.','','23 İkinci Kânun','Dört cenaze için sela okundu:','Hacer. Zehra. Ali. Bir de büyük ana.','Dört kefen parası ödendi. Ödeyen: —'];
    satir.forEach((s,i)=>k.yaz(s,96,292+i*70,i===0||i===4?40:46,{en:W-170,renk:i===0||i===4?MOR:MUR}));
    k.cizgi(96,862,W-90,862,1.6);
    k.yaz('Vurdu. Açmadım. Allah affetsin.',110,936,54,{renk:KAN,en:W-190});
    k.yaz('İkinci Kânun 1943',96,1050,40,{renk:MOR});k.yaz('Yedi kefenlik bez parası bırakılmış.',96,1120,46,{en:W-170});k.yaz('Kapının altından. Adı yok.',96,1190,46);
    for(let i=0;i<7;i++)k.ciz([[560+i*26,1300],[565+i*26,1246]],4,i?MUR:KAN);
    k.leke(250,1000,58,'#2a3a55');
  }],
  siparis:[notUrl,(c,k,W)=>{
    k.yaz('Demirci Bekir',118,140,66,{tip:KURSUN,renk:KUR});k.yaz('siparişler',W-100,140,50,{tip:KURSUN,renk:KUR,hiza:'right'});k.ciz([[118,162],[W-110,158]],4,KUR,.7);
    const s=['Kağnı dingili · Kadir','Nal, 8 takım · Süleyman','Saban ucu · İsmail','7 KAPI SÜRGÜSÜ, kalın','   yedisi bir ölçü, peşin'];
    s.forEach((t,i)=>{const y=262+i*86;k.yaz(t,130,y,i>2?62:54,{tip:KURSUN,renk:i>2?'#262225':KUR});if(i<3)k.ciz([[122,y-14],[540,y-20]],4,KUR,.6);});
    k.daire(400,540,330,86);k.yaz('alan: ?',780,560,64,{tip:KURSUN,renk:KAN});
    // Sürgü resmi: teknik kroki
    const y=790;for(const [a,b,w,h] of [[170,y,560,44],[240,y-26,52,96],[600,y-26,52,96]])k.ciz([[a,b],[a+w,b+2],[a+w-1,b+h],[a+2,b+h-1],[a,b]],3.4,KUR);
    k.ciz([[700,y-8],[742,y-60],[768,y-52]],5,KUR);k.ciz([[170,y+120],[730,y+120]],2,KUR);k.ciz([[170,y+106],[170,y+134]],2,KUR);k.ciz([[730,y+106],[730,y+134]],2,KUR);k.yaz('62 santim',385,y+164,46,{tip:KURSUN,renk:KUR});
    k.ciz([[118,1010],[W-110,1006]],3,KUR,.5);
    k.yaz('21.I.36 · asma kilit, Salih’in kapısı',130,1080,55,{tip:KURSUN,renk:KUR,en:W-240});k.yaz('DIŞARIDAN vurulacak',130,1160,66,{tip:KURSUN,renk:KAN});
    k.yaz('teslim edildi',W-120,1240,50,{tip:KURSUN,renk:KUR,hiza:'right'});k.leke(820,300,70,'#1a1512');k.leke(260,1270,52,'#1a1512');
  }],
  pusula:[seritUrl,(c,k,W)=>{
    ['O gece kepenkleri ilk indiren sen oldun Arif.','Salih camına vururken sayım yapıyordun.','Sıra tezgâha da gelecek.'].forEach((s,i)=>k.yaz(s,52+i*6,70+i*48,i===2?40:34,{en:W-100,renk:i===2?KAN:MUR}));
  }],
  not:[seritUrl,(c,k,W)=>{
    ['Onların mezar taşı bile yıllarca isimsiz kaldı.','Yedi kapıdan ilki bu gece çalınacak.'].forEach((s,i)=>k.yaz(s,50,82+i*58,37,{en:W-100,renk:i?KAN:MUR}));
    c.globalCompositeOperation='multiply';k.leke(520,110,120,'#4a5a66');k.leke(120,150,80,'#4a5a66');
  }],
  fotograf:[aileUrl,(c,k,W,H)=>{
    // Solgun gümüş baskı: yanık kenar, ateşin yediği yüzler
    const d=c.getImageData(0,0,W,H),p=d.data;
    for(let i=0;i<p.length;i+=4){const l=.3*p[i]+.59*p[i+1]+.11*p[i+2],v=54+Math.pow(l/255,.72)*178+(k.r()-.5)*15;p[i]=v*1.02;p[i+1]=v*.89;p[i+2]=v*.70;}
    c.putImageData(d,0,0);
    c.strokeStyle='#e7dcc0';c.lineWidth=46;c.strokeRect(0,0,W,H);
    k.ciz([[0,H*.36],[W*.3,H*.41],[W*.62,H*.38],[W,H*.44]],3,'#efe3c6',.8);
    const yanik=Array.from({length:230},(_,i)=>{const e=i%4,t=k.r(),q=(12+k.r()**2*60)*(e===3||e===0?1.35:.8);return [e===0?0:e===1?W:t*W,e===2?0:e===3?H:t*H,q];});
    for(const [renk,a,b] of [['120,72,30',.9,2.3],['46,24,12',.7,1.6],['10,7,5',.55,1.15]])for(const [x,y,q] of yanik){
      const g=c.createRadialGradient(x,y,q*a*.5,x,y,q*b);g.addColorStop(0,`rgba(${renk},.95)`);g.addColorStop(1,`rgba(${renk},0)`);c.fillStyle=g;c.fillRect(x-q*b,y-q*b,q*b*2,q*b*2);
    }
    k.yaz('Sarıkuyu, 1935',W-90,H-64,44,{hiza:'right',renk:'#efe0be'});
  },[.2,.02,.72,.96]],
  harita:[mektupUrl,(c,k,W,H)=>{
    const olc=Math.min((W-130)/(SINIR.maxX-SINIR.minX),(H-330)/(SINIR.maxZ-SINIR.minZ)),X=x=>W/2+(x-(SINIR.minX+SINIR.maxX)/2)*olc,Y=z=>190+(z-SINIR.minZ)*olc;
    k.yaz('Sarıkuyu Köyü',W/2,104,66,{hiza:'center'});k.yaz('Pafta VII · tersim: Kâtip Rıza, 1936',W/2,150,32,{hiza:'center',renk:MOR});
    // Yol ve patika taraması
    for(let i=0;i<9000;i++){
      const x=SINIR.minX+k.r()*70,z=SINIR.minZ+k.r()*71,a=tasMaske(x,z),b=patikaMaske(x,z);
      if(a>.25){c.fillStyle='#6b4a2a55';c.beginPath();c.ellipse(X(x),Y(z),4.6,3,k.r()*3,0,7);c.fill();}
      else if(b>.4){c.fillStyle='#6b4a2a77';c.fillRect(X(x),Y(z),2.4,2.4);}
      else if(i%23===0){for(const s of [-1,0,1])k.ciz([[X(x)+s*3,Y(z)],[X(x)+s*6,Y(z)-9]],1.1,'#5c5a34',.5);}
    }
    const ev=(x0,z0,x1,z1,dolu)=>{
      const a=X(x0),b=Y(z0),u=X(x1)-a,v=Y(z1)-b;c.fillStyle=dolu?'#7c241d30':'#cbb68a';c.fillRect(a,b,u,v);
      for(let i=6;i<u+v;i+=9)k.ciz([[a+Math.max(0,i-v),b+Math.min(v,i)],[a+Math.min(u,i),b+Math.max(0,i-u)]],1,dolu?KAN:MUR,.4);
      k.ciz([[a,b],[a+u,b+1],[a+u,b+v],[a,b+v-1],[a,b]],2.6,dolu?KAN:MUR,.9);
    };
    for(const [x,z,w,d] of YAPI)ev(x-w/2+.75,z-d/2+.75,x+w/2-.75,z+d/2-.75);
    for(const b of BOLGE)if(!['soncemaat','avlu','mezarlik'].includes(b.id))ev(b.minX,b.minZ,b.maxX,b.maxZ,b.id==='yanik');
    const m=BOLGE.find(b=>b.id==='mezarlik'),v=BOLGE.find(b=>b.id==='avlu');
    for(const b of [m,v])k.ciz([[X(b.minX),Y(b.minZ)],[X(b.maxX),Y(b.minZ)],[X(b.maxX),Y(b.maxZ)],[X(b.minX),Y(b.maxZ)],[X(b.minX),Y(b.minZ)]],2,MUR,.7);
    for(let i=0;i<22;i++){const x=X(m.minX+1.5+(i%6)*2),y=Y(m.minZ+2+Math.floor(i/6)*2.8);k.ciz([[x,y+8],[x,y-3],[x+4,y-7],[x+8,y-3],[x+8,y+8]],1.6);}
    c.strokeStyle=MUR;c.lineWidth=2.4;c.beginPath();c.arc(X(0),Y(YER.cami[1]),4.4*olc,0,7);c.stroke();c.beginPath();c.arc(X(1.15),Y(-1.55),1.2*olc,0,7);c.stroke();
    for(const [t,x,z,h] of [['Cami',0,-29.6],['Mezarlık',-23.6,-19.2],['Kahve',13.6,-4.4],['Bakkal',12.9,13.6],['Demirci',-20.5,11.4],['Müfettişlik',0,24.6],['Kuyu',4.6,.6],['Çeşme',-3.4,-10.6],['Çınar',-10.6,-15.4]])k.yaz(t,X(x),Y(z),34,{hiza:h??'center'});
    k.yaz('Salih’in evi',X(-16.4),Y(-3.4),36,{hiza:'center',renk:KAN});k.daire(X(-16.4),Y(-9.2),5.3*olc,4.6*olc);k.daire(X(1.15),Y(-1.55),2*olc,2*olc);
    k.ciz([[X(-12.6),Y(-7)],[X(-6),Y(-3)],[X(-1),Y(-1.8)]],3,KAN,.7);
    // Kıble cami yönündedir; ok kuzeyi gösterir
    const oy=H-150;k.ciz([[W-110,oy-60],[W-110,oy+44]],3);k.ciz([[W-124,oy+18],[W-110,oy+48],[W-96,oy+18]],3);k.yaz('K',W-122,oy+88,40);k.yaz('22.I.1936',90,H-84,40,{renk:KAN});
  }]
};
export const evrakAdlari=Object.keys(SAYFA);

const onbellek=new Map();
/** Sayfayı kâğıt fotoğrafının üstüne yazar; aynı tuvali ikinci isteyene geri verir. */
export function evrakCiz(ad){
  if(!onbellek.has(ad))onbellek.set(ad,(async()=>{
    const [url,ciz,kes]=SAYFA[ad],[im]=await Promise.all([resim(url),yaziTipleri()]);
    const t=document.createElement('canvas');
    const [kx,ky,kw,kh]=kes??[0,0,1,1];
    t.width=Math.round(im.width*kw);t.height=Math.round(im.height*kh);
    const c=t.getContext('2d',{willReadFrequently:ad==='fotograf'});
    c.drawImage(im,im.width*kx,im.height*ky,t.width,t.height,0,0,t.width,t.height);
    if(ad==='fotograf')ciz(c,kalem(c,1935),t.width,t.height);
    else{ // Mürekkep ayrı katmanda: silinen, taşan yer kâğıdı delmez
      const m=document.createElement('canvas');m.width=t.width;m.height=t.height;
      const mc=m.getContext('2d',{willReadFrequently:true});ciz(mc,kalem(mc,ad.length*97+ad.charCodeAt(0)),m.width,m.height);
      c.globalCompositeOperation='source-atop';c.drawImage(m,0,0);
    }
    return t;
  })());
  return onbellek.get(ad);
}
