// Her köylünün aynı yolu, kendi mizacı ve kimliğine özgü hareketlerle kullanması.
import {karma} from '../arayuz/masa-duzeni.js';
export const KALK_SURE=1.25;
export const SANDALYE_POZ={x:.02,z:-.64};
const M={korkak:[.88,.72,.8,'oturTedirgin','L'],saf:[1.04,.85,.56,'otur','R'],sakin:[.96,.69,.38,'otur','L'],ofkeli:[1.19,1.15,.94,'oturBak','R'],sert:[1.02,.77,.27,'oturBak','R'],gururlu:[.93,.80,.42,'oturBak','L'],kurnaz:[1.06,.87,.60,'oturBak','L'],dedikoducu:[1.12,1.16,.86,'otur','R']};
export function sorguMizaci(id,mizac){
  const [hiz,ritim,jest,durus,el]=M[mizac]??M.sakin, u=karma(id),v=karma(id+'-goz');
  return {hiz:hiz*(.90+.18*u),ritim:ritim*(.91+.23*v),jest:jest*(.86+.24*u),durus,el:u>.78?(el==='L'?'R':'L'):el,faz:u*6.283,bakis:.72+.32*v,oturSure:1.15+.3*(1-u),bekle:.22+.26*v};
}
// Kalktıktan sonra sandalyenin yanından kapıya: masa ve sandalye arasından geçmez.
export const cikisNoktalari=(OX,KAPI)=>[[OX+.42,-.36],[OX+.75,-.97],[OX+KAPI.x-.04,-2.15],[OX+KAPI.x,KAPI.z-.76]];
