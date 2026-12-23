// Resimleri işçide çözer. İşçi açılamıyorsa (yerel dosyadan açılan masaüstü penceresi gibi) aynı işi burada yapar.
const HAM={premultiplyAlpha:'none',colorSpaceConversion:'none'};
let isciler=null,no=0,sira=0;const bekleyen=new Map();
function ac(){
  if(isciler)return isciler;isciler=[];
  try{
    for(let i=0;i<2;i++){
      const w=new Worker(new URL('./resim-isci.js',import.meta.url),{type:'module'});
      w.onmessage=({data})=>{const k=bekleyen.get(data.no);if(!k)return;bekleyen.delete(data.no);if(data.b)k.ok(data.b);else burada(k.url,k.sec,k.yarim).then(k.ok,k.red);};
      w.onerror=()=>{isciler=[];for(const [n,k] of bekleyen){bekleyen.delete(n);burada(k.url,k.sec,k.yarim).then(k.ok,k.red);}};
      isciler.push(w);
    }
  }catch{isciler=[];}
  return isciler;
}
async function burada(url,sec,yarim){
  const blob=await (await fetch(url)).blob();let b=await createImageBitmap(blob,sec);
  if(yarim&&b.width>=512){const w=b.width>>1,h=b.height>>1;b.close();b=await createImageBitmap(blob,{...sec,resizeWidth:w,resizeHeight:h,resizeQuality:'medium'});}
  return b;
}
/** cevir: WebGL dokusunun beklediği baş aşağı düzen. yarim: 512 ve üstü resim yarı boyda gelir. */
export function resimCoz(url,{cevir=false,yarim=false}={}){
  const sec={...HAM,imageOrientation:cevir?'flipY':'none'},tam=new URL(url,location.href).href,l=ac();
  if(!l.length)return burada(tam,sec,yarim);
  return new Promise((ok,red)=>{const n=++no;bekleyen.set(n,{ok,red,url:tam,sec,yarim});l[sira++%l.length].postMessage({no:n,url:tam,sec,yarim});});
}
