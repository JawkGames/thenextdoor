import {efekt} from '../ses/index.js';

// Köydeki müfettişliğin duvar saati: uç noktalarda iki ayrı vuruş.
let sonVurus=-1;
export function saatSesi(ms,siddet){
  const saniye=Math.floor(ms/1000);
  if(sonVurus===saniye)return;
  sonVurus=saniye;
  if(!document.hidden&&siddet>0)efekt('tik',{tok:saniye%2===1,siddet});
}
