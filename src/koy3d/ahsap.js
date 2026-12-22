import {YER} from './yerlesim.js';

const kay=(yer,[a,b,c,d])=>[a+YER[yer][0],b+YER[yer][0],c+YER[yer][1],d+YER[yer][1]];
// Eşiklerden içerideki aşınmış döşemeler. Her girişte tek zar.
const alanlar=[
  [-.9,.9,16.42,17.47],[-2.62,-.38,18.94,20.12],
  kay('bakkal',[5.65,6.65,7.28,8.55]),kay('bakkal',[5.88,6.78,5.74,6.79]),
  kay('yanik',[-7.04,-5.93,-7.07,-5.36]),kay('kahve',[-.8,.9,-.6,.9])
];
export function tahtaTakibi(ses){
  const aktif=new Set();
  return (x,z)=>{
    for(const alan of alanlar){
      const [sol,sag,ust,alt]=alan;
      if(x<sol||x>sag||z<ust||z>alt)aktif.delete(alan);
      else if(!aktif.has(alan)){
        aktif.add(alan);
        if(Math.random()<.25)ses('tahta');
      }
    }
  };
}
