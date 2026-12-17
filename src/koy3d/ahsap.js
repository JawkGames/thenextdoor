// Her tahta bölgesi, oyuncu dışarı çıkana kadar basılı kalır.
const alanlar=[
  [-.95,.95,15,16.18],[-2.62,-.38,18.94,20.12], // ofis eşiği ve masa yanı
  [4.2,5.34,6.73,8.47],[5.83,6.78,5.96,8.19], // bakkal eşiği ve tezgâh önü
  [-5.62,-4.4,-7.07,-5.36] // yanık ev eşiği
];
export function tahtaTakibi(ses){
  const aktif=new Set();
  return (x,z)=>{
    for(const alan of alanlar){
      const [sol,sag,ust,alt]=alan;
      if(x<sol||x>sag||z<ust||z>alt)aktif.delete(alan);
      else if(!aktif.has(alan)){
        aktif.add(alan);
        ses('tahta');
      }
    }
  };
}
