// Yalnız sonuç ekranına gelen dosyalar 3D bölüme taşınır.
const key='sarikuyu.sonDosya';
let son;
export function dosyayiKapat(tohum,katil){
  son={tohum,katil};
  try{localStorage.setItem(key,JSON.stringify(son));}catch{/* oturumluk */}
}
export function sonDosya(){
  if(son)return son;
  try{return JSON.parse(localStorage.getItem(key));}catch{return null;}
}
