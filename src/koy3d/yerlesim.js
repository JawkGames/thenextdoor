// Köyün yerleşim planı. Ses, yüzey, anı, çizim ve çarpışma aynı tabloyu okur.
// Metre: +x bakkal yakası, -z cami yakası, müfettişlik +z ucunda.
const kis=(v,a,b)=>Math.min(b,Math.max(a,v));
const yumusak=(a,b,v)=>{const t=kis((v-a)/(b-a),0,1);return t*t*(3-2*t);};

// Yapıların kendi çizim koordinatlarından köydeki yerine kayması
export const YER={
  ofis:[0,0],
  bakkal:[5.6,0],
  yanik:[-8.5,-3],
  mezarlik:[-12,-9],
  cami:[0,-37.4],
  kahve:[13.6,-10.2],
  demirci:[-20.5,6.4]
};
const kutu=(yer,minX,maxX,minZ,maxZ)=>({minX:minX+YER[yer][0],maxX:maxX+YER[yer][0],minZ:minZ+YER[yer][1],maxZ:maxZ+YER[yer][1]});

export const BOLGE=[
  {id:'ofis',ad:'MÜFETTİŞLİK',alt:'Babamın eski odası',zemin:'ahsap',ic:true,...kutu('ofis',-3.1,3.1,14.9,22.1)},
  {id:'bakkal',ad:'ARİF’İN BAKKALI',alt:'Raflar boş, kepenk düşmüş',zemin:'ahsap',ic:true,...kutu('bakkal',4.2,10.4,4.6,10.6)},
  {id:'kahve',ad:'ÇINARALTI KAHVESİ',alt:'İki yıldır kimse oturmadı',zemin:'ahsap',ic:true,...kutu('kahve',-3.6,3.6,-4,4)},
  {id:'cami',ad:'SARIKUYU CAMİSİ',alt:'Son cemaat iki yıl önce dağıldı',zemin:'hali',ic:true,yuk:99,...kutu('cami',-5.6,5.6,-5.6,5.6)},
  {id:'demirci',ad:'DEMİRCİ OCAĞI',alt:'Ocak soğuk',zemin:'kul',catili:true,...kutu('demirci',-3.4,3.4,-2.6,2.6)},
  {id:'yanik',ad:'1936 YANIK EV',alt:'Kül Kalıntısı',zemin:'kul',...kutu('yanik',-11.4,-4.4,-9.2,-3.2)},
  {id:'mezarlik',ad:'SARIKUYU MEZARLIĞI',alt:'1936 Aile Kabirleri',zemin:'toprak',...kutu('mezarlik',-18.4,-4.8,-24.6,-11.6)},
  {id:'soncemaat',ad:'CAMİ AVLUSU',alt:'Son cemaat yeri',zemin:'tas',catili:true,yuk:6,...kutu('cami',-6,6,5.6,9.9)},
  {id:'avlu',ad:'CAMİ AVLUSU',alt:'Şadırvan',zemin:'tas',...kutu('cami',-10,10,5.6,16.8)}
];
export const MEYDAN={id:'meydan',ad:'SARIKUYU MEYDANI',alt:'Terk edilmiş köy · 1945'};
export const bolgeBul=(x,z)=>BOLGE.find(b=>x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ)??MEYDAN;
export const SINIR={minX:-35,maxX:35,minZ:-45.6,maxZ:25.4};

export const yolX=z=>Math.sin((z-7)*.23)*.78*yumusak(-17,-9,z);
export const yolZ=x=>-Math.sin((x-7)*.23)*.78;
// Taş döşeme: cami caddesi, enine sokak ve kuyu meydanı. 0 toprak, 1 taş.
export function tasMaske(x,z){
  const kenar=(Math.sin(z*1.7+x*2.1)+Math.cos(z*.9)+Math.sin(x*1.13-z*.47))*.13;
  const cadde=z<15.4&&z>-20.4?2.72-Math.abs(x-yolX(z)):-9;
  const uzak=yumusak(11,31,Math.abs(x));
  const sokak=2.3-1.5*uzak-Math.abs(z-yolZ(x));
  const meydan=8.5-Math.hypot((x-.7)*.95,(z+.4)*1.03);
  return kis((Math.max(cadde,sokak,meydan)+kenar)*1.45,0,1);
}
const PATIKA=[
  [[-6,-6],[-10,-8.4],[-12.6,-9.2]],
  [[0,-16],[-6,-20],[-12,-24],[-16.6,-24.6]],
  [[8,6],[9.4,7.6]],
  [[-20.5,.6],[-20.5,3.6]],
  [[8,-7],[9.8,-10.2]],
  [[-8,6],[-9.8,9.6]],
  [[22,-.6],[24.2,3.4]],[[23,-1.6],[22.6,-6]],
  [[2,12.6],[8,15],[13,16.6],[24,15.4]],[[-2,12.6],[-7,15],[-12,16.4]],
  [[-24,-1],[-24.6,-8],[-26.4,-14.6]],[[10,-15],[16,-17.6],[22,-20]]
];
const parcaUzak=(x,z,[ax,az],[bx,bz])=>{
  const dx=bx-ax,dz=bz-az,t=kis(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);
  return Math.hypot(x-ax-dx*t,z-az-dz*t);
};
export function patikaMaske(x,z){
  let u=9;
  for(const yol of PATIKA)for(let i=1;i<yol.length;i++)u=Math.min(u,parcaUzak(x,z,yol[i-1],yol[i]));
  return 1-yumusak(.55,1.65,u+.22*Math.sin(x*2.3+z*1.4)+.16*Math.sin(z*3.1));
}
// Cami avlusu üç basamak yukarıdadır.
export const TERAS=.45;
export function zeminY(x,z){
  const [cx,cz]=YER.cami;
  if(Math.abs(x-cx)>10.2||z>cz+17.9||z<cz-6)return 0;
  if(z>cz+16.9)return Math.abs(x-cx)<2.6?TERAS*(1-(z-cz-16.9)):0;
  if(z<cz+5.75)return TERAS+.16;
  return TERAS;
}
// Çalı, ot ve taşların giremeyeceği yapı tabanları
export const YAPI=[];
export const yapiIci=(x,z,pay=0)=>YAPI.some(([a,b,w,d])=>Math.abs(x-a)<w/2+pay&&Math.abs(z-b)<d/2+pay)||
  BOLGE.some(b=>b.id!=='mezarlik'&&x>b.minX-.4-pay&&x<b.maxX+.4+pay&&z>b.minZ-.4-pay&&z<b.maxZ+.4+pay);
