// Köy verisini Node'da (Vite olmadan) yükler: src/icerik/kisiler ve mekanlar klasörlerini okur.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {koyKur} from '../src/icerik/kur.js';

const KOK=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
async function klasor(ad){
  const k=path.join(KOK,'src','icerik',ad), l=[];
  for(const f of fs.readdirSync(k).sort()) if(f.endsWith('.js')) l.push((await import(pathToFileURL(path.join(k,f)).href)).default);
  return l;
}
export async function koyYukle(){
  return koyKur(await klasor('kisiler'),await klasor('mekanlar'));
}
