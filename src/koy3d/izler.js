import {itirafSozu} from '../diyalog/sozler.js';
import * as T from 'three';
import {koy} from '../icerik/index.js';
import isimler from '../dil/tr/kisiler.js';
import {tekGercek} from '../tek/motor.js';
import {sabitParcalar} from './geometri.js';
import {YER} from './yerlesim.js';

const [mx,mz]=YER.mezarlik;

// Mekân, fiziksel delil, tanığın hatırladığı ayrıntı.
const izler={
  kadir:[0,'Kopmuş kırbaç','Kırbaç dalda kaldı. Sapındaki üç çentik, kâhyanın hesabıydı.'],
  abdullah:[2,'Baston ucu','Kiraz ağacından baston, taşlara vura vura sustu.'],
  arif:[1,'Veresiye yaprağı','Ölenlerin borcunu silmiş. Sıradaki satır henüz ıslaktı.'],
  bekir:[3,'Demirci çekici','Çekiçteki kurumun altında kapının pirinç talaşı vardı.'],
  bektas:[0,'Boyun çıngırağı','Dilini bezle sarmış. Sürüden ayrıldığını kimse duymamış.'],
  cemil:[1,'Sedef çakmak','Sedef kapağın içinde vasiyetten kesilmiş bir satır vardı.'],
  dursun:[2,'Muhtar mührü','Gece dağıtılan zarfların hepsinde aynı çatlak mühür vardı.'],
  elif:[3,'Açılmış mektup','Mektupların yedisi de aynı kalemle numaralanmıştı.'],
  emine:[1,'Sarı yazma','Sarı yazmadan kopan ipliği ilk kapının sürgüsünde de bulmuştum.'],
  fadime:[3,'Mavi boncuk','Kuyu taşına çarpıp dağılan diziden bir tek bu kalmış.'],
  gulsum:[0,'Terzi makası','Her kapıdan bir kumaş parçası kesmiş. Yedincisi benim paltomdu.'],
  halil:[2,'Boynuz saplı kama','Listeden bir ismi kazımış. Harfler hâlâ bıçağın ucundaydı.'],
  hasan:[0,'Çatlak kaval','Islığı ben sanmıştım. İki kısa bir uzun sesi kavalla çıkarmış.'],
  hatice:[2,'Ot kesesi','Evlerdeki o acı kokuyu şimdi tanıdım. Hepsi aynı keseden.'],
  ismail:[1,'Kırık orak','Sapın altına sıkışan kâğıt, yanık tarlanın tapusuydu.'],
  kazim:[3,'Yeşil şişe','Şişedeki un izinin altında gazyağı kokusu kalmış.'],
  mahmut:[3,'Köstekli saat','Saat iki çeyrekte durmuştu. Kapağında yanık tarlanın sınırları çiziliydi.'],
  naciye:[2,'Sandık anahtarı','Sandıkta yedi mektup yatmış. En alttaki hiç gönderilmemiş.'],
  nihat:[1,'Dolma kalem','Ucunda kuruyan mürekkep tehdit mektubundakiyle aynı mor renkti.'],
  riza:[0,'Jandarma düdüğü','İkinci düdüğün üzerinde bir sicil numarası vardı.'],
  suleyman:[3,'Eşek çanı','Çanın içinden katlanmış bir yol tarifi düştü. Yedi durak.'],
  sultan:[2,'Yün şal','Şalın kenarına o gece kapısını açmayanların baş harfleri işlenmiş.'],
  yusuf:[0,'Kopmuş apolet','Apoletteki çamur hâlâ ıslaktı. Nöbet yerini terk etmiş.'],
  zeliha:[1,'Konak anahtarları','Halkada yedi anahtar var. Üçünün dişlerinde taze çizikler gördüm.']
};
const yollar=[
  ['Meydan ağacı · kuyunun solunda',[-2.98,.045,2.45],[-3.19,.02,2.2],Math.PI/2,'Ağacın arkasına sindi. Fenerim geçince kapımıza yürüdü.',
    {gel:[[-5.4,-3.2],[-3.7,-.7],[-2.45,1.3],[-2.2,2.35]],cik:[[-2.3,3.7],[-3.6,4.3]],kam:[[-.7,.42,3.9],[-1.35,.34,3.35]],yol:[[-2.5,5.9],[-.7,9.4]]}],
  ['Müfettişlik · kapının sağındaki ağaç',[3.04,.045,13.28],[3.21,.02,13.6],-Math.PI/2,'Ofisin ışığını görünce ağacın arkasına geçti. Işık kısılınca kapıya geldi.',
    {gel:[[-.6,6.2],[.5,9.4],[1.7,11.9],[2.45,12.85]],cik:[[3.0,11.9],[4.4,12.3]],kam:[[4.5,.42,12.0],[4.05,.34,12.5]],yol:[[3.4,10.9],[1.6,10.6]]}],
  ['Mezarlık · demir kapı',[-3.87+mx,.045,-15.33+mz],[-4.08+mx,.02,-15.6+mz],Math.PI/2,'Mezarlığın kapısında bekledi. Dört taşa bakıp köye döndü.',
    {gel:[[-12.2,-19.7],[-13.8,-20.8],[-14.4,-22.9],[-15.2,-24.3]],cik:[[-14.8,-23.0],[-14.2,-21.4]],kam:[[-14.3,.42,-25.9],[-14.7,.34,-25.3]],ilk:[[-13.3,-20.1],[-10.8,-19.4]],yol:[[-1.0,5.4],[-.5,9.4]]}],
  ['Kuyunun arka yanı',[1.48,.079,-3.44],[1.15,.04,-3.23],Math.PI,'Kuyunun arkasında nefesini tuttu. Sonra doğruldu, kapımıza yürüdü.',
    {gel:[[-4.2,-5.0],[-1.4,-4.9],[.6,-4.4],[1.55,-4.15]],cik:[[2.9,-4.0],[4.2,-3.0]],kam:[[3.3,.46,-4.9],[2.75,.38,-4.5]],ilk:[[4.5,-.8],[4.0,1.4]],yol:[[1.6,4.6],[.7,9.2]]}]
];
export function vakaSec(dosya){
  let seed=Number(new URLSearchParams(location.search).get('tohum'));
  const replay=dosya&&Object.hasOwn(koy.kisiler,dosya.katil);
  if(!replay&&!(seed>0&&Number.isSafeInteger(seed))){
    try{seed=Number(localStorage.getItem('sarikuyu.deneme'));}catch{/* oturumluk */}
    if(!seed){
      seed=1+Math.floor(Math.random()*1e6);
      try{localStorage.setItem('sarikuyu.deneme',String(seed));}catch{/* oturumluk */}
    }
  }
  if(!replay&&!location.search.includes('tohum=')){
    try{
      const prev=JSON.parse(localStorage.getItem('sarikuyu.alternatif'));
      if(prev?.tohum===seed&&Object.hasOwn(koy.kisiler,prev.katil))return vakaSec({...prev,deneme:true});
    }catch{/* oturumluk */}
  }
  const id=replay?dosya.katil:tekGercek({tohum:seed},koy).katil;
  const [route,name,detail]=izler[id]??[2,'Yırtık not','Notta yedi kapının sırası yazılıydı.'];
  const [where,pos,origin,yaw,escape,iz]=yollar[route];
  const ad=isimler[id].ad,itiraf=itirafSozu(id).metin;
  const hat=koy.kisiler[id].cinsiyet==='K'?3:id==='riza'?2:route===0?1:0;
  function alternative(){
    const options=Object.keys(koy.kisiler).filter(k=>izler[k]&&izler[k][0]!==route);
    const katil=options[Math.floor(Math.random()*options.length)];
    const tohum=replay?dosya.tohum:seed;
    if(!replay||dosya.deneme){
      try{localStorage.setItem('sarikuyu.alternatif',JSON.stringify({katil,tohum}));}catch{/* oturumluk */}
    }
    return {katil,tohum,deneme:true};
  }
  return {id,ad,alternative,route,name,where,pos,origin,yaw,hat,itiraf,iz,kadin:hat===3,
    key:(replay&&!dosya.deneme?'son.':'deneme.')+(replay?dosya.tohum:seed)+'.'+id,
    title:'Sekizinci iz',date:'22 Ocak 1943  /  02.21',
    lines:['Yedi yıl sonra biri yangın gecesini yeniden sahneye koydu.',detail,escape,'O gece kapıları çalan kişiyi gördüm. '+ad+'.']};
}

export function delil(id,m){
  const g=new T.Group(),metal=m.bronz,wood=m.masaMese,dark=m.koyuDemir;
  function put(geo,mat,x=0,z=0,y=0){
    const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);g.add(obj);return obj;
  }
  const box=(mat,w,d,x=0,z=0,h=.018)=>put(new T.BoxGeometry(w,h,d),mat,x,z);
  const loop=(x,z,r,mat=metal)=>put(new T.TorusGeometry(r,.004,6,24),mat,x,z).rotation.x=Math.PI/2;
  function cord(mat,pts,r){
    put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z))),24,r,7),mat);
  }
  switch(id){
    case 'kadir':
      box(m.kemer,.16,.028,-.057);box(metal,.024,.033,.017);
      cord(m.kemer,[[.02,0],[.11,.04],[.13,.12],[.01,.139],[-.01,.07],[.087,.077]],.009);
      for(let j=0;j<3;j++)box(metal,.005,.03,-.108+j*.017,0,.021);break;
    case 'abdullah':box(wood,.218,.034);box(metal,.05,.04,.092);break;
    case 'bekir':box(wood,.24,.024);box(dark,.066,.147,.096,0,.054);break;
    case 'bektas':case 'suleyman':
      put(new T.CylinderGeometry(.026,.058,.085,16),metal).rotation.z=Math.PI/2;loop(.054,0,.016);break;
    case 'cemil':box(metal,.111,.052);box(m.keten,.068,.046,-.016,0,.021);break;
    case 'dursun':put(new T.CylinderGeometry(.046,.046,.02,18),metal);put(new T.SphereGeometry(.025),wood,0,0,.028);break;
    case 'fadime':put(new T.SphereGeometry(.034),m.sogukCam);loop(.033,0,.014);break;
    case 'gulsum':
      for(const s of [-1,1]){loop(-.064,s*.025,.022);box(dark,.166,.012,.036,-s*.007).rotation.y=s*.23;}break;
    case 'halil':box(wood,.094,.03,-.064);put(new T.ConeGeometry(.021,.162,5),dark,.056).rotation.z=-Math.PI/2;break;
    case 'hasan':box(wood,.29,.024);for(let j=0;j<6;j++)box(dark,.007,.012,.013+j*.018,0,.02);break;
    case 'hatice':put(new T.SphereGeometry(.056),m.keten).scale.set(1.2,.64,1);box(m.ip,.013,.064,.055);break;
    case 'ismail':box(wood,.165,.026,-.065);cord(dark,[[.014,0],[.077,.015],[.111,.099],[.045,.152],[-.039,.143]],.014);break;
    case 'kazim':put(new T.CylinderGeometry(.034,.038,.152),m.sogukCam).rotation.z=Math.PI/2;box(m.sogukCam,.066,.028,.1);break;
    case 'mahmut':loop(0,0,.052);put(new T.CylinderGeometry(.05,.05,.009,28),m.kagit);box(dark,.047,.004,.021);loop(.066,0,.014);break;
    case 'naciye':case 'zeliha':
      loop(-.052,0,.035);
      for(let j=0;j<(id==='zeliha'?7:1);j++){
        const a=j*.34;box(metal,.101,.01,-.02+.052*Math.cos(a),.052*Math.sin(a)).rotation.y=-a;
        box(metal,.013,.025,-.02+.095*Math.cos(a),.095*Math.sin(a)).rotation.y=-a;
      }break;
    case 'nihat':box(dark,.166,.015);box(metal,.032,.019,.07);break;
    case 'riza':box(metal,.108,.036);loop(-.061,0,.022);box(dark,.021,.016,.013,0,.021);break;
    case 'arif':case 'elif':box(id==='arif'?m.hesap:m.mektup,.146,.186,0,0,.004);break;
    default:box(({sultan:m.kumas,yusuf:m.kemer,emine:m.keten})[id]??m.kagit,.166,.089);box(metal,.012,.095,.049,0,.021);
  }
  sabitParcalar(g);return g;
}
