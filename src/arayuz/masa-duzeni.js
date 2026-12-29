// Masadaki kartların düzeni: saf hesap, üç boyut bilmez. Ölçüler masanın kendi pikselidir; metreye src/masa3d/olcu.js çevirir.
// 3B masa tablasının (src/masa3d/olcu.js masadan/masaya) düzlem ölçüsü ve üstündeki bölgeler (birim)
export const MASA={w:1672,h:941,
  lamba:{x:150,y:22},                    // gaz lambasının alevi (ışığın kaynağı)
  alan:{x:212,y:172,w:985,h:742},        // kartların dizildiği boş ahşap
  tepsi:{x:44,y:236,w:108,h:626},        // soldaki keçeli tepsi
  kutu:[{x:1250,y:142,w:362,h:240}]}; // ölenler yalnız üst tepside; altı etkileşim alanı
export const oluKartYeri=i=>{const b=MASA.kutu[0],j=i%8;return {x:b.x+62+(j%4)*(b.w-124)/3,y:b.y+b.h*(j<4?.30:.72),w:70};};
const KART_ORAN=303/366; // kisi-karti.png

// n kart için kare düzeni: en büyük kartı veren sütun sayısı
export function izgaraKur(n,alan=MASA.alan){
  let en=null;
  for(let s=2;s<=12;s++){
    const r=Math.ceil(n/s), cw=alan.w/s, ch=alan.h/r, w=Math.min(cw*.86,ch*.9*KART_ORAN);
    if(!en||w>en.w+.5) en={sutun:s,satir:r,cw,ch,w,h:w/KART_ORAN};
  }
  const kareler=[];
  for(let i=0;i<en.sutun*en.satir;i++) kareler.push({x:alan.x+(i%en.sutun+.5)*en.cw,y:alan.y+(Math.floor(i/en.sutun)+.5)*en.ch});
  return {...en,kareler};
}
// Tebeşir çizgisi: masanın ortasından yukarıdan aşağı. Sütun sayısı tekse ortadaki sütun kapanır (kart konamaz);
// kapanınca yer yetmezse ızgara bir satır büyütülür.
export function cizgiliIzgara(n,alan=MASA.alan){
  let iz=izgaraKur(n,alan);
  for(let ek=0;ek<8;ek++){
    const kapali=new Set();
    if(iz.sutun%2===1) iz.kareler.forEach((k,i)=>{if(i%iz.sutun===(iz.sutun-1)/2) kapali.add(i);});
    if(iz.kareler.length-kapali.size>=n) return {iz,kapali};
    iz=izgaraKur(n+iz.satir*(ek+1),alan);
  }
  return {iz,kapali:new Set()};
}
// Bir karenin çizgiye göre yanı
export const kareTarafi=(iz,i)=>(i%iz.sutun)<iz.sutun/2?'sol':'sag';
// Bir noktaya en yakın kare (sıra numarası); kapalı kareler atlanır
export const enYakinKare=(kareler,x,y,kapali=null)=>kareler.reduce((e,k,i)=>{if(kapali?.has(i)) return e; const u=(k.x-x)**2+(k.y-y)**2; return u<e.u?{i,u}:e;},{i:0,u:Infinity}).i;
// Saklanan yerleşimi bugünkü kişilere uydurur: geçersiz ya da çakışan kareler atılır, yeri olmayan ilk boş kareye konur
export function yerlesimKur(idler,kareSayisi,saklanan={},kapali=new Set()){
  const yer={}, dolu=new Set(kapali);
  for(const id of idler){ const k=saklanan?.[id]; if(Number.isInteger(k)&&k>=0&&k<kareSayisi&&!dolu.has(k)){yer[id]=k; dolu.add(k);} }  let bos=0;
  for(const id of idler){ if(yer[id]!=null) continue; while(dolu.has(bos)) bos++; yer[id]=bos; dolu.add(bos); }
  return yer;
}

export const karma=s=>{let h=2166136261; for(const c of String(s)){h^=c.charCodeAt(0); h=Math.imul(h,16777619);} return (h>>>0)/4294967296;};
export const yerlesimOku=a=>{try{return JSON.parse(localStorage.getItem(a)||'null')||{};}catch{return {};}};
export const yerlesimYaz=(a,v)=>{try{localStorage.setItem(a,JSON.stringify(v));}catch{/* depo yoksa yerleşim yalnız bu ekranda kalır */}};
