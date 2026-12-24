// Hikâyeler. Dava masada kazanılınca gizli olmayan ilk hikâye oynar. mahkum: dava verilmezse hapisteki köylü (sınama).
export const HIKAYELER=[
  {id:'muhtarin-karisi',ad:'Muhtarın Karısı',ozet:'Naciye Yıldız iki yıldır hapiste. Kayıp bir küpe, mühürlü bir emir ve çırağın önlüğünde kalan anahtar.',mahkum:'naciye',adet:7,yukle:()=>import('./muhtarinKarisi.js')},
  {id:'baba',gizli:true,ad:'Kumandanın Gecesi',ozet:'',mahkum:'naciye',adet:9,yukle:()=>import('./kumandan.js')}
];
export async function hikayeYukle(id){const h=HIKAYELER.find(a=>a.id===id)??HIKAYELER[0];return {...h,...(await h.yukle()).default};}
