// Biten hikâyeler. Menü yalnız bu listeyi okur; filmler seçilince yüklenir. mahkum: masadaki oyunda suçlu bulunan köylü.
export const HIKAYELER=[
  {id:'muhtarin-karisi',ad:'Muhtarın Karısı',ozet:'Naciye Yıldız iki yıldır hapiste. Kayıp bir küpe, mühürlü bir emir ve çırağın önlüğünde kalan anahtar.',mahkum:'naciye',adet:7,yukle:()=>import('./muhtarinKarisi.js')},
  {id:'baba',gizli:true,ad:'Kumandanın Gecesi',ozet:'',mahkum:'naciye',adet:9,yukle:()=>import('./kumandan.js')}
];
export const ilerleme=h=>{try{return Math.min(h.adet,Number(localStorage.getItem('sarikuyu.hikaye.v1.'+h.id))||0);}catch{return 0;}};
export async function hikayeYukle(id){const h=HIKAYELER.find(a=>a.id===id)??HIKAYELER[0];return {...h,...(await h.yukle()).default};}
