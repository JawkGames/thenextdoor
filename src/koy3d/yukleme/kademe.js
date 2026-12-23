// Kademeli iş: uzun hazırlık, kareler arasına küçük dilimler hâlinde sığar; ekran ve bilgisayar hiç kilitlenmez.
// Her kare bir süre bütçesi açar. İş sık sık "await nefes()" der: bütçe bitmediyse sürer, bittiyse sonraki kareyi bekler.
export function kademeKur(){
  let son=0,butce=6,kapali=false,bekleyen=[];
  const uyan=()=>{const l=bekleyen;bekleyen=[];for(const f of l)f();};
  return {
    /** Çizim döngüsü her karede bir kez çağırır. ms: bu karede hazırlığa ayrılan süre. */
    kare(ms=butce){if(kapali)return;butce=ms;son=performance.now()+ms;uyan();},
    nefes(){return !kapali&&performance.now()<son?undefined:new Promise(r=>bekleyen.push(r));},
    /** Bütçe kalsa da bir sonraki kareyi bekle: ekran kartına giden ağır parça karede bir tanedir. */
    sonraki(){return new Promise(r=>bekleyen.push(r));},
    get butce(){return butce;},
    /** Sahne kapandı: yarım kalan iş uykuda kalır ve bellekten düşer. */
    kapat(){kapali=true;bekleyen=[];}
  };
}

/** Listeyi en çok n iş aynı anda sürecek biçimde işler. */
export async function sirayla(liste,n,is){
  let i=0;const kol=async()=>{while(i<liste.length){const j=i++;await is(liste[j],j);}};
  await Promise.all(Array.from({length:Math.min(n,liste.length)},kol));
}
