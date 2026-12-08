// Seslendirilecek sözlerin listesi: her köylünün söyleyebileceği bütün cümleler ve dosya adları.
// Kullanım: node araclar/soz-listesi.js [çıktı.tsv]   (çıktı verilmezse ekrana yazar)
// Kayıt: varliklar/ses/soz/<kişi>/<kimlik>.ogg — oyun dosyayı kendiliğinden bulur.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const KOK=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const dizin=path.join(KOK,'src','dil','tr','sozler');
const kisiler={};
for(const f of fs.readdirSync(dizin).sort()) if(f.endsWith('.js')&&f!=='index.js') kisiler[f.slice(0,-3)]=(await import(pathToFileURL(path.join(dizin,f)).href)).default;
// sozler/index.js vite'a özgü glob kullanır; Node'da burada kurulur
const ix=fs.readFileSync(path.join(dizin,'index.js'),'utf8');
const iyelik=Function('return '+ix.match(/export const iyelik=(\{[\s\S]*?\});/)[1])();
const {sozleriKur}=await import(pathToFileURL(path.join(KOK,'src','diyalog','soz-kur.js')).href);
const {butunSozler}=sozleriKur({kisiler,iyelik});
// "Bir de şununki olabilir" sözleri: ortak bir izin (aynı izi birden çok kişinin eşyası bırakır) öbür sahipleri.
// Konuşan sahiplerdense öbürlerini, değilse tanıdığı sahiplerden ilkinden sonrakileri anar (src/tek/motor.js tekSor).
const {koyYukle}=await import(pathToFileURL(path.join(KOK,'araclar','koy-yukle.js')).href);
const {ESYA}=await import(pathToFileURL(path.join(KOK,'src','tek','esyalar.js')).href);
const koy=await koyYukle(), izSahip={};
for(const [id,k] of Object.entries(koy.kisiler)) for(const e of k.esyalar||[]){const iz=ESYA[e]?.iz??e; (izSahip[iz]??=new Set()).add(id);}
const ortaklar=Object.values(izSahip).filter(s=>s.size>1).map(s=>[...s].sort());
function ikinciler(kisi){
  const l=new Map();
  for(const S of ortaklar){
    if(S.includes(kisi)){ const g=S.filter(x=>x!==kisi); l.set(g.join('+'),g); continue; }
    for(let m=0;m<1<<S.length;m++){ const t=S.filter((_,i)=>m>>i&1); if(t.length>=2) l.set(t.slice(1).join('+'),t.slice(1)); }
  }
  return [...l.values()];
}
const satirlar=['kisi\tdosya\tmetin\tvar'];
for(const id of Object.keys(kisiler)){
  for(const s of butunSozler(id,undefined,ikinciler(id))){
    const dosya=`varliklar/ses/soz/${id}/${s.id}.ogg`;
    satirlar.push(`${id}\t${dosya}\t${s.metin}\t${fs.existsSync(path.join(KOK,dosya))?'+':'-'}`);
  }
}
if(process.argv[2]) fs.writeFileSync(process.argv[2],satirlar.join('\n')+'\n'); else console.log(satirlar.join('\n'));
