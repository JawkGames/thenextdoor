// Köyün yirmi dört kişisi üç boyutta: kart fotoğrafı, sorgu odası, köy meydanı ve son film aynı gövdeyi kullanır.
// [gecmis/kisi/<ad>.glb, kumaş rengi çarpanı]
export const GOVDE={
  abdullah:['abdullah'],arif:['arif'],bekir:['bekir'],bektas:['bektas'],cemil:['cemil'],dursun:['dursun'],elif:['elif'],emine:['emine'],
  fadime:['fadime'],gulsum:['gulsum'],halil:['halil'],hasan:['hasan'],hatice:['hatice'],ismail:['ismail'],kadir:['aga4'],kazim:['kazim'],
  mahmut:['mahmut'],naciye:['naciye'],nihat:['nihat'],riza:['riza'],suleyman:['aga2'],sultan:['sultan'],yusuf:['yusuf'],zeliha:['zeliha']
};
/** Boy çarpanı: baş kemiğinin yüksekliği aynı iskeletten gelir, kişiler burada ayrışır. */
export const BOY={abdullah:.98,arif:.97,bekir:1.02,bektas:.99,cemil:1.02,dursun:.99,elif:.98,fadime:.97,gulsum:1.01,hatice:.94,sultan:.92,kadir:1.02,mahmut:1,riza:1.03,nihat:1.01,yusuf:1,hasan:1.01,suleyman:.98};
export const govde=id=>GOVDE[id]??['aga2',0x9c9488];

/** Geçmiş filmlerinde görünen gövdeler; katil verilirse son filmde onun kendi gövdesi yürür. */
export const anilarinKadrosu=katil=>[...new Set(['ben','salih','hacer','zehra','ali','nine','baba','selim','selim45','karalti','aga1','aga2','aga3','aga4',...['arif','bekir','dursun','abdullah','naciye','riza',...(katil?[katil]:[])].map(k=>govde(k)[0])])];
/** Gece meydana çıkan herkes: önce sırası gelen, ölen ve rolü olan yerine yedekten biri geçer. */
export const HALK=Object.keys(GOVDE);
