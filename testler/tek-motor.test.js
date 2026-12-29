// Oyunun kuralları (src/tek/motor.js): katilin listesi, imza, sorular, gece taşları ve defterin elemesi.
import {describe,it,expect} from 'vitest';
import {koy} from '../src/icerik/index.js';
import {tekBul,bulunanlar,tekBaslat,tekGercek,tekHedef,tekCagir,tekSor,tekHamle,tekTebesir,tekGece,tekHukum,tekBitir,tekOzet,
  supheliler,sonSahne,canlilar,hamleOlur,tasAcikMi,nesneBilgisi,tanir,yakinMi,bilgiPuani,geceSonucu,gozlemSuz,olumSiniri,gunlukCagri,
  cagriHakkiGuncelle,cagrilabilir,sorulduMu,TEK_AYAR,TASLAR,ZORLUKLAR} from '../src/tek/motor.js';
import {ESYA} from '../src/tek/esyalar.js';
import {rng} from '../src/cekirdek/rastgele.js';

const bas=(tohum=7,zorluk='acemi')=>tekBaslat({tohum,zorluk},koy);
const gunYap=(d,gun)=>({...d,gun}); // taşları denemek için günü ileri al
// hedef olmayan, katil olmayan, canlı biri
const masum=(d,haric=[])=>{const {katil}=tekGercek(d,koy), t=tekHedef(d,koy); return canlilar(d,koy).find(k=>k!==katil&&k!==t&&!haric.includes(k));};
const hepsiniBul=d=>(sonSahne(d)?.nesneler||[]).reduce((x,n)=>tekBul(x,n.id),d);
const cagir=(d,k)=>tekCagir(hepsiniBul(d),k,koy);
const sor=(d,k,n)=>tekSor(d,k,{tur:'kimin',nesne:n},koy);
const imza=d=>sonSahne(d).nesneler.find(x=>x.tur==='imza');

describe('kurulum',()=>{
  it('aynı tohum aynı oyunu verir, farklı tohum farklı katil seçebilir',()=>{
    expect(bas(5)).toEqual(bas(5));
    const katiller=new Set(Array.from({length:30},(_,i)=>tekGercek(bas(i+1),koy).katil));
    expect(katiller.size).toBeGreaterThan(5);
  });
  it('oyun bir cesetle açılır: ilk kurban ölü, olay yerinde sıradakinin eşyası ve şaşırtmacalar',()=>{
    for(const z of ZORLUKLAR) for(let s=1;s<=40;s++){
      const d=bas(s,z), {katil,sira}=tekGercek(d,koy), n=TEK_AYAR.zorluk[z].sasirtma;
      expect(d.olenler).toEqual([{kisi:sira[0],gece:0}]);
      expect(sira).toHaveLength(8);
      expect(new Set(sira).size).toBe(8);
      expect(sira).not.toContain(katil);
      const ns=sonSahne(d).nesneler;
      expect(ns.filter(x=>x.tur==='imza')).toHaveLength(1);
      expect(imza(d).dusuren).toBe(tekHedef(d,koy));
      expect(tekHedef(d,koy)).toBe(sira[1]);
      expect(ns.filter(x=>x.tur==='sasirtma')).toHaveLength(n);
      for(const x of ns.filter(x=>x.tur==='sasirtma')){ expect(x.sahipler).not.toContain(tekHedef(d,koy)); expect(x.dusuren).not.toBe(sira[0]); }
      expect(new Set(ns.map(x=>x.anahtar)).size).toBe(ns.length);
      expect(d.cagriKalan).toBe(TEK_AYAR.zorluk[z].cagri);
    }
  });
  it('acemide imza çoğunlukla ayırt edici, dedektifte ortak eşya daha sık',()=>{
    const say=z=>Array.from({length:300},(_,i)=>bas(i+1,z)).filter(d=>imza(d).ortak).length;
    expect(say('dedektif')).toBeGreaterThan(say('acemi'));
  });
  it('her eşyanın izi vardır; nesnenin anahtarı izdir, ortak izin iki sahibi olur',()=>{
    for(const k of Object.values(koy.kisiler)) for(const e of k.esyalar) expect(ESYA[e],e).toBeTruthy();
    for(let s=1;s<=60;s++) for(const n of sonSahne(bas(s,'dedektif')).nesneler){
      expect(n.anahtar).toBe(ESYA[n.esya].iz);
      expect(n.sahipler).toContain(n.dusuren);
      expect(n.ortak).toBe(n.sahipler.length>1);
    }
  });
});

describe('acemi ipucu dengesi',()=>{
  it('yabancı eşyalar için yaklaşık %40 doğrudan bilgi, %25 yönlendirme; dedektif ayarı aynı',()=>{
    let n=0,bilen=0,yon=0;for(let t=1;t<=150;t++){const d=hepsiniBul(bas(t));for(const o of sonSahne(d).nesneler)for(const k of canlilar(d,koy)){if(o.sahipler.includes(k))continue;const a=sor(tekCagir(d,k,koy),k,o.id).ifade;n++;if(a.cevap==='sahip'){bilen++;expect(a.kimler).toEqual(o.sahipler);}else if(a.cevap==='yonlendir')yon++;}}
    expect(bilen/n).toBeGreaterThan(.37);expect(bilen/n).toBeLessThan(.43);expect(yon/n).toBeGreaterThan(.20);expect(yon/n).toBeLessThan(.28);expect(TEK_AYAR.zorluk.dedektif.bilen).toBeUndefined();
  });
});

describe('köylü kimin malını tanır',()=>{
  const ids=Object.keys(koy.kisiler);
  it('yakınlar (aynı ev, ilişki, iş yeri) birbirinin malını her zorlukta tanır',()=>{
    for(const a of ids) for(const b of ids) if(a!==b&&yakinMi(a,b,koy)) for(const z of ZORLUKLAR) expect(tanir(a,b,koy,z)).toBe(true);
    expect(yakinMi('naciye','dursun',koy)).toBe(true);   // aynı ev
    expect(yakinMi('emine','mahmut',koy)).toBe(true);    // konakta çalışır
    expect(yakinMi('halil','fadime',koy)).toBe(true);    // eş
  });
  it('dedektifte bilen, acemide de bilir; dedikoducu korkaktan çok kişiyi tanır',()=>{
    for(const a of ids) for(const b of ids) if(tanir(a,b,koy,'dedektif')) expect(tanir(a,b,koy,'acemi')).toBe(true);
    const say=(a,z)=>ids.filter(b=>b!==a&&tanir(a,b,koy,z)).length;
    expect(bilgiPuani('naciye',koy)).toBeGreaterThan(bilgiPuani('fadime',koy));
    expect(say('naciye','acemi')).toBeGreaterThan(say('fadime','acemi'));
    const ort=z=>ids.reduce((t,a)=>t+say(a,z),0)/ids.length/(ids.length-1);
    expect(ort('acemi')).toBeGreaterThan(.45);
    expect(ort('acemi')).toBeLessThan(.75);
    expect(ort('dedektif')).toBeLessThan(ort('acemi'));
  });
});

describe('fotoğraf, çağırma ve sorular',()=>{
  it('fotoğrafta bulunmayan nesne sorulamaz; bulunan sorulur',()=>{
    let d=bas(4);
    const n=imza(d);
    d=tekCagir(d,masum(d),koy);
    expect(()=>sor(d,d.cagrilan[0],n.id)).toThrow();
    d=tekBul(d,n.id);
    expect(bulunanlar(d).map(x=>x.id)).toEqual([n.id]);
    expect(tekBul(d,n.id)).toBe(d);
    expect(()=>tekBul(d,'yok')).toThrow();
    expect(sor(d,d.cagrilan[0],n.id).ifade.tur).toBe('kimin');
  });
  it('Acemi günde 7, Dedektif günde 5 farklı kişiyi çağırabilir; eski kayıt kullanılmış hakları korur',()=>{for(const [z,tam] of [['acemi',7],['dedektif',5]]){let d=bas(3,z);expect(d.cagriKalan).toBe(tam);const ids=canlilar(d,koy);d=tekCagir(tekCagir(d,ids[0],koy),ids[1],koy);expect(cagriHakkiGuncelle({...d,cagriKalan:0}).cagriKalan).toBe(tam-2);}});
  it('çağırmak günlük hakkı yer; aynı kişiyi aynı gün yeniden çağırmak yemez; hak bitince çağrılmaz',()=>{
    let d=bas(3);
    const l=canlilar(d,koy);
    const tam=gunlukCagri(d);
    d=tekCagir(d,l[0],koy);
    expect(d.cagriKalan).toBe(tam-1);
    expect(tekCagir(d,l[0],koy)).toBe(d);
    for(let i=1;i<tam;i++) d=tekCagir(d,l[i],koy);
    expect(d.cagriKalan).toBe(0);
    expect(cagrilabilir(d,l[0],koy)).toBe(true);
    expect(cagrilabilir(d,l[tam],koy)).toBe(false);
    expect(()=>tekCagir(d,l[tam],koy)).toThrow();
    expect(()=>tekCagir(d,d.olenler[0].kisi,koy)).toThrow();
  });
  it('çağrılmamış köylüye soru sorulmaz',()=>{
    const d=hepsiniBul(bas(3));
    expect(()=>tekSor(d,masum(d),{tur:'nerede'},koy)).toThrow();
  });
  it('imzanın sahibi "benim ama oraya gitmedim" der: hedef diye yazılır ve temizlenir',()=>{
    for(let s=1;s<=30;s++){
      let d=bas(s), t=tekHedef(d,koy), n=imza(d);
      d=cagir(d,t);
      const r=sor(d,t,n.id);
      expect(r.ifade.cevap).toBe('korku');
      expect(r.durum.hedef).toBe(t);
      expect(r.durum.elenen[t]).toBe('imza');
      expect(supheliler(r.durum,koy)).not.toContain(t);
      expect(tekSor(r.durum,t,{tur:'nerede'},koy).ifade.cevap).not.toBe('gecti');
    }
  });
  it('şaşırtmacanın sahibi "geçerken düşürdüm" der ve o gece oradan geçtiğini söyler; temizlenmez',()=>{
    for(let s=1;s<=30;s++){
      let d=bas(s);
      const n=sonSahne(d).nesneler.find(x=>x.tur==='sasirtma');
      d=cagir(d,n.dusuren);
      const r=sor(d,n.dusuren,n.id);
      expect(r.ifade.cevap).toBe('gecti');
      expect(r.durum.hedef).toBe(null);
      expect(r.durum.elenen[n.dusuren]).toBeUndefined();
      expect(tekSor(r.durum,n.dusuren,{tur:'nerede'},koy).ifade.cevap).toBe('gecti');
    }
  });
  it('ortak eşyanın öbür sahibi "benimki yanımda" der ve öbür sahibi gösterir',()=>{
    let gorulen=0;
    for(let s=1;s<=200&&gorulen<5;s++){
      let d=bas(s,'dedektif');
      const n=sonSahne(d).nesneler.find(x=>x.ortak&&x.sahipler.some(o=>o!==x.dusuren&&canlilar(d,koy).includes(o)));
      if(!n) continue;
      const obur=n.sahipler.find(o=>o!==n.dusuren&&canlilar(d,koy).includes(o));
      d=cagir(d,obur);
      const r=sor(d,obur,n.id);
      expect(r.ifade.cevap).toBe('yaninda');
      expect(r.ifade.kimler).toEqual(n.sahipler.filter(o=>o!==obur));
      gorulen++;
    }
    expect(gorulen).toBe(5);
  });
  it('sahibi olmayan köylü ya tanıdığı sahipleri söyler ya bilmez; hiç yanlış isim vermez',()=>{
    for(let s=1;s<=40;s++){
      let d=hepsiniBul(bas(s,'dedektif'));
      for(const k of canlilar(d,koy).slice(0,3)){
        d=tekCagir(d,k,koy);
        for(const n of bulunanlar(d)){
          if(n.sahipler.includes(k)) continue;
          const {ifade}=sor(d,k,n.id);
          const bildigi=n.sahipler.filter(o=>tanir(k,o,koy,'dedektif'));
          expect(ifade.cevap).toBe(bildigi.length?'sahip':'bilmiyor');
          expect(ifade.kimler).toEqual(bildigi);
        }
      }
    }
  });
  it('aynı soru aynı gün iki kez deftere yazılmaz',()=>{
    let d=bas(9), k=masum(d);
    d=cagir(d,k);
    const n=bulunanlar(d)[0].id;
    const r1=sor(d,k,n), r2=sor(r1.durum,k,n);
    expect(r2.durum).toBe(r1.durum);
    expect(r2.ifade).toBe(r1.ifade);
    expect(r1.durum.ifadeler).toHaveLength(1);
    expect(sorulduMu(r1.durum,k,{tur:'kimin',nesne:n})).toBe(true);
    expect(sorulduMu(r1.durum,k,{tur:'nerede'})).toBe(false);
  });
  it('nesneBilgisi ifadelerden bilinenleri toplar',()=>{
    let d=bas(11), t=tekHedef(d,koy), n=imza(d);
    d=hepsiniBul(d);
    expect(nesneBilgisi(d).every(b=>!b.durum&&!b.sahipler.length)).toBe(true);
    d=tekCagir(d,t,koy);
    d=sor(d,t,n.id).durum;
    const b=nesneBilgisi(d).find(x=>x.id===n.id);
    expect(b).toMatchObject({durum:'imza',kim:t});
    expect(b.sahipler).toContain(t);
  });
});

describe('taşlar',()=>{
  it('taşlar gününde açılır; son gün hiçbiri açık değildir',()=>{
    const d=bas(2);
    expect(TASLAR).toEqual(['kelepce','sapka','tebesir','buyutec','arama-izni']);expect(TEK_AYAR.taslar).toEqual({kelepce:1,sapka:2,tebesir:3,buyutec:4,'arama-izni':5});
    for(const t of TASLAR) for(let g=1;g<=7;g++) expect(tasAcikMi(gunYap(d,g),t)).toBe(g>=TEK_AYAR.taslar[t]&&g<7);
  });
  it('kelepçe yalnız bugün çağrılana; kelepçe ile şapka aynı kişiye olmaz; ölüye ve korunana taş konmaz',()=>{
    let d=gunYap(bas(2),4);
    const a=masum(d), b=masum(d,[a]), h=masum(d,[a,b]);
    expect(hamleOlur(d,'kelepce',a,koy)).toBe(false);
    d=tekCagir(d,a,koy);
    expect(hamleOlur(d,'kelepce',a,koy)).toBe(true);       // hedef bilinmeden kullanılabilir
    d={...tekCagir(d,h,koy),hedef:h};
    expect(hamleOlur(d,'kelepce',h,koy)).toBe(false);      // sıradakine kelepçe takılmaz
    expect(hamleOlur(d,'kelepce',a,koy)).toBe(true);
    d=tekHamle(d,'kelepce',a,koy);
    expect(hamleOlur(d,'sapka',a,koy)).toBe(false);
    expect(hamleOlur(d,'sapka',b,koy)).toBe(true);
    expect(hamleOlur(d,'arama-izni',d.olenler[0].kisi,koy)).toBe(false);
    expect(()=>tekHamle(d,'sapka',a,koy)).toThrow();
    expect(tekHamle(d,'kelepce',null,koy).hamleler.kelepce).toBe(null);
    const korunan={...d,kurtulanlar:[{kisi:b,gece:1,nasil:'sapka'}]};
    expect(hamleOlur(korunan,'sapka',b,koy)).toBe(false);
  });
  it('tebeşir yaşayan herkese bir yaka ister',()=>{
    const d=gunYap(bas(2),5);
    const t=Object.fromEntries(canlilar(d,koy).map((k,i)=>[k,i%2?'sol':'sag']));
    expect(tekTebesir(d,t,koy).hamleler.tebesir).toEqual(t);
    const eksik={...t}; delete eksik[canlilar(d,koy)[0]];
    expect(()=>tekTebesir(d,eksik,koy)).toThrow();
    expect(()=>tekTebesir(gunYap(d,2),t,koy)).toThrow();
    expect(tekTebesir(tekTebesir(d,t,koy),null,koy).hamleler.tebesir).toBe(null);
  });
});

describe('gece',()=>{
  it('korumasız gece: hedef ölür, sıra ilerler, yeni olay yerinde sıradakinin eşyası olur',()=>{
    for(let s=1;s<=30;s++){
      const d=bas(s), {sira}=tekGercek(d,koy);
      const y=tekGece(d,koy);
      expect(y.gun).toBe(2);
      expect(y.olenler.map(o=>o.kisi)).toEqual([sira[0],sira[1]]);
      expect(tekHedef(y,koy)).toBe(sira[2]);
      expect(sonSahne(y)).toMatchObject({gun:2,kisi:sira[1],olum:true});
      expect(imza(y).dusuren).toBe(sira[2]);
      expect(y.telgraflar.at(-1).satirlar.map(x=>x.tur)).toEqual(['olum','sahne']);
      expect(y.cagriKalan).toBe(gunlukCagri(d));
      expect(y.cagrilan).toEqual([]);
      expect(y.elenen[sira[1]]).toBe('oldu');
    }
  });
  it('hedef karakoldaysa boş evinin kapısı zorlanır: kurtulur, temizlenir, katil sıradakine geçer',()=>{
    let d=bas(6), {sira}=tekGercek(d,koy), t=sira[1];
    d=tekCagir(d,t,koy);
    expect(hamleOlur({...d,hedef:t},'kelepce',t,koy)).toBe(false);      // oyuncu artık sıradakini kelepçeleyemez; gece kuralı yine çalışır
    d={...d,hamleler:{...d.hamleler,kelepce:t}};
    const y=tekGece(d,koy);
    expect(y.olenler).toHaveLength(1);
    expect(y.kurtulanlar).toEqual([{kisi:t,gece:1,nasil:'kelepce'}]);
    expect(y.elenen[t]).toBe('kurtuldu');
    expect(tekHedef(y,koy)).toBe(sira[2]);
    expect(sonSahne(y)).toMatchObject({gun:2,kisi:t,olum:false,yontem:null});
    expect(imza(y).dusuren).toBe(sira[2]);
    expect(y.telgraflar.at(-1).satirlar.map(x=>x.tur)).toEqual(['kelepce','olumYok','zorlanan','sahne']);
  });
  it('hedefin kapısında jandarma varsa kapı çalınır, gelenin cinsiyeti görülür, karşı cins temizlenir',()=>{
    for(let s=1;s<=20;s++){
      let d=gunYap(bas(s),4), {katil,sira}=tekGercek(d,koy), t=sira[1];
      d=tekHamle(d,'sapka',t,koy);
      const y=tekGece(d,koy), c=koy.kisiler[katil].cinsiyet;
      expect(y.olenler).toHaveLength(1);
      expect(y.kurtulanlar[0]).toMatchObject({kisi:t,nasil:'sapka'});
      expect(y.telgraflar.at(-1).satirlar.find(x=>x.tur==='kapi')).toMatchObject({kisi:t,calindi:true,cinsiyet:c});
      for(const k of supheliler(y,koy)) expect(koy.kisiler[k].cinsiyet).toBe(c);
      expect(supheliler(y,koy)).toContain(katil);
    }
  });
  it('katil gözaltındaysa ya da kapısında jandarma varsa gece kıpırdayamaz: sıra değişmez, şüphe ona iner',()=>{
    for(const tas of ['kelepce','sapka']){
      let d=gunYap(bas(8),4), {katil,sira}=tekGercek(d,koy);
      d=tekHamle({...tekCagir(d,katil,koy),hedef:sira[1]},tas,katil,koy);
      const y=tekGece(d,koy);
      expect(y.olenler).toHaveLength(1);
      expect(y.kurtulanlar).toHaveLength(0);
      expect(tekHedef(y,koy)).toBe(sira[1]);
      expect(y.sahneler).toHaveLength(1);
      expect(supheliler(y,koy)).toEqual([katil]);
      expect(y.telgraflar.at(-1).satirlar.map(x=>x.tur)).toContain('kimildamadi');
    }
  });
  it('katil kıpırdayamayınca bilinen hedef defterde kalır',()=>{
    let d=gunYap(bas(8),2), {katil,sira}=tekGercek(d,koy), t=sira[1];
    d=cagir(d,t); d=sor(d,t,imza(d).id).durum;
    d=tekHamle(tekCagir(d,katil,koy),'kelepce',katil,koy);
    const y=tekGece(d,koy);
    expect(y.hedef).toBe(t);
    expect(tekHedef(y,koy)).toBe(t);
  });
  it('arama izni ve büyüteç katili doğrudan sınar; parmak izi eşleşirse oyun kazanılır',()=>{
    let d=gunYap(bas(5),6), {katil}=tekGercek(d,koy), m=masum(d);
    const a=tekGece(tekHamle(d,'arama-izni',katil,koy),koy);
    expect(supheliler(a,koy)).toEqual([katil]);
    expect(a.bitti).toBe(null);
    const b=tekGece(tekHamle(d,'arama-izni',m,koy),koy);
    expect(supheliler(b,koy)).not.toContain(m);
    expect(b.telgraflar.at(-1).temizlenen).toContain(m);
    const c=tekGece(tekHamle(d,'buyutec',katil,koy),koy);
    expect(c.bitti).toMatchObject({kazandi:true,neden:'parmak',katil});
  });
  it('tebeşir: katil öbür yakadaysa kimse ölmez ve sıra değişmez; aynı yakadaysa ölüm o yakadadır',()=>{
    for(let s=1;s<=20;s++){
      const d=gunYap(bas(s),5), {katil,sira}=tekGercek(d,koy), t=sira[1];
      const ayri=Object.fromEntries(canlilar(d,koy).map(k=>[k,k===katil?'sol':'sag']));
      const y=tekGece(tekTebesir(d,ayri,koy),koy);
      expect(y.olenler).toHaveLength(1);
      expect(tekHedef(y,koy)).toBe(t);
      expect(supheliler(y,koy)).toContain(katil);
      const beraber=Object.fromEntries(canlilar(d,koy).map((k,i)=>[k,k===katil||k===t?'sol':i%2?'sol':'sag']));
      const z=tekGece(tekTebesir(d,beraber,koy),koy);
      expect(z.olenler.at(-1).kisi).toBe(t);
      for(const k of supheliler(z,koy)) expect(beraber[k]).toBe('sol');
      expect(supheliler(z,koy)).toContain(katil);
    }
  });
  it('bilinen hedefle tebeşir: ölüm olmazsa katil öbür yakadadır',()=>{
    let d=gunYap(bas(12),5), {katil,sira}=tekGercek(d,koy), t=sira[1];
    d=cagir(d,t); d=sor(d,t,imza(d).id).durum;
    const ayri=Object.fromEntries(canlilar(d,koy).map((k,i)=>[k,k===t?'sol':k===katil?'sag':i%2?'sol':'sag']));
    const y=tekGece(tekTebesir(d,ayri,koy),koy);
    expect(y.olenler).toHaveLength(1);
    for(const k of supheliler(y,koy)) expect(ayri[k]).toBe('sag');
    expect(supheliler(y,koy)).toContain(katil);
  });
  it('korumasız altı gece bile davayı erken bitirmez; yedinci gün karar verilebilir',()=>{
    for(const z of ZORLUKLAR){let d=bas(3,z);for(let gun=1;gun<7;gun++){d=tekGece(d,koy);expect(d.bitti).toBeNull();expect(d.gun).toBe(gun+1);}expect(d.olenler).toHaveLength(7);expect(d.olenler.length).toBeGreaterThanOrEqual(olumSiniri(d));expect(tekHukum(d,tekGercek(d,koy).katil,koy).bitti.kazandi).toBe(true);expect(tekBitir(d,koy).bitti.neden).toBe('dagildi');}
  });
  it('son gün gece olmaz: hüküm verilmezse katil kaçar',()=>{
    const d=gunYap(bas(2),7);
    expect(tekGece(d,koy).bitti).toMatchObject({kazandi:false,neden:'kacti'});
    expect(tekBitir(d,koy).bitti.katil).toBe(tekGercek(d,koy).katil);
  });
});

describe('hüküm',()=>{
  it('doğru kişi kazandırır, yanlış kişi kaybettirir; oyun bitince hamle yapılmaz',()=>{
    const d=bas(4), {katil}=tekGercek(d,koy), m=masum(d);
    expect(tekHukum(d,katil,koy).bitti).toMatchObject({kazandi:true,neden:'hukum',secilen:katil,katil});
    const y=tekHukum(d,m,koy);
    expect(y.bitti).toMatchObject({kazandi:false,secilen:m,katil});
    expect(()=>tekGece(y,koy)).toThrow();
    expect(()=>tekCagir(y,m,koy)).toThrow();
    expect(()=>tekHukum(d,d.olenler[0].kisi,koy)).toThrow();
    expect(tekOzet(y,koy)).toMatchObject({katil,kazandi:false,neden:'hukum',olenler:[d.olenler[0].kisi],kurtulanlar:[]});
  });
});

describe('gece çözümü ve defter',()=>{
  it('geceSonucu: katil yola çıkamazsa hiçbir şey olmaz; tebeşir kelepçeden önce gelir',()=>{
    const h={kelepce:'a',sapka:null,'arama-izni':null,buyutec:null,tebesir:null};
    const K={kisiler:{a:{cinsiyet:'E'},b:{cinsiyet:'K'},c:{cinsiyet:'E'}}};
    expect(geceSonucu('a','b',h,K)).toMatchObject({olum:null,zorlanan:null});
    expect(geceSonucu('c','a',h,K)).toMatchObject({zorlanan:'a',olum:null});
    expect(geceSonucu('c','b',h,K)).toMatchObject({olum:'b'});
    expect(geceSonucu('c','a',{...h,tebesir:{a:'sol',b:'sol',c:'sag'}},K)).toMatchObject({zorlanan:null,olum:null});
    expect(geceSonucu('b','c',{...h,kelepce:null,sapka:'c'},K)).toMatchObject({kapi:true,cinsiyet:'K',olum:null});
    expect(geceSonucu('b','a',{...h,kelepce:null,sapka:'c'},K)).toMatchObject({kapi:false,olum:'a'});
  });
  it('gozlemSuz yalnız gözlemi açıklayamayanı eler',()=>{
    const K={kisiler:{a:{cinsiyet:'E'},b:{cinsiyet:'K'},c:{cinsiyet:'E'},d:{cinsiyet:'K'}}};
    const h={kelepce:'a',sapka:null,'arama-izni':null,buyutec:null,tebesir:null};
    const g=geceSonucu('c','b',h,K); // b öldü, a karakoldaydı
    expect(gozlemSuz(['a','c','d'],['a','b','c','d'],h,g,K)).toEqual(['c','d']);
  });
  // Asıl güvence: rastgele oynanan yüzlerce oyunda defter katili hiçbir zaman elemez, bilinen hedef hep gerçek hedeftir,
  // ölen ve kurtulan hep listedeki sıradaki isimdir.
  it('rastgele oyunlarda defter sağlam kalır',()=>{
    for(const z of ZORLUKLAR) for(let s=1;s<=150;s++){
      const r=rng(s*977+(z==='acemi'?1:2));
      const sec=l=>l[Math.floor(r()*l.length)];
      let d=bas(s,z);
      const {katil,sira}=tekGercek(d,koy);
      let adim=0;
      while(!d.bitti&&d.gun<TEK_AYAR.gunSayisi){
        d=hepsiniBul(d);
        // rastgele çağrılar ve sorular
        for(let i=0;i<gunlukCagri(d)&&r()<.85;i++){
          const k=sec(canlilar(d,koy));
          if(!cagrilabilir(d,k,koy)) continue;
          d=tekCagir(d,k,koy);
          for(const n of bulunanlar(d)) if(r()<.8) d=sor(d,k,n.id).durum;
          if(r()<.5) d=tekSor(d,k,{tur:'nerede'},koy).durum;
        }
        if(d.hedef) expect(d.hedef).toBe(tekHedef(d,koy));
        // rastgele taşlar
        for(const tas of ['kelepce','sapka','arama-izni','buyutec']){
          if(r()<.3) continue;
          const l=canlilar(d,koy).filter(k=>hamleOlur(d,tas,k,koy));
          if(l.length) d=tekHamle(d,tas,r()<.3&&d.hedef&&hamleOlur(d,tas,d.hedef,koy)?d.hedef:sec(l),koy);
        }
        if(tasAcikMi(d,'tebesir')&&r()<.6) d=tekTebesir(d,Object.fromEntries(canlilar(d,koy).map(k=>[k,r()<.5?'sol':'sag'])),koy);
        const onceki=d, hedef=tekHedef(d,koy);
        d=tekGece(d,koy);
        adim++;
        const yeniOlen=d.olenler.slice(onceki.olenler.length).map(o=>o.kisi), yeniKurtulan=d.kurtulanlar.slice(onceki.kurtulanlar.length).map(o=>o.kisi);
        for(const k of [...yeniOlen,...yeniKurtulan]) expect(k).toBe(hedef);
        expect(yeniOlen.length+yeniKurtulan.length).toBeLessThanOrEqual(1);
        if(!d.bitti||d.bitti.neden!=='parmak') expect(supheliler(d,koy),`tohum ${s} ${z} gün ${d.gun}`).toContain(katil);
        expect(d.elenen[katil]).toBeUndefined();
        // sıra: ölenler ve kurtulanlar birlikte listenin başından sırayla gider
        const gidilen=[...d.olenler.map(o=>({...o})),...d.kurtulanlar.map(o=>({...o}))].sort((a,b)=>a.gece-b.gece).map(o=>o.kisi);
        expect(gidilen).toEqual(sira.slice(0,gidilen.length));
        // yeni olay yeri varsa imzası yeni hedefindir ve şaşırtmacaları yaşayan, korunmayan köylüler düşürmüştür
        if(d.sahneler.length>onceki.sahneler.length&&!d.bitti){
          const im=imza(d);
          expect(im?.dusuren).toBe(tekHedef(d,koy));
          for(const n of sonSahne(d).nesneler.filter(x=>x.tur==='sasirtma')){
            expect(canlilar(d,koy)).toContain(n.dusuren);
            expect(d.kurtulanlar.some(o=>o.kisi===n.dusuren)).toBe(false);
          }
          expect(d.hedef).toBe(null);
        }
      }
      expect(adim).toBeGreaterThan(0);
    }
  });
  it('bir köylü oyun boyunca en çok bir kez şaşırtmaca düşürür ve imza olacak eşyası hep kalır',()=>{
    for(let s=1;s<=80;s++){
      let d=bas(s,'dedektif');
      d={...d,zorluk:'acemi'}; // ölüm sınırına takılmadan altı gece görmek için
      while(!d.bitti&&d.gun<7) d=tekGece(d,koy);
      const dusuren=d.sahneler.flatMap(x=>x.nesneler.filter(n=>n.tur==='sasirtma').map(n=>n.dusuren));
      expect(new Set(dusuren).size).toBe(dusuren.length);
      for(const x of d.sahneler) if(x.gun<7||tekGercek(d,koy).sira[7]) expect(x.nesneler.filter(n=>n.tur==='imza')).toHaveLength(1);
    }
  });
});
