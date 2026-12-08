// Köylünün ağzından çıkacak hazır sözü seçer ve kurar. Kural bilmez: motorun verdiği ifadeyi (src/tek/motor.js
// tekSor) cümleye çevirir. Her sözün değişmez bir kimliği vardır; seslendirme dosyası o kimlikle aranır
// (varliklar/ses/soz/<kişi>/<kimlik>.ogg). Aynı kişi aynı durumda hep aynı sözü söyler.
// Saf: veri dışarıdan verilir (oyunda src/diyalog/sozler.js, araçta araclar/soz-listesi.js).

export function sozleriKur({kisiler:SOZ,iyelik,rahmetli='rahmetli',baglac=' ya da ',yonlendir=['{kimin} haberi olur, ona sorun.']}){
  const karma=s=>{let h=2166136261; for(const c of String(s)){h^=c.charCodeAt(0); h=Math.imul(h,16777619);} return h>>>0;};
  const sira=(l,...a)=>karma(a.join('|'))%l.length;
  const buyut=s=>s.charAt(0).toLocaleUpperCase('tr')+s.slice(1);
  // "{kimin} de" eki tamlamanın son ünlüsüne uyar: "Hocanın da", "Elif'in de"
  const uyum=k=>{const u=[...k.toLocaleLowerCase('tr')].reverse().find(c=>'aıoueiöüâ'.includes(c)); return 'aıouâ'.includes(u)?'da':'de';};
  const doldur=(kalip,kimin)=>{const m=kalip.replace(/\{kimin\}( d[ae])?(?=[ .,!?;…]|$)/,(x,ek)=>kimin+(ek?' '+uyum(kimin):'')); return kalip.startsWith('{kimin}')?buyut(m):m;};
  const soz=(id,metin)=>({id,metin});
  const S=kisi=>{const s=SOZ[kisi]; if(!s) throw new Error('Sözleri yok: '+kisi); return s;};
  const tamlama=(kisi,id,oldu)=>(oldu?rahmetli+' ':'')+(SOZ[kisi].sahip?.[id]||iyelik[id]);

  // Odaya girince. yine: bugün ikinci kez çağrıldıysa
  function selamSozu(kisi,{yine=false,gun=1,tohum=0}={}){
    const s=S(kisi), l=yine&&s.yine?.length?s.yine:s.selam, ad=yine&&s.yine?.length?'yine':'selam', i=sira(l,tohum,gun,kisi,ad);
    return soz(`${ad}-${i}`,l[i]);
  }
  function vedaSozu(kisi,{gun=1,tohum=0}={}){
    const s=S(kisi), i=sira(s.veda,tohum,gun,kisi,'veda');
    return soz(`veda-${i}`,s.veda[i]);
  }
  // "Olay gecesi neredeydin?" cevap: 'ev' | 'is' | 'gecti'. Bazen önüne her cevaba uyan bir giriş cümlesi gelir.
  function neredeSozu(kisi,cevap,{gun=1,tohum=0}={}){
    const s=S(kisi), l=[];
    if(s.neredeOn?.length&&karma([tohum,gun,kisi,'on'].join('|'))%5<2){ const i=sira(s.neredeOn,tohum,gun,kisi,'neredeOn'); l.push(soz(`neredeOn-${i}`,s.neredeOn[i])); }
    const ad=cevap==='gecti'?'gecti':cevap==='is'&&s.is?'is':'ev';
    l.push(soz(ad,s[ad]));
    return l;
  }
  // "Bu kimin?" ifade = {cevap:'korku'|'gecti'|'yaninda'|'sahip'|'bilmiyor', kimler:[id]}. olu(id): sahibi öldü mü
  function kiminSozu(kisi,ifade,{olu=null,gun=1,tohum=0}={}){
    const s=S(kisi), kimler=ifade.kimler||[];
    const ikinci=l=>{ if(!l.length) return null; const i=sira(s.ikinci,kisi,l.join('+')); return soz(`ikinci-${l.map(x=>x+(olu?.(x)?'-r':'')).join('+')}`,doldur(s.ikinci[i],l.map(x=>tamlama(kisi,x,!!olu?.(x))).join(baglac))); };
    if(ifade.cevap==='korku') return [soz('benimKorku',s.benimKorku)];
    if(ifade.cevap==='gecti') return [soz('benimGecti',s.benimGecti)];
    if(ifade.cevap==='yaninda') return [soz('yanimda',s.yanimda),ikinci(kimler)].filter(Boolean);
    if(ifade.cevap==='yonlendir'&&kimler.length){      // bilmiyor ama kimin bileceğini söylüyor
      const i=sira(s.bilmem,tohum,gun,kisi,ifade.nesne??''), y=s.yonlendir||yonlendir, o=kimler[0];
      return [soz(`bilmem-${i}`,s.bilmem[i]),soz(`yonlendir-${o}`,doldur(y[sira(y,kisi,o)],tamlama(kisi,o,false)))];
    }
    if(ifade.cevap==='sahip'&&kimler.length){
      const [ilk,...gerisi]=kimler, oldu=!!olu?.(ilk);
      const ilkSoz=soz(`sahip-${ilk}${oldu?'-r':''}`,doldur(s.sahipKalip[sira(s.sahipKalip,kisi,ilk)],tamlama(kisi,ilk,oldu)));
      return [ilkSoz,ikinci(gerisi)].filter(Boolean);
    }
    const i=sira(s.bilmem,tohum,gun,kisi,ifade.nesne??'');
    return [soz(`bilmem-${i}`,s.bilmem[i])];
  }
  const kurtulduSozu=kisi=>soz('kurtuldu',S(kisi).kurtuldu);
  const itirafSozu=kisi=>soz('itiraf',S(kisi).itiraf);
  const hitap=kisi=>S(kisi).hitap||'';

  // Bir köylünün söyleyebileceği bütün sözler (seslendirme listesi ve sınama için): [{id, metin}]
  // ikinciler: bu kişinin "bir de şununki olabilir" diye anabileceği sahip listeleri ([[id, ...], ...]); her biri
  //   sahiplerin sağ ve ölü (rahmetli) hâlleriyle eklenir.
  function butunSozler(kisi,idler=Object.keys(iyelik),ikinciler=[]){
    const s=S(kisi), l=[];
    const dizi=ad=>(s[ad]||[]).forEach((m,i)=>l.push(soz(`${ad}-${i}`,m)));
    dizi('selam'); dizi('yine'); dizi('neredeOn');
    for(const ad of ['ev','is','gecti','benimGecti','benimKorku','yanimda','kurtuldu','itiraf']) if(s[ad]) l.push(soz(ad,s[ad]));
    dizi('bilmem'); dizi('veda');
    for(const o of idler){
      if(o===kisi) continue;
      l.push(...kiminSozu(kisi,{cevap:'sahip',kimler:[o]}));
      l.push(...kiminSozu(kisi,{cevap:'sahip',kimler:[o]},{olu:()=>true}));
      l.push(kiminSozu(kisi,{cevap:'yonlendir',kimler:[o]})[1]);
    }
    for(const kimler of ikinciler) for(let m=0;m<1<<kimler.length;m++){
      const olu=x=>!!(m>>kimler.indexOf(x)&1);
      l.push(kiminSozu(kisi,{cevap:'yaninda',kimler},{olu})[1]);
    }
    return l;
  }
  return {selamSozu,vedaSozu,neredeSozu,kiminSozu,kurtulduSozu,itirafSozu,hitap,butunSozler};
}
