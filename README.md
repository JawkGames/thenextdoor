# The Next Door: Who's the Killer?

Sarıkuyu, 1943. Yedi kış önce köyde bir ev yandı; şimdi biri o geceyi hatırlayanları tek tek öldürüyor. Müfettişin
yedi günü var. Her sabah olay yerinin fotoğrafı gelir: yere düşenleri bul, köylüleri sorgu odasına çağır, bulduğunu
göster ("Bu kimin?"). Eşyanın sahibi katilin sıradaki kapısıdır; onu koru. Kimse itiraf etmez: yedinci gün bir ad ver.

## Oynanış

- **Zorluk:** *Acemi* (katil belirgin iz bırakır, köyün sabır payı 5 ölüm) ya da *Dedektif* (izler karışık, sabır payı 3 ölüm).
- **Gün:** telgraf → olay yeri (üç boyutlu, bakınılır ve yakınlaştırılır) → masa (köylü kartları, yetki taşları) → sorgu odası → gece.
- **Sorgu:** hazır kısa sorular; köylü alt yazıyla ve ağız oynatarak cevap verir. Ses dosyası varsa onunla konuşur.
- **Yetki taşları:** kelepçe (1. gün), jandarma şapkası (2), tebeşir (3), büyüteç (4), arama izni (5). Masada
  sürükleyerek ya da tıklayıp kartın üstüne tıklayarak konur.
- **Defter:** bulunanlar ve olası sahipleri, günün ifadeleri, şüpheliler, temize çıkanlar, ölenler, telgraflar.
- **Boşluk:** sorguya geliş veya gidiş animasyonunu atlar.
- **Esc / Menü:** göz geri ve sola, masanın sol koluna döner; oyun bıraktığı yerde bekler (aşağıda "Menü").
- **O:** her ekranda tam ekranı açar/kapatır. Tam ekranda Esc menüyü açar (Chrome ve Edge; öbürlerinde tam ekrandan çıkarır).
- **Son:** hüküm kâğıdı, kayıpların sahneleri, yangının hikâyesi, pencere kalabalığı ve döküm.

## Menü: masanın sol kolu (`src/masa3d/yan`, `src/arayuz/ana-menu.js`)

Oyun başında da Esc'ye basınca da aynı köşe görünür; seçenekler masadaki aletlerdir. Fare, dokunma ve ok tuşlarıyla gezilir,
seçilenin adı tavandan sarkan levhada yazar.

| Alet | İş |
| --- | --- |
| Telefon | Yeni dava: göz sağa, büyük masaya döner, zorluk seçilir |
| Dosya | Oyun başında **Devam** (masadaki soruşturma ya da köydeki hikâye), oyun içinde **Masaya dön** |
| Radyo | Ses: genel, ortam, efekt, konuşma (ayar `7d7k-ayar`) |
| Tüplü monitör | Görüntü: kalite, parlaklık, lamba titremesi, tam ekran |
| Sıkıştırmalı altlık | Kontroller |
| Kart dolabı | Kaynaklar ve lisanslar |
| Yeşil lamba | Oyundan çık (yalnız masaüstü penceresi) |

- `yanMasa.js` masa, duvar, ışık ve aletlerin kutuları (`YUZ`), `radyo.js` / `tuplu.js` / `telefon.js` elle kurulan aletler, `yer.js` yerel düzen.
  Yeni seçenek = `YUZ` içinde bir kutu + `ana-menu.js` → `ogeler` içinde bir satır.
- Gölge düşüren tek ışık (`spot`) hangi masaya bakılıyorsa o lambaya geçer; öbür lambayı noktasal ışık taşır (`oda.js`).
- Büyük masanın kenar eşyası `susleme.js`; kart alanına, tepsiye ve kutulara taşmaz.

## Sarıkuyu 3D: masadan sonra

Dava masada kazanılınca oyun kendiliğinden köyde sürer: **Muhtarın Karısı**. Aradan iki yıl geçmiştir; masada yakalanan köylü
hapistedir ama gerçek katilden bir mektup gelir. Ayrı bir köy menüsü yoktur; yarıda kalan hikâye "Devam" ile açılır (kayıt `7d7k-koy`).

- **Akış:** kazanılan gece (köyün sevinci) → iki yıl sonra kendi ofisimiz (mektup, kutu, fener) → yağmurda taksi → terk edilmiş köy → yedi film → yüzleşme → karar → iki sondan biri.
- **F:** fenerin ışığı büyür (1936 açılır) ya da küçülür; hiç sönmez. **R:** hikâye kaldığı yerden, oyuncunun durduğu yerde açılır.
  **T / Y / Boşluk:** geri, ileri, durdur. **C:** kameradan izle. **K:** bitince kararı yeniden ver.
- **Gerçek katil** hep çocukluk arkadaşımız Selim'dir ve köy listesinde yoktur; kazanılan gece alkışlamayan da odur.
- **Mahkûm** masada kim yakalandıysa odur: gövdesi, adı ve ekleri `gecmis/mahkum.js`'ten filmlere `M` olarak geçer (`kur(h,once,vaka,M)`, metinler için `mahkuma:M=>({...})`).
  Mahkûm ve ölenler kalabalıkta görünmez; Rıza yoksa onbaşının yerine bir er gelir.
- **Yeni hikâye:** `src/koy3d/gecmis/hikayeler/` içine `{halkalar, sonlar, karar}` dışa veren bir dosya ve `liste.js` içine bir satır.
  Zaman çizelgesi `testler/hikaye.test.js` ile denetlenir. `kumandan.js` eski dokuz halkalı zincirdir, menüde gizlidir.
- **Masadaki oyundan geçiş:** davanın kapandığı gece 3D oynar; iki film aynı seti (`giris/geceMeydani.js`), kadroyu ve oynatıcıyı (`giris/geceFilmi.js`) paylaşır.
  Kazanınca sevinç (`giris/sevinc.js`), ardından hikâye. Kaybedince öfke (`giris/ofke.js`):
  yanlış kişi, boş kâğıt ve dağılan köy için ayrı akış, ardından sayım. O oyunda ölenler kalabalıkta yoktur. 3D açılamazsa doğrudan sayım gösterilir.
- **Kademeli yükleme** (`src/koy3d/yukleme/`): yalnız ilk sahne beklenir. Ofis ve taksi sevinç oynarken, köy ofiste ve yolda hazırlanır; köy bitmeden
  araba varmaz. `kademe.js` kare başına süre bütçesi, `hazirla.js` gölgelendirici/doku/geometri hazırlığı, `resim.js` resimleri işçide çözme.
  Uzun kurulum yapan her işlev `async` olmalı ve arada `await nefes()` demelidir.
- **Ofis ve varış:** ofiste yürünür (`ofisimiz.js` → `bos`), fener orada yanmaz; mektup ve fener alınınca palto yolculuğu başlatır.
  Araba köyde görünmez: ekran kararır, karda adımlar duyulur, köyün girişinde açılır.
- **İki zaman** (`kit.js`, `donem.js`): `k.donem('ESKI')` sonrası çizilen her şey yalnız 1936'da, `k.donem('SIMDI')` sonrası yalnız bugün görünür;
  `k.donem()` ikisinde de. Bugünün ortak yıkıntı parçaları `harabe.js` (delik çatı ve tavan, devrik soba, döküntü, cam kırığı, ot).
  Bugünün pası, tozu, yosunu ve akıntısı `gecmis/zaman.js` içindeki ortak gölgelendiricidedir (`zaman.yas`). Çarpışma (`block`) bugüne aittir.
- **Beden** (`gecmis/beden.js`): dirsek menteşedir, bilek burkulması ön kolla paylaşılır, gövde sınırlı eğilir. Sınırları `testler/kol.test.js` denetler.
- **Yoldaki konuşma:** `src/koy3d/giris/sohbet.js`; bütün hikâyelerde aynıdır, olayı etkilemez.

## Çalıştırma

```powershell
npm install
npm run dev
```

- Masaüstü penceresi: `npm run masaustu` (ya da `Oyunu-Ac.bat` / `7 Days 7 Killers.vbs`)
- Testler: `npm test` · Denetim: `npm run lint` · Derleme: `npm run build`
- Denge ölçümü: `npm run denge -- 400` (her zorlukta usta ve çaylak oyuncu)
- Seslendirme listesi: `npm run sozler -- sozler.tsv` (her sözün metni ve konacağı dosya yolu)

## Seslendirme

Köylü sözleri `varliklar/ses/soz/<kişi>/<söz kimliği>.ogg` adıyla klasöre konunca oyun onları çalar; alt yazı ve ağız
sesin süresine yayılır. Dosyası olmayan söz sessiz söylenir. Selamlar hazır; geri kalanların listesi `npm run sozler`.

Arayüz sesleri `varliklar/ses/<ad>_<n>.ogg` (click, page, clue, door, step, verdict, ring, dial). Dosyası olmayan olaylar
`src/ses/tarif.js` içindeki üretilen seslerle çalar.

## Soruşturma odası (`src/masa3d`)

Menü, masa, sorgu, olay yeri, gece ve kayıp filmi tek üç boyutlu dünyada geçer (`dunya.js`; kamera durakları `DURAK`).
Köy açılırken bu dünya kapanır, dönünce yeniden kurulur. Kâğıtlar, düğmeler, alt yazı ve defter HTML'dir.

- `oda.js` oda ve ışıklar, `masa.js` kartlar ve taşlar, `kisi.js` + `yuz.js` kapıdan girip oturan ve konuşan köylü,
  `olayYeri.js` olay yeri ile kayıp filmi, `mekanlar.js` köyün evleri (yeni mekân = yeni satır), `nesneler.js` yere düşen izlerin modelleri.
- **Köylüler** (`src/koy3d/kadro.js`): kart fotoğrafı, sorgu, gece kalabalığı, geçmiş filmleri ve panolar aynı gövdeyi kullanır.
  Gövdeler `araclar/kisi-uret/` ile Microsoft Rocketbox kişilerinden üretilir; `basdegis.py` bir kişinin başını başka gövdeye takar. `gecmis/terzi.js` tüm 24 köylünün kalıbını, dönem başlıklarını ve örtüleri ortak yükleme sırasında uygular; pozları ve kimlikleri korur. `araclar/quality-cast.mjs` gerçek 24 karakteri ve örtü uyumunu denetler.
  Biz `ben` (uzun palto), arkadaşımız `selim` (1936, önlüklü) ve `selim45` (kazaklı).
- Poly Haven modeli eklemek: `node araclar/model-kucult.mjs <gltf klasörü> src/koy3d/model <ad:boy>` ve `src/arayuz/kaynaklar.js` listesine adı.
- **Vesikalıklar** (`varliklar/gorsel/portre`): `npm run dev` açıkken `/araclar/vesikalik.html` oyunun kendi kişilerini çeker.
  Bir köylünün gövdesi değişirse fotoğrafı yeniden çekilir. Aile fotoğrafı `aile()`, defterdeki taş resimleri `tas(ad)` ile aynı sayfadadır.
- Eski iki boyutlu bölüm `yedek/0.18.2-2d-masa` dalında durur.

## Kod haritası

| Klasör | İçerik |
| --- | --- |
| `src/tek` | oyun motoru (saf; zorluk, günler, taşlar, gece, hüküm) |
| `src/arayuz` | kabuk, menü (`ana-menu.js`), oyun akışı, kart düzeni (`masa-duzeni.js`), sorgu ekranı, defter |
| `src/masa3d` | soruşturma bölümünün üç boyutlu dünyası: oda, masa, sorgu, olay yerleri, kayıp filmi |
| `src/koy3d` | 3D köy; dokular, modeller ve kişiler `masa3d` ile ortaktır |
| `src/diyalog` | köylü sözlerinin kuruluşu, konuşma (alt yazı + ağız) |
| `src/dil/tr` | bütün oyun metinleri (`tek.js`) ve köylü sözleri (`sozler/`) |
| `src/icerik` | köylüler, mekânlar |
| `src/ses` | üretilen sesler, hazır ses örnekleri, söz seslendirmesi |
| `src/platform` | resim yükleme (tembel), ekran, görüntü efektleri |
| `varliklar` | resimler ve sesler |
| `masaustu` | Electron penceresi |

## V0.21: fiziki deliller ve doğal sorgu akışı
- Sabah telgrafından sonra gerçek, o güne ait 3D olay yeri karesi masadaki fotoğraf olarak hazırlanır. Masadaki fotoğraf, telgraf, hüküm dosyası ve gece raporu tıklanabilir nesnelerdir; klavyeyle de seçilir. Fotoğraf aynı sahneyi açar; masaya geri dönülebilir. Bir günün hazırlanmış sahnesi tekrar ziyaretlerde yeniden kurulmamak üzere saklanır.
- Köylü veda eder, kalkar, sandalye yanından kapıya yürür ve koridora çıkar. Kapı kapanmadan masa açılmaz. Kimlik ve mizaca göre adım temposu, oturuş, bakış, sağ/sol el ve jest ritmi farklıdır.
- Menüden dönüşte kamera yönü quaternion ile yumuşak döner; önceki ekran ve sorgu korunur. Konuşma sırası/iptal güvenliği, eski ışık kaynaklarının temizliği, düşük grafikte gereksiz HDR tamponlarının kaldırılması ve uyarlanabilir çözünürlük güncellendi.
- Logo ve pencere dışındaki Sarıkuyu manzarası bu sürüm için özgün yapay zekâ görselleridir; mevcut harita, portreler ve karakter modelleri korunur.

## V0.24: görünür deliller, kıyafet ayrımı ve akıcı örtü

- Olay yerindeki gerçek deliller kamera tarafına, örtünün fiziksel sınırlarından ve birbirlerinden ayrı, görünür zemin bölgelerine yerleştirilir. Üç büyük delil aynı mekâna düştüğünde güvenli kombinasyon aranır.
- Örtünün açılması GPU üzerinde iki uç şekil arasında geçiş yapar; her karede yeniden ağ ve normal hesaplanmaz.
- Genç kadınların özgün saçları görünür, yaşlı kadınların başörtüleri yeniden oturtulur; arma kullanılmadan siperlikli kasket modellenir ve portreler güncellenir.

## V0.25: doğal sorgu ve kademeli görüntü ayarları

* Görüntü ayarlarında kalite seçimi önizlenir; **Uygula** demeden kayıt ve görüntü değişmez. Dört seviye korunur. Gölgeler, sis/yağmur, ortam örtmesi, parlama, renk tonlama, doku filtreleri ve çözünürlük ayrı karelere yayılarak değişir; sahne gölgelendiricileri tek biçimde korunur, düşük ayarda dinamik gölge ve efektler kapalıdır; ilerleme görünür. Büyük ekranlarda HDR çoklu örnekleme ve piksel sayısı GPU bellek bütçesine göre sınırlanır.
* Sorgu sırasında köylüler mizacına ve kendi iskelet ölçülerine göre ellerini dizine veya kucağına yerleştirir. Kollar sabit destekli, yüz ve nefes hareketlidir. Kapıda bekleme ile oturma süresi kısaltıldı; kamera girişte yüze döner, oturunca normal sorgu çerçevesini korur. Boşluk ve O kısayolları korunur.

## V0.26: sinematik seçimler ve masadaki kartlar

* Sorgu, zorluk, hüküm onayları ve seçim düğmeleri karanlık, yarı saydam altyazı şeritlerini kullanır. Fotoğraf, telgraf ve delillerin fiziksel kâğıtları korunur.
* Köylü kartlarına ilk karede isimli opak kâğıt çizilir. Portre yüklenince gerçek görsel yerleşir, geçici yükleme hataları tekrar denenir. Kartlar masanın üstünde güvenli bir mesafede durur; fotoğrafla aynı opak WebGL çizim yolu, alfa testi/HDR kaynaklı görünmezlik riskini önler.
* Delillerin doğal temas gölgeleri ve ayak izinin iç dokusu geliştirildi. Halka yalnızca bulunan delilin çevresinde görünür; yeniden açıldığında kayıt korunur, masadaki asıl fotoğrafta işaret yoktur. Örtü kaldırma anlatımı her kurban için yalnızca ilk açılışta çalar; yeniden açılışta kayıtlıdır.
