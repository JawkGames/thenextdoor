// Resim işçisi: indirme, çözme, çevirme ve küçültme oyunun çizim döngüsünden ayrı yürür.
self.onmessage=async({data:{no,url,sec,yarim}})=>{
  try{
    const blob=await (await fetch(url)).blob();let b=await createImageBitmap(blob,sec);
    if(yarim&&b.width>=512){const w=b.width>>1,h=b.height>>1;b.close();b=await createImageBitmap(blob,{...sec,resizeWidth:w,resizeHeight:h,resizeQuality:'medium'});}
    self.postMessage({no,b},[b]);
  }catch(e){self.postMessage({no,hata:String(e)});}
};
