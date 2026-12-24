// Masada kapanan davanın köye taşınan izi: son dosya ve köyde süren hikâye.
const oku=a=>{try{return JSON.parse(localStorage.getItem(a)||'null');}catch{return null;}};
const yaz=(a,v)=>{try{if(v) localStorage.setItem(a,JSON.stringify(v)); else localStorage.removeItem(a);}catch{/* depo yok: oturumluk */}};

const DOSYA='sarikuyu.sonDosya';
let son;
export function dosyayiKapat(tohum,katil){ son={tohum,katil}; yaz(DOSYA,son); }
export const sonDosya=()=>son??oku(DOSYA);

// Köydeki hikâye: {hikaye, dava:{kazandi,neden,katil,secilen,olenler,gun}, yeni, bitti}. Dava kazanılınca yazılır, yeni dava açılınca silinir.
const KOY='7d7k-koy';
export const koyOku=()=>{const k=oku(KOY); return k?.hikaye&&k.dava?.katil?k:null;};
export const koyYaz=k=>yaz(KOY,k);
export const koySil=()=>yaz(KOY,null);
