import kisiler from '../../dil/tr/kisiler.js';
import {GOVDE,govde} from '../kadro.js';

// Masada yakalanan kişi köydeki hikâyeye mahkûm olarak girer: gövdesi, adı ve adının ekli hâlleri buradan gelir.
const UNLU=/[aeıioöuüâîû]/gi,SERT=/[fstkçşhp]$/i;
/** Son ünlü: kalın mı, yuvarlak mı */
const ses=ad=>{const u=ad.toLocaleLowerCase('tr').match(UNLU).at(-1);return {kalin:/[aıouâû]/.test(u),yuvarlak:/[oöuüû]/.test(u),unluyle:/[aeıioöuüâîû]$/i.test(ad)};};
const dar=({kalin,yuvarlak})=>kalin?yuvarlak?'u':'ı':yuvarlak?'ü':'i';
export const ekler=ad=>{const s=ses(ad),a=s.kalin?'a':'e';return {
  ad,in:`${ad}’${s.unluyle?'n':''}${dar(s)}n`,e:`${ad}’${s.unluyle?'y':''}${a}`,de:`${ad}’${SERT.test(ad)?'t':'d'}${a}`
};};

/** id: köylü. olenler: masadaki oyunda ölenler; ne onlar ne mahkûm sonraki filmlerde kalabalığa karışır. */
export function mahkumYap(id='naciye',olenler=[]){
  const kim=GOVDE[id]?id:'naciye',k=kisiler[kim],yok=new Set([kim,...olenler]),[beden,ton]=govde(kim);
  return {
    id:kim,...ekler(k.ad.split(' ')[0]),tamAd:k.ad,lakap:k.lakap,naciye:kim==='naciye',govde:beden,ton,
    /** Filmdeki rol: aynı kişi, aynı ceket */
    rol:(h,ek)=>h.rol(beden,{ad:'mahkum',ton,...ek}),
    varMi:x=>!yok.has(x),
    /** Mahkûmu götüren ve bekleyen onbaşı: Rıza ölmüş ya da yakalanmışsa yerine gelen er */
    onbasi:(h,ek)=>yok.has('riza')?h.rol('baba',{ton:0xc4bda6,...ek}):h.rol('riza',ek)
  };
}
