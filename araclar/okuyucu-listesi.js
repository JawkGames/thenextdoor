// Okuyucunun seslendireceği bütün parçalar: giriş kâğıtları, sabah telgrafları, geceler, ölümler, sonlar, kayıplar ve
// köylü adları. Oyunun okuyucu.js'te istediği her parça burada vardır (aynı parcala/anahtar işlevleri).
// Kullanım: node araclar/okuyucu-listesi.js [çıktı.json]
// Çıktı: [{dosya:'varliklar/ses/okuyucu/<anahtar>.ogg', metin:'ekrandaki yazı', soyle:'modele verilecek yazı', var:bool}]
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const KOK=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const yukle=async p=>(await import(pathToFileURL(path.join(KOK,p)).href)).default;
const T=await yukle('src/dil/tr/tek.js');
const K=await yukle('src/dil/tr/kisiler.js');
const {anahtar,adAnahtari,parcala,seslendirmeMetni}=await import(pathToFileURL(path.join(KOK,'src/ses/okuyucu-metin.js')).href);
const {TEK_AYAR,TASLAR}=await import(pathToFileURL(path.join(KOK,'src/tek/motor.js')).href);

const liste=new Map();
const ekle=(dosyaAdi,metin)=>{ if(!liste.has(dosyaAdi)) liste.set(dosyaAdi,{dosya:`varliklar/ses/okuyucu/${dosyaAdi}.ogg`,metin,soyle:seslendirmeMetni(metin)}); };
const kalip=(m,v={})=>{ for(const p of parcala(m,v)) if(typeof p==='string') ekle(anahtar(p),p); };
const KIM={kim:{ad:'x'},secilen:{ad:'y'},liste:[{ad:'z'}]};
const ids=Object.keys(K);

// adlar
for(const id of ids) ekle(adAnahtari(id),K[id].lakap||K[id].ad);
// giriş
const sinirlar=[...new Set(Object.values(TEK_AYAR.zorluk).map(z=>z.olumSiniri))];
for(const g of T.giris){
  if(g.baslik) kalip(g.baslik);
  for(const s of g.satirlar) for(const sinir of sinirlar) kalip(s,{sinir});
  if(g.imza) kalip(g.imza);
}
// telgraf
const t=T.telgraf;
for(let g=1;g<=TEK_AYAR.gunSayisi;g++) kalip(`Telgraf. ${g}. gün sabahı.`);
for(const m of [t.ilkOlum,t.olum,t.olumYok,...Object.values(t.olumTaraf),...Object.values(t.sahne),t.kelepce,t.zorlanan,...Object.values(t.kapiCalindi),
  t.kapiYok,t.aramaVar,t.aramaYok,t.parmakVar,t.parmakYok,t.tebesir,t.kimildamadi,t.temizlenen,t.kalanGun.son]) kalip(m,KIM);
for(let n=0;n<=ids.length;n++) kalip(t.kalan,{n});
for(let n=1;n<TEK_AYAR.gunSayisi;n++) kalip(t.kalanGun.cok,{n});
for(let n=0;n<=Math.max(...sinirlar);n++) kalip(t.sabir,{n});
for(const tas of TASLAR) if(T.tas.yeni?.[tas]) kalip(T.tas.yeni[tas]);
// gece
for(const satirlar of [T.gece.yazi,...(T.gece.gunler||[])]) for(const s of satirlar) kalip(s);
// ölüm (örtü kalkınca)
for(const m of Object.values(T.foto.olum)) kalip(m,KIM);
// sonlar
for(const k of ['kazandi','parmak','yanlis','kacti','dagildi']){ kalip(T.son[k].baslik); kalip(T.son[k].metin,KIM); }
kalip(T.son.yangin); kalip(T.son.liste);
// kayıplar
for(const id of ids) if(K[id].kayip) kalip(K[id].kayip);

const cikti=[...liste.values()].map(x=>({...x,var:fs.existsSync(path.join(KOK,x.dosya))}));
const yol=process.argv[2];
if(yol) fs.writeFileSync(yol,JSON.stringify(cikti,null,1));
else for(const x of cikti) console.log((x.var?'+':'-')+' '+x.dosya.split('/').pop()+'  '+x.soyle);
console.error(`${cikti.length} parça, ${cikti.filter(x=>!x.var).length} eksik`);
